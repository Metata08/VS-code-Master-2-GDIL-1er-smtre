<?php
// Configuration des Connexions aux Bases de Données

// UGB (PostgreSQL)
$config_ugb = [
    'host' => 'localhost',
    'port' => '5432',
    'dbname' => 'ugb_db',
    'user' => 'mg4',
    'password' => 'ameth200'
];

// UAD (MySQL)
$config_uad = [
    'host' => 'localhost',
    'port' => '3306',
    'dbname' => 'uad_db',
    'user' => 'mg4',
    'password' => 'ameth200'
];

function obtenirConnexionUGB() {
    global $config_ugb;
    try {
        $dsn = "pgsql:host={$config_ugb['host']};port={$config_ugb['port']};dbname={$config_ugb['dbname']}";
        return new PDO($dsn, $config_ugb['user'], $config_ugb['password'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    } catch (PDOException $e) {
        die("Échec de connexion à UGB : " . $e->getMessage());
    }
}

function obtenirConnexionUAD() {
    global $config_uad;
    try {
        $dsn = "mysql:host={$config_uad['host']};port={$config_uad['port']};dbname={$config_uad['dbname']};charset=utf8mb4";
        return new PDO($dsn, $config_uad['user'], $config_uad['password'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    } catch (PDOException $e) {
        die("Échec de connexion à UAD : " . $e->getMessage());
    }
}
?>

