import type { Jour, Menage } from '../donnees/types';
import { ecart, plus } from './dates';
export type Valeurs = Map<string, number>;
export const indexer = (l: { id: string; valeur: number }[]): Valeurs => new Map(l.map((x) => [x.id, x.valeur]));
export const valeur = (v: Valeurs, cible: string, j: Jour) => v.get(`${cible}|${j}`) ?? 0;
/** Fait (2), version légère (1), effacé (0). */
export const suivante = (v: number) => (v === 0 ? 2 : v === 2 ? 1 : 0);
/** Jours de suite. Aujourd'hui pas encore coché ne casse rien. */
export function serie(v: Valeurs, cible: string, j: Jour) { let n = 0, k = valeur(v, cible, j) ? j : plus(j, -1); while (valeur(v, cible, k)) { n++; k = plus(k, -1); } return n; }
export const JOURS_FREQ = { j: 1, h: 7, m: 30 };
/** Jours restants avant de refaire. Négatif : en retard. Jamais fait : à faire aujourd'hui. */
export const resteMenage = (x: Menage, j: Jour) => (x.dernier ? JOURS_FREQ[x.freq] - ecart(x.dernier, j) : 0);
export const FREQUENCES: [Menage['freq'], string][] = [['j', 'Chaque jour'], ['h', 'Chaque semaine'], ['m', 'Chaque mois']];
