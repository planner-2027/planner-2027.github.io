import { useState } from 'preact/hooks';
import { aller, Bouton, dire, Icone, tenter } from '../composants/base';
import { Importer } from '../composants/Importer';
import { DANS_RESEAU, INSTALLEE, IOS } from '../donnees/appareil';
import { enregistrer, ensemble } from '../donnees/base';
import { aujourdhui } from '../regles/dates';
import { comprendre } from '../regles/phrases';
import { PAYS, paysProbable, PROFILS } from '../regles/profils';

export const EtapesIphone = () => <ol class="etapes">
  <li><span class="pastille"><Icone n="partage" /></span><span><b>1. Touche Partager</b><span class="q">Le carré avec une flèche. S'il est caché, touche d'abord les trois points.</span></span></li>
  <li><span class="pastille"><Icone n="plus" /></span><span><b>2. Sur l'écran d'accueil</b><span class="q">Fais défiler la liste, puis touche Ajouter.</span></span></li>
  <li><span class="pastille"><Icone n="coeur" /></span><span><b>3. Ouvre depuis l'icône</b><span class="q">Ton planner sera là, même sans internet.</span></span></li>
</ol>;
export function Debut() {
  const [etape, setEtape] = useState(!INSTALLEE && (DANS_RESEAU || IOS) ? 'installer' : 'moi'), [prenom, setPrenom] = useState(''), [profil, setProfil] = useState('tout'), [chose, setChose] = useState('');
  const [pays, setPays] = useState(() => paysProbable(Intl.DateTimeFormat().resolvedOptions().timeZone)), nav = IOS ? 'Safari' : 'Chrome';
  const creer = (e: Event) => {
    e.preventDefault();
    if (!chose.trim()) return dire('Écris une seule chose, même toute petite');
    const [, monnaie, ville, premierJour] = PAYS[pays], p = PROFILS[profil], j = aujourdhui();
    if (tenter(() => ensemble(() => {
      enregistrer('reglages', { id: 'moi', prenom: prenom.trim(), pays, monnaie, ville, premierJour, espaces: [p.espace], listes: ['Perso', p.liste], creeLe: Date.now() });
      enregistrer('taches', { nom: comprendre(chose, j, monnaie).nom, jour: j, liste: 'Perso' });
      [['Boire 2 litres d\'eau', 'Un grand verre'], p.habitude].forEach(([nom, leger], ordre) => enregistrer('habitudes', { nom, leger, ordre }));
      [['Matin', '07:00'], ['Soir', '21:00']].forEach(([nom, heure], ordre) => enregistrer('routines', { nom, heure, ordre }));
      enregistrer('listes', { id: 'courses', nom: 'Courses', type: 'courses' });
    }))) { void navigator.storage?.persist?.().catch(() => false); aller(''); }
  };
  if (etape === 'installer') return <main class="debut"><p class="main">bienvenue</p>
    {DANS_RESEAU ? <><h1>Ouvre-moi dans {nav}</h1><p class="q">Tu es dans le navigateur d'une autre appli. Ici, ton planner ne serait pas gardé.</p><ol class="etapes"><li><b>1. Copie le lien</b></li><li><b>2. Ouvre {nav} et colle-le dans la barre d'adresse</b></li></ol><Bouton plein clic={() => { navigator.clipboard?.writeText('https://planner-2027.github.io/').then(() => dire('Lien copié'), () => dire('Copie l\'adresse écrite dessous')); }}>Copier le lien</Bouton><p class="q">planner-2027.github.io</p></>
      : <><h1>Installe-le d'abord</h1><p class="q">Sur iPhone, ton planner vit dans l'appli. Ça prend 20 secondes.</p><EtapesIphone /></>}
    <button type="button" class="lien" onClick={() => setEtape('moi')}>Continuer ici quand même</button></main>;
  if (etape === 'moi') return <main class="debut"><p class="q">Étape 1 sur 2</p><h1>On fait connaissance</h1><form class="fiche" onSubmit={(e) => { e.preventDefault(); setEtape('chose'); scrollTo(0, 0); }}>
    <div class="champ"><label for="prenom">Ton prénom</label><input id="prenom" class="in" value={prenom} maxLength={24} autocomplete="off" placeholder="Ou un surnom" onInput={(e) => setPrenom(e.currentTarget.value)} /></div>
    <div class="champ"><label for="pays">Tu vis où ?</label><select id="pays" class="in" value={pays} onChange={(e) => setPays(e.currentTarget.value)}>{Object.entries(PAYS).map(([k, [n]]) => <option key={k} value={k}>{n}</option>)}</select></div>
    <fieldset><legend>Tu es plutôt…</legend><div class="profils">{Object.entries(PROFILS).map(([k, p]) => <label key={k}><input type="radio" name="profil" value={k} checked={profil === k} onChange={() => setProfil(k)} /><span>{p.nom}</span></label>)}</div></fieldset>
    <Bouton type="submit" plein>Continuer</Bouton></form><p class="q centre">Sans compte. Tout reste sur ton téléphone.</p><Importer lien /></main>;
  return <main class="debut"><p class="q">Étape 2 sur 2</p><h1>Une seule chose pour aujourd'hui</h1><form class="fiche" onSubmit={creer}>
    <div class="champ"><label for="chose">Même toute petite</label><input id="chose" class="in" value={chose} maxLength={90} autocomplete="off" placeholder={PROFILS[profil].idees[0]} onInput={(e) => setChose(e.currentTarget.value)} /></div>
    <div class="tags">{PROFILS[profil].idees.map((x) => <button type="button" class="tag" key={x} aria-pressed={chose === x} onClick={() => setChose(x)}>{x}</button>)}</div>
    <svg class="premiere" viewBox="0 0 350 220" role="img" aria-label="Une étoile s'allume"><path d="M175 110 262 50l56 50" fill="none" stroke="currentColor" opacity=".4" /><g fill="var(--accent)"><circle cx="175" cy="110" r="60" opacity=".08" /><circle cx="175" cy="110" r="30" opacity=".18" /><circle cx="175" cy="110" r="10" /></g><g fill="var(--fond)" stroke="currentColor"><circle cx="262" cy="50" r="5" /><circle cx="318" cy="100" r="5" /></g></svg>
    <p class="q centre">Chaque chose faite allume une étoile.</p><Bouton type="submit" plein>Allumer ma première étoile</Bouton></form><button type="button" class="lien" onClick={() => setEtape('moi')}>Revenir</button></main>;
}
