import * as Astronomy from 'astronomy-engine';
import { SIGN_IDS, type SignId } from '../data/core';
import { planetLongitude, type PlanetBody } from './astro';

const DAY = 86400_000;

/** When the Sun enters each sign during the year, and when it leaves it (UTC). */
export function sunStays(year: number): Record<SignId, { from: Date; to: Date }> {
  const start = new Date(Date.UTC(year, 0, 1));
  const out = {} as Record<SignId, { from: Date; to: Date }>;
  SIGN_IDS.forEach((id, i) => {
    const from = Astronomy.SearchSunLongitude(i * 30, start, 400)!.date;
    const to = Astronomy.SearchSunLongitude(((i + 1) * 30) % 360, from, 60)!.date;
    out[id] = { from, to };
  });
  return out;
}

export interface PlanetStay { body: PlanetBody; from: Date; to: Date; before: boolean; after: boolean }
export const STAY_BODIES: PlanetBody[] = ['Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];

/** For each sign, the periods during the year when a slower planet is in it (day resolution). */
export function planetStays(year: number): Record<SignId, PlanetStay[]> {
  const out = Object.fromEntries(SIGN_IDS.map((id) => [id, [] as PlanetStay[]])) as Record<SignId, PlanetStay[]>;
  const first = Date.UTC(year, 0, 1, 12), last = Date.UTC(year, 11, 31, 12);
  for (const body of STAY_BODIES) {
    const idx = (t: number) => Math.floor(planetLongitude(body, new Date(t)) / 30);
    let cur = idx(first), from = first;
    for (let t = first + DAY; t <= last; t += DAY) {
      const i = idx(t);
      if (i !== cur) { push(cur, from, t - DAY, from === first, false); cur = i; from = t; }
    }
    push(cur, from, last, from === first, true);
    function push(i: number, f: number, to: number, before: boolean, after: boolean) {
      out[SIGN_IDS[i]].push({ body, from: new Date(f), to: new Date(to), before, after });
    }
  }
  for (const id of SIGN_IDS) out[id].sort((a, b) => a.from.getTime() - b.from.getTime());
  return out;
}
