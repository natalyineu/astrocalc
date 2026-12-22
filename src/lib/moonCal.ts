import * as Astronomy from 'astronomy-engine';
import { SIGN_IDS, type SignId } from '../data/core';

/** Years that get a monthly Moon calendar. Add a year here to publish 12 more pages per language. */
export const MOON_YEARS = [2027];

const HOUR = 3600_000;
const signAt = (d: Date): SignId => {
  const lon = ((Astronomy.EclipticGeoMoon(d).lon % 360) + 360) % 360;
  return SIGN_IDS[Math.floor(lon / 30)];
};

/** Eight classic phases from the Sun–Moon elongation (0 = new, 180 = full). */
export const PHASE_IDS = ['new', 'waxingCrescent', 'firstQuarter', 'waxingGibbous', 'full', 'waningGibbous', 'lastQuarter', 'waningCrescent'] as const;
export type PhaseId = (typeof PHASE_IDS)[number];
const phaseAt = (d: Date): { id: PhaseId; lit: number } => {
  const angle = Astronomy.MoonPhase(d);
  const lit = Math.round(((1 - Math.cos((angle * Math.PI) / 180)) / 2) * 100);
  return { id: PHASE_IDS[Math.floor(((angle + 22.5) % 360) / 45)], lit };
};

export interface MoonDay { day: number; date: Date; sign: SignId; phase: PhaseId; lit: number }
export interface Ingress { at: Date; sign: SignId }
export interface MajorPhase { at: Date; kind: 'new' | 'firstQuarter' | 'full' | 'lastQuarter'; sign: SignId }

const KINDS = ['new', 'firstQuarter', 'full', 'lastQuarter'] as const;

/** Moon data for a calendar month, all in UTC. month is 1-12. */
export function moonMonth(year: number, month: number) {
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));
  const days: MoonDay[] = [];
  for (let d = new Date(start); d < end; d = new Date(d.getTime() + 24 * HOUR)) {
    const noon = new Date(d.getTime() + 12 * HOUR);
    const p = phaseAt(noon);
    days.push({ day: d.getUTCDate(), date: noon, sign: signAt(noon), phase: p.id, lit: p.lit });
  }
  // Sign changes: scan hourly, then bisect to the minute.
  const ingresses: Ingress[] = [];
  let prev = signAt(start);
  const startSign = prev;
  for (let t = start.getTime() + HOUR; t <= end.getTime(); t += HOUR) {
    const s = signAt(new Date(t));
    if (s !== prev) {
      let lo = t - HOUR, hi = t;
      while (hi - lo > 60_000) {
        const mid = Math.floor((lo + hi) / 2);
        if (signAt(new Date(mid)) === prev) lo = mid; else hi = mid;
      }
      if (hi < end.getTime()) ingresses.push({ at: new Date(hi), sign: s });
      prev = s;
    }
  }
  const phases: MajorPhase[] = [];
  let q = Astronomy.SearchMoonQuarter(start);
  while (q.time.date < end) {
    phases.push({ at: q.time.date, kind: KINDS[q.quarter], sign: signAt(q.time.date) });
    q = Astronomy.NextMoonQuarter(q);
  }
  return { days, ingresses, phases, startSign };
}

/** All new and full moons of a year, for the hub page. */
export function yearPhases(year: number) {
  const out: MajorPhase[] = [];
  for (let m = 1; m <= 12; m++) for (const p of moonMonth(year, m).phases) if (p.kind === 'new' || p.kind === 'full') out.push(p);
  return out;
}
