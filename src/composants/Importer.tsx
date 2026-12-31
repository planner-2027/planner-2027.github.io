import { useRef, useState } from 'preact/hooks';
import { reglages } from '../donnees/base';
import { importer } from '../donnees/sauvegarde';
import { aller, Bouton, dire, Feuille } from './base';
/** Restaure une copie. Demande confirmation si un planner existe déjà. */
export function Importer({ lien }: { lien?: boolean }) {
  const r = useRef<HTMLInputElement>(null), [f, setF] = useState<File | null>(null);
  const faire = async (x: File) => { try { await importer(x); dire('Planner restauré'); aller(''); } catch (e) { dire((e as Error).message); } setF(null); };
  return <><input ref={r} id="copie" type="file" accept=".json,application/json" hidden onChange={(e) => { const x = e.currentTarget.files?.[0]; e.currentTarget.value = ''; if (!x) return; if (reglages()) setF(x); else void faire(x); }} />
    {lien ? <button type="button" class="lien" onClick={() => r.current!.click()}>J'ai déjà une sauvegarde</button> : <Bouton sec plein clic={() => r.current!.click()}>Restaurer une copie</Bouton>}
    {f && <Feuille titre="Remplacer ton planner ?" ferme={() => setF(null)}><p>La copie va remplacer tout ce qui est sur ce téléphone. Si tu n'es pas sûre, sauvegarde d'abord le planner actuel.</p><Bouton plein clic={() => void faire(f)}>Remplacer</Bouton><Bouton sec plein clic={() => setF(null)}>Garder l'actuel</Bouton></Feuille>}</>;
}
