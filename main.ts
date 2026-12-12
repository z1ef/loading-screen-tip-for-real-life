// Funniest Loading Screen Tip for Real Life — make.fun entry.
//
// One loading-screen tip for surviving everyday adult life, in a single
// sentence of at most 25 words. Candidates considered:
//   - "Tip: Your inbox refills overnight like a health bar in reverse:
//     clear 47 emails, gain zero XP."
//   - "Tip: Frozen peas are a vegetable, a meal, and an ice pack; choose
//     wisely, you have six dollars until Friday."
//   - "Tip: The fitted sheet cannot be folded, only defeated — ball it up
//     and store it like everyone else."
// The clothes-chair line won: one concrete household object everyone
// owns, one game mechanic (boss fight / respawn) mapped onto it, one
// concrete time, and a single clean turn. It reads as a real loading
// tip first — second person, fake-helpful — and lands as a joke second.
// "Clothes chair" over "laundry chair" because that is the name the
// thing actually goes by, and a semicolon over a comma splice so the
// turn lands in one breath.
//
// The program writes exactly that sentence to /output/entry.txt (or to
// the directory $MAKEFUN_OUTPUT_DIR names). Nothing else is scored.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const TIP =
  "Tip: The clothes chair isn't storage; it's a boss fight you respawn into every Sunday at 9 p.m.";

const MIN_CHARS = 1;
const MAX_CHARS = 160;
const MAX_WORDS = 25;

function checkTip(line: string): void {
  const chars = [...line];
  if (chars.length < MIN_CHARS || chars.length > MAX_CHARS) {
    throw new Error(`tip is ${chars.length} characters, outside 1-${MAX_CHARS}`);
  }
  if (line.trim().length === 0) {
    throw new Error("tip is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("tip must be a single line");
  }
  const words = line.trim().split(/\s+/);
  if (words.length > MAX_WORDS) {
    throw new Error(`tip is ${words.length} words, over the ${MAX_WORDS} limit`);
  }
  // Single sentence: exactly one sentence-ending period, at the end
  // (the "p.m." abbreviation is part of the time, not a sentence break).
  const body = line.replace(/p\.m\.$/, "");
  if (/[.!?]/.test(body)) {
    throw new Error("tip must be a single sentence");
  }
  if (/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]|\uFFFD/.test(line)) {
    throw new Error("tip is not valid UTF-8");
  }
  const bytes = new TextEncoder().encode(line);
  if (new TextDecoder("utf-8", { fatal: true }).decode(bytes) !== line) {
    throw new Error("tip does not round-trip as UTF-8");
  }
}

checkTip(TIP);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
const outputPath = join(outputDir, "entry.txt");
// No trailing newline: the file is exactly the one sentence, byte for
// byte what checkTip approved. Only the file we wrote is chmodded,
// never the output directory itself.
writeFileSync(outputPath, TIP, "utf8");
chmodSync(outputPath, 0o644);

if (readFileSync(outputPath, "utf8") !== TIP) {
  throw new Error("entry.txt does not match the tip");
}
