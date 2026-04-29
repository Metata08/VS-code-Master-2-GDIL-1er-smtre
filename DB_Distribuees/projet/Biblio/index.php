<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

require_once 'config.php';

// Routeur Simple
$method = $_SERVER['REQUEST_METHOD'];
$action = isset($_GET['action']) ? $_GET['action'] : '';

if ($method === 'OPTIONS') {
    exit(0);
}

try {
    $pdo_ugb = obtenirConnexionUGB();
    $pdo_uad = obtenirConnexionUAD();
} catch (Exception $e) {
    echo json_encode(['error' => 'Echec de connexion à la base de données', 'details' => $e->getMessage()]);
    exit;
}

// Fontions de Gestion 
function recupererEtudiants($ugb, $uad) {
    // Requête UGB
    $requete1 = $ugb->query("SELECT *, 'UGB' as source_db FROM ETUDIANT_ugb");
    $etudiants1 = $requete1->fetchAll(PDO::FETCH_ASSOC);

    // Requête UAD
    $requete2 = $uad->query("SELECT *, 'UAD' as source_db FROM ETUDIANT_uad");
    $etudiants2 = $requete2->fetchAll(PDO::FETCH_ASSOC);

    $tousLesEtudiants = array_merge($etudiants1, $etudiants2);
    
    // Tri par Nom 
    usort($tousLesEtudiants, function($a, $b) {
        return strcasecmp($a['nom'], $b['nom']);
    });

    return $tousLesEtudiants;
}

function recupererEmprunteurs($ugb, $uad) {
    // pour UGB
    $requete1 = $ugb->query("SELECT *, 'UGB' as source_db FROM ETUDIANT_ugb WHERE nbreEmprunts > 0");
    $etudiants1 = $requete1->fetchAll(PDO::FETCH_ASSOC);

    // pour UAD
    $requete2 = $uad->query("SELECT *, 'UAD' as source_db FROM ETUDIANT_uad WHERE nbreEmprunts > 0");
    $etudiants2 = $requete2->fetchAll(PDO::FETCH_ASSOC);

    $tousLesEtudiants = array_merge($etudiants1, $etudiants2);
    
    // Tri par Nom
    usort($tousLesEtudiants, function($a, $b) {
        return strcasecmp($a['nom'], $b['nom']);
    });

    return $tousLesEtudiants;
}

// Aide pour déterminer le site via l'ID Utilisateur 
function determinerSiteUtilisateur($ugb, $uad, $id) {
    if (!$id) return null;
    
    // pour UGB
    $requete = $ugb->prepare("SELECT 1 FROM EMPLOYE_ugb WHERE IdEmp = ?");
    $requete->execute([$id]);
    if ($requete->fetch()) return 'UGB';

    // pour UAD
    $requete = $uad->prepare("SELECT 1 FROM EMPLOYE_uad WHERE IdEmp = ?");
    $requete->execute([$id]);
    if ($requete->fetch()) return 'UAD';

    return null;
}

function recupererOuvrages($ugb, $uad, $userId = null) {
    $filtreSite = determinerSiteUtilisateur($ugb, $uad, $userId);
    $tousLesOuvrages = [];

    // Si l'utilisateur est identifié, montrer TOUT.
    if ($filtreSite === 'UGB' || $filtreSite === null) {
        $requete1 = $ugb->query("SELECT * FROM OUVRAGE_ugb");
        $tousLesOuvrages = array_merge($tousLesOuvrages, $requete1->fetchAll(PDO::FETCH_ASSOC));
    }

    if ($filtreSite === 'UAD' || $filtreSite === null) {
        $requete2 = $uad->query("SELECT * FROM OUVRAGE_uad");
        $tousLesOuvrages = array_merge($tousLesOuvrages, $requete2->fetchAll(PDO::FETCH_ASSOC));
    }

    usort($tousLesOuvrages, function($a, $b) {
        return strcasecmp($a['titre'], $b['titre']);
    });

    return $tousLesOuvrages;
}

