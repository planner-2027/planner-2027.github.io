import { useState } from 'preact/hooks';
import { Bouton, BoutonIcone, Carte, Etiquettes, Page, tenter, useMinute } from '../composants/base';
import { aujourdhui, duree, enDate, plus, versHeure } from '../regles/dates';
import { INVOCATIONS } from '../regles/catalogue';
import { heureLocale, horaires, PRIERES } from '../regles/prieres';
import { valeur } from '../regles/suivis';
import { VILLES } from '../regles/villes';
import { tous } from '../donnees/base';
import { journal, poserSuivi, R, regler, suivis } from './actions';
const DHIKR: [string, string][] = [['s', 'Subhan Allah'], ['h', 'Al hamdulillah'], ['a', 'Allahu akbar']];
export default function Foi() {
  useMinute();
  const [d, setD] = useState('s'), j = aujourdhui(), ville = R().ville, h = horaires(j, ville), m = heureLocale(ville), i = h.findIndex((x) => x > m), prochaine = i < 0 ? 0 : i, heure = i < 0 ? horaires(plus(j, 1), ville)[0] : h[i], v = suivis(), pause = journal(j)?.humeur === 'r', inv = INVOCATIONS[enDate(j).getDate() % INVOCATIONS.length], n = valeur(v, `dhikr:${d}`, j), pages = valeur(v, 'coran', j), total = tous('suivis').filter((x) => x.cible === 'coran').reduce((a, x) => a + x.valeur, 0);
  return <Page titre="Ma foi" sous="Horaires calculés, à quelques minutes près. Vérifie avec ta mosquée." retour="vie" droite={<select class="in court" aria-label="Ville" value={ville} onChange={(e) => tenter(() => regler({ ville: e.currentTarget.value }))}>{Object.keys(VILLES).map((x) => <option key={x}>{x}</option>)}</select>}><div class="colonnes"><div>
    <Carte titre={`${PRIERES[prochaine][1]} à ${versHeure(heure)}`} droite={<span class="q">dans {duree((heure - m + 1440) % 1440)}</span>}>{pause && <p>Tu as noté tes règles aujourd'hui : les prières sont en pause, rien ne compte comme manqué. L'invocation et le dhikr restent là si tu veux.</p>}{PRIERES.map(([k, nom], x) => { const fait = !!valeur(v, `priere:${k}`, j); return <label class={`ligne ${fait ? 'fait' : ''}`} key={k}><span class="case"><input type="checkbox" disabled={pause} checked={fait} onChange={() => tenter(() => poserSuivi(`priere:${k}`, j, fait ? 0 : 1))} /></span><span class="texte">{nom}</span><span class="q">{versHeure(h[x])}</span></label>; })}</Carte></div>
    <div><Carte titre="Invocation du jour"><p class="arabe" lang="ar" dir="rtl">{inv[0]}</p><p class="centre">{inv[1]}</p><p class="q centre">{inv[2]}</p></Carte></div>
    <div><Carte titre="Dhikr"><Etiquettes nom="Dhikr" l={DHIKR} v={d} change={setD} /><button type="button" class="compteur" onClick={() => tenter(() => poserSuivi(`dhikr:${d}`, j, n + 1))} aria-label={`Compter. ${n} sur 33`}><b>{n}</b>sur 33</button>{n > 0 && <Bouton sec clic={() => tenter(() => poserSuivi(`dhikr:${d}`, j, 0))}>Remettre à zéro</Bouton>}</Carte>
      <Carte titre="Coran"><div class="entre"><span>{pages} page{pages > 1 ? 's' : ''} aujourd'hui<br /><span class="q">{total} au total</span></span><span class="ranges"><BoutonIcone n="moins" nom="Une page de moins" clic={() => tenter(() => poserSuivi('coran', j, pages - 1))} /><BoutonIcone n="plus" nom="Une page de plus" clic={() => tenter(() => poserSuivi('coran', j, pages + 1))} /></span></div></Carte></div></div></Page>;
}
