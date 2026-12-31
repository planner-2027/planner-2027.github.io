import { useState } from 'preact/hooks';
import { Bouton, Carte, Etiquettes, Ligne, Onglets, Page, Saisie, tenter, Vide } from '../composants/base';
import { Fiche } from '../composants/Fiche';
import { enregistrer, nouvelId, tous, un } from '../donnees/base';
import type { Habitude } from '../donnees/types';
import { aujourdhui, debutSemaine, enDate, lettre, long, minutes, semaine } from '../regles/dates';
import { serie, valeur } from '../regles/suivis';
import { cocherHabitude, poserSuivi, R, suivis } from './actions';

const VUES: [string, string][] = [['habitudes', 'Habitudes'], ['habitudes/routines', 'Routines']], ETAT = ['à faire', 'version légère', 'fait'];
function Liste() {
  const [f, setF] = useState<Partial<Habitude> | null>(null), j = aujourdhui(), v = suivis(), l = tous('habitudes').sort((a, b) => a.ordre - b.ordre), jours = semaine(j, R().premierJour);
  return <><div class="tuiles">{l.map((h) => { const s = serie(v, h.id, j); return <Carte key={h.id}><div class="entre"><button type="button" class="titre-ligne" onClick={() => setF(h)}>{h.nom}</button><span class="accent">{s > 1 ? `${s} jours de suite` : ETAT[valeur(v, h.id, j)]}</span></div>
    <div class="sept">{jours.map((x) => { const e = valeur(v, h.id, x); return <button type="button" key={x} disabled={x > j} class={`e${e} ${x === j ? 'auj' : ''}`} aria-label={`${h.nom}, ${long(x)} : ${ETAT[e]}`} onClick={() => tenter(() => cocherHabitude(h.id, x))}>{lettre(x)}</button>; })}</div>{h.leger && <p class="q">Version légère : {h.leger}</p>}</Carte>; })}</div>
    {!l.length && <Vide>Commence par une seule habitude, avec sa version pour les jours difficiles.</Vide>}<Bouton sec clic={() => setF({})}>Nouvelle habitude</Bouton>
    {f && <Fiche titre={f.id ? 'Habitude' : 'Nouvelle habitude'} valeurs={f as Record<string, unknown>} ferme={() => setF(null)} retire={f.id ? ['habitudes', f.id] : undefined} champs={[{ k: 'nom', nom: 'Quoi ?', type: 'texte', requis: true, exemple: 'Lire 10 pages' }, { k: 'leger', nom: 'Version légère, pour les jours difficiles', type: 'texte', exemple: 'Lire une page' }]} garde={(x) => enregistrer('habitudes', { ordre: Date.now(), ...f, ...x } as Habitude)} />}</>;
}
/** « Dimanche » se coche une fois par semaine, les autres chaque jour. */
function Routines() {
  const j = aujourdhui(), l = tous('routines').sort((a, b) => a.ordre - b.ordre), dim = enDate(j).getDay() === 0, proche = dim && un('routines', 'd') ? 'd' : [...l].filter((r) => r.id !== 'd').sort((a, b) => Math.abs(+a.heure.slice(0, 2) * 60 - minutes()) - Math.abs(+b.heure.slice(0, 2) * 60 - minutes()))[0]?.id ?? '';
  const [on, setOn] = useState(proche), [f, setF] = useState(false), r = un('routines', on) ?? l[0], v = suivis(), jour = r?.id === 'd' ? debutSemaine(j, 0) : j;
  if (!r) return <Carte titre="Aucune routine"><Bouton clic={() => tenter(() => enregistrer('routines', { nom: 'Matin', heure: '07:00' }))}>Créer ma routine du matin</Bouton></Carte>;
  const faites = r.etapes.filter((e) => valeur(v, e.id, jour)).length;
  return <><Etiquettes nom="Routine" l={l.map((x) => [x.id, x.nom])} v={r.id} change={setOn} /><Carte titre={r.nom} droite={<span class="accent">{faites} sur {r.etapes.length}</span>}>
    {r.etapes.map((e) => <Ligne key={e.id} nom={e.nom} fait={!!valeur(v, e.id, jour)} cocher={() => tenter(() => poserSuivi(e.id, jour, valeur(v, e.id, jour) ? 0 : 1))} retirer={() => enregistrer('routines', { ...r, etapes: r.etapes.filter((x) => x.id !== e.id) })} />)}{!r.etapes.length && <Vide>Deux ou trois gestes suffisent.</Vide>}
    <Saisie label="Nouvelle étape" exemple="Un grand verre d'eau" ajoute={(nom) => enregistrer('routines', { ...r, etapes: [...r.etapes, { id: nouvelId(), nom }] })} /></Carte><div class="ranges"><Bouton sec clic={() => setF(true)}>Modifier cette routine</Bouton><Bouton sec clic={() => tenter(() => setOn(enregistrer('routines', { nom: 'Ma routine', heure: '18:00', ordre: Date.now() }).id))}>Nouvelle routine</Bouton></div>
    {f && <Fiche titre="Routine" ferme={() => setF(false)} valeurs={r as unknown as Record<string, unknown>} retire={['routines', r.id]} champs={[{ k: 'nom', nom: 'Nom', type: 'texte', requis: true }, { k: 'heure', nom: 'Heure habituelle', type: 'heure' }]} garde={(x) => enregistrer('routines', { ...r, ...x })} />}</>;
}
export default ({ vue }: { vue?: string }) => <Page titre="Habitudes" sous={vue === 'routines' ? 'Un petit rituel à la fois.' : 'Un toucher : fait. Deux : version légère. Trois : effacé.'}><Onglets l={VUES} on={vue === 'routines' ? 'habitudes/routines' : 'habitudes'} />{vue === 'routines' ? <Routines /> : <Liste />}</Page>;