function effectuerEmprunt($ugb, $uad, $donnees) {
    if (!isset($donnees['id_etudiant']) || !isset($donnees['id_ouvrage'])) return ['error' => 'Arguments manquants'];
    $idEtudiant = $donnees['id_etudiant'];
    $idOuvrage = $donnees['id_ouvrage'];
    
    //l'origine de l'étudiant ?
    $requete = $ugb->prepare("SELECT * FROM ETUDIANT_ugb WHERE IdEtud = ?");
    $requete->execute([$idEtudiant]);
    $etudiant = $requete->fetch(PDO::FETCH_ASSOC);
    $origine = 'UGB';
    
    if (!$etudiant) {
        $requete = $uad->prepare("SELECT * FROM ETUDIANT_uad WHERE IdEtud = ?");
        $requete->execute([$idEtudiant]);
        $etudiant = $requete->fetch(PDO::FETCH_ASSOC);
        $origine = 'UAD';
    }

    if (!$etudiant) return ['error' => 'Étudiant introuvable'];
    if ($etudiant['nbreemprunts'] >= 3) return ['error' => 'Limite d\'emprunts atteinte (Max 3)'];

    //  site du livre ?
    $requete = $ugb->prepare("SELECT * FROM OUVRAGE_ugb WHERE IdOuv = ?");
    $requete->execute([$idOuvrage]);
    $ouvrage = $requete->fetch(PDO::FETCH_ASSOC);
    $lieuOuvrage = 'UGB';

    if (!$ouvrage) {
        $requete = $uad->prepare("SELECT * FROM OUVRAGE_uad WHERE IdOuv = ?");
        $requete->execute([$idOuvrage]);
        $ouvrage = $requete->fetch(PDO::FETCH_ASSOC);
        $lieuOuvrage = 'UAD';
    }

    if (!$ouvrage) return ['error' => 'Ouvrage introuvable'];
    if ($ouvrage['stock'] <= 0) return ['error' => 'Ouvrage épuisé'];

    // Exécuter la Transaction
    $connexionOrigine = ($origine == 'UGB') ? $ugb : $uad;
    $connexionOuvrage = ($lieuOuvrage == 'UGB') ? $ugb : $uad;
    $tableOuvrage = ($lieuOuvrage == 'UGB') ? 'OUVRAGE_ugb' : 'OUVRAGE_uad';
    $tableEtudiant = ($origine == 'UGB') ? 'ETUDIANT_ugb' : 'ETUDIANT_uad';

    try {
        $connexionOrigine->beginTransaction();
        if ($origine != $lieuOuvrage) $connexionOuvrage->beginTransaction();

        // Maj Stock
        $connexionOuvrage->prepare("UPDATE $tableOuvrage SET stock = stock - 1 WHERE IdOuv = ?")->execute([$idOuvrage]);
        // Maj Étudiant
        $connexionOrigine->prepare("UPDATE $tableEtudiant SET nbreEmprunts = nbreEmprunts + 1 WHERE IdEtud = ?")->execute([$idEtudiant]);
        
        // Ajout Prêt avec Date d'échéance (J+7) et Site Ouvrage
        $dateEcheance = date('Y-m-d', strtotime('+7 days'));
        $connexionOrigine->prepare("INSERT INTO PRET (IdOuv, IdEtud, date_emprunt, date_retour, date_echeance, site_ouvrage) VALUES (?, ?, CURRENT_DATE, NULL, ?, ?)")->execute([$idOuvrage, $idEtudiant, $dateEcheance, $lieuOuvrage]);

        $connexionOrigine->commit();
        if ($origine != $lieuOuvrage) $connexionOuvrage->commit();

        return ['success' => true, 'message' => 'Prêt effectué avec succès'];
    } catch (Exception $e) {
        if ($connexionOrigine->inTransaction()) $connexionOrigine->rollBack();
        if ($origine != $lieuOuvrage && $connexionOuvrage->inTransaction()) $connexionOuvrage->rollBack();
        return ['error' => 'Échec de la transaction : ' . $e->getMessage()];
    }
}

