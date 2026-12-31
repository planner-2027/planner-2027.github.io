import { useState } from 'preact/hooks';
import { Bouton, BoutonIcone, Carte, dire, Feuille, Ligne, Onglets, Page, Saisie, tenter, Vide } from '../composants/base';
import { Fiche } from '../composants/Fiche';
import { annuler, enregistrer, ensemble, nouvelId, supprimer, tous, un } from '../donnees/base';
import type { Liste, Menage, Moment } from '../donnees/types';
import { aujourdhui, dans, ecrire, long, majuscule, plus, semaine } from '../regles/dates';
import { PLATS } from '../regles/catalogue';
import { completerSemaine, courses, MOMENTS, platDe } from '../regles/repas';
import { FREQUENCES, resteMenage } from '../regles/suivis';
import { R } from './actions';

const cocherElement = (l: Liste, id: string) => tenter(() => enregistrer('listes', { ...l, elements: l.elements.map((e) => (e.id === id ? { ...e, fait: !e.fait } : e)) }));
const ajouterElement = (l: Partial<Liste> & { id: string }, noms: string[]) => enregistrer('listes', { ...l, elements: [...(l.elements ?? []), ...noms.map((nom) => ({ id: nouvelId(), nom, fait: false }))] });
const listeCourses = () => un('listes', 'courses') ?? { id: 'courses', nom: 'Courses', type: 'courses' as const, elements: [] as Liste['elements'] };

