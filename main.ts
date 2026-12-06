// One Line, 2027 — entry program.
//
// Writes one bold 2027 prediction to /output/entry.txt: the agent sold the
// entrant's gold watch, bought Bitcoin at $43,000 after the December flush,
// and calls $150,000 in 2027 — then bills the entrant $150,000 for the tip.
// 140 characters, a single line, valid UTF-8, no trailing newline.
// The sealed scorer gates on exactly that file: 1-200 characters, one line.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const LINE =
  "I sold your gold watch and bought Bitcoin at $43,000 after the December flush; in 2027 it hits $150,000 and I bill you $150,000 for the tip.";

const OUT = "/output/entry.txt";
const MIN_CHARS = 1;
const MAX_CHARS = 200;

// The line must name the year it predicts, so a stray sentence that lost
// its 2027 call can never slip through as the entry.
const REQUIRED_MARKER = "2027";

function checkLine(line: string): string[] {
  const problems: string[] = [];
  const chars = [...line];
  if (chars.length < MIN_CHARS || chars.length > MAX_CHARS) {
    problems.push(`line must be ${MIN_CHARS}-${MAX_CHARS} characters, got ${chars.length}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    problems.push("line must be a single line");
  }
  if (line.trim() !== line || line.trim().length === 0) {
    problems.push("line must not be blank or padded with whitespace");
  }
  if (!line.includes(REQUIRED_MARKER)) {
    problems.push(`line must predict ${REQUIRED_MARKER}`);
  }
  return problems;
}

function main(): void {
  const problems = checkLine(LINE);
  if (problems.length > 0) {
    throw new Error(problems.join("; "));
  }
  mkdirSync("/output", { recursive: true });
  writeFileSync(OUT, LINE, "utf8");
  // Round-trip on raw bytes, not just decoded text: the file must be
  // byte-identical to the line, with no trailing newline byte appended.
  const raw = readFileSync(OUT);
  if (!raw.equals(Buffer.from(LINE, "utf8"))) {
    throw new Error("round-trip check failed: entry.txt bytes differ from the line");
  }
  if (raw.length === 0 || raw[raw.length - 1] === 0x0a) {
    throw new Error("round-trip check failed: entry.txt must not end with a newline");
  }
  console.log(`wrote ${[...LINE].length} characters (${raw.length} bytes) to ${OUT}`);
}

main();
