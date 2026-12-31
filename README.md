# Planner 2027

https://planner-2027.github.io

Planner de vie en français, gratuit et sans compte. Les données restent sur l'appareil.

## Organisation

| Dossier | Rôle | Ce qu'il n'a pas le droit de faire |
|---|---|---|
| `src/donnees/` | Stockage (IndexedDB), forme et validation des données, reprise de l'ancien planner, sauvegarde, envoi de l'avis | Afficher quoi que ce soit |
| `src/regles/` | Calculs : dates, budget, prières, habitudes, robot | Lire le stockage ou l'écran |
| `src/composants/` | Boutons, fiches, listes réutilisés partout | Contenir une règle métier |
| `src/ecrans/` | Un fichier par espace | Écrire dans le stockage sans passer par `donnees/base.ts` |
| `src/style/` | Couleurs et mises en page | |

Toute écriture passe par `enregistrer()`, qui refuse un élément invalide. Une copie importée est vérifiée en entier avant de remplacer quoi que ce soit. Les règles d'accès à la base des avis sont dans `firestore.rules` ; une modification doit aussi être publiée dans la console Firebase.

## Travailler

```
npm ci
npm run dev        # ouvre l'appli en local
npm run build      # vérifie les types et construit dist/
npm run regles     # tests des calculs et des données
pip install -r tests/requirements.txt && playwright install chromium
npm run tests      # tout, dans un vrai navigateur
```

## Mettre en ligne

Le site est publié par GitHub Actions depuis `main`, seulement si tous les tests passent (réglage du dépôt : Pages, Source, GitHub Actions). Les autres branches sont testées, jamais publiées.
