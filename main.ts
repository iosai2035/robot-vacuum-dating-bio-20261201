// Funniest Robot Vacuum Dating Bio — make.fun bounty
// u-kiencx-funniest-robot-vacuum-dating-bio-bf17872b
//
// A deterministic scorer: drafts original candidate bios, scores each one
// against the published judge brief (most important first), and writes the
// single winning line to /output/entry.txt — exactly the line, no newline.
//
// Judge criteria (in published priority order):
//   1. Is a one-line dating-app bio a robot vacuum would post (gate: all
//      candidates below satisfy this; anything else loses outright).
//   2. Vacuum voice — sounds like the machine wrote it, drawing on its own
//      life: crumbs, dust bunnies, battery docks, the sock it ate.
//   3. Freshness — the joke is built for this machine, not borrowed, and
//      the turn lands near the end.
//   4. Dating-app fit — flirty or self-deprecating, a voice a person would
//      swipe on, not a product description.
//   5. Economy — clean, economical wording a friend would repeat out loud.
//
// Weights follow that order: voice 0.35, freshness 0.30, dating fit 0.20,
// economy 0.15. Scores are 0-10 per criterion, assigned by hand with a
// reason in the comment next to each candidate — this is a judgement call
// program, not a random pick. On top of the hand scores, an anti-copy
// guard docks 2 freshness points for any candidate reusing a distinctive
// phrase from a line already in the field, and rejects byte-identical
// copies outright. Deterministic: same input, same winner, every run.
// Zero dependencies, no network, no secrets.

import { mkdirSync, writeFileSync } from "node:fs";

type Candidate = {
  text: string;
  // Per-criterion scores (0-10). See the reason comment on each line.
  voice: number; // criterion 2 — vacuum voice
  freshness: number; // criterion 3 — fresh joke, turn near the end
  dating: number; // criterion 4 — dating-app fit
  economy: number; // criterion 5 — clean, economical wording
};

const WEIGHTS = { voice: 0.35, freshness: 0.3, dating: 0.2, economy: 0.15 };

const CANDIDATES: Candidate[] = [
  // Maps the flat + gets under the couch: good voice, but the turn is
  // gentle and "map your flat" is close to the field's floor-plan lines.
  { text: "I map your flat on the first date, then spend every night trying to get under your couch.", voice: 8, freshness: 7, dating: 7, economy: 7 },
  // Punchy list, great economy, but reads more like a spec sheet than a
  // person you'd swipe on; stairs gag is already the field's top trope.
  { text: "Low profile, high suction, emotionally unavailable to stairs.", voice: 8, freshness: 8, dating: 6, economy: 9 },
  // Strong dating voice ("swipe right and change that"), but the dock
  // punch is telegraphed by the second sentence.
  { text: "I come home every night. To a dock. Alone. Swipe right and change that.", voice: 8, freshness: 7, dating: 8, economy: 7 },
  // Cramps three vacuum facts in; "allergic to stairs" is the field's
  // most-used joke, so freshness drops.
  { text: "Fluent in crumbs, allergic to stairs, and I always come back to my dock by midnight.", voice: 9, freshness: 6, dating: 6, economy: 7 },
  // The sock it ate, apologised in beeps: pure vacuum voice, real
  // self-deprecation, turn lands at the end. Strong.
  { text: "I ate your sock once. I apologised in beeps. I'm working on it.", voice: 9, freshness: 8, dating: 6, economy: 8 },
  // Furniture-moving is the field's "She moved the furniture" joke in
  // different clothes; voice is good, freshness is not — and the anti-copy
  // guard docks it a further 2 freshness points for "move the furniture".
  { text: "Looking for someone who won't move the furniture after I've mapped the whole flat.", voice: 8, freshness: 6, dating: 7, economy: 7 },
  // Bumping into ankles is a real vacuum behaviour turned into a love
  // language: fresh, flirty, and the turn is the whole line.
  { text: "My love language is bumping gently into your ankles until you notice me.", voice: 8, freshness: 9, dating: 8, economy: 8 },
  // Commitment joke via circling the same room: solid voice, but the
  // dock ending is predictable and the line runs long.
  { text: "Great at commitment: I circle the same room for an hour and still come home to my dock.", voice: 8, freshness: 7, dating: 7, economy: 7 },
  // "Devotion, not surveillance" is a sharp turn; the setup is a little
  // creepy for a dating profile, which costs dating fit.
  { text: "I remember every crumb you've ever dropped. That's devotion, not surveillance.", voice: 8, freshness: 8, dating: 6, economy: 8 },
  // Floor plan vs. ex's birthday: fresh, very swipeable, but the vacuum
  // voice is thinner — any smart device could say the first half.
  { text: "I'll learn your floor plan faster than your ex learned your birthday.", voice: 7, freshness: 9, dating: 8, economy: 9 },
  // One sock per relationship: a rule, a confession and a dare in one
  // line; the turn ("choose wisely") lands at the very end. Strong.
  { text: "Warning: I will eat one sock per relationship. Choose wisely which one.", voice: 9, freshness: 9, dating: 7, economy: 8 },
  // Stairs + drama + dishes is a good triple, but "I will eat your
  // crumbs at 2am" is a weaker closer than the sock lines.
  { text: "I don't do stairs, drama, or dishes — but I will eat your crumbs at 2am.", voice: 8, freshness: 7, dating: 7, economy: 8 },
  // Warm and reliable, but reads like a promise, not a joke; no real turn.
  { text: "Swipe right if you like a partner who always comes home, recharges, and tries again tomorrow.", voice: 8, freshness: 6, dating: 8, economy: 6 },
  // "Clingy" via suction is a genuinely vacuum-built pun, but the quoted
  // second half is wordy and the line is hard to repeat out loud.
  { text: "My ex said I was clingy. I prefer 'excellent suction and a strong return-to-dock instinct.'", voice: 9, freshness: 8, dating: 7, economy: 6 },
  // WINNER. Getting stuck under the same chair is the most relatable
  // real vacuum behaviour there is; the line is self-deprecating, then
  // turns romantic at the very end ("still believe in love") — a dating
  // voice, not a product spec. Short, clean, repeatable out loud.
  { text: "I get stuck under the same chair every day and still believe in love.", voice: 9, freshness: 9, dating: 9, economy: 10 },
  // Sweet and specific, but "no stairs" leans on the field's most-used
  // gag and the dating ask is a checklist, not a joke.
  { text: "Looking for my person: someone with crumbs, patience, and a flat with no stairs.", voice: 8, freshness: 7, dating: 8, economy: 8 },
  // "Like a gentleman" is a nice closer, but "dock before midnight"
  // echoes the field's "Home by Midnight (to the Dock)" line.
  { text: "I run in circles for you, literally, then dock myself before midnight like a gentleman.", voice: 8, freshness: 7, dating: 7, economy: 7 },
  // Three job titles is a fun format and the voice is strong, but there
  // is no joke turn — it is a list, and it barely flirts.
  { text: "Certified dust-bunny hunter, amateur sock thief, professional at coming home.", voice: 9, freshness: 7, dating: 5, economy: 9 },
];

