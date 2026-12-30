# HorseWeather — v0.8.0

PWA de repères météo personnalisés pour les propriétaires de chevaux.

## Nouveautés v0.8.0
- Profils équins enrichis et tableau de bord multi-chevaux.
- Association des chevaux à plusieurs lieux.
- Prévisions météo actuelles, horaires et sur sept jours via Open-Meteo.
- Historique météo des sept derniers jours via l'API d'archive Open-Meteo (observations historiques, selon disponibilité).
- Indice indicatif de variation météorologique.
- Recommandations explicatives et non médicales.
- Fiches détaillées et comparateur manuel / météo des couvertures.
- Fiche quotidienne imprimable.
- Centre de diagnostic.
- Journal de confort supprimé ; notifications push non utilisées.

## Données et vie privée
Les profils, lieux et inventaires sont conservés localement dans le navigateur via localStorage. Ils ne sont pas synchronisés entre appareils. Effacer les données du navigateur peut les supprimer. Les requêtes météo et de géocodage sont envoyées à Open-Meteo.

## Limites
Les recommandations sont des heuristiques indicatives, non validées comme conseils vétérinaires. L'indice de variation est un indicateur simplifié, pas une mesure scientifique du confort. L'historique dépend de la disponibilité de l'API d'archive. Les photos de couvertures ne sont pas encore stockées dans cette version.

## Tests
Ouvrir `index.html` via un serveur HTTP local ou publier le contenu à la racine du dépôt connecté à Vercel, branche `main`.
