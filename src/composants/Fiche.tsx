/** Formulaire d'un élément : mêmes champs, mêmes erreurs, mêmes boutons partout. */
import { useState } from 'preact/hooks';
import { annuler, supprimer } from '../donnees/base';
import { estHeure, estJour } from '../donnees/schema';
import type { NomTable } from '../donnees/types';
import { lireMontant, versNombre } from '../regles/argent';
import { COULEURS } from '../regles/humeurs';
import { Bouton, dire, Feuille } from './base';

type Valeur = string | number;
export interface Champ { k: string; nom: string; type: 'texte' | 'long' | 'jour' | 'heure' | 'nombre' | 'montant' | 'choix' | 'couleur'; choix?: [Valeur, string][]; requis?: boolean; min?: number; max?: number; exemple?: string }
interface Props { titre: string; champs: Champ[]; valeurs: Record<string, unknown>; monnaie?: string; ferme: () => void; garde: (v: Record<string, Valeur>) => void; retire?: [NomTable, string]; plus?: { nom: string; clic: () => void }[]; verifie?: (v: Record<string, Valeur>) => [string, string] | null }

export function Fiche({ titre, champs, valeurs, monnaie = 'DA', ferme, garde, retire, plus = [], verifie }: Props) {
  const [v, set] = useState<Record<string, string>>(() => Object.fromEntries(champs.map((c) => { const x = valeurs[c.k]; return [c.k, c.type === 'montant' ? (x ? String(versNombre(x as number, monnaie)).replace('.', ',') : '') : String(x ?? '')]; })));
  const [faux, setFaux] = useState<Record<string, string>>({});
  const envoyer = (e: Event) => {
    e.preventDefault();
    const r: Record<string, Valeur> = {}, f: Record<string, string> = {};
    for (const c of champs) {
      const x = v[c.k].trim();
      if (!x) { if (c.requis) f[c.k] = c.type === 'jour' ? 'Choisis une date' : 'Écris quelque chose, même court'; r[c.k] = c.type === 'nombre' || c.type === 'montant' ? 0 : ''; continue; }
      if (c.type === 'jour' && !estJour(x)) f[c.k] = 'Choisis une date';
      else if (c.type === 'heure' && !estHeure(x)) f[c.k] = 'Écris une heure, par exemple 14:00';
      else if (c.type === 'montant') { const m = lireMontant(x, monnaie); if (m === null) f[c.k] = 'Écris un montant en chiffres, par exemple 500'; else r[c.k] = m; continue; }
      else if (c.type === 'nombre') { const n = Number(x); if (!Number.isInteger(n) || n < (c.min ?? 0) || n > (c.max ?? 9999)) f[c.k] = `Écris un nombre entre ${c.min ?? 0} et ${c.max ?? 9999}`; else r[c.k] = n; continue; }
      r[c.k] = c.type === 'choix' ? (c.choix!.find((o) => String(o[0]) === x)?.[0] ?? x) : x;
    }
    if (!Object.keys(f).length) { const z = verifie?.(r); if (z) f[z[0]] = z[1]; }
    setFaux(f);
    const premier = champs.find((c) => f[c.k]);
    if (premier) { document.getElementById('f-' + premier.k)?.focus(); return; }
    try { garde(r); ferme(); } catch { setFaux({ [champs[0].k]: 'Ce n\'est pas enregistré. Vérifie les champs.' }); }
  };
  return (
    <Feuille titre={titre} ferme={ferme}><form class="fiche" onSubmit={envoyer} noValidate>
      {champs.map((c) => {
        const id = 'f-' + c.k, p = { id, value: v[c.k], class: 'in', 'aria-invalid': !!faux[c.k], 'aria-describedby': faux[c.k] ? id + '-e' : undefined, onInput: (e: Event) => set({ ...v, [c.k]: (e.target as HTMLInputElement).value }) };
        return <div class="champ" key={c.k}>
          {c.type === 'couleur' ? <fieldset><legend>{c.nom}</legend><div class="coul">{COULEURS.map(([k, n, t]) => <label key={k} style={`--c:${t}`}><input type="radio" name={id} aria-label={n} checked={v[c.k] === k} onChange={() => set({ ...v, [c.k]: k })} /><i /></label>)}</div></fieldset>
            : <><label for={id}>{c.nom}</label>
              {c.type === 'choix' ? <select {...p}>{c.choix!.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
                : c.type === 'long' ? <textarea {...p} rows={3} maxLength={2000} placeholder={c.exemple} />
                  : <input {...p} placeholder={c.exemple} maxLength={200} type={(c.type === 'jour' ? 'date' : c.type === 'heure' ? 'time' : 'text') as 'text'} inputMode={c.type === 'montant' ? 'decimal' : c.type === 'nombre' ? 'numeric' : undefined} autocomplete="off" />}</>}
          {faux[c.k] && <p class="erreur" id={id + '-e'} role="alert">{faux[c.k]}</p>}
        </div>;
      })}
      <Bouton type="submit" plein>Enregistrer</Bouton>
      {plus.map((b) => <Bouton key={b.nom} sec plein clic={() => { b.clic(); ferme(); }}>{b.nom}</Bouton>)}
      {retire && <Bouton sec danger plein clic={() => { supprimer(...retire); ferme(); dire('Supprimé', annuler); }}>Supprimer</Bouton>}
    </form></Feuille>
  );
}
