import { runSync } from "@/lib/sync";

async function main() {
  const arg = process.argv[2] === "live" ? "live" : "seed";
  console.log(`[pnwhoops] Running sync (${arg})...`);
  const res = await runSync(arg);
  console.log("[pnwhoops] Sync complete:", JSON.stringify(res));
}

main().catch((err) => {
  console.error("[pnwhoops] Sync failed:", err);
  process.exit(1);
});
