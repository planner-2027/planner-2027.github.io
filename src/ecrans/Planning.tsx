import { useState } from 'preact/hooks';
import { Bouton, BoutonIcone, Carte, Etiquettes, Feuille, Ligne, Onglets, Page, Saisie, tenter, useEcran, useMinute, Vide } from '../composants/base';
import { FicheBloc, FicheDate, FicheTache } from '../composants/fiches';
import { enregistrer, tous } from '../donnees/base';
import type { Bloc, DateCle, Tache } from '../donnees/types';
import { aujourdhui, dans, debutSemaine, ecrire, enDate, joursDuMois, lettre, long, majuscule, minutes, plus, plusMois, semaine, versHeure } from '../regles/dates';
import { humeur, teinte } from '../regles/humeurs';
import { comprendre } from '../regles/phrases';
import { aVenir, datesDuJour, duJour, enRetard, estFaite } from '../regles/taches';
import { cocherTache, journal, R, reporterTaches } from './actions';

const VUES: [string, string][] = [['planning', 'Tâches'], ['planning/semaine', 'Semaine'], ['planning/mois', 'Mois']];
const DEBUT = 360, PX = 0.9;
const Nav = ({ avant, retour, apres }: { avant: () => void; retour: () => void; apres: () => void }) => <><BoutonIcone n="retour" nom="Précédent" clic={avant} /><Bouton sec clic={retour}>Aujourd'hui</Bouton><BoutonIcone n="suite" nom="Suivant" clic={apres} /></>;
function Ruban({ j, set }: { j: string; set: (j: string) => void }) { const a = aujourdhui(); return <div class="ruban" role="group" aria-label="Jour">{semaine(j, R().premierJour).map((x) => <button type="button" key={x} aria-pressed={x === j} aria-label={long(x)} class={x === a ? 'auj' : ''} onClick={() => set(x)}><small>{lettre(x)}</small>{+x.slice(8)}</button>)}</div>; }

