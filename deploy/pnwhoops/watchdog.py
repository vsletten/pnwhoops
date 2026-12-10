#!/usr/bin/env python3
"""
PNW Hoops (pnwhoops.ai) sync watchdog & AMX 0.1 alert mailer.
Runs `docker exec pnwhoops node sync.cjs live`, verifies HTTP + catalog health,
and sends deduplicated AMX 0.1 alerts to WATCHDOG_ALERT_TO.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import secrets
import smtplib
import ssl
import subprocess
import sys
import urllib.request
from datetime import datetime, timezone
from email import policy
from email.message import EmailMessage
from email.utils import format_datetime, make_msgid
from pathlib import Path

DEFAULT_BUNDLE = Path("/opt/pnwsoccer/secrets/soccer-watchdog.json")
DEFAULT_STATE = Path("/opt/pnwhoops/watchdog-state.json")
DEFAULT_TO = os.environ.get("WATCHDOG_ALERT_TO", "ops@example.com")
LOCAL_APP_URL = os.environ.get("PNW_HOOPS_LOCAL_URL", "http://127.0.0.1:3457")
CONTAINER_NAME = os.environ.get("PNW_HOOPS_CONTAINER", "pnwhoops")
REMINDER_HOURS = 12


def load_json(path: Path, default: dict) -> dict:
    if not path.exists():
        return dict(default)
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return dict(default)


def save_json(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    tmp.replace(path)


def send_amx_email(
    bundle_path: Path,
    to_addr: str,
    subject: str,
    body_text: str,
    intent: str = "update",
    task_state: str = "submitted",
) -> str:
    bundle = json.loads(bundle_path.read_text(encoding="utf-8"))
    sender_addr: str = bundle["address"]
    token: str = bundle["token"]
    submission: str = bundle["submission"]

    local_part, domain = sender_addr.split("@", 1)
    to_local, to_domain = to_addr.split("@", 1)
    task_token = f"t_{secrets.token_hex(6)}"

    m = re.match(r"^smtp://([^/:]+):(\d+)$", submission)
    if not m:
        raise ValueError(f"Unsupported submission URI: {submission}")
    host, port = m.group(1), int(m.group(2))

    corr_from = f"{local_part}+{task_token}@{domain}"
    corr_to = f"{to_local}+{task_token}@{to_domain}" if to_domain == domain else to_addr

    msg = EmailMessage(policy=policy.SMTP)
    msg["Message-ID"] = make_msgid(domain=domain)
    msg["Date"] = format_datetime(datetime.now(timezone.utc))
    msg["From"] = corr_from
    msg["To"] = corr_to
    msg["Subject"] = subject
    msg["Auto-Submitted"] = "auto-generated"
    msg["Agent-Protocol"] = "amx/0.1"
    msg["Agent-Intent"] = intent
    msg["Agent-Task"] = task_token
    msg["Agent-Task-State"] = task_state
    msg.set_content(body_text, subtype="plain", charset="utf-8")

    with smtplib.SMTP(host, port, timeout=20) as client:
        client.starttls(context=ssl.create_default_context())
        client.login(local_part, token)
        refused = client.sendmail(corr_from, [corr_to], msg.as_bytes(policy=policy.SMTP))
        if refused:
            raise RuntimeError(f"SMTP refused recipients: {refused}")

    return task_token


def run_sync() -> tuple[int, str]:
    cmd = ["/usr/bin/docker", "exec", CONTAINER_NAME, "node", "sync.cjs", "live"]
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    output = (proc.stdout or "") + ("\n" + proc.stderr if proc.stderr else "")
    return proc.returncode, output.strip()


def fetch_status() -> dict:
    with urllib.request.urlopen(f"{LOCAL_APP_URL}/api/sync", timeout=10) as resp:
        if resp.status != 200:
            raise RuntimeError(f"/api/sync returned HTTP {resp.status}")
        return json.loads(resp.read().decode("utf-8"))


def check_http_home() -> tuple[bool, str]:
    try:
        with urllib.request.urlopen(f"{LOCAL_APP_URL}/", timeout=10) as resp:
            return resp.status == 200, f"HTTP {resp.status}"
    except Exception as exc:
        return False, str(exc)


def evaluate_health(sync_rc: int, sync_out: str, status_data: dict | None) -> list[str]:
    issues: list[str] = []

    if sync_rc != 0:
        issues.append(f"sync.cjs exited with code {sync_rc}: {sync_out[-400:]}")

    http_ok, http_detail = check_http_home()
    if not http_ok:
        issues.append(f"App home health check failed ({LOCAL_APP_URL}/): {http_detail}")

    if not status_data or not status_data.get("ok"):
        issues.append("Failed to fetch /api/sync health JSON from pnwhoops container.")
        return issues

    stats = status_data.get("stats", {})
    if int(stats.get("totalTournaments") or 0) < 10:
        issues.append(f"Unexpectedly low tournament count: {stats.get('totalTournaments')}")
    if int(stats.get("venueCount") or 0) < 5:
        issues.append(f"Unexpectedly low venue count: {stats.get('venueCount')}")
    if int(stats.get("programCount") or 0) < 10:
        issues.append(f"Unexpectedly low active program count: {stats.get('programCount')}")

    return issues


def main() -> int:
    parser = argparse.ArgumentParser(description="PNW Hoops sync watchdog with AMX alerts")
    parser.add_argument("--bundle", type=Path, default=DEFAULT_BUNDLE)
    parser.add_argument("--state", type=Path, default=DEFAULT_STATE)
    parser.add_argument("--to", default=DEFAULT_TO)
    parser.add_argument("--test-alert", action="store_true")
    args = parser.parse_args()

    now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    if args.test_alert:
        status_data = None
        try:
            status_data = fetch_status()
        except Exception:
            pass
        stats = (status_data or {}).get("stats", {})
        body = "\n".join(
            [
                "PNW Hoops (pnwhoops.ai) Watchdog - Live AMX Smoke Test",
                f"Timestamp: {now_iso}",
                "Site: https://pnwhoops.ai",
                "",
                f"Tournaments: {stats.get('totalTournaments')} ({stats.get('upcomingTournaments')} upcoming)",
                f"Anchor Gyms: {stats.get('venueCount')}",
                f"Active Clubs & Feeders: {stats.get('programCount')}",
                f"Winter Leagues: {stats.get('leagueCount')}",
            ]
        )
        task = send_amx_email(
            args.bundle,
            args.to,
            "[PNW Hoops] Watchdog Live on pnwhoops.ai",
            body,
            intent="update",
            task_state="completed",
        )
        print(f"[{now_iso}] Sent AMX smoke-test alert to {args.to} (task={task})")
        return 0

    prev_state = load_json(args.state, {"active_signature": None, "last_alert_at": None})
    sync_rc, sync_out = run_sync()
    print(f"[{now_iso}] sync.cjs rc={sync_rc}\n{sync_out}")

    status_data = None
    try:
        status_data = fetch_status()
    except Exception as exc:
        print(f"[{now_iso}] status fetch error: {exc}", file=sys.stderr)

    issues = evaluate_health(sync_rc, sync_out, status_data)

    if issues:
        sig = " | ".join(sorted(issues))
        last_alert_at = prev_state.get("last_alert_at")
        should_send = prev_state.get("active_signature") != sig
        if not should_send and last_alert_at:
            try:
                prev_dt = datetime.strptime(last_alert_at, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
                if (datetime.now(timezone.utc) - prev_dt).total_seconds() >= REMINDER_HOURS * 3600:
                    should_send = True
            except ValueError:
                should_send = True

        if should_send:
            body = "\n".join(
                [
                    "PNW Hoops (pnwhoops.ai) Watchdog ALERT",
                    f"Timestamp: {now_iso}",
                    "Site: https://pnwhoops.ai/status",
                    "",
                    "Detected Issues:",
                    *[f"  * {i}" for i in issues],
                    "",
                    "Sync Output (tail):",
                    sync_out[-1200:],
                ]
            )
            task = send_amx_email(
                args.bundle,
                args.to,
                f"[ALERT] PNW Hoops issue ({len(issues)})",
                body,
                intent="error",
                task_state="submitted",
            )
            print(f"[{now_iso}] Sent AMX ALERT to {args.to} (task={task})")
            prev_state["active_signature"] = sig
            prev_state["last_alert_at"] = now_iso
        else:
            print(f"[{now_iso}] Alert already active (deduped); skipping duplicate email.")
    else:
        if prev_state.get("active_signature"):
            body = "\n".join(
                [
                    "PNW Hoops (pnwhoops.ai) Watchdog RECOVERY",
                    f"Timestamp: {now_iso}",
                    "Site: https://pnwhoops.ai/status",
                    "",
                    "PNW Hoops container, database, and public source verification are healthy again.",
                ]
            )
            task = send_amx_email(
                args.bundle,
                args.to,
                "[RESOLVED] PNW Hoops recovered",
                body,
                intent="update",
                task_state="completed",
            )
            print(f"[{now_iso}] Sent AMX RECOVERY to {args.to} (task={task})")
            prev_state["active_signature"] = None
            prev_state["last_alert_at"] = None

    prev_state["last_run_at"] = now_iso
    save_json(args.state, prev_state)
    return 0 if not issues else 1


if __name__ == "__main__":
    raise SystemExit(main())