function effectuerRetour($ugb, $uad, $donnees) {
    if (!isset($donnees['id_etudiant']) || !isset($donnees['id_ouvrage'])) return ['error' => 'Arguments manquants'];
    $idEtudiant = $donnees['id_etudiant'];
    $idOuvrage = $donnees['id_ouvrage'];

    // 1. Identifier l'étudiant et sa base
    $siteEtudiant = 'UGB';
    $connexionEtudiant = $ugb;
    $stmt = $ugb->prepare("SELECT * FROM ETUDIANT_ugb WHERE IdEtud = ?");
    $stmt->execute([$idEtudiant]);
    if (!$stmt->fetch()) {
        $siteEtudiant = 'UAD';
        $connexionEtudiant = $uad;
        $stmt = $uad->prepare("SELECT * FROM ETUDIANT_uad WHERE IdEtud = ?");
        $stmt->execute([$idEtudiant]);
        if (!$stmt->fetch()) return ['error' => 'Étudiant introuvable'];
    }

    // 2. Chercher l'emprunt ACTIF et le SITE DE L'OUVRAGE
    $stmt = $connexionEtudiant->prepare("SELECT site_ouvrage, date_emprunt FROM PRET WHERE IdOuv = ? AND IdEtud = ? AND date_retour IS NULL");
    $stmt->execute([$idOuvrage, $idEtudiant]);
    $pret = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$pret) return ['error' => 'Aucun emprunt actif trouvé pour cet ouvrage et cet étudiant'];
    
    $siteOuvrage = $pret['site_ouvrage']; // 'UGB' ou 'UAD'
    
    // 3. Déterminer la connexion pour le livre
    $connexionOuvrage = ($siteOuvrage == 'UGB') ? $ugb : $uad;
    $tableOuvrage = ($siteOuvrage == 'UGB') ? 'OUVRAGE_ugb' : 'OUVRAGE_uad';
    $tableEtudiant = ($siteEtudiant == 'UGB') ? 'ETUDIANT_ugb' : 'ETUDIANT_uad';

    // 4. Transaction de Retour
    try {
        $connexionEtudiant->beginTransaction();
        if ($siteEtudiant != $siteOuvrage) $connexionOuvrage->beginTransaction();

        // A. Marquer comme rendu (UPDATE PRET)
        // Note: On utilise date_emprunt pour être sûr de l'unicité si besoin, ou juste IdOuv/IdEtud/NULL
        $connexionEtudiant->prepare("UPDATE PRET SET date_retour = CURRENT_DATE WHERE IdOuv = ? AND IdEtud = ? AND date_retour IS NULL")->execute([$idOuvrage, $idEtudiant]);
        
        // B. Décrémenter compteur étudiant
        $connexionEtudiant->prepare("UPDATE $tableEtudiant SET nbreEmprunts = GREATEST(0, nbreEmprunts - 1) WHERE IdEtud = ?")->execute([$idEtudiant]);
        
        // C. Incrémenter stock ouvrage (Sur le site d'origine du livre !!)
        $connexionOuvrage->prepare("UPDATE $tableOuvrage SET stock = stock + 1 WHERE IdOuv = ?")->execute([$idOuvrage]);

        $connexionEtudiant->commit();
        if ($siteEtudiant != $siteOuvrage) $connexionOuvrage->commit();

        return ['success' => true, 'message' => 'Ouvrage restitué avec succès'];
    } catch (Exception $e) {
        if ($connexionEtudiant->inTransaction()) $connexionEtudiant->rollBack();
        if ($siteEtudiant != $siteOuvrage && $connexionOuvrage->inTransaction()) $connexionOuvrage->rollBack();
        return ['error' => 'Erreur transaction retour : ' . $e->getMessage()];
    }
}

