// Aehnlichkeitspruefung fuer die Duplikat-Warnung beim Einreichen.

function wordSet(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9äöüßàáâçèéêëìíîïñòóôùúû\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
  return new Set(words);
}

// Gibt den aehnlichsten vorhandenen Eintrag zurueck, falls er als wahrscheinliches
// Duplikat gilt: Jaccard >= 0.6, oder >= 80% der Woerter des kuerzeren Texts
// kommen im anderen vor (kuerzerer Text mindestens 4 Woerter).
export function findSimilar<T extends { content: string }>(
  text: string,
  existing: T[]
): { item: T; score: number } | null {
  const a = wordSet(text);
  if (a.size === 0) return null;
  let best: { item: T; score: number } | null = null;

  for (const item of existing) {
    const b = wordSet(item.content);
    if (b.size === 0) continue;
    let common = 0;
    a.forEach((w) => {
      if (b.has(w)) common++;
    });
    if (common === 0) continue;
    const jaccard = common / (a.size + b.size - common);
    const shorter = Math.min(a.size, b.size);
    const containment = common / shorter;
    const isHit = jaccard >= 0.6 || (shorter >= 4 && containment >= 0.8);
    if (!isHit) continue;
    const score = Math.max(jaccard, containment);
    if (!best || score > best.score) best = { item, score };
  }
  return best;
}
