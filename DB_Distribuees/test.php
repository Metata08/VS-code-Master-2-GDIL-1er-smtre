<?php
require_once 'paramConnexionBD.php';

//  const  $pdoSite1;

//    const   $pdoSite2;
    

try {
           
            
            // PostgreSQL site3
               $dsnSite3 = "mysql:host=" . site3_HOST . ";port=" . site3_PORT . ";dbname=" . site3_DBNAME;
            $this->pdoSite3 = new PDO($dsnSite3, site3_USER, site3_PASSWORD);
            $this->pdoSite3->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            
            echo "<p><em>Connexion vers les bases de données des siteseffectuées avce succes .</em></p>";

        } catch (PDOException $e) {
            die("Erreur de connexion : " . $e->getMessage());
        }

      echo "<p><em>Tous les clients dans les sites 1 et 2...</em></p>";
        
        $requete1 = $this->pdoSite3->query("SELECT nclient, nom, ville, 'Site 1' as source FROM Commande");
        $Commandes = $requete1->fetchAll(PDO::FETCH_ASSOC);
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=
    <section>
                <h2>Liste des Commandes (Site 3)</h2>
                <table>
                    <thead>
                        <tr>
                            <th>N° Cde</th>
                            <th>N° Client</th>
                            <th>Produit</th>
                            <th>Qté</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($toutesLesCommandes as $commande): ?>
                            <tr>
                                <td><?php echo htmlspecialchars($commande['ncde']); ?></td>
                                <td><?php echo htmlspecialchars($commande['nclient']); ?></td>
                                <td><?php echo htmlspecialchars($commande['produit']); ?></td>
                                <td><?php echo htmlspecialchars($commande['qte']); ?></td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </section>, initial-scale=1.0">
    <title>Document</title>
</head>
<body>
    
</body>
</html>
      