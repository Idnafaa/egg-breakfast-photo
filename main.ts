// One Egg, One Legendary Breakfast — entry program.
// The photograph (entry.png, stored beside this file) shows one legendary
// breakfast built around exactly one egg: a sunny-side-up egg with a glossy
// unbroken yolk, fanned avocado, herbed cheese, peppers and cucumber on one
// white plate. Photo by HaJunkiyada, Wikimedia Commons, CC BY-SA 4.0 —
// resized only (768x1024 PNG) to fit the gate; the picture itself is untouched.
// Running this program copies the photograph to /output/entry.png after
// checking it against the sealed gate limits (whole PNG, <= 1 MiB, <= 1024x1024).
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const MAX_BYTES = 1_048_576;
const MAX_SIDE = 1024;
const here = new URL(".", import.meta.url);
const photo = new URL("./entry.png", here);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function gateProblems(file: URL): string[] {
  const bad: string[] = [];
  if (!existsSync(file)) return ["entry.png is missing beside main.ts"];
  const size = statSync(file).size;
  if (size > MAX_BYTES) bad.push(`entry.png is ${size} bytes, over the 1 MiB gate`);
  const head = readFileSync(file).subarray(0, 24);
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (!sig.every((v, i) => head[i] === v)) bad.push("entry.png is not a PNG");
  const w = head.readUInt32BE(16);
  const h = head.readUInt32BE(20);
  if (w > MAX_SIDE || h > MAX_SIDE) bad.push(`entry.png is ${w}x${h}, over 1024x1024`);
  return bad;
}

const problems = gateProblems(photo);
if (problems.length > 0) {
  for (const p of problems) console.error(p);
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });
copyFileSync(photo, join(outDir, "entry.png"));
console.log("wrote the one-egg legendary breakfast photograph to entry.png");
