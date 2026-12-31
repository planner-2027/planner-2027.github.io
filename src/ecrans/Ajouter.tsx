import { useState } from 'preact/hooks';
import { aller, Bouton, BoutonIcone, dire, Etiquettes, Lien, Page, tenter } from '../composants/base';
import { annuler } from '../donnees/base';
import { afficher } from '../regles/argent';
import { aujourdhui, dans, ecart, long } from '../regles/dates';
import { comprendre, type Proposition } from '../regles/phrases';
import { R, ranger } from './actions';
const TYPES: [Proposition['type'], string][] = [['tache', 'Tâche'], ['date', 'Date'], ['anniversaire', 'Anniversaire']];
export default function Ajouter() {
  const [t, setT] = useState(''), [type, setType] = useState<Proposition['type'] | ''>(''), j = aujourdhui(), p0 = comprendre(t, j, R().monnaie), p = type && p0.type !== 'depense' && p0.type !== 'eau' ? { ...p0, type } : p0, d = ecart(j, p.jour);
  const envoyer = (e: Event) => { e.preventDefault(); if (!t.trim()) return document.getElementById('phrase')?.focus(); if (tenter(() => dire(ranger(p), annuler))) { setT(''); setType(''); } };
  return <Page titre="Ajouter" droite={<BoutonIcone n="croix" nom="Fermer" clic={() => (history.length > 1 ? history.back() : aller(''))} />}><div class="etroit">
    <form class="fiche" onSubmit={envoyer}><div class="champ"><label for="phrase">Écris comme tu parles</label><input id="phrase" class="in grand" value={t} maxLength={140} autocomplete="off" autofocus placeholder="demain 14 h dentiste" enterkeyhint="done" onInput={(e) => { setT(e.currentTarget.value); setType(''); }} /></div>
      {t.trim() && <section class="carte" aria-live="polite"><p class="q">Ce que j'ai compris</p>{p.type === 'eau' ? <h2 class="gros">{p.nombre} verre{p.nombre > 1 ? 's' : ''} d'eau</h2> : <h2 class="gros">{p.nom}</h2>}
        {p.type === 'depense' ? <p>{afficher(p.montant, R().monnaie)}, catégorie {p.categorie}, {d === 0 ? 'aujourd\'hui' : long(p.jour)}</p> : p.type !== 'eau' && <><p>{d < 7 ? dans(d) + ', ' : ''}{long(p.jour)}{p.heure ? `, à ${p.heure}` : ''}</p><Etiquettes nom="Type" l={TYPES} v={p.type} change={setType} /></>}</section>}
      <Bouton type="submit" plein>Ajouter</Bouton></form>
    {!t.trim() && <section><h2>Tu peux aussi écrire</h2>{['acheter des cahiers samedi', '500 en café', 'anniversaire de Sara 14 mars', 'bu 2 verres'].map((x) => <button type="button" class="ligne" key={x} onClick={() => setT(x)}><span class="texte">{x}</span></button>)}</section>}
    <Lien vers="assistant" nom="Demander à l'assistant" icone="bulle" /></div></Page>;
}
