/** Life path number pairs. Language-neutral: scores and relation keys, never text. */
export const LP_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33] as const;
export type LpId = (typeof LP_IDS)[number];

const ROOT: Record<number, number> = { 11: 2, 22: 4, 33: 6 };
const root = (n: number) => ROOT[n] ?? n;
/** Traditional groups of three: 1/5/7 (seekers and starters), 2/4/8 (builders), 3/6/9 (givers). */
const group = (n: number) => { const r = root(n); return r === 1 || r === 5 || r === 7 ? 0 : r === 2 || r === 4 || r === 8 ? 1 : 2; };

export type LpRelation = 'same' | 'masterRoot' | 'sameGroup' | 'complement' | 'spark' | 'tension';
const BASE: Record<LpRelation, number> = { sameGroup: 86, masterRoot: 82, complement: 76, same: 72, spark: 70, tension: 58 };
const clamp = (n: number) => Math.max(20, Math.min(98, Math.round(n)));
const isMaster = (n: number) => n in ROOT;

/** Digit sum that keeps 11, 22 and 33. */
export function reduceKeep(n: number): number {
  while (n > 9 && n !== 11 && n !== 22 && n !== 33) n = String(n).split('').reduce((s, c) => s + Number(c), 0);
  return n;
}

export interface LpCompat {
  a: LpId; b: LpId; relation: LpRelation;
  overall: number; love: number; work: number; trust: number;
  rating: 'excellent' | 'strong' | 'good' | 'challenging';
  relNumber: number;
  parts: { base: number; master: number };
}

export function lpRelation(a: number, b: number): LpRelation {
  if (a === b) return 'same';
  if (root(a) === root(b)) return 'masterRoot';
  const ga = group(a), gb = group(b);
  if (ga === gb) return 'sameGroup';
  const s = ga + gb;
  return s === 3 ? 'complement' : s === 2 ? 'spark' : 'tension';
}

export function lpCompat(a: LpId, b: LpId): LpCompat {
  const relation = lpRelation(a, b);
  const ma = isMaster(a), mb = isMaster(b);
  const master = relation === 'same' || relation === 'masterRoot' ? 0 : ma && mb ? -3 : ma || mb ? -2 : 0;
  const base = BASE[relation];
  const overall = clamp(base + master);
  const has = (list: number[]) => list.includes(a) || list.includes(b);
  const love = clamp(overall + (has([2, 3, 6, 9, 11, 33]) ? 3 : 0));
  const work = clamp(overall + (has([1, 4, 8, 22]) ? 4 : 0) + (relation === 'tension' ? -3 : 0));
  const trust = clamp(overall + (has([2, 4, 6, 7]) ? 3 : 0) + (relation === 'same' ? 2 : 0));
  const rating = overall >= 85 ? 'excellent' : overall >= 70 ? 'strong' : overall >= 55 ? 'good' : 'challenging';
  return { a, b, relation, overall, love, work, trust, rating, relNumber: reduceKeep(a + b), parts: { base, master } };
}

export function lpRanking(): { a: LpId; b: LpId; overall: number }[] {
  const out: { a: LpId; b: LpId; overall: number }[] = [];
  LP_IDS.forEach((a, i) => LP_IDS.slice(i).forEach((b) => out.push({ a, b, overall: lpCompat(a, b).overall })));
  return out.sort((p, q) => q.overall - p.overall);
}