function recupererEmpruntsEtudiant($ugb, $uad, $idEtudiant, $site = null) {
    // Déterminer la base cible
    $pdo = null;
    $targetSite = null;

    if ($site === 'UGB') {
        $pdo = $ugb;
        $targetSite = 'UGB';
    } elseif ($site === 'UAD') {
        $pdo = $uad;
        $targetSite = 'UAD';
    } else {
        // Fallback: Chercher dans UGB puis UAD (Ancien comportement)
        $pdo = $ugb;
        $exists = $ugb->query("SELECT 1 FROM ETUDIANT_ugb WHERE IdEtud = $idEtudiant")->fetch();
        $targetSite = 'UGB';
        if (!$exists) {
            $pdo = $uad;
            $exists = $uad->query("SELECT 1 FROM ETUDIANT_uad WHERE IdEtud = $idEtudiant")->fetch();
            $targetSite = 'UAD';
        }
        if (!$exists) return [];
    }

    $stmt = $pdo->prepare("SELECT IdOuv, date_emprunt, date_echeance, site_ouvrage FROM PRET WHERE IdEtud = ? AND date_retour IS NULL");
    $stmt->execute([$idEtudiant]);
    $prets = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    $resultat = [];
    foreach ($prets as $p) {
        $idOuv = $p['IdOuv'] ?? $p['idouv'];
        $siteOuvrage = $p['site_ouvrage'] ?? $p['site_ouvrage']; // Case insensitivity safeguard if needed? PostgreSQL returns lowercase often.
        if (!$siteOuvrage && isset($p['site_ouvrage'])) $siteOuvrage = $p['site_ouvrage']; // Postgres lower
        
        // determine DB to fetch book from
        $pdoLivre = ($siteOuvrage === 'UGB') ? $ugb : $uad;
        $tableLivre = ($siteOuvrage === 'UGB') ? 'OUVRAGE_ugb' : 'OUVRAGE_uad';
        
        // infos livre
        $qLivre = $pdoLivre->prepare("SELECT titre, '$siteOuvrage' as site FROM $tableLivre WHERE IdOuv = ?");
        $qLivre->execute([$idOuv]);
        $livre = $qLivre->fetch(PDO::FETCH_ASSOC);
        
        if ($livre) {
            $resultat[] = [
                'id_ouvrage' => $idOuv,
                'titre' => $livre['titre'],
                'site_ouvrage' => $livre['site'],
                'date_emprunt' => $p['date_emprunt'],
                'date_echeance' => $p['date_echeance'] ?? $p['date_echeance'] 
            ];
        } else {
             // Fallback or Error handling: Book not found in its claimed site
             $resultat[] = [
                'id_ouvrage' => $idOuv,
                'titre' => "Inconnu (ID: $idOuv)",
                'site_ouvrage' => $siteOuvrage,
                'date_emprunt' => $p['date_emprunt'],
                'date_echeance' => $p['date_echeance']
            ];
        }
    }
    return $resultat;
}


function connexion($ugb, $uad, $donnees) {
    if (!isset($donnees['id_connexion']) || !isset($donnees['nom_connexion'])) return ['error' => 'Identifiants manquants'];
    $id = $donnees['id_connexion'];
    $nom = $donnees['nom_connexion'];

    $requete = $ugb->prepare("SELECT *, 'UGB' as site FROM EMPLOYE_ugb WHERE IdEmp = ? AND nom = ?");
    $requete->execute([$id, $nom]);
    if ($user = $requete->fetch(PDO::FETCH_ASSOC)) return ['success' => true, 'user' => $user];

    $requete = $uad->prepare("SELECT *, 'UAD' as site FROM EMPLOYE_uad WHERE IdEmp = ? AND nom = ?");
    $requete->execute([$id, $nom]);
    if ($user = $requete->fetch(PDO::FETCH_ASSOC)) return ['success' => true, 'user' => $user];

    return ['success' => false, 'error' => 'Identifiants incorrects'];
}

