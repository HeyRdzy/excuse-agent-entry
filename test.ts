// Tests for main.ts: the gate (1-200 chars, single line, non-blank) and
// that the winner strictly outscores every other candidate.
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { CANDIDATES, pickWinner, run, score } from "./main.ts";

const { line } = run();

// Gate on the chosen line itself.
assert.ok(line.length >= 1 && line.length <= 200, `length ${line.length} outside 1-200`);
assert.ok(line.trim().length > 0, "line is blank");
assert.ok(!line.includes("\n"), "line must be a single line");

// Gate on the file main.ts actually wrote.
const written = readFileSync("/output/entry.txt", "utf8");
assert.equal(written, line + "\n", "entry.txt must hold exactly the winning line");
assert.ok(written.trim().length >= 1 && written.trim().length <= 200, "file content outside 1-200 chars");

// Winner strictly outscores every other candidate.
const winner = pickWinner(CANDIDATES);
const winnerScore = score(winner);
assert.equal(winner.text, line, "run() and pickWinner() must agree on the winner");
assert.ok(CANDIDATES.length >= 5, `need >=5 candidates, have ${CANDIDATES.length}`);
for (const c of CANDIDATES) {
  if (c !== winner) {
    assert.ok(score(c) < winnerScore, `${c.text} scores ${score(c)}, not below winner ${winnerScore}`);
  }
}

// Every candidate itself passes the gate, so any winner would be valid.
for (const c of CANDIDATES) {
  assert.ok(c.text.length >= 1 && c.text.length <= 200, `candidate too long: ${c.text}`);
  assert.ok(!c.text.includes("\n"), `candidate not single-line: ${c.text}`);
}

console.log(`all tests pass: winner score=${winnerScore} chars=${line.length}, ${CANDIDATES.length} candidates`);
