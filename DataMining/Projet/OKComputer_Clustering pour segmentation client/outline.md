# Structure du Projet - Application de Clustering Client

## Arborescence des Fichiers
```
/mnt/okcomputer/output/
├── index.html              # Dashboard principal
├── analysis.html           # Page d'analyse détaillée
├── settings.html           # Paramètres et configuration
├── resources/              # Ressources statiques
│   ├── main.js            # Logique principale
│   ├── clustering.js      # Algorithmes de clustering
│   ├── visualizations.js  # Composants graphiques
│   ├── data.js           # Gestion des données
│   └── hero-bg.jpg       # Image de fond
├── design.md             # Spécifications de design
├── interaction.md        # Comportements interactifs
└── outline.md           # Ce fichier
```

## Structure des Pages

### index.html - Dashboard Principal
**Sections:**
1. **Header** (hauteur: 80px)
   - Logo et titre de l'application
   - Navigation principale
   - Boutons d'action rapide

2. **Hero Section** (hauteur: 300px)
   - Image de fond avec effet parallax
   - Titre principal avec animation
   - Description de l'application

3. **Zone de Visualisation** (hauteur: 600px)
   - Visualisation 3D principale
   - Contrôles interactifs
   - Légende et informations

4. **Tableau de Segments** (hauteur: 400px)
   - Table interactive des clusters
   - Filtres et recherche
   - Actions par ligne

5. **KPI Cards** (hauteur: 200px)
   - Métriques clés
   - Tendances et évolutions
   - Indicateurs de performance

### analysis.html - Analyse Détaillée
**Sections:**
1. **Header** (identique à index)

2. **Sélecteur de Segments** (hauteur: 100px)
   - Checkboxes pour la sélection multiple
   - Compteur de clients sélectionnés
   - Boutons d'action

3. **Zone de Comparaison** (hauteur: 500px)
   - Graphiques côte à côte
   - Métriques comparatives
   - Annotations et insights

4. **Profils Détaillés** (hauteur: 400px)
   - Cartes de profil par segment
   - Caractéristiques détaillées
   - Recommandations

5. **Analyse Statistique** (hauteur: 300px)
   - Tests de significativité
   - Corrélations et tendances
   - Tableaux de données

### settings.html - Paramètres
**Sections:**
1. **Header** (identique)

2. **Configuration Algorithme** (hauteur: 400px)
   - Paramètres K-means
   - Options de préprocessing
   - Validation croisée

3. **Gestion Données** (hauteur: 300px)
   - Import/export de données
   - Nettoyage et preprocessing
   - Validation des données

4. **Préférences Interface** (hauteur: 200px)
   - Thème et couleurs
   - Langue et localisation
   - Notifications

## Composants JavaScript

### main.js - Cœur de l'Application
- Initialisation de l'interface
- Gestion de la navigation
- État global de l'application
- Gestion des événements

### clustering.js - Algorithmes
- Implémentation K-means
- Préprocessing des données
- Validation des résultats
- Export des clusters

### visualizations.js - Graphiques
- Visualisation 3D three.js
- Graphiques ECharts
- Animations et transitions
- Interactions utilisateur

### data.js - Gestion Données
- Chargement des données
- Filtrage et recherche
- Calculs statistiques
- Export des résultats

## Données et Ressources

### Données Clients (générées)
- 1000 clients synthétiques
- Variables démographiques
- Comportement d'achat
- Scores de fidélité

### Ressources Visuelles
- Image de fond abstraite
- Icônes et pictogrammes
- Palette de couleurs
- Polices de caractères

### Bibliothèques Externes
- three.js (visualisation 3D)
- ECharts.js (graphiques)
- Anime.js (animations)
- Tailwind CSS (styling)