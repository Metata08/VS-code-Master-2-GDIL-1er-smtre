# Projet Base de Données Distribuées - Master UGB 2025

Ce projet implémente un système de gestion de bibliothèque distribué entre deux universités : UGB (Université Gaston Berger) et UAD (Université Alioune Diop).

## Architecture

L'architecture respecte le modèle 3-tiers distribué :
1.  **Niveau Client (Interface)** : Deux applications web distinctes pour UGB et UAD (HTML5, Bootstrap 5, JS/Axios).
2.  **Niveau Application (Coordonnateur)** : Un microservice API en PHP natif qui agit comme intermédiaire, routeur et gestionnaire de transactions distribuées.
3.  **Niveau Données (Bases de Données)** :
    *   **UGB** : Base de données PostgreSQL.
    *   **UAD** : Base de données MySQL.

## Structure du Projet

```
/projet
├── Coordinator_API/       # Logique applicative et API (PHP)
│   ├── config.php         # Configuration des connexions SGBD
│   └── index.php          # Routeur et Logique Transactionnelle
├── Database/              # Scripts d'initialisation des BDD
│   ├── ugb_init.sql       # Script SQL pour PostgreSQL (UGB)
│   └── uad_init.sql       # Script SQL pour MySQL (UAD)
├── UGB_App/               # Interface Client UGB
│   ├── index.html
│   └── app.js
├── UAD_App/               # Interface Client UAD
│   ├── index.html
│   └── app.js (lien vers UGB_App/app.js ou copie)
└── README.md
```

## Schéma de Placement

Le schéma de placement suit une fragmentation horizontale par site :
*   **Site UGB** : Contient les employés, étudiants et ouvrages rattachés à l'UGB.
*   **Site UAD** : Contient les employés, étudiants et ouvrages rattachés à l'UAD.
*   **Prêts** : Les prêts sont gérés par le site d'origine de l'étudiant (règle de gestion).

## Installation et Test

### 1. Prérequis
*   Serveur Web (Apache/Nginx) avec PHP supportant `pdo_pgsql` et `pdo_mysql`.
*   Serveur PostgreSQL.
*   Serveur MySQL.

### 2. Base de Données
1.  Créer une base `ugb_db` sur PostgreSQL et exécuter `database/ugb_init.sql`.
2.  Créer une base `uad_db` sur MySQL et exécuter `database/uad_init.sql`.

### 3. API
1.  Configurer les accès dans `Biblio/config.php`.
2.  Déployer le dossier `Biblio` sur le serveur web accessible.

### 4. Interfaces
1.  Ouvrir `UGB_App/index.html` ou `UAD_App/index.html` dans un navigateur.
2.  S'assurer que `app.js` pointe vers la bonne URL de l'API.

## Fonctionnalités Implémentées
*   **Affichage** : Liste consolidée des étudiants et des ouvrages des deux sites.
*   **Prêt Distribué** :
    *   Vérification de l'étudiant (Origin).
    *   Localisation du livre (Remote ou Local).
    *   Mise à jour du stock (Remote ou Local).
    *   Enregistrement du prêt (Origin).
    *   Contrôle de cohérence simple (Transactionnel).
