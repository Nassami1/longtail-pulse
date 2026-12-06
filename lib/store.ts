import { promises as fs } from "fs";
import path from "path";

export const dir = () => path.join(process.cwd(), "data", "pulse");
export async function readDigest(date: string) {
  try {
    return JSON.parse(await fs.readFile(path.join(dir(), `${date}.json`), "utf8"));
  } catch {
    return null;
  }
}
export async function writeDigest(date: string, payload: unknown) {
  // Best-effort persistence: Vercel production filesystem is read-only/ephemeral,
  // so a write failure must never break the cron response (fresh digest is still returned).
  try {
    await fs.mkdir(dir(), { recursive: true });
    await fs.writeFile(path.join(dir(), `${date}.json`), JSON.stringify(payload, null, 2));
    // Keep last 30 days.
    const files = (await fs.readdir(dir())).filter((f) => f.endsWith(".json")).sort();
    for (const f of files.slice(0, Math.max(0, files.length - 30))) await fs.unlink(path.join(dir(), f));
  } catch {
    return;
  }
}