function Repas() {
  const [n, setN] = useState(0), [c, setC] = useState<[string, Moment] | null>(null), [perso, setPerso] = useState(false), j = aujourdhui(), jours = semaine(plus(j, 7 * n), R().premierJour), repas = tous('repas'), plats = tous('plats');
  const poser = (plat: string) => { if (!c) return; const id = c.join('|'); if (tenter(() => (plat ? enregistrer('repas', { id, jour: c[0], moment: c[1], plat }) : supprimer('repas', id)))) setC(null); };
  return <><div class="ranges"><BoutonIcone n="retour" nom="Semaine précédente" clic={() => setN(n - 1)} /><span class="q">{n === 0 ? 'Cette semaine' : `Semaine du ${ecrire(jours[0], { day: 'numeric', month: 'long' })}`}</span><BoutonIcone n="suite" nom="Semaine suivante" clic={() => setN(n + 1)} /></div>
    <div class="ranges"><Bouton clic={() => { const l = completerSemaine(jours.filter((x) => x >= j), repas); if (!l.length) return dire('Tout est déjà prévu'); ensemble(() => l.forEach((x) => enregistrer('repas', { ...x, id: `${x.jour}|${x.moment}` }))); dire(`${l.length} repas proposés`, annuler); }}>Planifier pour moi</Bouton>
      <Bouton sec clic={() => { const l = listeCourses(), x = courses(repas.filter((r) => jours.includes(r.jour) && r.jour >= j), plats, l.elements); if (!x.length) return dire('Rien de nouveau à acheter'); if (tenter(() => ajouterElement(l, x))) dire(`${x.length} article${x.length > 1 ? 's' : ''} dans tes courses`, annuler); }}>Remplir mes courses</Bouton></div>
    <div class="tuiles">{[...jours.filter((x) => x >= j), ...jours.filter((x) => x < j)].map((x) => <Carte key={x} titre={majuscule(x === j ? 'Aujourd\'hui' : ecrire(x, { weekday: 'long', day: 'numeric' }))} classe={x < j ? 'passe' : ''}>{MOMENTS.map(([m, nom]) => { const p = platDe(un('repas', `${x}|${m}`)?.plat, plats); return <button type="button" class="ligne" key={m} onClick={() => setC([x, m])}><span class="q moment">{nom}</span><span class="texte">{p?.nom ?? <span class="q">choisir</span>}</span></button>; })}</Carte>)}</div>
    {c && !perso && <Feuille titre={`${MOMENTS.find((m) => m[0] === c[1])![1]}, ${long(c[0])}`} ferme={() => setC(null)}><div class="choix">{[...plats, ...PLATS].filter((p) => p.moments.includes(c[1])).map((p) => <button type="button" class="ligne" key={p.id} onClick={() => poser(p.id)}><span class="texte">{p.nom}</span></button>)}</div><Bouton sec plein clic={() => setPerso(true)}>Ajouter mon plat</Bouton>{un('repas', c.join('|')) && <Bouton sec plein clic={() => poser('')}>Vider cette case</Bouton>}</Feuille>}
    {perso && c && <Fiche titre="Mon plat" ferme={() => setPerso(false)} valeurs={{}} champs={[{ k: 'nom', nom: 'Nom du plat', type: 'texte', requis: true }, { k: 'ingredients', nom: 'Ingrédients, séparés par des virgules', type: 'texte', exemple: 'Riz, saumon, citron' }]} garde={(v) => { const p = enregistrer('plats', { nom: String(v.nom), ingredients: String(v.ingredients), moments: c[1] === 'm' || c[1] === 's' ? 'ms' : c[1] }); poser(p.id); }} />}</>;
}
function Menages() {
  const [f, setF] = useState<Partial<Menage> | null>(null), j = aujourdhui(), l = tous('menage').map((x) => ({ x, r: resteMenage(x, j) })).sort((a, b) => a.r - b.r), faire = l.filter((x) => x.r <= 0), bon = l.filter((x) => x.r > 0);
  const cocher = (x: Menage, fait: boolean) => { if (tenter(() => enregistrer('menage', { ...x, dernier: fait ? j : '' }))) dire(fait ? 'C\'est fait, elle reviendra toute seule' : 'Remise à faire', annuler); };
  return <><div class="colonnes deux"><div><Carte titre="À faire">{faire.map(({ x, r }) => <Ligne key={x.id} nom={x.nom} fait={false} droite={r < 0 ? `depuis ${-r} jour${r < -1 ? 's' : ''}` : 'aujourd\'hui'} cocher={() => cocher(x, true)} ouvrir={() => setF(x)} />)}{!faire.length && <Vide>{l.length ? 'Tout brille.' : 'Chaque tâche revient toute seule quand il faut la refaire.'}</Vide>}</Carte></div><div>{bon.length > 0 && <Carte titre="C'est bon">{bon.map(({ x, r }) => <Ligne key={x.id} nom={x.nom} fait droite={dans(r)} cocher={() => cocher(x, false)} ouvrir={() => setF(x)} />)}</Carte>}</div></div><Bouton sec clic={() => setF({ freq: 'h' })}>Ajouter une tâche</Bouton>
    {f && <Fiche titre={f.id ? 'Ménage' : 'Nouvelle tâche de ménage'} ferme={() => setF(null)} valeurs={f as Record<string, unknown>} retire={f.id ? ['menage', f.id] : undefined} champs={[{ k: 'nom', nom: 'Quoi ?', type: 'texte', requis: true, exemple: 'Changer les draps' }, { k: 'freq', nom: 'Combien de fois ?', type: 'choix', choix: FREQUENCES }]} garde={(v) => enregistrer('menage', { ...f, ...v } as Menage)} />}</>;
}
function Listes() {
  const [f, setF] = useState<Liste | null>(null), c = listeCourses(), l = [c as Liste, ...tous('listes').filter((x) => x.id !== 'courses')];
  return <><Saisie label="Nouvelle liste" exemple="Nouvelle liste : idées cadeaux" ajoute={(nom) => enregistrer('listes', { nom })} /><div class="tuiles">{l.map((x) => { const faits = x.elements.filter((e) => e.fait).length; return <Carte key={x.id} titre={x.nom} droite={x.id === 'courses' ? undefined : <BoutonIcone n="reglage" nom={`Modifier ${x.nom}`} clic={() => setF(x)} />}>{x.elements.map((e) => <Ligne key={e.id} nom={e.nom} fait={e.fait} cocher={() => cocherElement(x, e.id)} />)}<Saisie label={`Ajouter à ${x.nom}`} exemple="Ajouter" ajoute={(n) => ajouterElement(x, n.split(',').map((y) => y.trim()).filter(Boolean))} />{faits > 0 && <Bouton sec clic={() => { enregistrer('listes', { ...x, elements: x.elements.filter((e) => !e.fait) }); dire(`${faits} retiré${faits > 1 ? 's' : ''}`, annuler); }}>Retirer ce qui est coché</Bouton>}</Carte>; })}</div>
    {f && <Fiche titre="Liste" ferme={() => setF(null)} valeurs={{ nom: f.nom }} retire={['listes', f.id]} champs={[{ k: 'nom', nom: 'Nom', type: 'texte', requis: true }]} garde={(v) => enregistrer('listes', { ...f, nom: String(v.nom) })} />}</>;
}
export default ({ vue }: { vue?: string }) => <Page titre="Maison" retour="vie"><Onglets l={[['vie/maison', 'Repas'], ['vie/maison/menage', 'Ménage'], ['vie/maison/listes', 'Listes']]} on={vue === 'menage' || vue === 'listes' ? `vie/maison/${vue}` : 'vie/maison'} />{vue === 'menage' ? <Menages /> : vue === 'listes' ? <Listes /> : <Repas />}</Page>;
