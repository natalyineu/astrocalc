import { SIGN_IDS, SIGN_CORE, type SignId } from '../data/core';

const ELEMENT_BASE: Record<string, number> = {
  'fire-fire': 82, 'earth-earth': 84, 'air-air': 80, 'water-water': 86,
  'air-fire': 85, 'earth-water': 87,
  'earth-fire': 58, 'air-earth': 52, 'fire-water': 48, 'air-water': 60,
};
const pairKey = (a: string, b: string) => [a, b].sort().join('-');

const clamp = (n: number) => Math.max(20, Math.min(98, Math.round(n)));

export interface Compat {
  a: SignId; b: SignId;
  overall: number; love: number; passion: number; friendship: number; communication: number; trust: number;
  rating: 'excellent' | 'strong' | 'good' | 'challenging';
  elementKey: string; modalityKey: string; opposite: boolean;
  steps: number; parts: { base: number; opposite: number; fixed: number; aspect: number };
}

/** Language-neutral scores; text comes from the locale files via the keys returned. */
export function compatibility(a: SignId, b: SignId): Compat {
  const [x, y] = [a, b].sort();
  const ca = SIGN_CORE[a], cb = SIGN_CORE[b];
  const elementKey = pairKey(ca.element, cb.element);
  const modalityKey = pairKey(ca.modality, cb.modality);
  const elementStart = ELEMENT_BASE[elementKey];
  let base = elementStart;
  const opposite = Math.abs(SIGN_IDS.indexOf(a) - SIGN_IDS.indexOf(b)) === 6;
  if (opposite) base += 8; // opposites attract
  if (modalityKey === 'fixed-fixed' && a !== b) base -= 3;

  // Distance between the signs along the zodiac decides the classical aspect.
  const dist = Math.abs(SIGN_IDS.indexOf(a) - SIGN_IDS.indexOf(b));
  const steps = Math.min(dist, 12 - dist);
  const ASPECT = [0, -2, 3, -4, 4, -3, 0]; // conjunction, semi-sextile, sextile, square, trine, quincunx, opposition
  const asp = ASPECT[steps];
  const has = (e: string) => ca.element === e || cb.element === e;
  const mods = [ca.modality, cb.modality];
  const count = (m: string) => mods.filter((x) => x === m).length;
  const overall = clamp(base + asp);
  return {
    a, b, overall,
    love: clamp(base + asp + (has('water') ? 3 : 0) + (steps === 4 || steps === 2 ? 1 : 0)),
    passion: clamp(base + asp + (has('fire') ? 4 : 0) + (opposite ? 3 : 0) + (steps === 3 ? 3 : 0)),
    friendship: clamp(base + asp + (has('air') ? 3 : 0) + (steps === 2 ? 2 : 0)),
    communication: clamp(base + Math.round(asp / 2) + (ca.element === 'air' && cb.element === 'air' ? 4 : 0) + count('mutable') * 2),
    trust: clamp(base + asp + count('fixed') * 2 - (count('cardinal') === 2 ? 3 : 0)),
    rating: overall >= 85 ? 'excellent' : overall >= 72 ? 'strong' : overall >= 58 ? 'good' : 'challenging',
    elementKey, modalityKey, opposite, steps,
    parts: { base: elementStart, opposite: opposite ? 8 : 0, fixed: modalityKey === 'fixed-fixed' && a !== b ? -3 : 0, aspect: asp },
  };
}

/** All 78 distinct sign pairs ranked by overall score (ties broken by pair order, so the ranking is stable). */
export function pairRanking(): { a: SignId; b: SignId; overall: number }[] {
  const out: { a: SignId; b: SignId; overall: number }[] = [];
  SIGN_IDS.forEach((a, i) => SIGN_IDS.slice(i).forEach((b) => out.push({ a, b, overall: compatibility(a, b).overall })));
  return out.sort((p, q) => q.overall - p.overall);
}

/** Best and toughest partners for one sign (other signs only, three each). */
export function partnersOf(sign: SignId): { best: { id: SignId; score: number }[]; hardest: { id: SignId; score: number }[] } {
  const all = SIGN_IDS.filter((s) => s !== sign).map((id, i) => ({ id, score: compatibility(sign, id).overall, i }));
  const desc = [...all].sort((p, q) => q.score - p.score || p.i - q.i);
  const asc = [...all].sort((p, q) => p.score - q.score || p.i - q.i);
  return { best: desc.slice(0, 3).map(({ id, score }) => ({ id, score })), hardest: asc.slice(0, 3).map(({ id, score }) => ({ id, score })) };
}
