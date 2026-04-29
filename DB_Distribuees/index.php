<?php
// Inclure le contrôleur de données
require_once 'Coordonnateur.php';

// Initialiser le contrôleur
$controller = new Coordonnateur();
$statusMessage = '';

$_SERVER['REQUEST_METHOD'] = 'GET';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Vérifier quelle action a été soumise
    if (isset($_POST['action'])) {
        
        // Ajouter un client
        if ($_POST['action'] === 'ajout_client' && !empty($_POST['nom']) && !empty($_POST['ville'])) {
            $nom = $_POST['nom'];
            $ville = $_POST['ville'];
            $newClientId = $controller->createClient($nom, $ville);
            $statusMessage = "Client '$nom' ajouté avec succès avec l'ID $newClientId !";
        }
        
        // Ajout  d'une commande
        elseif ($_POST['action'] === 'ajout_commande' && !empty($_POST['nclient']) && !empty($_POST['produit']) && !empty($_POST['qte'])) {
            $nclient = $_POST['nclient'];
            $produit = $_POST['produit'];
            $qte = intval($_POST['qte']);
            if ($controller->createCommande($nclient, $produit, $qte)) {
                $statusMessage = "Commande pour le client #$nclient ajoutée avec succès !";
            } else {
                $statusMessage = "Attention !! :Erreur lors de l'ajout de la commande.";
            }
        }
    }
}


$tousLesClients = $controller->getAllClients();
$toutesLesCommandes = $controller->getAllCommandes();

?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Interface</title>
    <style>
        body { font-family: sans-serif; margin: 0 auto; max-width: 1000px; padding: 20px; background-color: #f4f4f9; }
        h1, h2 { color: #333; }
        .container { display: flex; gap: 40px; }
        .column { flex: 1; }
        form { background: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 20px; }
        form div { margin-bottom: 15px; }
        label { display: block; margin-bottom: 5px; font-weight: bold; }
        input, select, button { width: 100%; padding: 10px; border-radius: 4px; border: 1px solid #ccc; box-sizing: border-box; }
        button { background-color: #007bff; color: white; border: none; cursor: pointer; font-size: 16px; }
        button:hover { background-color: #0056b3; }
        table { width: 100%; border-collapse: collapse; background: #fff; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        th, td { padding: 12px; border: 1px solid #ddd; text-align: left; }
        th { background-color: #e9ecef; }
        .status { background-color: #d4edda; color: #155724; border: 1px solid #c3e6cb; padding: 10px; border-radius: 4px; margin-bottom: 20px; }
    </style>
</head>
<body>
    <h1>Client - Commande </h1>
    
   <h4>
     <?php if ($statusMessage): ?>
        <div class="status"><?php echo htmlspecialchars($statusMessage); ?></div>
    <?php endif; ?>

   </h4>
   
    <div class="container">
      
        <div class="column">
            
            <section>
                <h2>Ajouter un Client</h2>
                <form action="interface.php" method="POST">
                    <input type="hidden" name="action" value="ajout_client">
                    <div>
                        <label for="nom">Nom du client :</label>
                        <input type="text" id="nom" name="nom" required>
                    </div>
                    <div>
                        <label for="ville">Ville :</label>
                        <input type="text" id="ville" name="ville" required>
                    </div>
                    <button type="submit">Ajouter Client</button>
                </form>
            </section>

            <!-- Formulaire pour ajouter une commande -->
            <section>
                <h2>Ajouter une Commande</h2>
                <form action="index.php" method="POST">
                    <input type="hidden" name="action" value="ajout_commande">
                    <div>
                        <label for="nclient">Client :</label>
                        <select id="nclient" name="nclient" required>
                            <option value="">-- Sélectionnez un client --</option>
                            <?php foreach ($tousLesClients as $client): ?>
                                <?php
                                    // Créer l'ID composite unique
                                    $prefix = ($client['source'] === 'Site 1') ? 's1' : 's2';
                                    $compositeId = $prefix . '-' . $client['nclient'];
                                ?>
                                <option value="<?php echo htmlspecialchars($compositeId); ?>">
                                    <?php echo htmlspecialchars($client['nom'] . ' (' . $client['ville'] . ')'); ?>
                                </option>
                            <?php endforeach; ?>
                        </select>
                    </div>
                    <div>
                        <label for="produit">Produit :</label>
                        <input type="text" id="produit" name="produit" required>
                    </div>
                    <div>
                        <label for="qte">Quantité :</label>
                        <input type="number" id="qte" name="qte" min="1" required>
                    </div>
                    <button type="submit">Ajouter Commande</button>
                </form>
            </section>
        </div>

        <!-- Colonne pour afficher les données -->
        <div class="column">
            <!-- Table des clients -->
            <section>
                <h2>Liste des Clients (Sites 1 & 2)</h2>
                <table>
                    <thead>
                        <tr>
                            <th>N° Client</th>
                            <th>Nom</th>
                            <th>Ville</th>
                            <th>Source de Données</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($tousLesClients as $client): ?>
                            <tr>
                                <td><?php echo htmlspecialchars($client['nclient']); ?></td>
                                <td><?php echo htmlspecialchars($client['nom']); ?></td>
                                <td><?php echo htmlspecialchars($client['ville']); ?></td>
                                <td><?php echo htmlspecialchars($client['source']); ?></td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </section>

            <!-- Table des commandes -->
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
            </section>
        </div>
    </div>
</body>
</html>