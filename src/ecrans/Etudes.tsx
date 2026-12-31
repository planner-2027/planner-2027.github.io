import { useState } from 'preact/hooks';
import { Barre, Bouton, BoutonIcone, Carte, Page, tenter, Vide } from '../composants/base';
import { FicheDate } from '../composants/fiches';
import { enregistrer, tous } from '../donnees/base';
import type { DateCle } from '../donnees/types';
import { aujourdhui, ecart, long } from '../regles/dates';
import { rythme } from '../regles/taches';
export default function Etudes() {
  const [f, setF] = useState<Partial<DateCle> | null>(null), j = aujourdhui(), l = tous('dates').filter((d) => d.type === 'examen').sort((a, b) => +(a.jour < j) - +(b.jour < j) || a.jour.localeCompare(b.jour));
  const pas = (x: DateCle, n: number) => tenter(() => enregistrer('dates', { ...x, faits: Math.max(0, Math.min(x.chapitres, x.faits + n)) }));
  return <Page titre="Études" sous="Le compte à rebours et le rythme pour finir à temps." retour="vie" droite={<a class="bt sec" href="#/minuteur">Minuteur</a>}><div class="tuiles">{l.map((x) => { const n = ecart(j, x.jour); return <Carte key={x.id}><div class="entre"><button type="button" class="titre-ligne" onClick={() => setF(x)}>{x.nom}</button><b class="chiffre">{n > 0 ? `J−${n}` : n === 0 ? 'Jour J' : 'Passé'}</b></div><p class="q">{long(x.jour)}</p>{x.chapitres > 0 ? <><Barre v={x.faits / x.chapitres} nom={x.nom} /><p>{x.faits} chapitre{x.faits > 1 ? 's' : ''} sur {x.chapitres}. <b>{rythme(x, j)}</b></p><div class="ranges"><BoutonIcone n="moins" nom="Un chapitre de moins" inactif={!x.faits} clic={() => pas(x, -1)} /><Bouton sec inactif={x.faits >= x.chapitres} clic={() => pas(x, 1)}>Un chapitre revu</Bouton></div></> : <p class="q">Touche le nom pour noter tes chapitres.</p>}</Carte>; })}</div>
    {!l.length && <Vide>Note ton premier examen : le rythme se calcule tout seul.</Vide>}<Bouton sec clic={() => setF({ type: 'examen' })}>Ajouter un examen</Bouton>{f && <FicheDate x={{ ...f, type: 'examen' }} ferme={() => setF(null)} />}</Page>;
}
