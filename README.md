# Planner 2027

https://planner-2027.github.io

Planner de vie en français, gratuit et sans compte. Les données restent dans le navigateur.

## Avant chaque mise en ligne

```
pip install -r tests/requirements.txt
playwright install chromium
pytest tests
```

Les règles d'accès à la base sont dans `firestore.rules`. Une modification doit aussi être publiée dans la console Firebase.
