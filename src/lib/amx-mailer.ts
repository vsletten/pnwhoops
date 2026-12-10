import fs from "node:fs";
import net from "node:net";
import tls from "node:tls";
import crypto from "node:crypto";

interface AmxBundle {
  address: string;
  token: string;
  submission: string;
}

export interface SendAmxMailOptions {
  to: string;
  subject: string;
  bodyText: string;
  intent?: "request" | "response" | "update" | "ack" | "error";
  taskState?: "submitted" | "working" | "input-required" | "completed" | "failed" | "canceled";
  bundlePath?: string;
}

class SmtpLineReader {
  private buffer = "";
  private waiters: Array<(line: string) => void> = [];
  private lines: string[] = [];
  private closed = false;
  private error: Error | null = null;

  constructor(private socket: net.Socket | tls.TLSSocket) {
    this.attach(socket);
  }

  attach(socket: net.Socket | tls.TLSSocket) {
    this.socket = socket;
    socket.on("data", (chunk: Buffer) => {
      this.buffer += chunk.toString("utf8");
      let idx: number;
      while ((idx = this.buffer.indexOf("\r\n")) !== -1) {
        const line = this.buffer.slice(0, idx);
        this.buffer = this.buffer.slice(idx + 2);
        const waiter = this.waiters.shift();
        if (waiter) waiter(line);
        else this.lines.push(line);
      }
    });
    socket.on("error", (err) => {
      this.error = err;
      while (this.waiters.length) this.waiters.shift()!("");
    });
    socket.on("close", () => {
      this.closed = true;
      while (this.waiters.length) this.waiters.shift()!("");
    });
  }

  private nextLine(): Promise<string> {
    if (this.error) return Promise.reject(this.error);
    if (this.lines.length > 0) return Promise.resolve(this.lines.shift()!);
    if (this.closed) return Promise.reject(new Error("SMTP connection closed unexpectedly"));
    return new Promise((resolve, reject) => {
      this.waiters.push((line) => {
        if (this.error) reject(this.error);
        else if (!line && this.closed) reject(new Error("SMTP connection closed unexpectedly"));
        else resolve(line);
      });
    });
  }

  async readResponse(): Promise<{ code: number; lines: string[] }> {
    const out: string[] = [];
    while (true) {
      const line = await this.nextLine();
      out.push(line);
      if (/^\d{3} /.test(line)) {
        return { code: parseInt(line.slice(0, 3), 10), lines: out };
      }
    }
  }

  async cmd(command: string, expectCode: number): Promise<{ code: number; lines: string[] }> {
    this.socket.write(`${command}\r\n`);
    const resp = await this.readResponse();
    if (resp.code !== expectCode) {
      throw new Error(`SMTP ${command.split(" ")[0]} expected ${expectCode}, got ${resp.code}: ${resp.lines.join(" | ")}`);
    }
    return resp;
  }
}

function dotStuff(raw: string): string {
  return raw
    .replace(/\r?\n/g, "\r\n")
    .split("\r\n")
    .map((line) => (line.startsWith(".") ? "." + line : line))
    .join("\r\n");
}

function sanitizeHeader(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export async function sendAmxEmail(opts: SendAmxMailOptions): Promise<{ taskToken: string; messageId: string }> {
  const bundlePath =
    opts.bundlePath ||
    process.env.AMX_SENDER_BUNDLE ||
    "/app/secrets/hoops-watchdog.json";

  if (!fs.existsSync(bundlePath)) {
    throw new Error(`AMX credentials bundle not configured locally (${bundlePath})`);
  }

  const bundle = JSON.parse(fs.readFileSync(bundlePath, "utf8")) as AmxBundle;
  const [localPart, domain] = bundle.address.split("@");
  const [toLocal, toDomain] = opts.to.split("@");
  const m = bundle.submission.match(/^smtp:\/\/([^/:]+):(\d+)$/);
  if (!m) throw new Error(`Invalid AMX submission URI: ${bundle.submission}`);
  const host = m[1];
  const port = parseInt(m[2], 10);

  const taskToken = `t_${crypto.randomBytes(6).toString("hex")}`;
  const corrFrom = `${localPart}+${taskToken}@${domain}`;
  const corrTo = toDomain === domain ? `${toLocal}+${taskToken}@${toDomain}` : opts.to;
  const messageId = `<${Date.now()}.${crypto.randomBytes(6).toString("hex")}@${domain}>`;
  const dateHdr = new Date().toUTCString();

  const headers = [
    `Message-ID: ${messageId}`,
    `Date: ${dateHdr}`,
    `From: ${corrFrom}`,
    `To: ${corrTo}`,
    `Subject: ${sanitizeHeader(opts.subject)}`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="utf-8"',
    "Content-Transfer-Encoding: 8bit",
    "Auto-Submitted: auto-generated",
    "Agent-Protocol: amx/0.1",
    `Agent-Intent: ${opts.intent || "request"}`,
    `Agent-Task: ${taskToken}`,
    `Agent-Task-State: ${opts.taskState || "submitted"}`,
  ];

  const rawMessage = `${headers.join("\r\n")}\r\n\r\n${opts.bodyText.replace(/\r?\n/g, "\r\n")}\r\n`;

  const tcpSocket = await new Promise<net.Socket>((resolve, reject) => {
    const s = net.createConnection({ host, port });
    s.setTimeout(15000, () => s.destroy(new Error("SMTP connection timeout")));
    s.once("connect", () => resolve(s));
    s.once("error", reject);
  });

  const reader = new SmtpLineReader(tcpSocket);
  try {
    const greet = await reader.readResponse();
    if (greet.code !== 220) throw new Error(`SMTP greeting ${greet.code}`);

    await reader.cmd(`EHLO ${domain}`, 250);
    await reader.cmd("STARTTLS", 220);

    tcpSocket.removeAllListeners("data");
    tcpSocket.removeAllListeners("error");
    tcpSocket.removeAllListeners("close");

    const tlsSocket = await new Promise<tls.TLSSocket>((resolve, reject) => {
      const ts = tls.connect({ socket: tcpSocket, servername: host });
      ts.setTimeout(15000, () => ts.destroy(new Error("SMTP TLS timeout")));
      ts.once("secureConnect", () => resolve(ts));
      ts.once("error", reject);
    });

    reader.attach(tlsSocket);
    await reader.cmd(`EHLO ${domain}`, 250);

    const authB64 = Buffer.from(`\u0000${localPart}\u0000${bundle.token}`, "utf8").toString("base64");
    await reader.cmd(`AUTH PLAIN ${authB64}`, 235);
    await reader.cmd(`MAIL FROM:<${corrFrom}>`, 250);
    await reader.cmd(`RCPT TO:<${corrTo}>`, 250);
    await reader.cmd("DATA", 354);

    tlsSocket.write(`${dotStuff(rawMessage)}\r\n.\r\n`);
    const dataResp = await reader.readResponse();
    if (dataResp.code !== 250) {
      throw new Error(`SMTP DATA rejected (${dataResp.code}): ${dataResp.lines.join(" | ")}`);
    }

    try {
      await reader.cmd("QUIT", 221);
    } catch {
      // ignore close race
    }
    tlsSocket.end();
    return { taskToken, messageId };
  } catch (err) {
    tcpSocket.destroy();
    throw err;
  }
}
