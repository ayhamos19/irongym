-- Base de données : IronGym
CREATE DATABASE IF NOT EXISTS irongym CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE irongym;

-- Table des utilisateurs
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    telephone VARCHAR(20),
    date_naissance DATE,
    sexe ENUM('homme','femme','autre','non_precise') DEFAULT 'non_precise',
    objectif ENUM('perte_de_poids','prise_de_masse','endurance','remise_en_forme','autre') DEFAULT 'remise_en_forme',
    photo VARCHAR(255) DEFAULT NULL,
    role ENUM('membre','admin','subadmin') DEFAULT 'membre',
    date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des abonnements
CREATE TABLE IF NOT EXISTS abonnements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    description TEXT,
    prix DECIMAL(10,2) NOT NULL,
    duree_jours INT NOT NULL,
    actif TINYINT(1) DEFAULT 1
);

-- Table des abonnements des membres
CREATE TABLE IF NOT EXISTS membres_abonnements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    abonnement_id INT NOT NULL,
    date_debut DATE NOT NULL,
    date_fin DATE NOT NULL,
    statut ENUM('actif','expire','suspendu') DEFAULT 'actif',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (abonnement_id) REFERENCES abonnements(id)
);

-- Table des paiements
CREATE TABLE IF NOT EXISTS paiements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    abonnement_id INT NOT NULL,
    montant DECIMAL(10,2) NOT NULL,
    methode VARCHAR(50) NOT NULL DEFAULT 'carte',
    reference VARCHAR(40) NOT NULL UNIQUE,
    statut ENUM('paye','echoue') DEFAULT 'paye',
    date_paiement TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (abonnement_id) REFERENCES abonnements(id)
);

-- Table des séances/cours
CREATE TABLE IF NOT EXISTS cours (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titre VARCHAR(150) NOT NULL,
    description TEXT,
    coach VARCHAR(100),
    categorie ENUM('cardio','musculation','yoga','zumba','boxe','natation','autre') DEFAULT 'autre',
    capacite_max INT DEFAULT 20,
    duree_minutes INT DEFAULT 60,
    date_heure DATETIME NOT NULL,
    actif TINYINT(1) DEFAULT 1
);

-- Table des inscriptions aux cours
CREATE TABLE IF NOT EXISTS inscriptions_cours (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    cours_id INT NOT NULL,
    date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (cours_id) REFERENCES cours(id) ON DELETE CASCADE,
    UNIQUE KEY unique_inscription (user_id, cours_id)
);

-- Table des équipements
CREATE TABLE IF NOT EXISTS equipements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(150) NOT NULL,
    description TEXT,
    categorie ENUM('cardio','musculation','stretching','autre') DEFAULT 'autre',
    quantite INT DEFAULT 1,
    etat ENUM('bon','moyen','mauvais') DEFAULT 'bon',
    date_achat DATE,
    image VARCHAR(255) DEFAULT NULL
);

-- Données initiales : admin
INSERT INTO users (nom, prenom, email, password, sexe, role) VALUES
('Admin', 'IronGym', 'admin@gympro.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'non_precise', 'admin');
-- Mot de passe par défaut: password

-- Données initiales : abonnements
INSERT INTO abonnements (nom, description, prix, duree_jours) VALUES
('Mensuel Basic', 'Accès salle de sport et vestiaires', 49.99, 30),
('Mensuel Premium', 'Accès illimité + cours collectifs inclus', 79.99, 30),
('Trimestriel', 'Accès illimité 3 mois + bilan de forme offert', 199.99, 90),
('Annuel VIP', 'Accès illimité 1 an + coaching personnalisé + spa', 599.99, 365);

-- Données initiales : cours
INSERT INTO cours (titre, description, coach, categorie, capacite_max, duree_minutes, date_heure) VALUES
('Cardio Intense', 'Brûlez les calories avec ce cours cardio dynamique', 'Karim Ben Ali', 'cardio', 15, 45, DATE_ADD(NOW(), INTERVAL 1 DAY)),
('Yoga Flow', 'Detente et souplesse pour corps et esprit', 'Sonia Mrad', 'yoga', 12, 60, DATE_ADD(NOW(), INTERVAL 2 DAY)),
('Zumba Party', 'Dansez et perdez des calories en vous amusant', 'Leila Hamdi', 'zumba', 20, 60, DATE_ADD(NOW(), INTERVAL 3 DAY)),
('Boxe Fitness', 'Initiation à la boxe pour le fitness', 'Mehdi Trabelsi', 'boxe', 10, 60, DATE_ADD(NOW(), INTERVAL 4 DAY));

-- Données initiales : équipements
INSERT INTO equipements (nom, description, categorie, quantite, etat) VALUES
('Tapis de course', 'Tapis électronique avec inclinaison réglable', 'cardio', 8, 'bon'),
('Vélo elliptique', 'Vélo elliptique professionnel', 'cardio', 5, 'bon'),
('Banc de musculation', 'Banc réglable multi-positions', 'musculation', 6, 'bon'),
('Haltères (set complet)', 'Set d\'haltères de 2kg à 30kg', 'musculation', 3, 'bon'),
('Corde à sauter', 'Cordes professionnelles lestées', 'cardio', 15, 'bon'),
('Tapis de yoga', 'Tapis antidérapant 6mm', 'stretching', 20, 'bon');
