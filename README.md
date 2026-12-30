# HorseWeather — v0.6.0

Application web progressive (PWA) de repères météo personnalisés pour les propriétaires de chevaux.

## Nouveautés v0.6.0
- Numéro de version visible dans le pied de page et mini journal des nouveautés.
- Moteur de décision extrait dans `decision-engine.js` pour faciliter les tests et les évolutions.
- Agrégation météo corrigée : les codes météo sont évalués comme un ensemble, et non via leur valeur maximale.
- Les données manquantes peuvent conduire à une réponse explicite « Données météo insuffisantes ».
- Explications plus transparentes sur les facteurs utilisés.

## Fichiers
- `index.html` : structure de l'application
- `styles.css` : interface responsive
- `app.js` : profil, géocodage, météo et rendu
- `decision-engine.js` : logique de décision indépendante
- `version.json` : métadonnées de version
- `manifest.webmanifest` : configuration PWA
- `sw.js` : cache hors-ligne
- `icons/` : icônes de l'application
- `tests/decision-engine.test.js` : tests du moteur (Node.js)

## Tests
Avec Node.js installé, depuis la racine du projet :
```bash
node --test tests/decision-engine.test.js
```

## Mise en ligne
Publier le contenu de ce dossier à la racine de l'hébergement HTTPS. Vercel déploie automatiquement les commits de la branche `main`.

## Limites importantes
Les conseils de couverture restent des heuristiques expérimentales, non validées comme recommandations vétérinaires. Ils ne remplacent ni l'observation du cheval ni l'avis d'un vétérinaire. L'humidité est affichée comme contexte mais n'est pas utilisée seule pour décider. Les profils restent stockés localement dans le navigateur.
