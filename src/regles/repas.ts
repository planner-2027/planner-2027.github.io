import type { Etape, Jour, Moment, Repas } from '../donnees/types';
import { PLATS } from './catalogue';
export const MOMENTS: [Moment, string][] = [['p', 'Matin'], ['m', 'Midi'], ['s', 'Soir'], ['g', 'Goûter']];
interface P { id: string; nom: string; moments: string; ingredients: string }
export const platDe = (id: string | undefined, perso: P[]): P | undefined => (id ? [...PLATS, ...perso].find((x) => x.id === id) : undefined);
/** Même jour, même idée : la proposition ne change pas à chaque regard. */
export function proposer(m: string, j: Jour, deja: string[] = []): P { const l = PLATS.filter((x) => x.moments.includes(m)), frais = l.filter((x) => !deja.includes(x.id)), c = frais.length ? frais : l; return c[[...j + m].reduce((n, x) => (n * 31 + x.charCodeAt(0)) % 9973, 7) % c.length]; }
export function completerSemaine(jours: Jour[], repas: Repas[]): { jour: Jour; moment: Moment; plat: string }[] {
  const r: { jour: Jour; moment: Moment; plat: string }[] = [];
  for (const jour of jours) for (const [moment] of MOMENTS) { if (repas.some((x) => x.jour === jour && x.moment === moment)) continue; const recents = [...repas, ...r].filter((x) => x.moment === moment).slice(-4).map((x) => x.plat); r.push({ jour, moment, plat: proposer(moment, jour, recents).id }); }
  return r;
}
/** Ingrédients des plats prévus, sans doublon ni article déjà noté. */
export function courses(repas: Repas[], perso: P[], deja: Etape[]): string[] {
  const vus = new Set(deja.map((x) => x.nom.toLowerCase())), r: string[] = [];
  for (const x of repas) for (const i of platDe(x.plat, perso)?.ingredients.split(',') ?? []) { const n = i.trim(), k = n.toLowerCase(); if (n && !vus.has(k)) { vus.add(k); r.push(n.charAt(0).toUpperCase() + n.slice(1)); } }
  return r;
}
