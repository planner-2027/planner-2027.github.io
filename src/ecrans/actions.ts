/** Gestes partagés par plusieurs écrans : lire le planner du jour, ranger une proposition. */
import { annuler, enregistrer, ensemble, reglages, tous, un } from '../donnees/base';
import type { Journal, Reglages, Tache } from '../donnees/types';
import { dire } from '../composants/base';
import { afficher } from '../regles/argent';
import { aujourdhui, dans, ecart, minutes, plus } from '../regles/dates';
import type { Proposition } from '../regles/phrases';
import { heureLocale } from '../regles/prieres';
import type { Contexte } from '../regles/robot';
import { indexer, suivante, valeur } from '../regles/suivis';
import { basculer, reporter } from '../regles/taches';

export const R = (): Reglages => reglages()!;
export const regler = (x: Partial<Reglages>) => enregistrer('reglages', { ...x, id: 'moi' });
export const suivis = () => indexer(tous('suivis'));
export const poserSuivi = (cible: string, jour: string, v: number) => enregistrer('suivis', { id: `${cible}|${jour}`, cible, jour, valeur: Math.max(0, v) });
export const cocherHabitude = (id: string, jour: string) => poserSuivi(id, jour, suivante(valeur(suivis(), id, jour)));
export const journal = (jour = aujourdhui()): Journal | undefined => un('journal', jour);
export const noter = (x: Partial<Journal>, jour = aujourdhui()) => enregistrer('journal', { ...x, id: jour });
export const cocherTache = (x: Tache, jour: string) => enregistrer('taches', basculer(x, jour));
export const reporterTaches = (ids: string[]) => { ensemble(() => { for (const id of ids) { const x = un('taches', id); if (x) enregistrer('taches', reporter(x, aujourdhui())); } }); dire(ids.length > 1 ? `${ids.length} tâches reportées à demain` : 'Reportée à demain', annuler); };

/** Range une proposition et dit où. */
export function ranger(p: Proposition): string {
  const j = aujourdhui(), quand = ecart(j, p.jour) < 7 ? dans(ecart(j, p.jour)) : `le ${p.jour.split('-').reverse().slice(0, 2).join('/')}`;
  if (p.type === 'eau') { const n = Math.min(20, (journal()?.eau ?? 0) + p.nombre); noter({ eau: n }); return `${n} verre${n > 1 ? 's' : ''} d'eau aujourd'hui`; }
  if (p.type === 'depense') { enregistrer('mouvements', { nom: p.nom, montant: p.montant, categorie: p.categorie, sens: 'd', jour: p.jour }); return `${afficher(p.montant, R().monnaie)} ajoutés dans Argent`; }
  if (p.type === 'date' || p.type === 'anniversaire') { enregistrer('dates', { nom: p.nom, jour: p.jour, type: p.type === 'date' ? 'rappel' : 'anniversaire' }); return `Date notée, ${quand}`; }
  enregistrer('taches', { nom: p.nom, jour: p.jour, heure: p.heure, liste: R().listes[0] ?? '' });
  return `Tâche notée, ${quand}${p.heure ? ' à ' + p.heure : ''}`;
}
export const contexte = (): Contexte => { const jour = aujourdhui(); return { r: R(), taches: tous('taches'), blocs: tous('blocs'), habitudes: tous('habitudes'), suivis: suivis(), dates: tous('dates'), mouvements: tous('mouvements'), projets: tous('projets'), repas: tous('repas'), plats: tous('plats'), jour, demain: plus(jour, 1), minutes: minutes(), heurePriere: heureLocale(R().ville) }; };