function Taches({ j, set }: { j: string; set: (j: string) => void }) {
  const [f, setF] = useState<Partial<Tache> | null>(null), [liste, setListe] = useState(''), a = aujourdhui(), t = tous('taches').filter((x) => !liste || x.liste === liste), l = duJour(t, j), retard = enRetard(t, a), noms = [...new Set([...R().listes, ...tous('taches').map((x) => x.liste)])].filter(Boolean);
  return <><Ruban j={j} set={set} />{noms.length > 1 && <Etiquettes nom="Liste" l={[['', 'Toutes'], ...noms.map((n): [string, string] => [n, n])]} v={liste} change={setListe} />}
    <div class="colonnes deux"><div><Carte titre={majuscule(j === a ? 'Aujourd\'hui' : long(j))}>{l.map((x) => <Ligne key={x.id} nom={x.nom} fait={estFaite(x, j)} droite={[x.prio === 2 ? 'prioritaire' : '', x.heure].filter(Boolean).join(', ')} cocher={() => tenter(() => cocherTache(x, j))} ouvrir={() => setF(x)} />)}{!l.length && <Vide>Rien ce jour-là. Une chose, même petite ?</Vide>}
      <Saisie label="Nouvelle tâche" exemple="14 h dentiste" ajoute={(x) => { const p = comprendre(x, a, R().monnaie), autre = p.jour !== a; enregistrer('taches', { nom: p.type === 'tache' ? p.nom : x, jour: autre ? p.jour : j, heure: p.heure, liste: liste || R().listes[0] || '' }); if (autre) set(p.jour); }} /></Carte></div>
      <div>{retard.length > 0 && <Carte titre="Avant aujourd'hui">{retard.slice(0, 20).map((x) => <Ligne key={x.id} nom={x.nom} fait={false} droite={dans(-Math.round((+enDate(a) - +enDate(x.jour)) / 864e5))} cocher={() => tenter(() => cocherTache(x, x.jour))} ouvrir={() => setF(x)} />)}<Bouton sec clic={() => reporterTaches(retard.map((x) => x.id))}>Tout mettre à demain</Bouton></Carte>}</div></div>
    {f && <FicheTache x={f} jour={j} ferme={() => setF(null)} />}</>;
}
/** Place côte à côte les blocs qui se chevauchent. */
function colonnes(l: Bloc[]): (Bloc & { col: number; sur: number })[] {
  const r: (Bloc & { col: number; sur: number })[] = []; let groupe: typeof r = [], fin = 0;
  const clore = () => { const n = Math.max(0, ...groupe.map((x) => x.col)) + 1; groupe.forEach((x) => { x.sur = n; }); groupe = []; };
  for (const b of [...l].sort((x, y) => x.debut - y.debut)) { if (b.debut >= fin) clore(); let col = 0; while (groupe.some((g) => g.col === col && g.fin > b.debut)) col++; const x = { ...b, col, sur: 1 }; groupe.push(x); r.push(x); fin = Math.max(fin, b.fin); }
  clore(); return r;
}
function Semaine({ j, set }: { j: string; set: (j: string) => void }) {
  useMinute();
  const large = useEcran('(min-width: 900px)'), [f, setF] = useState<(Partial<Bloc> & { jour: string }) | null>(null), jours = large ? semaine(j, R().premierJour) : [j], blocs = tous('blocs'), a = aujourdhui(), m = minutes(), tot = Math.min(DEBUT, ...blocs.filter((b) => jours.includes(b.jour)).map((b) => Math.floor(b.debut / 60) * 60)), heures = Array.from({ length: (1440 - tot) / 60 }, (_, i) => tot + i * 60);
  return <>{!large && <Ruban j={j} set={set} />}<div class="ranges"><Bouton sec clic={() => setF({ jour: j })}>Ajouter un bloc</Bouton><span class="q">ou touche une heure vide</span></div><section class="carte agenda" style={`--h:${(1440 - tot) * PX}px;--n:${jours.length}`}>{large && <div class="jours"><span />{jours.map((x) => <button type="button" key={x} class={x === a ? 'auj' : ''} onClick={() => setF({ jour: x })} aria-label={`Ajouter un bloc, ${long(x)}`}>{ecrire(x, { weekday: 'short' })} <b>{+x.slice(8)}</b></button>)}</div>}
    <div class="grille"><div class="heures" aria-hidden="true">{heures.map((h) => <span key={h} style={`top:${(h - tot) * PX}px`}>{h / 60} h</span>)}</div>{jours.map((x) => <div class="jour" key={x} onClick={(e) => { if (e.target !== e.currentTarget) return; const h = tot + Math.floor(e.offsetY / PX / 30) * 30; setF({ jour: x, debut: Math.min(1410, h), fin: Math.min(1440, h + 60) }); }}>
      {colonnes(blocs.filter((b) => b.jour === x)).map((b) => <button type="button" class="bloc" key={b.id} style={`--c:${teinte(b.coul)};top:${(b.debut - tot) * PX}px;height:${Math.max(24, (b.fin - b.debut) * PX - 2)}px;left:${(b.col * 100) / b.sur}%;width:calc(${100 / b.sur}% - 4px)`} onClick={() => setF(b)}><b>{b.nom}</b><small>{versHeure(b.debut)} - {versHeure(b.fin)}</small></button>)}{x === a && m >= tot && <i class="ici" style={`top:${(m - tot) * PX}px`} />}</div>)}</div></section>
    {f && <FicheBloc x={f} ferme={() => setF(null)} />}</>;
}
function Mois({ m }: { m: string }) {
  const [jour, setJour] = useState(''), [f, setF] = useState<Partial<DateCle> | null>(null), a = aujourdhui(), dates = tous('dates'), taches = tous('taches'), l = joursDuMois(m), vide = (enDate(l[0]).getDay() - R().premierJour + 7) % 7, suite = aVenir(dates, a).slice(0, 12), detail = jour ? { d: datesDuJour(dates, jour), t: duJour(taches, jour) } : null;
  return <><div class="colonnes deux"><div><section class="carte mois"><div class="cases">{semaine(l[0], R().premierJour).map((x) => <span class="q" key={x}>{lettre(x)}</span>)}{Array.from({ length: vide }, (_, i) => <span key={i} />)}{l.map((x) => { const d = datesDuJour(dates, x), t = duJour(taches, x).filter((y) => !y.rep).length, h = humeur(journal(x)?.humeur ?? ''); return <button type="button" key={x} class={x === a ? 'auj' : ''} onClick={() => setJour(x)} aria-label={`${long(x)}${d.length ? ', ' + d.map((y) => y.nom).join(', ') : ''}${t ? `, ${t} tâche${t > 1 ? 's' : ''}` : ''}${h ? `, humeur ${h.nom}` : ''}`}><span>{+x.slice(8)}{h && <i style={`--c:${h.coul}`} />}</span>{d.length > 0 && <em>{d[0].nom}</em>}{!d.length && t > 0 && <small>{t}</small>}</button>; })}</div></section></div>
    <div><Carte titre="À venir" droite={<BoutonIcone n="plus" nom="Ajouter une date" clic={() => setF({ jour: a })} />}>{suite.map((x) => <button type="button" class="ligne" key={x.d.id} onClick={() => setF(x.d)}><span class="texte">{x.d.nom}</span><span class="q">{dans(x.dans)}</span></button>)}{!suite.length && <Vide>Rappels, anniversaires et examens apparaîtront ici.</Vide>}</Carte></div></div>
    {jour && detail && !f && <Feuille titre={majuscule(long(jour))} ferme={() => setJour('')}>{detail.d.map((x) => <button type="button" class="ligne" key={x.id} onClick={() => setF(x)}><span class="texte">{x.nom}</span><span class="q">{x.type}</span></button>)}{detail.t.map((x) => <Ligne key={x.id} nom={x.nom} fait={estFaite(x, jour)} droite={x.heure} cocher={() => tenter(() => cocherTache(x, jour))} />)}{!detail.d.length && !detail.t.length && <Vide>Rien ce jour-là.</Vide>}<Saisie label="Nouvelle tâche" ajoute={(t) => enregistrer('taches', { nom: t, jour, liste: R().listes[0] ?? '' })} /><Bouton sec plein clic={() => setF({ jour })}>Ajouter une date ou un examen</Bouton></Feuille>}
    {f && <DateOuExamen f={f} ferme={() => setF(null)} />}</>;
}
/** Une date neuve demande d'abord son type, car un examen a d'autres champs. */
function DateOuExamen({ f, ferme }: { f: Partial<DateCle>; ferme: () => void }) {
  const [t, setT] = useState<DateCle['type'] | ''>(f.type ?? '');
  if (t) return <FicheDate x={{ ...f, type: t }} ferme={ferme} types={t === 'examen' ? undefined : [['rappel', 'Rappel'], ['anniversaire', 'Anniversaire, chaque année']]} />;
  return <Feuille titre="C'est quoi ?" ferme={ferme}><Bouton sec plein clic={() => setT('rappel')}>Un rappel</Bouton><Bouton sec plein clic={() => setT('anniversaire')}>Un anniversaire</Bouton><Bouton sec plein clic={() => setT('examen')}>Un examen</Bouton></Feuille>;
}
export default function Planning({ vue }: { vue?: string }) {
  const [j, set] = useState(aujourdhui), m = j.slice(0, 7), v = vue === 'semaine' || vue === 'mois' ? vue : '', pas = (n: number) => set(v === 'mois' ? plusMois(m, n) + '-01' : plus(j, 7 * n)), d = debutSemaine(j, R().premierJour);
  return <Page titre="Planning" sous={v === 'mois' ? majuscule(ecrire(j, { month: 'long', year: 'numeric' })) : `Du ${ecrire(d, { day: 'numeric', month: 'long' })} au ${ecrire(plus(d, 6), { day: 'numeric', month: 'long' })}`} droite={<Nav avant={() => pas(-1)} apres={() => pas(1)} retour={() => set(aujourdhui())} />}>
    <Onglets l={VUES} on={v ? `planning/${v}` : 'planning'} />{v === 'semaine' ? <Semaine j={j} set={set} /> : v === 'mois' ? <Mois m={m} /> : <Taches j={j} set={set} />}</Page>;
}
