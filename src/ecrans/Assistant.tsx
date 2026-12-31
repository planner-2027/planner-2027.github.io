import { useEffect, useRef, useState } from 'preact/hooks';
import { aller, Bouton, dire, Page, Saisie, tenter } from '../composants/base';
import { annuler, enregistrer, ensemble } from '../donnees/base';
import { langueDe, type Langue } from '../regles/phrases';
import { repondre, sujet, type Action, type Reponse, type Sujet } from '../regles/robot';
import { contexte, ranger, reporterTaches } from './actions';
interface Bulle { moi?: string; r?: Reponse; fait?: string }
/** La conversation reste le temps de la visite. Elle n'est ni enregistrée, ni envoyée. */
let memoire: Bulle[] = [], langue: Langue = /^en/i.test(navigator.language) ? 'en' : 'fr';
const RAPIDES: [Sujet, string, string][] = [['quoi', 'Je fais quoi ?', 'What should I do?'], ['demain', 'Planifie demain', 'Plan tomorrow'], ['alleger', 'Allège ma journée', 'Lighten my day'], ['chiffres', 'Mes chiffres', 'My numbers'], ['faible', 'Mon point faible', 'My weak spot'], ['aide', 'Aide', 'Help']];
export default function Assistant() {
  const [l, setL] = useState<Bulle[]>(() => (memoire.length ? memoire : [{ r: sujet('bonjour', contexte(), langue) }])), bas = useRef<HTMLDivElement>(null), en = langue === 'en';
  const mettre = (...b: Bulle[]) => { memoire = [...l, ...b].slice(-30); setL(memoire); };
  useEffect(() => { if (l.length > 1) bas.current?.scrollIntoView({ block: 'nearest' }); }, [l]);
  const recevoir = (moi: string, r: Reponse) => { let fait: string | undefined; if (r.ranger) { const p = r.ranger; if (!tenter(() => { fait = ranger(p); })) return; } mettre({ moi }, { r, fait }); };
  const agir = (a: Action, nom: string) => {
    if (a.type === 'aller') return aller(a.route);
    if (a.type === 'demander') return recevoir(nom, sujet(a.sujet, contexte(), langue));
    if (a.type === 'ranger') return recevoir(nom, { textes: [en ? 'Done.' : 'C\'est noté.'], ranger: a.proposition });
    if (a.type === 'reporter') return reporterTaches(a.ids);
    ensemble(() => a.blocs.forEach((b) => enregistrer('blocs', { nom: b.nom, debut: b.debut, fin: b.fin, jour: contexte().demain, coul: 'v' }))); dire(en ? 'Added to your week' : 'Ajouté à ta semaine', annuler);
  };
  return <Page titre="Assistant" sous="Un petit robot, en français ou en anglais. Rien n'est envoyé ailleurs." retour="ajouter"><div class="etroit robot">
    <div class="fil" aria-live="polite">{l.map((b, i) => b.moi !== undefined ? <p class="bulle moi" key={i}>{b.moi}</p> : <div class="bulle" key={i}>{b.r!.textes.map((t) => <p key={t}>{t}</p>)}{b.fait && <p><b>{b.fait}.</b></p>}{b.r!.lignes?.map(([a, c]) => <div class="ligne" key={a + c}><span class="texte">{a}</span><span class="q">{c}</span></div>)}{i === l.length - 1 && <div class="ranges">{b.fait && <Bouton sec clic={() => { annuler(); mettre({ r: { textes: [en ? 'Undone.' : 'C\'est annulé.'] } }); }}>{en ? 'Undo' : 'Annuler'}</Bouton>}{b.r!.boutons?.map((x) => <Bouton key={x.nom} clic={() => agir(x.action, x.nom)}>{x.nom}</Bouton>)}</div>}</div>)}<div ref={bas} /></div>
    <div class="tags">{RAPIDES.map(([k, f, e]) => <button type="button" class="tag" key={k} onClick={() => recevoir(en ? e : f, sujet(k, contexte(), langue))}>{en ? e : f}</button>)}</div>
    <Saisie label="Ton message" exemple="Écris-moi, write to me" bouton={en ? 'Send' : 'Envoyer'} ajoute={(t) => { langue = langueDe(t, langue); recevoir(t, repondre(t, contexte(), langue)); }} /></div></Page>;
}
