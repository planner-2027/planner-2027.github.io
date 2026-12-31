import type { Espace } from '../donnees/types';
import { VILLES } from './villes';
export interface Profil { nom: string; espace: Espace; habitude: [string, string]; liste: string; idees: string[] }
export const PROFILS: Record<string, Profil> = {
  etu: { nom: 'Étudiante', espace: 'etudes', habitude: ['Réviser 1 heure', 'Relire une seule fiche'], liste: 'Études', idees: ['Relire une fiche', 'Ranger mon bureau', 'Marcher 10 minutes'] },
  trav: { nom: 'Je travaille', espace: 'argent', habitude: ['Bouger 30 minutes', '5 minutes d\'étirements'], liste: 'Travail', idees: ['Répondre à un seul mail', 'Préparer mon déjeuner', 'Marcher 10 minutes'] },
  mam: { nom: 'Maman', espace: 'maison', habitude: ['10 minutes rien que pour moi', 'Un thé au calme'], liste: 'Famille', idees: ['Choisir le dîner de demain', '10 minutes au calme', 'Appeler le pédiatre'] },
  crea: { nom: 'Créatrice', espace: 'projets', habitude: ['Créer 30 minutes', 'Noter une seule idée'], liste: 'Contenu', idees: ['Noter une idée de vidéo', 'Trier 10 photos', 'Répondre à un commentaire'] },
  tout: { nom: 'Un peu de tout', espace: 'maison', habitude: ['Lire 10 pages', 'Lire 1 page'], liste: 'Projets', idees: ['Ranger un tiroir', 'Marcher 10 minutes', 'Appeler une amie'] },
};
/** nom, monnaie, ville, premier jour de la semaine (0 dimanche, 1 lundi) */
export const PAYS: Record<string, [string, string, string, 0 | 1]> = {
  dz: ['Algérie', 'DA', 'Alger', 0], ma: ['Maroc', 'DH', 'Casablanca', 1], tn: ['Tunisie', 'DT', 'Tunis', 1], fr: ['France', '€', 'Paris', 1], be: ['Belgique', '€', 'Bruxelles', 1],
  ch: ['Suisse', 'CHF', 'Genève', 1], ca: ['Canada', '$', 'Montréal', 0], sn: ['Sénégal', 'FCFA', 'Dakar', 1], ci: ['Côte d\'Ivoire', 'FCFA', 'Abidjan', 1], xx: ['Autre pays', '€', 'Paris', 1],
};
/** Devine le pays avec le fuseau du téléphone, sans rien envoyer. */
export function paysProbable(fuseau: string): string {
  return Object.keys(PAYS).find((k) => k !== 'xx' && VILLES[PAYS[k][2]]?.[2] === fuseau) ?? (/^America\/(Montreal|Vancouver|Edmonton|Winnipeg|Halifax|Moncton)/.test(fuseau) ? 'ca' : 'xx');
}
/** Nom, contenu, écrans */
export const ESPACES: Record<Espace, { nom: string; contient: string; icone: string }> = {
  etudes: { nom: 'Études', contient: 'révisions, minuteur', icone: 'livre' }, maison: { nom: 'Maison', contient: 'repas, ménage, listes', icone: 'maison' }, argent: { nom: 'Argent', contient: 'budget, envies', icone: 'argent' },
  projets: { nom: 'Projets', contient: 'objectifs, contenu', icone: 'cible' }, inspiration: { nom: 'Inspiration', contient: 'vision, livres, voyages', icone: 'etoile' }, foi: { nom: 'Ma foi', contient: 'prières, Coran', icone: 'lune' },
};
