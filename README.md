# HorseWeather — v0.7.1

PWA de repères météo personnalisés pour les propriétaires de chevaux.

## Nouveautés v0.7.1
- Plusieurs profils équins sur un même appareil, avec migration automatique du profil v0.6.
- Inventaire de couvertures individuel (type, grammage, imperméabilité).
- Prévisions météo sur sept jours.
- Repères de vigilance météo sur les trois prochains jours, visibles dans l'application.
- Journal personnel des observations de confort.
- Moteur de décision tenant compte de l'inventaire pour contextualiser l'explication, sans sélectionner automatiquement une couverture.
- Version visible `v0.7.0` et cache PWA renouvelé.

## Données et vie privée
Les profils, inventaires et journaux sont stockés localement dans le navigateur via localStorage. Ils ne sont pas synchronisés entre appareils et peuvent être perdus si les données du navigateur sont effacées. Ne saisissez pas de données sensibles.

## Alertes
Les repères de vigilance sont calculés et affichés lorsque l'application récupère les prévisions. Les notifications en arrière-plan, application fermée, ne sont pas programmées dans cette version.

## Tests
Avec Node.js : `node --test tests/decision-engine.test.js`

## Limites
Les recommandations sont des heuristiques expérimentales, non validées comme conseils vétérinaires. Elles ne remplacent ni l'observation du cheval ni l'avis d'un vétérinaire. L'inventaire des couvertures sert de mémo et ne constitue pas une prescription.

## Déploiement
Publier le contenu de ce dossier à la racine du dépôt connecté à Vercel, branche `main`.
