import type { Bloc, DateCle, Jour, Tache } from '../donnees/types';
import { ecart, enDate, plus, prochaineFois, versMinutes } from './dates';
export const PRIORITES = ['Basse', 'Moyenne', 'Haute'];
export const duJour = (l: Tache[], j: Jour) => l.filter((x) => (x.rep ? x.jour <= j && (x.rep === 'j' || enDate(x.jour).getDay() === enDate(j).getDay()) : x.jour === j)).sort((a, b) => (a.heure || '99').localeCompare(b.heure || '99') || b.prio - a.prio);
export const estFaite = (x: Tache, j: Jour) => (x.rep ? !!x.faits[j] : x.fait);
export const enRetard = (l: Tache[], j: Jour) => l.filter((x) => !x.rep && !x.fait && x.jour < j).sort((a, b) => a.jour.localeCompare(b.jour));
export function basculer(x: Tache, j: Jour): Tache {
  if (!x.rep) return { ...x, fait: !x.fait };
  const faits = { ...x.faits }; if (faits[j]) delete faits[j]; else faits[j] = true;
  return { ...x, faits };
}
/** La chose à faire maintenant : ce qui a une heure passée ou proche d'abord, puis la priorité. */
export function maintenant(l: Tache[], j: Jour, m: number): Tache | undefined {
  const x = duJour(l, j).filter((e) => !estFaite(e, j)), proche = x.filter((e) => e.heure && versMinutes(e.heure) <= m + 30);
  return proche[0] ?? [...x].sort((a, b) => b.prio - a.prio || (a.heure || '99').localeCompare(b.heure || '99'))[0];
}
/** Propose un horaire à chaque tâche, dans les trous de la journée, entre 9 h et 22 h. */
export function planifier(taches: Tache[], blocs: Bloc[], j: Jour): { nom: string; debut: number; fin: number; prio: number }[] {
  const pris = blocs.filter((x) => x.jour === j).map((x) => ({ debut: x.debut, fin: x.fin })), noms = new Set(blocs.filter((x) => x.jour === j).map((x) => x.nom)), r: { nom: string; debut: number; fin: number; prio: number }[] = [];
  const l = [...enRetard(taches, j), ...duJour(taches, j).filter((x) => !estFaite(x, j))].filter((x) => !noms.has(x.nom)).sort((a, b) => b.prio - a.prio).slice(0, 6);
  let curseur = 540;
  for (const x of l) {
    const d = [45, 60, 90][x.prio]; let q = x.heure && x.jour === j ? versMinutes(x.heure) : curseur;
    for (let c = pris.find((e) => e.debut < q + d && e.fin > q); c; c = pris.find((e) => e.debut < q + d && e.fin > q)) q = c.fin;
    if (q + d > 1320) continue;
    pris.push({ debut: q, fin: q + d }); r.push({ nom: x.nom, debut: q, fin: q + d, prio: x.prio }); if (!x.heure) curseur = q + d + 15;
  }
  return r.sort((a, b) => a.debut - b.debut);
}
export const aVenir = (l: DateCle[], j: Jour) => l.map((d) => { const quand = prochaineFois(d.jour, d.type, j); return { d, quand, dans: ecart(j, quand) }; }).filter((x) => x.dans >= 0).sort((a, b) => a.dans - b.dans);
export const datesDuJour = (l: DateCle[], j: Jour) => l.filter((d) => prochaineFois(d.jour, d.type, j) === j || (d.type === 'voyage' && d.jour <= j && (d.fin || d.jour) >= j));
/** « 1 chapitre tous les 3 jours », « 2 chapitres par jour ». */
export function rythme(e: DateCle, j: Jour): string {
  const reste = e.chapitres - e.faits, n = ecart(j, e.jour);
  if (reste <= 0) return 'Tout est revu';
  if (n < 0) return `${reste} chapitre${reste > 1 ? 's' : ''} non revu${reste > 1 ? 's' : ''}`;
  if (n === 0) return `Encore ${reste} chapitre${reste > 1 ? 's' : ''}`;
  if (reste >= n) { const p = Math.ceil(reste / n); return `${p} chapitre${p > 1 ? 's' : ''} par jour`; }
  return `1 chapitre tous les ${Math.floor(n / reste)} jours`.replace('tous les 1 jours', 'par jour');
}
export const reporter = (x: Tache, j: Jour): Tache => ({ ...x, jour: plus(j, 1), fait: false });