function recupererEmployes($ugb, $uad, $userId = null) {
    $filtreSite = determinerSiteUtilisateur($ugb, $uad, $userId);
    $tousLesEmployes = [];

    if ($filtreSite === 'UGB' || $filtreSite === null) {
        $requete1 = $ugb->query("SELECT *, 'UGB' as site FROM EMPLOYE_ugb");
        $tousLesEmployes = array_merge($tousLesEmployes, $requete1->fetchAll(PDO::FETCH_ASSOC));
    }

    if ($filtreSite === 'UAD' || $filtreSite === null) {
        $requete2 = $uad->query("SELECT *, 'UAD' as site FROM EMPLOYE_uad");
        $tousLesEmployes = array_merge($tousLesEmployes, $requete2->fetchAll(PDO::FETCH_ASSOC));
    }

    return $tousLesEmployes;
}

function obtenirProchainId($pdo, $table, $colonneId) {
    $requete = $pdo->query("SELECT MAX($colonneId) as max_id FROM $table");
    $ligne = $requete->fetch(PDO::FETCH_ASSOC);
    return ($ligne['max_id'] ?? 0) + 1;
}

function sauvegarderEtudiant($ugb, $uad, $donnees) {
    if(!isset($donnees['universite'])) return ['error' => 'Université manquante'];
    $site = $donnees['universite'];
    $pdo = ($site === 'UGB') ? $ugb : $uad;
    $table = ($site === 'UGB') ? 'ETUDIANT_ugb' : 'ETUDIANT_uad';
    
    if (empty($donnees['id'])) {
        $nouvelId = obtenirProchainId($pdo, $table, 'IdEtud');
        $pdo->prepare("INSERT INTO $table (IdEtud, nom, adresse, universite, specialite, nbreEmprunts) VALUES (?, ?, ?, ?, ?, 0)")
            ->execute([$nouvelId, $donnees['nom'], $donnees['adresse'], $site, $donnees['specialite']]);
    } else {
        $pdo->prepare("UPDATE $table SET nom=?, adresse=?, specialite=? WHERE IdEtud=?")
            ->execute([$donnees['nom'], $donnees['adresse'], $donnees['specialite'], $donnees['id']]);
    }
    return ['success' => true];
}

function supprimerEtudiant($ugb, $uad, $donnees) {
    $site = $donnees['source_bd'];
    $pdo = ($site === 'UGB') ? $ugb : $uad;
    $table = ($site === 'UGB') ? 'ETUDIANT_ugb' : 'ETUDIANT_uad';
    
    // Vérification des emprunts ?
    $stmt = $pdo->prepare("SELECT nbreEmprunts FROM $table WHERE IdEtud = ?");
    $stmt->execute([$donnees['id']]);
    $nb = $stmt->fetchColumn();

    if ($nb > 0) {
        return ['success' => false, 'error' => "Action interdite : L'étudiant a $nb emprunt(s) en cours. Veuillez les restituer avant de supprimer le compte."];
    }

    $pdo->prepare("DELETE FROM $table WHERE IdEtud = ?")->execute([$donnees['id']]);
    return ['success' => true];
}

