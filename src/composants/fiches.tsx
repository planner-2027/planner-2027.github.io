/** Fiches réutilisées par plusieurs écrans. */
import { annuler, enregistrer, ensemble } from '../donnees/base';
import type { Bloc, DateCle, Tache } from '../donnees/types';
import { R, reporterTaches } from '../ecrans/actions';
import { semaine, versHeure, versMinutes } from '../regles/dates';
import { PRIORITES } from '../regles/taches';
import { dire } from './base';
import { Fiche } from './Fiche';

export const FicheTache = ({ x, jour, ferme }: { x: Partial<Tache>; jour: string; ferme: () => void }) => <Fiche titre={x.id ? 'Tâche' : 'Nouvelle tâche'} valeurs={{ prio: 0, jour, liste: R().listes[0], ...x }} ferme={ferme} retire={x.id ? ['taches', x.id] : undefined}
  champs={[{ k: 'nom', nom: 'Quoi ?', type: 'texte', requis: true }, { k: 'jour', nom: x.rep ? 'Depuis le' : 'Jour', type: 'jour', requis: true }, { k: 'heure', nom: 'Heure, si tu veux', type: 'heure' }, { k: 'rep', nom: 'Se répète', type: 'choix', choix: [['', 'Jamais'], ['j', 'Chaque jour'], ['s', 'Chaque semaine']] }, { k: 'liste', nom: 'Liste', type: 'choix', choix: [['', 'Aucune'], ...[...new Set([...R().listes, x.liste ?? ''])].filter(Boolean).map((l): [string, string] => [l, l])] }, { k: 'prio', nom: 'Priorité', type: 'choix', choix: PRIORITES.map((p, i) => [i, p]) }]}
  garde={(v) => enregistrer('taches', { ...x, ...v } as Tache)} plus={x.id && !x.rep && !x.fait ? [{ nom: 'Reporter à demain', clic: () => reporterTaches([x.id!]) }] : []} />;
export const FicheBloc = ({ x, ferme }: { x: Partial<Bloc> & { jour: string }; ferme: () => void }) => <Fiche titre={x.id ? 'Bloc' : 'Nouveau bloc'} ferme={ferme} retire={x.id ? ['blocs', x.id] : undefined} valeurs={{ ...x, coul: x.coul ?? 'v', debut: versHeure(x.debut ?? 540), fin: versHeure(x.fin ?? 600), rep: '' }}
  champs={[{ k: 'nom', nom: 'Quoi ?', type: 'texte', requis: true }, { k: 'jour', nom: 'Jour', type: 'jour', requis: true }, { k: 'debut', nom: 'De', type: 'heure', requis: true }, { k: 'fin', nom: 'À', type: 'heure', requis: true }, ...(x.id ? [] : [{ k: 'rep', nom: 'Répéter', type: 'choix' as const, choix: [['', 'Ce jour seulement'], ['s', 'Tous les jours de la semaine']] as [string, string][] }]), { k: 'coul', nom: 'Couleur', type: 'couleur' }]}
  verifie={(v) => (versMinutes(v.fin as string) || 1440) <= versMinutes(v.debut as string) ? ['fin', 'La fin doit être après le début'] : null}
  garde={(v) => { const { rep, ...r } = v, b = { ...r, debut: versMinutes(v.debut as string), fin: versMinutes(v.fin as string) || 1440 } as Partial<Bloc>; if (rep) { ensemble(() => semaine(v.jour as string, R().premierJour).forEach((jour) => enregistrer('blocs', { ...b, jour }))); dire('7 blocs ajoutés', annuler); } else enregistrer('blocs', { ...b, id: x.id }); }} />;
export const FicheDate = ({ x, ferme, types = [['rappel', 'Rappel'], ['anniversaire', 'Anniversaire, chaque année'], ['examen', 'Examen']] }: { x: Partial<DateCle>; ferme: () => void; types?: [string, string][] }) => {
  const type = x.type ?? types[0][0];
  return <Fiche titre={x.id ? 'Date' : type === 'examen' ? 'Nouvel examen' : type === 'voyage' ? 'Nouveau voyage' : 'Nouvelle date'} ferme={ferme} monnaie={R().monnaie} retire={x.id ? ['dates', x.id] : undefined} valeurs={{ coul: 'c', chapitres: 0, faits: 0, ...x, type }}
    champs={[{ k: 'nom', nom: type === 'voyage' ? 'Destination' : type === 'examen' ? 'Module' : 'Quoi ?', type: 'texte', requis: true }, { k: 'jour', nom: type === 'voyage' ? 'Départ' : 'Date', type: 'jour', requis: true }, ...(type === 'examen' ? [{ k: 'chapitres', nom: 'Nombre de chapitres', type: 'nombre' as const, max: 99 }, { k: 'faits', nom: 'Déjà revus', type: 'nombre' as const, max: 99 }] : type === 'voyage' ? [{ k: 'fin', nom: 'Retour', type: 'jour' as const, requis: true }, { k: 'budget', nom: `Budget, en ${R().monnaie}`, type: 'montant' as const }] : [{ k: 'type', nom: 'Type', type: 'choix' as const, choix: types }])]}
    verifie={(v) => (v.fin && (v.fin as string) < (v.jour as string) ? ['fin', 'Le retour doit être après le départ'] : type === 'examen' && (v.faits as number) > (v.chapitres as number) ? ['faits', 'Il y a plus de chapitres revus que de chapitres'] : null)} garde={(v) => enregistrer('dates', { ...x, type: type as DateCle['type'], ...v } as DateCle)} />;
};
