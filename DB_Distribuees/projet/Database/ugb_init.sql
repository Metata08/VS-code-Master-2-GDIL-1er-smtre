-- Active: 1735344807906@@127.0.0.1@5432@ugb_db
-- PostgreSQL Initialization for UGB Site
-- Database: ugb_db
-- Refactored to align with "Projet Master UGB 2025" and BDD.SQL logic

-- 1. Table: AUTEUR
CREATE TABLE AUTEUR (
    IdAut INT PRIMARY KEY,
    nom_auteur VARCHAR(100) NOT NULL
);

-- 2. Table: EMPLOYE_ugb
CREATE TABLE EMPLOYE_ugb (
    IdEmp INT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    adresse VARCHAR(255),
    statut VARCHAR(50),
    Bibliotheque VARCHAR(50) DEFAULT 'UGB' CHECK (Bibliotheque = 'UGB')
);

-- 3. Table: ETUDIANT_ugb
CREATE TABLE ETUDIANT_ugb (
    IdEtud INT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    adresse VARCHAR(255),
    universite VARCHAR(50) DEFAULT 'UGB' CHECK (universite = 'UGB'),
    specialite VARCHAR(100),
    nbreEmprunts INT DEFAULT 0 CHECK (nbreEmprunts >= 0)
);

-- 4. Table: OUVRAGE_ugb
CREATE TABLE OUVRAGE_ugb (
    IdOuv INT PRIMARY KEY,
    titre VARCHAR(200) NOT NULL,
    IdAut INT,
    editeur VARCHAR(100),
    annee INT,
    domaine VARCHAR(100),
    stock INT DEFAULT 0 CHECK (stock >= 0),
    site VARCHAR(50) DEFAULT 'UGB' CHECK (site = 'UGB'),
    FOREIGN KEY (IdAut) REFERENCES AUTEUR(IdAut)
);

-- 5. Table: PRET
-- Note: Adaptation Distribuée. Pas de FK sur IdOuv.
CREATE TABLE PRET (
    IdOuv INT NOT NULL,
    IdEtud INT NOT NULL,
    date_emprunt DATE NOT NULL,
    date_retour DATE,
    date_echeance DATE,
    site_ouvrage VARCHAR(10) DEFAULT 'UGB' NOT NULL,
    PRIMARY KEY (IdOuv, IdEtud, date_emprunt),
    FOREIGN KEY (IdEtud) REFERENCES ETUDIANT_ugb(IdEtud),
    CHECK (date_retour IS NULL OR date_retour >= date_emprunt)
);

-- =============================================
-- Data Seeding (Données initiales)
-- =============================================

-- Auteurs
INSERT INTO AUTEUR VALUES (1, 'Victor Hugo'), (2, 'Chinua Achebe'), (3, 'Mariama Ba');

-- Employés
INSERT INTO EMPLOYE_ugb VALUES (1, 'Moussa Diop', 'Saint-Louis', 'Bibliothecaire', 'UGB');
INSERT INTO EMPLOYE_ugb VALUES (2, 'Fatou Ndiaye', 'Saint-Louis', 'Archiviste', 'UGB');

-- Étudiants
INSERT INTO ETUDIANT_ugb VALUES (1, 'Amadou Sow', 'Village UGB', 'UGB', 'Informatique', 0);
INSERT INTO ETUDIANT_ugb VALUES (2, 'Aminata Fall', 'Sanar', 'UGB', 'Mathematiques', 0);
INSERT INTO ETUDIANT_ugb VALUES (3, 'Cheikh Gueye', 'Saint-Louis', 'UGB', 'Geographie', 0);

-- Ouvrages
INSERT INTO OUVRAGE_ugb VALUES (1, 'Une si longue lettre', 3, 'NEA', 1979, 'Litterature', 5, 'UGB');
INSERT INTO OUVRAGE_ugb VALUES (2, 'Les Miserables', 1, 'Gallimard', 1862, 'Litterature', 2, 'UGB');

-- =============================================
-- Initial Loans (Prêts initiaux)
-- =============================================

-- 1. Amadou Sow (1) emprunte "Une si longue lettre" (1)
INSERT INTO PRET (IdOuv, IdEtud, date_emprunt, date_retour, date_echeance, site_ouvrage) 
VALUES (1, 1, CURRENT_DATE, NULL, CURRENT_DATE + INTERVAL '7' DAY, 'UGB');

-- 2. Amadou Sow (1) emprunte "Les Miserables" (2)
INSERT INTO PRET (IdOuv, IdEtud, date_emprunt, date_retour, date_echeance, site_ouvrage) 
VALUES (2, 1, CURRENT_DATE, NULL, CURRENT_DATE + INTERVAL '7' DAY, 'UGB');

-- 3. Aminata Fall (2) emprunte "Une si longue lettre" (1)
INSERT INTO PRET (IdOuv, IdEtud, date_emprunt, date_retour, date_echeance, site_ouvrage) 
VALUES (1, 2, CURRENT_DATE, NULL, CURRENT_DATE + INTERVAL '7' DAY, 'UGB');

-- 4. Cheikh Gueye (3) emprunte "Les Miserables" (2)
INSERT INTO PRET (IdOuv, IdEtud, date_emprunt, date_retour, date_echeance, site_ouvrage) 
VALUES (2, 3, CURRENT_DATE, NULL, CURRENT_DATE + INTERVAL '7' DAY, 'UGB');

-- Mise à jour cohérence (Stock et Compteur)
-- Amadou: 2 emprunts
UPDATE ETUDIANT_ugb SET nbreEmprunts = 2 WHERE IdEtud = 1;
-- Aminata: 1 emprunt
UPDATE ETUDIANT_ugb SET nbreEmprunts = 1 WHERE IdEtud = 2;
-- Cheikh: 1 emprunt
UPDATE ETUDIANT_ugb SET nbreEmprunts = 1 WHERE IdEtud = 3;

-- Stocks
-- Book 1: -2 (Amadou, Aminata)
UPDATE OUVRAGE_ugb SET stock = stock - 2 WHERE IdOuv = 1;
-- Book 2: -2 (Amadou, Cheikh)
UPDATE OUVRAGE_ugb SET stock = stock - 2 WHERE IdOuv = 2;
