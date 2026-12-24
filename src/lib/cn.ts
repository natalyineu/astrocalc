/** Chinese zodiac animal pairs. Language-neutral: scores and relation keys, never text. */
export const CN_IDS = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'] as const;
export type CnId = (typeof CN_IDS)[number];

/** Fixed element of each animal, as an index into locale chinese.elements (Wood, Fire, Earth, Metal, Water). */
const FIXED_ELEMENT = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
const SIX_HARMONY: Record<number, number> = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
const HARM: Record<number, number> = { 0: 7, 7: 0, 1: 6, 6: 1, 2: 5, 5: 2, 3: 4, 4: 3, 8: 11, 11: 8, 9: 10, 10: 9 };

export type CnRelation = 'same' | 'sixHarmony' | 'trine' | 'clash' | 'harm' | 'neutral';
const BASE: Record<CnRelation, number> = { sixHarmony: 90, trine: 87, same: 72, neutral: 66, harm: 50, clash: 40 };
const clamp = (n: number) => Math.max(20, Math.min(98, Math.round(n)));

export interface CnCompat {
  a: CnId; b: CnId; relation: CnRelation;
  overall: number; love: number; work: number; trust: number;
  rating: 'excellent' | 'strong' | 'good' | 'challenging';
  elementA: number; elementB: number; elementRel: 'same' | 'produces' | 'controls' | 'none';
  parts: { base: number; element: number };
}

export function cnRelation(i: number, j: number): CnRelation {
  if (i === j) return 'same';
  if (SIX_HARMONY[i] === j) return 'sixHarmony';
  if (i % 4 === j % 4) return 'trine';
  if (Math.abs(i - j) === 6) return 'clash';
  if (HARM[i] === j) return 'harm';
  return 'neutral';
}

export function cnCompat(a: CnId, b: CnId): CnCompat {
  const i = CN_IDS.indexOf(a), j = CN_IDS.indexOf(b);
  const relation = cnRelation(i, j);
  const ea = FIXED_ELEMENT[i], eb = FIXED_ELEMENT[j];
  const d = (eb - ea + 5) % 5;
  const elementRel = ea === eb ? 'same' : d === 1 || d === 4 ? 'produces' : d === 2 || d === 3 ? 'controls' : 'none';
  const element = elementRel === 'produces' ? 4 : elementRel === 'controls' ? -4 : elementRel === 'same' ? 2 : 0;
  const base = BASE[relation];
  const overall = clamp(base + element);
  const yinYangDiffers = (i % 2) !== (j % 2);
  const love = clamp(overall + (yinYangDiffers ? 3 : -2) + (relation === 'sixHarmony' ? 3 : 0));
  const work = clamp(overall + (relation === 'trine' ? 4 : 0) + (relation === 'clash' ? -3 : 0));
  const trust = clamp(overall + (relation === 'harm' ? -4 : 0) + (relation === 'sixHarmony' || relation === 'same' ? 2 : 0));
  const rating = overall >= 85 ? 'excellent' : overall >= 70 ? 'strong' : overall >= 55 ? 'good' : 'challenging';
  return { a, b, relation, overall, love, work, trust, rating, elementA: ea, elementB: eb, elementRel, parts: { base, element } };
}

/** Birth years of an animal inside a range (by the Lunar New Year, so early January and February births can differ). */
export function cnYears(id: CnId, from = 1948, to = 2035): number[] {
  const i = CN_IDS.indexOf(id);
  const out: number[] = [];
  for (let y = from; y <= to; y++) if ((((y - 4) % 12) + 12) % 12 === i) out.push(y);
  return out;
}

export function cnRanking(): { a: CnId; b: CnId; overall: number }[] {
  const out: { a: CnId; b: CnId; overall: number }[] = [];
  CN_IDS.forEach((a, i) => CN_IDS.slice(i).forEach((b) => out.push({ a, b, overall: cnCompat(a, b).overall })));
  return out.sort((p, q) => q.overall - p.overall);
}
