# HorseWeather — version bêta

Application web progressive (PWA) de démonstration : profil d'un cheval, météo locale via Open-Meteo et repères indicatifs matin/soir.

## Fichiers
- `index.html` : structure de l'application
- `styles.css` : interface responsive
- `app.js` : profil, géocodage, météo et repères indicatifs
- `manifest.webmanifest` : configuration PWA
- `sw.js` : cache hors-ligne de base
- `icons/` : icônes de l'application

## Mise en ligne
Publier le contenu de ce dossier à la racine d'un hébergement HTTPS (par exemple Vercel). L'application utilise l'API publique Open-Meteo.

## Limites importantes
- Les conseils de couverture sont des heuristiques expérimentales, pas des recommandations vétérinaires validées.
- Le profil est stocké localement dans le navigateur (`localStorage`) : aucun compte ni synchronisation multi-appareils.
- Les rappels ne sont pas des notifications push fiables. La permission de notification est demandée, mais des notifications planifiées lorsque l'application est fermée nécessitent un service push et un serveur.
- Les données météo nécessitent une connexion internet.


## Version 0.4
Les cartes matin/soir affichent maintenant une consigne explicite : pas de couverture particulièrement indiquée, couverture légère à évaluer, couverture imperméable à envisager, ou protection contre le froid à envisager. Ces catégories sont des repères expérimentaux et ne remplacent pas l'observation du cheval ni un avis vétérinaire.