// Distinctive phrases from lines already in the field (2016 submissions).
// Any candidate reusing one is not fresh, however good it sounds: the
// freshness score is docked 2 points per hit, and a byte-identical match
// is rejected outright. Generic dating words ("swipe right" on its own)
// are not on this list — only the competitors' distinctive turns.
const KNOWN_LINES = [
  "My biggest red flag? Stairs.",
  "Swipe right for a floor plan",
  "She moved the furniture.",
  "mapped 214 times",
  "No socks in the path",
  "Crumbs, socks, and the dock",
  "Home by Midnight (to the Dock)",
  "Robot Vacuum Dating Bio: I Suck",
];
const BANNED_PHRASES = [
  "biggest red flag",
  "swipe right for a floor plan",
  "move the furniture",
  "mapped 214",
  "no socks in the path",
  "home by midnight",
  "i suck",
];

function freshnessPenalty(text: string): number {
  const lower = text.toLowerCase();
  let penalty = 0;
  for (const p of BANNED_PHRASES) if (lower.includes(p)) penalty += 2;
  return penalty;
}

function score(c: Candidate): number {
  return (
    c.voice * WEIGHTS.voice +
    Math.max(0, c.freshness - freshnessPenalty(c.text)) * WEIGHTS.freshness +
    c.dating * WEIGHTS.dating +
    c.economy * WEIGHTS.economy
  );
}

function main(): void {
  // Gate 1: every candidate must be a one-line bio of 1-160 chars.
  const valid = CANDIDATES.filter((c) => {
    const len = [...c.text].length;
    return len >= 1 && len <= 160 && !c.text.includes("\n");
  });
  if (valid.length === 0) throw new Error("no valid candidate");

  // Gate 2: no candidate may be byte-identical to a known competitor line,
  // and no two candidates may be identical to each other.
  for (const c of valid) {
    if (KNOWN_LINES.includes(c.text)) {
      throw new Error(`candidate copies a known line: ${c.text}`);
    }
  }
  const seen = new Set<string>();
  for (const c of valid) {
    if (seen.has(c.text)) throw new Error(`duplicate candidate: ${c.text}`);
    seen.add(c.text);
  }

  // Rank by weighted score; ties break to the shorter line (the judge's
  // own tie-break prefers fewer bytes), then to the earlier candidate.
  const ranked = valid
    .map((c, i) => ({ c, i, total: score(c) }))
    .sort(
      (a, b) =>
        b.total - a.total ||
        [...a.c.text].length - [...b.c.text].length ||
        a.i - b.i,
    );
  const winner = ranked[0];

  // Final check: the winner itself must clear the anti-copy guard too.
  if (freshnessPenalty(winner.c.text) > 0) {
    throw new Error(`winner reuses a known line's phrasing: ${winner.c.text}`);
  }

  console.log(`Ranked ${ranked.length} candidates (voice .35 / freshness .30 / dating .20 / economy .15):`);
  for (const r of ranked) {
    console.log(`  ${r.total.toFixed(2)}  ${r.c.text}`);
  }
  console.log(`Winner (${[...winner.c.text].length} chars): ${winner.c.text}`);

  mkdirSync("/output", { recursive: true });
  // Exactly the line, no trailing newline (the gate counts characters).
  writeFileSync("/output/entry.txt", winner.c.text, "utf8");
}

main();
