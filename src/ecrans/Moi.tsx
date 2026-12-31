import { useEffect, useState } from 'preact/hooks';
import { aller, Bouton, BoutonIcone, Carte, dire, Icone, Lien, Page, tenter, useEcran } from '../composants/base';
import { donnerFichier } from '../donnees/appareil';
import { enregistrer, tous } from '../donnees/base';
import { dessiner } from '../donnees/story';
import type { Journal } from '../donnees/types';
import { aujourdhui, duree, ecrire, joursDuMois, lettre, long, majuscule, minutes, plus, semaine, versHeure, versMinutes } from '../regles/dates';
import { DOMAINES, HUMEURS, humeur } from '../regles/humeurs';
import { serie, valeur } from '../regles/suivis';
import { duJour, estFaite } from '../regles/taches';
import { journal, noter, R, regler, reporterTaches, suivis } from './actions';

export function MonHumeur({ jour }: { jour?: string }) {
  const j = jour ?? aujourdhui(), [h, setH] = useState(journal(j)?.humeur ?? ''), x = humeur(h), reste = duJour(tous('taches'), j).filter((t) => !t.rep && !estFaite(t, j));
  return <Page titre="Comment tu te sens ?" sous={jour ? majuscule(long(j)) : 'Aucune réponse n\'est mauvaise.'} retour={jour ? 'moi/annee' : ''}><div class="etroit"><div class="humeurs" role="group" aria-label="Humeur">{HUMEURS.map((e) => <button type="button" key={e.id} aria-pressed={h === e.id} style={`--c:${e.coul}`} onClick={() => setH(h === e.id ? '' : e.id)}><i />{e.nom}</button>)}</div>
    {x && <Carte classe="doux"><p>{x.mot || 'Ta perle du jour prend cette couleur.'}</p>{x.dure && !jour && reste.length > 1 && <Bouton sec clic={() => reporterTaches([...reste].sort((a, b) => b.prio - a.prio).slice(1).map((t) => t.id))}>Garder une seule tâche</Bouton>}</Carte>}
    <Bouton plein clic={() => { if (tenter(() => noter({ humeur: h }, j))) aller(jour ? 'moi/annee' : ''); }}>Enregistrer</Bouton></div></Page>;
}
export function Bilan() {
  const j = minutes() < 300 ? plus(aujourdhui(), -1) : aujourdhui(), b = journal(j), r = R(), s = b?.sommeil || 450, eau = b?.eau ?? 0, coucher = (versMinutes(r.reveil) - s + 1440) % 1440;
  const champ = (k: 'bien' | 'coince' | 'demain', nom: string, ex: string) => <div class="champ"><label for={k}>{nom}</label><textarea id={k} class="in" rows={2} maxLength={2000} placeholder={ex} value={b?.[k] ?? ''} onInput={(e) => { const v = e.currentTarget.value; tenter(() => noter({ [k]: v } as Partial<Journal>, j)); }} /></div>;
  return <Page titre="Bilan du soir" sous={majuscule(long(j))} retour="moi"><div class="colonnes deux"><div>{champ('bien', 'Ce qui s\'est bien passé', 'Une victoire, même petite')}{champ('coince', 'Ce qui a coincé', 'Sans te juger')}{champ('demain', 'Demain, je change', 'Un seul petit truc')}</div>
    <div><Carte titre="Sommeil" droite={<b class="accent">{duree(s)}</b>}><input type="range" min={240} max={660} step={15} value={s} aria-label="Durée de sommeil" aria-valuetext={duree(s)} onInput={(e) => { const v = +e.currentTarget.value; tenter(() => noter({ sommeil: v }, j)); }} /><p>Au lit à <b>{versHeure(coucher)}</b> pour te lever à <input class="in court" type="time" aria-label="Heure du réveil" value={r.reveil} onChange={(e) => { const v = e.currentTarget.value; if (v) tenter(() => regler({ reveil: v })); }} /></p></Carte>
      <Carte titre="Eau" droite={<b class="accent">{eau} sur {r.objectifEau}</b>}><div class="verres" aria-hidden="true">{Array.from({ length: r.objectifEau }, (_, i) => <i key={i} class={i < eau ? 'plein' : ''} />)}</div><div class="ranges"><BoutonIcone n="moins" nom="Un verre de moins" inactif={!eau} clic={() => tenter(() => noter({ eau: Math.max(0, eau - 1) }, j))} /><Bouton sec inactif={eau >= 20} clic={() => tenter(() => noter({ eau: eau + 1 }, j))}>Un verre de plus</Bouton></div></Carte></div></div><Bouton plein clic={() => { aller(''); dire('Bonne nuit'); }}>Terminer ma journée</Bouton></Page>;
}
export function Annee() {
  const large = useEcran('(min-width: 700px)'), j = aujourdhui(), [an, setAn] = useState(+j.slice(0, 4)), v = new Map(tous('journal').map((x) => [x.id, x.humeur])), compte = new Map<string, number>(); let n = 0;
  for (const [k, h] of v) if (h && k.startsWith(String(an))) { n++; compte.set(h, (compte.get(h) ?? 0) + 1); }
  return <Page titre={`${an} en perles`} sous={`${n} jour${n > 1 ? 's' : ''} colorié${n > 1 ? 's' : ''}. Touche une perle pour la changer.`} retour="moi" droite={<><BoutonIcone n="retour" nom="Année précédente" clic={() => setAn(an - 1)} /><BoutonIcone n="suite" nom="Année suivante" clic={() => setAn(an + 1)} /></>}><section class="carte annee">{Array.from({ length: 12 }, (_, i) => `${an}-${String(i + 1).padStart(2, '0')}`).map((m) => <div key={m}><b>{ecrire(m + '-01', { month: large ? 'short' : 'narrow' })}</b>{joursDuMois(m).map((x) => { const h = humeur(v.get(x) ?? ''); return <button type="button" key={x} disabled={x > j} class={x === j ? 'auj' : ''} style={h ? `--c:${h.coul}` : undefined} aria-label={`${long(x)} : ${h?.nom ?? 'pas noté'}`} onClick={() => aller(`moi/humeur/${x}`)} />; })}</div>)}</section>
    {n > 0 && <Carte titre="Tes couleurs">{[...compte].sort((a, b) => b[1] - a[1]).map(([k, c]) => { const h = humeur(k)!; return <div class="ligne" key={k}><i class="perle-s" style={`--c:${h.coul}`} /><span class="texte">{h.nom}</span><span class="q">{c} jour{c > 1 ? 's' : ''}</span></div>; })}</Carte>}</Page>;
}
export function Roue() {
  const r = R().roue, note = (k: string) => r[k] ?? 5, n = DOMAINES.length, bas = [...DOMAINES].sort((a, b) => note(a[0]) - note(b[0]))[0];
  const petale = (i: number, v: number) => { const a = (i / n) * 2 * Math.PI - Math.PI / 2, b = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2, R0 = 12 + v * 11.8, p = (t: number) => `${150 + R0 * Math.cos(t)} ${150 + R0 * Math.sin(t)}`; return `M150 150L${p(a + 0.03)}A${R0} ${R0} 0 0 1 ${p(b - 0.03)}Z`; };
  return <Page titre="Ma roue de vie" sous="Une fois par mois, sans te juger." retour="moi"><div class="colonnes deux"><div><section class="carte"><svg class="roue" viewBox="0 0 300 300" role="img" aria-label={DOMAINES.map((d) => `${d[1]} ${note(d[0])} sur 10`).join(', ')}>{DOMAINES.map((d, i) => <g key={d[0]}><path d={petale(i, 10)} class="fond" /><path d={petale(i, note(d[0]))} class={d === bas ? 'bas' : ''} /></g>)}</svg></section></div><div><section class="carte">{DOMAINES.map(([k, nom]) => <label class="glisse" key={k}><span class="entre"><span>{nom}</span><b>{note(k)}</b></span><input type="range" min={1} max={10} value={note(k)} onInput={(e) => { const v = +e.currentTarget.value; tenter(() => regler({ roue: { ...R().roue, [k]: v } })); }} /></label>)}</section></div></div>
    <Carte titre={`Un petit pas pour ${bas[1]}`}><p>{bas[2]}</p><Bouton clic={() => { if (tenter(() => enregistrer('taches', { nom: bas[2], jour: plus(aujourdhui(), 1), liste: R().listes[0] ?? '' }))) dire('Ajouté à demain'); }}>L'ajouter à demain</Bouton></Carte></Page>;
}
export function Story() {
  const j = aujourdhui(), [regles, setRegles] = useState(false), [f, setF] = useState<{ f: File; u: string } | null>(null), [e, setE] = useState(''), noteRegles = semaine(j, R().premierJour).some((x) => journal(x)?.humeur === 'r');
  useEffect(() => {
    let vivant = true, u = ''; const l = semaine(j, R().premierJour), p = l.filter((x) => x <= j), v = suivis(), hab = tous('habitudes'), t = tous('taches'), faites = p.reduce((n, x) => n + duJour(t, x).filter((y) => estFaite(y, x)).length, 0);
    dessiner({ prenom: R().prenom, fini: faites > 0, cases: [[faites, 'tâches faites'], [p.reduce((n, x) => n + hab.filter((h) => valeur(v, h.id, x)).length, 0), 'habitudes cochées'], [Math.max(0, ...hab.map((h) => serie(v, h.id, j))), 'jours de suite'], [p.reduce((n, x) => n + (journal(x)?.focus ?? 0), 0), 'sessions focus']], perles: l.map((x) => { const h = journal(x)?.humeur ?? ''; return { lettre: lettre(x), coul: h === 'r' && !regles ? null : humeur(h)?.coul ?? null }; }) }).then((x) => { if (!vivant) return; u = URL.createObjectURL(x); setF({ f: x, u }); }, (x) => setE((x as Error).message));
    return () => { vivant = false; if (u) URL.revokeObjectURL(u); };
  }, [regles]);
  const partage = f && navigator.canShare?.({ files: [f.f] });
  return <Page titre="Ma semaine en image" sous="Seulement des chiffres et des couleurs, rien de privé." retour="moi"><div class="etroit">{e ? <p class="erreur" role="alert">{e}</p> : f ? <img class="story" src={f.u} alt="Aperçu de ma semaine en image" /> : <p class="q centre">Je prépare ton image…</p>}{noteRegles && <label class="ligne haut"><span class="case"><input type="checkbox" checked={regles} onChange={() => setRegles(!regles)} /></span><span class="texte">Montrer la perle des règles</span></label>}
    {partage && <Bouton plein clic={() => void navigator.share({ files: [f.f] }).catch(() => null)}>Partager</Bouton>}<Bouton sec={!!partage} plein inactif={!f} clic={() => f && void donnerFichier(f.f)}>Enregistrer l'image</Bouton></div></Page>;
}
export default function Moi() {
  const h = humeur(journal()?.humeur ?? '');
  return <Page titre="Moi" sous={R().prenom || undefined} retour="vie"><div class="espaces">{([['humeur', 'coeur', 'Humeur', h?.nom ?? 'pas encore notée'], ['bilan', 'lune', 'Bilan du soir', 'une minute'], ['annee', 'etoile', 'Année en perles', 'une couleur par jour'], ['roue', 'cible', 'Roue de vie', 'une fois par mois']] as const).map(([r, i, n, t]) => <a key={r} class="carte" href={`#/moi/${r}`}><span class="accent"><Icone n={i} t={28} /></span><span><b>{n}</b><small class="q">{t}</small></span></a>)}</div>
    <div class="etroit gauche"><Lien vers="moi/image" nom="Ma semaine en image" /><Lien vers="vie/espaces" nom="Mes espaces" /><Lien vers="moi/sauvegarde" nom="Sauvegarde" /><Lien vers="moi/reglages" nom="Réglages" /></div></Page>;
}
