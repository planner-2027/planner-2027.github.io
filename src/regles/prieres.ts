/** Horaires calculés sur le téléphone. Asr selon l'avis majoritaire (ombre égale à l'objet). */
import type { Jour } from '../donnees/types';
import { VILLES } from './villes';
export const PRIERES: [string, string][] = [['f', 'Fajr'], ['d', 'Dhuhr'], ['a', 'Asr'], ['m', 'Maghrib'], ['i', 'Isha']];
const parties = (t: number, fuseau: string) => Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: fuseau, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(t).map((x) => [x.type, +x.value]));
export const heureLocale = (ville: string) => { const p = parties(Date.now(), (VILLES[ville] ?? VILLES.Alger)[2]); return p.hour * 60 + p.minute; };
/** Minutes depuis minuit pour chaque prière, dans l'ordre de PRIERES. */
export function horaires(jour: Jour, ville: string): number[] {
  const [lat, lon, fuseau, aFajr, aIsha] = VILLES[ville] ?? VILLES.Alger, R = Math.PI / 180, [an, mo, jo] = jour.split('-').map(Number), midi = Date.UTC(an, mo - 1, jo, 12);
  const p = parties(midi, fuseau), decalage = (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - midi) / 36e5;
  /** [déclinaison du soleil, équation du temps] */
  const soleil = (h: number): [number, number] => {
    const n = midi / 864e5 - 10957.5 + (h - decalage - 12) / 24, g = (357.529 + 0.98560028 * n) * R, q = 280.459 + 0.98564736 * n;
    const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R, e = (23.439 - 36e-8 * n) * R, ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / R / 15, E = q / 15 - ra;
    return [Math.asin(Math.sin(e) * Math.sin(L)), E - 24 * Math.round(E / 24)];
  };
  const zenith = (h: number) => 12 + decalage - lon / 15 - soleil(h)[1];
  const a = (h: number, hauteur: (d: number) => number, sens: number) => {
    for (let i = 0; i < 3; i++) { const d = soleil(h)[0], c = (Math.sin(hauteur(d)) - Math.sin(lat * R) * Math.sin(d)) / (Math.cos(lat * R) * Math.cos(d)); if (Math.abs(c) > 1) return NaN; h = zenith(h) + (sens * Math.acos(c)) / R / 15; }
    return h;
  };
  const lever = a(6, () => -0.833 * R, -1), coucher = a(18, () => -0.833 * R, 1), nuit = 24 - coucher + lever;
  const asr = a(15, (d) => Math.atan(1 / (1 + Math.tan(Math.abs(lat * R - d)))), 1);
  let fajr = a(5, () => -aFajr * R, -1), isha = a(19, () => -aIsha * R, 1);
  if (!(lever - fajr <= (nuit * aFajr) / 60)) fajr = lever - (nuit * aFajr) / 60;
  if (!(isha - coucher <= (nuit * aIsha) / 60)) isha = coucher + (nuit * aIsha) / 60;
  return [fajr, zenith(12), asr, coucher, isha].map((h) => Math.round(((h + 24) % 24) * 60) % 1440);
}
