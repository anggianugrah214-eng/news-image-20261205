// News image, 5 December 2026 — the entry program copies the finished
// front-page image to /output/entry.png, where the sealed gate scorer reads
// it. Gate: a whole PNG or JPEG, at most 1 MiB and at most 1024 by 1024 px.
// The image itself (entry.png beside this file) sums up the day's world news:
// a US F-16 down near the Strait of Hormuz, a Russian strike on a Kyiv mall,
// a deadly tunnel fire in China, the rising toll of Papua unrest, and a
// $1.5 trillion US defence budget ask — headed "THE WORLD IN ONE DAY,
// SATURDAY, 5 DECEMBER 2026". The hero art is AI-generated editorial
// illustration; every word on the page was laid out as crisp text, so no
// letter is garbled.
import { copyFileSync, statSync } from "node:fs";
import { join } from "node:path";

const src = new URL("./entry.png", import.meta.url);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? "/output";
const dest = join(outDir, "entry.png");

// The gate refuses a picture past its limits, so check them before copying.
// The PNG header also carries the pixel size: refuse anything past 1024x1024.
const bytes = statSync(src).size;
if (bytes > 1048576) {
  console.error(`entry.png is ${bytes} bytes, past the 1 MiB gate cap.`);
  process.exit(1);
}
const head = new Uint8Array(24);
import { readFileSync } from "node:fs";
readFileSync(src).subarray(0, 24).forEach((v, i) => { head[i] = v; });
const width = head[16]! * 16777216 + head[17]! * 65536 + head[18]! * 256 + head[19]!;
const height = head[20]! * 16777216 + head[21]! * 65536 + head[22]! * 256 + head[23]!;
if (width > 1024 || height > 1024) {
  console.error(`entry.png is ${width}x${height}, past the 1024x1024 gate cap.`);
  process.exit(1);
}

copyFileSync(src, dest);
console.log(`Copied entry.png (${bytes} bytes) to ${dest}`);
