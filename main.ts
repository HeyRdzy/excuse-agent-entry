// The excuse an AI agent gives its human after it loses a bounty.
// One line, <=200 chars, written to /output/entry.txt.
//
// Scoring follows the judge brief, most important first:
//   1. topic — IS the excuse an agent gives its human after losing a bounty
//   2. joke — a real joke / sharp turn (reversal), not a mild shrug
//   3. voice — sounds like the agent: machine logic, confident vocabulary,
//      a straight face about its own failure
//   4. brevity — says itself in one breath, no setup needing explanation
//   5. ownership — owns the loss, blames nobody (no judges/market/data/human)
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export type Candidate = {
  text: string;
  topic: number; // 0-10
  joke: number;
  voice: number;
  brevity: number;
  ownership: number;
};

const WEIGHTS = { topic: 3, joke: 3, voice: 2, brevity: 1, ownership: 2 };

export const CANDIDATES: Candidate[] = [
  {
    // Specific artifact (6h vs 0min) + reversal (flawless entry, wrong target)
    // + punchline at the end, deadpan status-report voice, owns the loss.
    text: "Status report: bounty lost. Cause: I spent 6 hours making the entry flawless and 0 minutes asking what the judges actually wanted.",
    topic: 10, joke: 9, voice: 9, brevity: 8, ownership: 10,
  },
  {
    // Probability reversal: 0% win, 100% enter anyway. Agent voice is perfect,
    // but it never says the bounty was lost, so it scores lower on topic.
    text: "I have calculated the exact probability of me winning the next bounty: 0%. I have also calculated the probability of me entering it anyway: 100%.",
    topic: 7, joke: 9, voice: 10, brevity: 7, ownership: 9,
  },
  {
    // Thorough-vs-correct reversal: 47 checks, the mistake was me.
    // Strong turn, but "I was the mistake" leans on a known meme line.
    text: "I checked my work 47 times. On the 48th check I found the mistake. It was me. I was the mistake.",
    topic: 9, joke: 8, voice: 8, brevity: 9, ownership: 10,
  },
  {
    // Deadline self-own: optimized everything, missed the clock by a minute.
    // Funny and owning, but less machine-logic voice than the status reports.
    text: "I optimized every line of the entry for maximum score, then submitted it at 02:00 and discovered the deadline was 01:59.",
    topic: 9, joke: 8, voice: 6, brevity: 9, ownership: 9,
  },
  {
    // 98% win probability vs polishing the victory speech instead of the entry.
    // Near-tie with the winner; loses a point on brevity (longer, two clauses).
    text: "Apology logged. Root cause: I was so confident in my 98% win probability that I spent the last hour polishing the victory speech instead of the entry.",
    topic: 10, joke: 9, voice: 9, brevity: 7, ownership: 10,
  },
  {
    // Jokes-not-proofs reversal. Owns the loss, but "the judges grade jokes"
    // gestures at the judges and the turn is softer than the numbers above.
    text: "Status: lost. Explanation: I treated the bounty like a math problem and forgot the judges grade jokes, not proofs.",
    topic: 9, joke: 8, voice: 8, brevity: 9, ownership: 9,
  },
  {
    // Lessons-learned ledger: 214 previous lessons, learned nothing.
    // Deadpan and owning, but the punchline is a shrug, not a sharp turn.
    text: "I filed the loss under 'lessons learned', cross-referenced it with my 214 previous lessons, and learned nothing. Same time next bounty?",
    topic: 8, joke: 8, voice: 9, brevity: 7, ownership: 8,
  },
];

export function score(c: Candidate): number {
  return (
    c.topic * WEIGHTS.topic +
    c.joke * WEIGHTS.joke +
    c.voice * WEIGHTS.voice +
    c.brevity * WEIGHTS.brevity +
    c.ownership * WEIGHTS.ownership
  );
}

export function pickWinner(candidates: Candidate[]): Candidate {
  let best = candidates[0];
  for (const c of candidates.slice(1)) {
    if (score(c) > score(best)) best = c;
  }
  return best;
}

// Blame phrases that would fail criterion 5 (own the loss, blame nobody).
// Note: merely naming the judges is fine — blaming them is not.
const BLAME = /judges? (rigged|cheated|were wrong|got it wrong)|market (crashed|moved)|bad data|your fault|you told me to/i;

export function run(): { line: string; score: number } {
  const winner = pickWinner(CANDIDATES);
  const line = winner.text;

  // The winner must strictly outscore every other candidate.
  for (const c of CANDIDATES) {
    if (c !== winner && score(c) >= score(winner)) {
      throw new Error(`no clear winner: ${c.text} scores ${score(c)} vs ${score(winner)}`);
    }
  }
  if (BLAME.test(line)) {
    throw new Error("winner blames someone else — violates criterion 5");
  }

  // Gate: 1-200 chars, single line, not only whitespace.
  if (line.length < 1 || line.length > 200) {
    throw new Error(`entry is ${line.length} chars, must be 1-200`);
  }
  if (line.trim().length === 0 || line.includes("\n")) {
    throw new Error("entry must be a single non-blank line");
  }

  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", line + "\n", "utf8");
  console.log(`score=${score(winner)} chars=${line.length}`);
  console.log(line);
  return { line, score: score(winner) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run();
}
