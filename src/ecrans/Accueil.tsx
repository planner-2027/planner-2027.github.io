import { useState } from 'preact/hooks';
import { aller, Bouton, Carte, Icone, Ligne, Lien, Page, tenter, useMinute, Vide } from '../composants/base';
import { FicheTache } from '../composants/fiches';
import { ANDROID, avisDu, avisVu, donnerFichier, INSTALLEE, installer, IOS, memo, peutInstaller, sauvegardeDue, sauvegardeFaite } from '../donnees/appareil';
import { tous } from '../donnees/base';
import { exporter } from '../donnees/sauvegarde';
import type { Tache } from '../donnees/types';
import { aujourdhui, dans, enDate, long, minutes, versHeure } from '../regles/dates';
import { humeur, PHRASES } from '../regles/humeurs';
import { valeur } from '../regles/suivis';
import { aVenir, duJour, enRetard, estFaite, maintenant } from '../regles/taches';
import { cocherHabitude, cocherTache, journal, R, reporterTaches, suivis } from './actions';

const alea = (x: number) => Math.abs(Math.sin(x * 12.9898 + 4.1) * 43758.5453) % 1;
function Ciel({ l, j }: { l: Tache[]; j: string }) {
  const x = l.slice(0, 12), n = x.length, f = x.filter((t) => estFaite(t, j)).length, p = x.map((_, i) => [n < 2 ? 250 : 190 + (i * 140) / (n - 1), 22 + alea(i + 2) * 42]);
  return <section class="ciel">{n > 0 && <svg viewBox="0 0 350 128" role="img" aria-label={`${f} étoiles allumées sur ${n}`} preserveAspectRatio="xMaxYMin meet">{n > 1 && <path d={'M' + p.map((a) => a.join(' ')).join('L')} />}{p.map(([a, b], i) => estFaite(x[i], j) ? <g key={x[i].id} class="allumee"><circle cx={a} cy={b} r="13" /><circle cx={a} cy={b} r="5" /></g> : <circle key={x[i].id} cx={a} cy={b} r="5" />)}</svg>}<div><p class="main">{PHRASES[enDate(j).getDate() % PHRASES.length]}</p><p class="q">{n ? `${f} étoile${f > 1 ? 's' : ''} allumée${f > 1 ? 's' : ''} sur ${n}` : 'Ajoute une chose, elle devient une étoile'}</p></div></section>;
}
/** Une seule carte de rappel à la fois. */
function Rappel() {
  const [, redessine] = useState(0), r = R(), fini = (f: () => void) => { f(); redessine(Date.now()); };
  const carte = (titre: string, texte: string, nom: string, clic: () => void, plusTard: () => void) => <Carte titre={titre} classe="rappel"><p>{texte}</p><div class="ranges"><Bouton clic={clic}>{nom}</Bouton><Bouton sec clic={() => fini(plusTard)}>Plus tard</Bouton></div></Carte>;
  const sauver = async () => { if (await donnerFichier(exporter())) fini(sauvegardeFaite); };
  if (!INSTALLEE && (IOS || ANDROID) && memo('installe') !== '1') return IOS ? carte('Ton planner est seulement dans Safari', 'Safari peut l\'effacer après quelques jours sans visite. Sauvegarde, installe l\'appli, puis choisis « J\'ai déjà une sauvegarde ».', 'Comment faire', () => aller('moi/installer'), () => memo('installe', 1)) : carte('Garde ton planner comme une appli', 'Il s\'ouvrira depuis une icône, même sans internet.', 'Installer', () => (peutInstaller() ? void installer().then(() => fini(() => memo('installe', 1))) : aller('moi/installer')), () => memo('installe', 1));
  if (sauvegardeDue(r.creeLe)) return carte('Mets ton planner à l\'abri', 'Garde une copie dans tes fichiers, photos comprises, au cas où tu perds ton téléphone.', 'Sauvegarder', () => void sauver(), sauvegardeFaite);
  if (avisDu(r.creeLe)) return carte('Ton avis compte', 'Quelques questions anonymes pour améliorer le planner. Une minute, pas plus.', 'Donner mon avis', () => aller('moi/avis'), () => avisVu(r.creeLe));
  return null;
}
export default function Accueil() {
  useMinute();
  const [fiche, setFiche] = useState<Tache | null>(null), j = aujourdhui(), m = minutes(), r = R(), taches = tous('taches'), l = duJour(taches, j), un = maintenant(taches, j, m), suite = l.filter((x) => x.id !== un?.id && !estFaite(x, j)), faites = l.filter((x) => estFaite(x, j)), retard = enRetard(taches, j);
  const h = humeur(journal(j)?.humeur ?? ''), v = suivis(), hab = tous('habitudes').sort((a, b) => a.ordre - b.ordre), blocs = tous('blocs').filter((b) => b.jour === j && b.fin > m).sort((a, b) => a.debut - b.debut), dates = aVenir(tous('dates'), j).filter((d) => d.dans <= 14).slice(0, 3), tot = l.length > 0 && !un;
  return <Page titre={`${m < 300 || m > 1050 ? 'Bonsoir' : 'Bonjour'}${r.prenom ? ', ' + r.prenom : ''}`} sous={long(j)} droite={<a class="rond perle" href="#/moi/humeur" aria-label={h ? `Humeur du jour : ${h.nom}. Changer` : 'Noter mon humeur'}><i style={`--c:${h?.coul ?? 'transparent'}`} class={h ? '' : 'vide'} /></a>}>
    <div class="colonnes"><div>
      <Ciel l={l} j={j} />
      {h?.dure && <Carte classe="doux"><p>{h.mot}</p>{suite.length > 0 && <Bouton sec clic={() => reporterTaches(suite.filter((x) => !x.rep).map((x) => x.id))}>Garder une seule tâche</Bouton>}</Carte>}
      {un ? <section class="carte forte"><div class="entre"><span>Maintenant</span><span>{un.heure || '25 min'}</span></div><button type="button" class="gros" onClick={() => setFiche(un)}>{un.nom}</button><div class="ranges"><a class="bt" href={`#/minuteur/${un.id}`}>Commencer</a><Bouton sec clic={() => tenter(() => cocherTache(un, j))}>C'est fait</Bouton></div></section>
        : <Carte titre={tot ? 'Tout est fait' : 'Rien de prévu'}><p class="q">{tot ? 'Le ciel est allumé. Repose-toi, c\'est mérité.' : 'Une chose, même petite ?'}</p><a class="bt sec" href="#/ajouter">Ajouter</a></Carte>}
      {hab.length > 0 && <section><div class="entre"><h2>Mes habitudes</h2><a class="voir" href="#/habitudes">Tout voir</a></div><div class="puces">{hab.slice(0, 6).map((x) => { const s = valeur(v, x.id, j); return <button type="button" key={x.id} class={`puce e${s}`} aria-label={`${x.nom} : ${['à faire', 'version légère faite', 'fait'][s]}`} onClick={() => tenter(() => cocherHabitude(x.id, j))}><span>{x.nom}</span><small>{['à faire', 'légère', 'fait'][s]}</small></button>; })}</div></section>}
    </div><div>
      <Carte titre="Ensuite" droite={<a class="voir" href="#/planning">Tout voir</a>}>{suite.slice(0, 5).map((x) => <Ligne key={x.id} nom={x.nom} fait={false} droite={x.heure} cocher={() => tenter(() => cocherTache(x, j))} ouvrir={() => setFiche(x)} />)}{faites.slice(0, 3).map((x) => <Ligne key={x.id} nom={x.nom} fait droite={x.heure} cocher={() => tenter(() => cocherTache(x, j))} ouvrir={() => setFiche(x)} />)}{!suite.length && !faites.length && <Vide>Rien d'autre aujourd'hui.</Vide>}{retard.length > 0 && <Bouton sec clic={() => aller('planning')}>{retard.length} chose{retard.length > 1 ? 's' : ''} d'avant à ranger</Bouton>}</Carte>
      <Rappel />
    </div><div>
      {blocs.length > 0 && <Carte titre="Ma journée">{blocs.slice(0, 5).map((b) => <div class="ligne" key={b.id}><span class="texte">{b.nom}</span><span class="q">{b.debut <= m ? 'en cours' : versHeure(b.debut)}</span></div>)}</Carte>}
      {dates.length > 0 && <Carte titre="À venir">{dates.map((d) => <div class="ligne" key={d.d.id}><span class="texte">{d.d.nom}</span><span class="q">{dans(d.dans)}</span></div>)}</Carte>}
      {m >= 1140 && <Lien vers="moi/bilan" nom="Mon bilan du soir" droite="une minute" icone="lune" />}
    </div></div>
    {fiche && <FicheTache x={fiche} jour={j} ferme={() => setFiche(null)} />}
  </Page>;
}
export const Chargement = () => <main class="page" aria-busy="true"><p class="q centre"><Icone n="etoile" /> Un instant…</p></main>;
