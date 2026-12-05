/** Tiny fuzzy scorer: subsequence match with bonuses for word starts & contiguity. */
export function score(query: string, text: string): number {
  const q = query.toLowerCase().trim();
  if (!q) return 1;
  const t = text.toLowerCase();
  const idx = t.indexOf(q);
  if (idx >= 0) return Math.max(10, 100 - idx * 0.5) + (idx === 0 || /\W/.test(t[idx - 1]) ? 30 : 0);
  let ti = 0;
  let s = 0;
  let run = 0;
  for (const ch of q) {
    if (ch === " ") continue;
    const found = t.indexOf(ch, ti);
    if (found < 0) return 0;
    run = found === ti ? run + 1 : 0;
    s += 1 + run * 2 + (found === 0 || /\W/.test(t[found - 1]) ? 3 : 0);
    ti = found + 1;
  }
  return s;
}
