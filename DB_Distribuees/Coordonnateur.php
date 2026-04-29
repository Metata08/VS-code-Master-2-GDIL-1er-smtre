<?php
require_once 'paramConnexionBD.php';

class Coordonnateur {
    private $pdoSite1;

    private $pdoSite2;
    private $pdoSite3;

    public function __construct() {
        try {
            // PostgreSQL site1
            $dsnSite1 = "pgsql:host=" . site1_HOST . ";port=" . site1_PORT . ";dbname=" . site1_DBNAME;
            $this->pdoSite1 = new PDO($dsnSite1, site1_USER, site1_PASSWORD);
            $this->pdoSite1->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            
            // PostgreSQL site3
               $dsnSite3 = "pgsql:host=" . site3_HOST . ";port=" . site3_PORT . ";dbname=" . site3_DBNAME;
            $this->pdoSite3 = new PDO($dsnSite3, site3_USER, site3_PASSWORD);
            $this->pdoSite3->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            

            // MySQL site2

            $dsnSite2 = "mysql:host=" . site2_HOST . ";port=" . site2_PORT . ";dbname=" . site2_DBNAME;
            $this->pdoSite2 = new PDO($dsnSite2, site2_USER, site2_PASSWORD);
            $this->pdoSite2->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

            echo "<p><em>Connexion vers les bases de données des siteseffectuées avce succes .</em></p>";

        } catch (PDOException $e) {
            die("Erreur de connexion : " . $e->getMessage());
        }
    }

   public function createClient(string $nom, string $ville): string {
        $sql = "INSERT INTO Client (nom, ville) VALUES (:nom, :ville)";
        
        if (strtolower($ville) === 'dakar') {
            echo "<p><em>Redirige la requetes  du client '$nom' vers le Site 1 (PostgreSQL)...</em></p>";
            $requete = $this->pdoSite1->prepare($sql);
            $requete->execute(['nom' => $nom, 'ville' => $ville]);
            return "s1-" . $this->pdoSite1->lastInsertId('client_nclient_seq');
        } else {
            echo "<p><em>Redirige la requetes  du client '$nom' vers le Site 2 (MySQL)...</em></p>";
            $requete = $this->pdoSite2->prepare($sql);
            $requete->execute(['nom' => $nom, 'ville' => $ville]);
            return "s2-" . $this->pdoSite2->lastInsertId();
        }
    }

    //  Cereer 1commande dans le Site 3.

    public function createCommande(string $nclient, string $produit, int $qte): bool {
        echo "<p><em>commande pour le client #$nclient vers le Site 3 (MySQL)...</em></p>";
        $sql = "INSERT INTO Commande (nclient, produit, qte) VALUES (:nclient, :produit, :qte)";
        $requete = $this->pdoSite3->prepare($sql);
        //ID composite pour savoir d'où vient le client
        return $requete->execute(['nclient' => $nclient, 'produit' => $produit, 'qte' => $qte]);
    }


//  tous les clients de tous les sites.


    public function getAllClients(): array {
        echo "<p><em>Tous les clients dans les sites 1 et 2...</em></p>";
        
        $requete1 = $this->pdoSite1->query("SELECT nclient, nom, ville, 'Site 1' as source FROM Client");
        $clientsDakar = $requete1->fetchAll(PDO::FETCH_ASSOC);

        $requete2 = $this->pdoSite2->query("SELECT nclient, nom, ville, 'Site 2' as source FROM Client");
        $clientsHorsDakar = $requete2->fetchAll(PDO::FETCH_ASSOC);

        return array_merge($clientsDakar, $clientsHorsDakar);
    }
    
       // les commandes du site 3.

    public function getAllCommandes(): array {
        echo "<p><em> Toutes les commandesdans la Site 3 ...</em></p>";
        $requete = $this->pdoSite3->query("SELECT ncde, nclient, produit, qte, 'Site 3 (MySQL)' as source FROM Commande");
        return $requete->fetchAll(PDO::FETCH_ASSOC);
    }
}

?>