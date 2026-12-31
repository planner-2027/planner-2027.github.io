import { Bouton, Icone, Lien, Page, aller, tenter } from '../composants/base';
import { tous } from '../donnees/base';
import type { Espace } from '../donnees/types';
import { afficher, bilanDuMois } from '../regles/argent';
import { aujourdhui, dans, majuscule } from '../regles/dates';
import { ESPACES } from '../regles/profils';
import { resteMenage } from '../regles/suivis';
import { aVenir } from '../regles/taches';
import { R, regler } from './actions';
/** Une seule information utile par espace. */
function resume(e: Espace): string {
  const j = aujourdhui();
  if (e === 'etudes') { const x = aVenir(tous('dates').filter((d) => d.type === 'examen'), j)[0]; return x ? `Examen ${dans(x.dans)}` : 'Aucun examen noté'; }
  if (e === 'maison') { const n = tous('menage').filter((x) => resteMenage(x, j) <= 0).length; return n ? `${n} chose${n > 1 ? 's' : ''} à faire` : 'Repas, ménage, listes'; }
  if (e === 'argent') { const b = bilanDuMois(tous('mouvements'), j.slice(0, 7), j); return b.recu ? `${afficher(b.reste, R().monnaie)} restants` : `${afficher(b.depense, R().monnaie)} dépensés`; }
  if (e === 'projets') { const n = tous('projets').filter((p) => p.type === 'objectif').length; return n ? `${n} objectif${n > 1 ? 's' : ''}` : 'Objectifs et contenu'; }
  return majuscule(ESPACES[e].contient);
}
export function Espaces() {
  const l = R().espaces;
  return <Page titre="Mes espaces" sous="Allume ceux qui te servent. Rien n'est effacé quand tu en éteins un." retour="vie"><div class="etroit">{(Object.keys(ESPACES) as Espace[]).map((e) => <label class="ligne haut" key={e}><span class="case"><input type="checkbox" checked={l.includes(e)} onChange={() => tenter(() => regler({ espaces: l.includes(e) ? l.filter((x) => x !== e) : [...l, e] }))} /></span><span class="texte">{ESPACES[e].nom}</span><span class="q">{ESPACES[e].contient}</span></label>)}<Bouton plein clic={() => aller('vie')}>Terminé</Bouton></div></Page>;
}
export default function Vie() {
  const l = (Object.keys(ESPACES) as Espace[]).filter((e) => R().espaces.includes(e));
  return <Page titre="Ma vie" sous="Seulement ce qui te sert"><div class="espaces">{l.map((e) => <a key={e} href={`#/vie/${e}`} class="carte"><span class="accent"><Icone n={ESPACES[e].icone} t={28} /></span><span><b>{ESPACES[e].nom}</b><small class="q">{resume(e)}</small></span></a>)}</div>
    <div class="etroit gauche"><Lien vers="moi" nom="Moi : humeur, bilan, année" icone="coeur" /><a class="bt sec" href="#/vie/espaces">Ajouter un espace</a></div></Page>;
}
