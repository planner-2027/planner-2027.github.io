/** Jour au format AAAA-MM-JJ, heure au format HH:MM. */
export type Jour = string;
export interface Element { id: string; maj: number; sup?: number }
export interface Etape { id: string; nom: string; fait: boolean }
export type Couleur = 't' | 'c' | 'm' | 'j' | 'v' | 'o';

export interface Tache extends Element { nom: string; jour: Jour; heure: string; rep: '' | 'j' | 's'; liste: string; prio: number; fait: boolean; faits: Record<Jour, boolean> }
export interface Bloc extends Element { nom: string; jour: Jour; debut: number; fin: number; coul: Couleur }
export interface Habitude extends Element { nom: string; leger: string; ordre: number }
/** Une case par jour : habitude (1 légère, 2 faite), étape de routine, prière, compteur de dhikr ou pages. */
export interface Suivi extends Element { cible: string; jour: Jour; valeur: number }
export interface Routine extends Element { nom: string; heure: string; etapes: { id: string; nom: string }[]; ordre: number }
export interface Journal extends Element { humeur: string; une: string; bien: string; coince: string; demain: string; sommeil: number; eau: number; focus: number }
export type TypeDate = 'rappel' | 'anniversaire' | 'examen' | 'voyage';
export interface DateCle extends Element { nom: string; jour: Jour; type: TypeDate; coul: Couleur; faits: number; chapitres: number; fin: Jour; budget: number; valise: Etape[]; etapes: Etape[] }
/** Montant entier, dans la plus petite unité de la monnaie. */
export interface Mouvement extends Element { nom: string; montant: number; categorie: string; sens: 'd' | 'r'; jour: Jour }
export interface Limite extends Element { montant: number }
export interface Liste extends Element { nom: string; type: 'libre' | 'courses'; elements: Etape[] }
export type Moment = 'p' | 'm' | 's' | 'g';
export interface Repas extends Element { jour: Jour; moment: Moment; plat: string }
export interface PlatPerso extends Element { nom: string; ingredients: string; moments: string }
export interface Menage extends Element { nom: string; piece: string; freq: 'j' | 'h' | 'm'; dernier: Jour }
export interface Projet extends Element { type: 'objectif' | 'contenu' | 'envie' | 'livre'; nom: string; raison: string; categorie: string; coul: Couleur; etat: number; note: number; montant: number; etapes: Etape[]; ordre: number }
export interface Vision extends Element { type: 'phrase' | 'dessin' | 'photo'; texte: string; dessin: string; coul: Couleur; ordre: number }
export interface Photo extends Element { image: string }
export type Espace = 'etudes' | 'maison' | 'argent' | 'projets' | 'inspiration' | 'foi';
export interface Reglages extends Element { prenom: string; pays: string; monnaie: string; ville: string; premierJour: 0 | 1; nuit: boolean; espaces: Espace[]; reveil: string; objectifEau: number; listes: string[]; roue: Record<string, number>; creeLe: number }

export interface Tables {
  reglages: Reglages; taches: Tache; blocs: Bloc; habitudes: Habitude; suivis: Suivi; routines: Routine; journal: Journal; dates: DateCle;
  mouvements: Mouvement; limites: Limite; listes: Liste; repas: Repas; plats: PlatPerso; menage: Menage; projets: Projet; vision: Vision; photos: Photo;
}
export type NomTable = keyof Tables;
export type Contenu = { [T in NomTable]: Tables[T][] };
