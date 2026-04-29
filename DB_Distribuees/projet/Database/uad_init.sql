-- Active: 1735344807906@@127.0.0.1@5432@ugb_db
-- MySQL Initialization for UAD Site
-- Database: uad_db
-- Refactored to align with BDD.SQL logic

SET FOREIGN_KEY_CHECKS = 0;

-- 1. Table: AUTEUR
CREATE TABLE IF NOT EXISTS AUTEUR (
    IdAut INT PRIMARY KEY,
    nom_auteur VARCHAR(100) NOT NULL
);

-- 2. Table: EMPLOYE_uad
CREATE TABLE IF NOT EXISTS EMPLOYE_uad (
    IdEmp INT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    adresse VARCHAR(255),
    statut VARCHAR(50),
    Bibliotheque VARCHAR(50) DEFAULT 'UAD'
);

-- 3. Table: ETUDIANT_uad
CREATE TABLE IF NOT EXISTS ETUDIANT_uad (
    IdEtud INT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    adresse VARCHAR(255),
    universite VARCHAR(50) DEFAULT 'UAD',
    specialite VARCHAR(100),
    nbreEmprunts INT DEFAULT 0,
    CHECK (nbreEmprunts >= 0)
);

-- 4. Table: OUVRAGE_uad
CREATE TABLE IF NOT EXISTS OUVRAGE_uad (
    IdOuv INT PRIMARY KEY,
    titre VARCHAR(200) NOT NULL,
    IdAut INT,
    editeur VARCHAR(100),
    annee INT,
    domaine VARCHAR(100),
    stock INT DEFAULT 0,
    site VARCHAR(50) DEFAULT 'UAD',
    FOREIGN KEY (IdAut) REFERENCES AUTEUR(IdAut),
    CHECK (stock >= 0)
);

-- 5. Table: PRET
-- Note: Pas de FK sur IdOuv pour permettre livres distants (UGB)
CREATE TABLE IF NOT EXISTS PRET (
    IdOuv INT NOT NULL,
    IdEtud INT NOT NULL,
    date_emprunt DATE NOT NULL,
    date_retour DATE,
    date_echeance DATE,
    site_ouvrage VARCHAR(10) DEFAULT 'UAD' NOT NULL,
    PRIMARY KEY (IdOuv, IdEtud, date_emprunt),
    FOREIGN KEY (IdEtud) REFERENCES ETUDIANT_uad(IdEtud)
);

SET FOREIGN_KEY_CHECKS = 1;

-- =============================================
-- Data Seeding
-- =============================================

-- Auteurs
INSERT INTO AUTEUR (IdAut, nom_auteur)
SELECT 1, 'Victor Hugo' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM AUTEUR WHERE IdAut = 1);

INSERT INTO AUTEUR (IdAut, nom_auteur)
SELECT 2, 'Chinua Achebe' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM AUTEUR WHERE IdAut = 2);

INSERT INTO AUTEUR (IdAut, nom_auteur)
SELECT 3, 'Mariama Ba' FROM dual
WHERE NOT EXISTS (SELECT 1 FROM AUTEUR WHERE IdAut = 3);

-- Employés
INSERT INTO EMPLOYE_uad VALUES (1, 'Ibrahima Gaye', 'Bambey', 'Responsable', 'UAD');
INSERT INTO EMPLOYE_uad VALUES (2, 'Awa Diouf', 'Diourbel', 'Agent', 'UAD');

-- Étudiants (IDs 2000+)
INSERT INTO ETUDIANT_uad VALUES (1, 'Modou Seck', 'Campus UAD', 'UAD', 'Sante', 0);
INSERT INTO ETUDIANT_uad VALUES (2, 'Khady Toure', 'Bambey', 'UAD', 'Economie', 0);
INSERT INTO ETUDIANT_uad VALUES (3, 'Oumar Sy', 'Thies', 'UAD', 'Droit', 0);

-- Ouvrages
INSERT INTO OUVRAGE_uad VALUES (1, 'Things Fall Apart', 2, 'Penguin', 1958, 'Litterature', 4, 'UAD');
INSERT INTO OUVRAGE_uad VALUES (2, 'Programmation Web', 1, 'Eyrolles', 2024, 'Informatique', 10, 'UAD');

-- =============================================
-- Initial Loans (Prêts initiaux)
-- =============================================

-- 1. Modou Seck (1) emprunte "Things Fall Apart" (1)
INSERT INTO PRET (IdOuv, IdEtud, date_emprunt, date_retour, date_echeance, site_ouvrage) 
VALUES (1, 1, CURDATE(), NULL, DATE_ADD(CURDATE(), INTERVAL 7 DAY), 'UAD');

-- 2. Modou Seck (1) emprunte "Programmation Web" (2)
INSERT INTO PRET (IdOuv, IdEtud, date_emprunt, date_retour, date_echeance, site_ouvrage) 
VALUES (2, 1, CURDATE(), NULL, DATE_ADD(CURDATE(), INTERVAL 7 DAY), 'UAD');

-- 3. Khady Toure (2) emprunte "Things Fall Apart" (1)
INSERT INTO PRET (IdOuv, IdEtud, date_emprunt, date_retour, date_echeance, site_ouvrage) 
VALUES (1, 2, CURDATE(), NULL, DATE_ADD(CURDATE(), INTERVAL 7 DAY), 'UAD');

-- 4. Oumar Sy (3) emprunte "Things Fall Apart" (1)
INSERT INTO PRET (IdOuv, IdEtud, date_emprunt, date_retour, date_echeance, site_ouvrage) 
VALUES (1, 3, CURDATE(), NULL, DATE_ADD(CURDATE(), INTERVAL 7 DAY), 'UAD');

-- Mise à jour cohérence
-- Modou: 2 emprunts
UPDATE ETUDIANT_uad SET nbreEmprunts = 2 WHERE IdEtud = 1;
-- Khady: 1 emprunt
UPDATE ETUDIANT_uad SET nbreEmprunts = 1 WHERE IdEtud = 2;
-- Oumar: 1 emprunt
UPDATE ETUDIANT_uad SET nbreEmprunts = 1 WHERE IdEtud = 3;

-- Stocks
-- Book 1: -3 (Modou, Khady, Oumar)
UPDATE OUVRAGE_uad SET stock = stock - 3 WHERE IdOuv = 1;
-- Book 2: -1 (Modou)
UPDATE OUVRAGE_uad SET stock = stock - 1 WHERE IdOuv = 2;
