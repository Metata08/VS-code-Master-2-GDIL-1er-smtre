# Documentation Complète de l'API Microservice

Le **Coordinateur API** agit comme une façade unifiée pour les deux bases de données distribuées (UGB - PostgreSQL et UAD - MySQL). Il gère la transparence de la localisation, les transactions distribuées et les règles métier complexes.

## URL de Base
`http://localhost:8000/Biblio/index.php`

## Tableau Récapitulatif des Endpoints

### 1. Authentification & Statistiques
| Action | Méthode | Paramètres | Corps (JSON) | Description | Sortie (Exemple JSON) |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **`connexion`** | `POST` | - | `{"id_connexion": 101, "nom_connexion": "..."}` | Authentifie un employé sur l'une des deux bases. | `{"success": true, "user": {...}}` |
| **`statistiques`** | `GET` | - | - | Retourne les statistiques globales (Total étudiants, ouvrages, prêts). | `{"students": {"total": 10}, "loans": {...}}` |

### 2. Gestion des Étudiants
| Action | Méthode | Paramètres | Corps (JSON) | Description | Sortie (Exemple JSON) |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **`etudiants`** | `GET` | - | - | Liste tous les étudiants (UGB + UAD) triés par nom. | `[{"idetud": 1, "nom": "...", "nbreemprunts": 0}, ...]` |
| **`etudiants_avec_emprunts`** | `GET` | - | - | Liste uniquement les étudiants ayant au moins 1 emprunt actif. | `[{"idetud": 1, "nbreemprunts": 2}, ...]` |
| **`sauvegarder_etudiant`** | `POST` | - | `{"id": "...", "nom": "...", "universite": "UGB", ...}` | Crée ou met à jour un étudiant. | `{"success": true}` |
| **`supprimer_etudiant`** | `POST` | - | `{"id": 101, "source_bd": "UGB"}` | Supprime un étudiant. **Interdit si nbreEmprunts > 0**. | `{"success": false, "error": "Emprunts en cours"}` |

### 3. Gestion des Ouvrages
| Action | Méthode | Paramètres | Corps (JSON) | Description | Sortie (Exemple JSON) |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **`ouvrages`** | `GET` | `id_utilisateur` (opt) | - | Liste les ouvrages. Si `id_utilisateur` est fourni, filtre selon le site de l'employé. | `[{"idouv": 10, "titre": "...", "stock": 5}, ...]` |
| **`sauvegarder_ouvrage`** | `POST` | - | `{"titre": "...", "site": "UAD", "stock": 10, ...}` | Crée ou met à jour un ouvrage (Titre, Auteur, Stock...). | `{"success": true}` |
| **`supprimer_ouvrage`** | `POST` | - | `{"id": 10, "site": "UGB"}` | Supprime un ouvrage. **Interdit si emprunté (table PRET)**. | `{"success": false, "error": "Livre emprunté"}` |

### 4. Transactions (Prêts & Retours)
| Action | Méthode | Paramètres | Corps (JSON) | Description | Sortie (Exemple JSON) |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **`emprunt`** | `POST` | - | `{"id_etudiant": 10, "id_ouvrage": 5}` | **Transaction Distribuée**. <br> - Vérifie limite emprunts (Max 3) <br> - Vérifie stock disponible <br> - Décrémente stock, Incrémente compteur <br> - Crée prêt avec **Date Echéance (J+7)**. | `{"success": true, "message": "..."}` |
| **`emprunts_etudiant`** | `GET` | `id_etudiant`, `site` (req) | - | Retourne la liste des emprunts actifs d'un étudiant. Le paramètre `site` ('UGB'/'UAD') est requis pour cibler la bonne base (collision ID). | `[{"id_ouvrage": 1, "titre": "...", "date_echeance": "...", "site_ouvrage": "UGB"}]` |
| **`retour`** | `POST` | - | `{"id_etudiant": 10, "id_ouvrage": 5}` | **Transaction Distribuée Inverse**. <br> - Vérifie existence du prêt et son site d'origine (`site_ouvrage`) <br> - Met à jour `date_retour` (table PRET) <br> - Décrémente compteur étudiant <br> - Incrémente stock ouvrage (sur le site d'origine). | `{"success": true, "message": "..."}` |

### 5. Gestion des Employés
| Action | Méthode | Paramètres | Corps (JSON) | Description | Sortie (Exemple JSON) |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **`employes`** | `GET` | `id_utilisateur` (opt) | - | Liste les employés. Filtrage par site si l'ID est fourni. | `[{"idemp": 101, "nom": "..."}]` |
| **`sauvegarder_employe`** | `POST` | - | `{"nom": "...", "site": "UGB", ...}` | Crée ou met à jour un employé. | `{"success": true}` |
| **`supprimer_employe`** | `POST` | - | `{"id": 102, "site": "UAD"}` | Supprime un employé. | `{"success": true}` |

## Flux de Données et Règles
1.  **Emprunt** : `J+7` jours sont accordés par défaut. La date limite est stockée dans `date_echeance`.
2.  **Transparence** : L'API interroge les deux bases (UGB/PostgreSQL et UAD/MySQL) et fusionne les résultats.
3.  **Contraintes** :
    *   Pas de suppression d'étudiant si `nbreEmprunts > 0`.
    *   Pas de suppression d'ouvrage si présent dans `PRET` avec `date_retour` NULL.
5.  **Gestion des Conflits d'ID** :
    *   Les étudiants et ouvrages peuvent avoir le même ID dans les deux bases (UGB et UAD).
    *   L'unicité est garantie par le couple `(ID, Site)`.
    *   La table `PRET` inclut une colonne `site_ouvrage` pour identifier l'origine du livre emprunté.
