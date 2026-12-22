import * as Astronomy from 'astronomy-engine';
import { SIGN_IDS, type SignId } from '../data/core';
import { planetSign, planetLongitude, type PlanetBody } from './astro';

export const SKY_YEARS = [2027];
export const RETRO_BODIES: PlanetBody[] = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
const signOf = (lon: number): SignId => SIGN_IDS[Math.floor((((lon % 360) + 360) % 360) / 30)];
const STEP = 12 * 3600_000;

export interface RetroPeriod { body: PlanetBody; start: Date; end: Date; startSign: SignId; endSign: SignId; beforeYear: boolean; afterYear: boolean }

/** Retrograde periods that overlap the given year (station dates found to about an hour). */
export function retrogradePeriods(year: number): RetroPeriod[] {
  const yStart = Date.UTC(year, 0, 1), yEnd = Date.UTC(year + 1, 0, 1);
  const from = Date.UTC(year - 1, 4, 1), to = Date.UTC(year + 1, 5, 1);
  const out: RetroPeriod[] = [];
  const refine = (lo: number, hi: number, body: PlanetBody, loState: boolean) => {
    while (hi - lo > 3600_000) { const mid = Math.floor((lo + hi) / 2); (planetSign(body, new Date(mid)).retrograde === loState ? (lo = mid) : (hi = mid)); }
    return hi;
  };
  for (const body of RETRO_BODIES) {
    let prev = planetSign(body, new Date(from)).retrograde;
    let startAt = prev ? from : null as number | null;
    for (let t = from + STEP; t <= to; t += STEP) {
      const r = planetSign(body, new Date(t)).retrograde;
      if (r !== prev) {
        const st = refine(t - STEP, t, body, prev);
        if (r) startAt = st;
        else if (startAt !== null) {
          if (st > yStart && startAt < yEnd) {
            out.push({ body, start: new Date(startAt), end: new Date(st),
              startSign: signOf(planetLongitude(body, new Date(startAt))), endSign: signOf(planetLongitude(body, new Date(st))),
              beforeYear: startAt < yStart, afterYear: st >= yEnd });
          }
          startAt = null;
        }
        prev = r;
      }
    }
  }
  return out.sort((a, b) => a.start.getTime() - b.start.getTime());
}

export interface EclipseInfo { kind: 'solar' | 'lunar'; type: string; at: Date; sign: SignId }
export function eclipses(year: number): EclipseInfo[] {
  const start = new Date(Date.UTC(year, 0, 1)), end = new Date(Date.UTC(year + 1, 0, 1));
  const out: EclipseInfo[] = [];
  let s = Astronomy.SearchGlobalSolarEclipse(start);
  while (s.peak.date < end) {
    out.push({ kind: 'solar', type: s.kind, at: s.peak.date, sign: signOf(Astronomy.SunPosition(s.peak.date).elon) });
    s = Astronomy.NextGlobalSolarEclipse(s.peak);
  }
  let l = Astronomy.SearchLunarEclipse(start);
  while (l.peak.date < end) {
    out.push({ kind: 'lunar', type: l.kind, at: l.peak.date, sign: signOf(Astronomy.EclipticGeoMoon(l.peak.date).lon) });
    l = Astronomy.NextLunarEclipse(l.peak);
  }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime());
}
