import type { Jour } from '../donnees/types';
const cle = (d: Date): Jour => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const enDate = (j: Jour) => { const [a, m, d] = j.split('-').map(Number); return new Date(a, m - 1, d); };
export const aujourdhui = () => cle(new Date());
export const minutes = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
export const plus = (j: Jour, n: number): Jour => { const d = enDate(j); d.setDate(d.getDate() + n); return cle(d); };
export const plusMois = (m: string, n: number) => { const [a, b] = m.split('-').map(Number); return cle(new Date(a, b - 1 + n, 1)).slice(0, 7); };
export const ecart = (a: Jour, b: Jour) => Math.round((enDate(b).getTime() - enDate(a).getTime()) / 864e5);
export const debutSemaine = (j: Jour, premier: 0 | 1) => plus(j, -((enDate(j).getDay() - premier + 7) % 7));
export const semaine = (j: Jour, premier: 0 | 1) => { const d = debutSemaine(j, premier); return [0, 1, 2, 3, 4, 5, 6].map((i) => plus(d, i)); };
export const joursDuMois = (m: string) => { const [a, b] = m.split('-').map(Number); return Array.from({ length: new Date(a, b, 0).getDate() }, (_, i) => `${m}-${String(i + 1).padStart(2, '0')}`); };
export const ecrire = (j: Jour, o: Intl.DateTimeFormatOptions, langue = 'fr-FR') => enDate(j).toLocaleDateString(langue, o);
export const long = (j: Jour) => ecrire(j, { weekday: 'long', day: 'numeric', month: 'long' });
export const court = (j: Jour) => ecrire(j, { day: 'numeric', month: 'short' });
export const lettre = (j: Jour) => 'DLMMJVS'[enDate(j).getDay()];
export const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
export const versHeure = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const versMinutes = (h: string) => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
export const duree = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}` : `${m} min`);
export const dans = (n: number) => (n === 0 ? 'aujourd\'hui' : n === 1 ? 'demain' : n < 0 ? `il y a ${-n} jour${n < -1 ? 's' : ''}` : `dans ${n} jours`);
/** 29 février inclus : l'anniversaire tombe alors le 1er mars les années courtes. */
export function prochaineFois(jour: Jour, type: string, depuis: Jour): Jour {
  if (type !== 'anniversaire') return jour;
  const an = +depuis.slice(0, 4), a = (n: number) => { const [, m, d] = jour.split('-').map(Number); return cle(new Date(n, m - 1, d)); };
  return a(an) >= depuis ? a(an) : a(an + 1);
}