function sauvegarderOuvrage($ugb, $uad, $donnees) {
    $site = $donnees['site']; 
    $pdo = ($site === 'UGB') ? $ugb : $uad;
    $table = ($site === 'UGB') ? 'OUVRAGE_ugb' : 'OUVRAGE_uad';

    if (empty($donnees['id'])) {
        $nouvelId = obtenirProchainId($pdo, $table, 'IdOuv');
        $idAuteur = $donnees['id_auteur'] ?? 1; 
        $pdo->prepare("INSERT INTO $table (IdOuv, titre, IdAut, editeur, annee, domaine, stock, site) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
            ->execute([$nouvelId, $donnees['titre'], $idAuteur, $donnees['editeur'], $donnees['annee'], $donnees['domaine'], $donnees['stock'], $site]);
    } else {
        $pdo->prepare("UPDATE $table SET titre=?, editeur=?, annee=?, domaine=?, stock=? WHERE IdOuv=?")
            ->execute([$donnees['titre'], $donnees['editeur'], $donnees['annee'], $donnees['domaine'], $donnees['stock'], $donnees['id']]);
    }
    return ['success' => true];
}

function supprimerOuvrage($ugb, $uad, $donnees) {
    $site = $donnees['site'];
    $id = $donnees['id'];

    //  UGB Loans ?
    $stmt1 = $ugb->prepare("SELECT COUNT(*) FROM PRET WHERE IdOuv = ? AND date_retour IS NULL");
    $stmt1->execute([$id]);
    if ($stmt1->fetchColumn() > 0) {
        return ['success' => false, 'error' => 'Impossible de supprimer : cet ouvrage est actuellement emprunté par un étudiant UGB.'];
    }

    //  UAD Loans ?
    $stmt2 = $uad->prepare("SELECT COUNT(*) FROM PRET WHERE IdOuv = ? AND date_retour IS NULL");
    $stmt2->execute([$id]);
    if ($stmt2->fetchColumn() > 0) {
        return ['success' => false, 'error' => 'Impossible de supprimer : cet ouvrage est actuellement emprunté par un étudiant UAD.'];
    }

    $pdo = ($site === 'UGB') ? $ugb : $uad;
    $table = ($site === 'UGB') ? 'OUVRAGE_ugb' : 'OUVRAGE_uad';
    $pdo->prepare("DELETE FROM $table WHERE IdOuv = ?")->execute([$id]);
    return ['success' => true];
}

function sauvegarderEmploye($ugb, $uad, $donnees) {
    $site = $donnees['site'];
    $pdo = ($site === 'UGB') ? $ugb : $uad;
    $table = ($site === 'UGB') ? 'EMPLOYE_ugb' : 'EMPLOYE_uad';

    if (empty($donnees['id'])) {
        $nouvelId = obtenirProchainId($pdo, $table, 'IdEmp');
        $pdo->prepare("INSERT INTO $table (IdEmp, nom, adresse, statut, Bibliotheque) VALUES (?, ?, ?, ?, ?)")
            ->execute([$nouvelId, $donnees['nom'], $donnees['adresse'], $donnees['statut'], $site]);
    } else {
        $pdo->prepare("UPDATE $table SET nom=?, adresse=?, statut=? WHERE IdEmp=?")
            ->execute([$donnees['nom'], $donnees['adresse'], $donnees['statut'], $donnees['id']]);
    }
    return ['success' => true];
}

function supprimerEmploye($ugb, $uad, $donnees) {
    $site = $donnees['site'];
    $id = $donnees['id'];

    if (($site === 'UGB' && $id == 1) || ($site === 'UAD' && $id == 1)) {
        return ['success' => false, 'error' => 'Action interdite : Impossible de supprimer l\'Administrateur Principal.'];
    }

    $pdo = ($site === 'UGB') ? $ugb : $uad;
    $table = ($site === 'UGB') ? 'EMPLOYE_ugb' : 'EMPLOYE_uad';
    $pdo->prepare("DELETE FROM $table WHERE IdEmp = ?")->execute([$id]);
    return ['success' => true];
}

function recupererStatsGlobales($ugb, $uad) {
    $etud_ugb = $ugb->query("SELECT COUNT(*) as compte, SUM(nbreEmprunts) as emprunts FROM ETUDIANT_ugb")->fetch(PDO::FETCH_ASSOC);
    $livre_ugb = $ugb->query("SELECT COUNT(*) as compte FROM OUVRAGE_ugb")->fetch(PDO::FETCH_ASSOC);
    $emp_ugb = $ugb->query("SELECT COUNT(*) as compte FROM EMPLOYE_ugb")->fetch(PDO::FETCH_ASSOC);

    $etud_uad = $uad->query("SELECT COUNT(*) as compte, SUM(nbreEmprunts) as emprunts FROM ETUDIANT_uad")->fetch(PDO::FETCH_ASSOC);
    $livre_uad = $uad->query("SELECT COUNT(*) as compte FROM OUVRAGE_uad")->fetch(PDO::FETCH_ASSOC);
    $emp_uad = $uad->query("SELECT COUNT(*) as compte FROM EMPLOYE_uad")->fetch(PDO::FETCH_ASSOC);

    return [
        'students' => [
            'total' => $etud_ugb['compte'] + $etud_uad['compte'],
            'ugb' => $etud_ugb['compte'],
            'uad' => $etud_uad['compte']
        ],
        'books' => [
            'total' => $livre_ugb['compte'] + $livre_uad['compte'],
            'ugb' => $livre_ugb['compte'],
            'uad' => $livre_uad['compte']
        ],
        'loans' => [
            'total' => ($etud_ugb['emprunts'] ?? 0) + ($etud_uad['emprunts'] ?? 0),
            'ugb' => $etud_ugb['emprunts'] ?? 0,
            'uad' => $etud_uad['emprunts'] ?? 0
        ],
        'employees' => [
            'total' => $emp_ugb['compte'] + $emp_uad['compte'],
            'ugb' => $emp_ugb['compte'],
            'uad' => $emp_uad['compte']
        ]
    ];
}

// Reponses aux requetes 
$idUtilisateur = isset($_GET['id_utilisateur']) ? $_GET['id_utilisateur'] : null;

if ($method === 'GET') {
    if ($action === 'etudiants') {
        echo json_encode(recupererEtudiants($pdo_ugb, $pdo_uad));
    } elseif ($action === 'etudiants_avec_emprunts') {
        echo json_encode(recupererEmprunteurs($pdo_ugb, $pdo_uad));
    } elseif ($action === 'ouvrages') {
        echo json_encode(recupererOuvrages($pdo_ugb, $pdo_uad, $idUtilisateur));
    } elseif ($action === 'statistiques') {
        echo json_encode(recupererStatsGlobales($pdo_ugb, $pdo_uad));
    } elseif ($action === 'employes') {
        echo json_encode(recupererEmployes($pdo_ugb, $pdo_uad, $idUtilisateur));
    } elseif ($action === 'emprunts_etudiant') {
        $id = isset($_GET['id_etudiant']) ? $_GET['id_etudiant'] : 0;
        $site = isset($_GET['site']) ? $_GET['site'] : null;
        echo json_encode(recupererEmpruntsEtudiant($pdo_ugb, $pdo_uad, $id, $site));
    } else {
        echo json_encode(['message' => 'L\'API est opérationnelle']);
    }
} elseif ($method === 'POST') {
    $entree = json_decode(file_get_contents('php://input'), true);
    if (!is_array($entree)) {
        echo json_encode(['error' => 'Entrée JSON invalide']);
        exit;
    }

    try {
        if ($action === 'emprunt') {
            echo json_encode(effectuerEmprunt($pdo_ugb, $pdo_uad, $entree));
        } elseif ($action === 'retour') {
            echo json_encode(effectuerRetour($pdo_ugb, $pdo_uad, $entree));
        } elseif ($action === 'connexion') {
            echo json_encode(connexion($pdo_ugb, $pdo_uad, $entree));
        } elseif ($action === 'sauvegarder_etudiant') {
            echo json_encode(sauvegarderEtudiant($pdo_ugb, $pdo_uad, $entree));
        } elseif ($action === 'supprimer_etudiant') {
            echo json_encode(supprimerEtudiant($pdo_ugb, $pdo_uad, $entree));
        } elseif ($action === 'sauvegarder_ouvrage') {
            echo json_encode(sauvegarderOuvrage($pdo_ugb, $pdo_uad, $entree));
        } elseif ($action === 'supprimer_ouvrage') {
            echo json_encode(supprimerOuvrage($pdo_ugb, $pdo_uad, $entree));
        } elseif ($action === 'sauvegarder_employe') {
            echo json_encode(sauvegarderEmploye($pdo_ugb, $pdo_uad, $entree));
        } elseif ($action === 'supprimer_employe') {
            echo json_encode(supprimerEmploye($pdo_ugb, $pdo_uad, $entree));
        } else {
            echo json_encode(['error' => 'Action invalide']);
        }
    } catch (Throwable $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erreur Interne du Serveur', 'details' => $e->getMessage()]);
    }
}
?>
