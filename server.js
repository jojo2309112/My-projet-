const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Connexion MySQL
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',        // Ton utilisateur MySQL
    password: '',        // Ton mot de passe MySQL
    database: 'aeroport'
});

db.connect((err) => {
    if(err) {
        console.error('Erreur de connexion MySQL:', err);
        return;
    }
    console.log('✅ Connecté à MySQL');
    
    // Création des tables
    const createTables = `
        CREATE TABLE IF NOT EXISTS avions (
            id INT PRIMARY KEY AUTO_INCREMENT,
            immatriculation VARCHAR(20) UNIQUE NOT NULL,
            modele VARCHAR(100) NOT NULL,
            capacite INT NOT NULL,
            compagnie VARCHAR(100) NOT NULL
        );
        
        CREATE TABLE IF NOT EXISTS vols (
            id INT PRIMARY KEY AUTO_INCREMENT,
            numero_vol VARCHAR(10) UNIQUE NOT NULL,
            ville_depart VARCHAR(100) NOT NULL,
            ville_arrivee VARCHAR(100) NOT NULL,
            date_depart DATETIME NOT NULL,
            date_arrivee DATETIME NOT NULL,
            avion_id INT,
            FOREIGN KEY (avion_id) REFERENCES avions(id) ON DELETE SET NULL
        );
        
        CREATE TABLE IF NOT EXISTS passagers (
            id INT PRIMARY KEY AUTO_INCREMENT,
            nom VARCHAR(100) NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL,
            telephone VARCHAR(20),
            numero_passeport VARCHAR(20) UNIQUE NOT NULL
        );
        
        CREATE TABLE IF NOT EXISTS reservations (
            id INT PRIMARY KEY AUTO_INCREMENT,
            vol_id INT NOT NULL,
            passager_id INT NOT NULL,
            classe ENUM('Economique', 'Business', 'Première') DEFAULT 'Economique',
            numero_siege VARCHAR(5) NOT NULL,
            FOREIGN KEY (vol_id) REFERENCES vols(id) ON DELETE CASCADE,
            FOREIGN KEY (passager_id) REFERENCES passagers(id) ON DELETE CASCADE,
            UNIQUE KEY (vol_id, numero_siege)
        );
    `;
    
    db.query(createTables, (err) => {
        if(err) console.error('Erreur création tables:', err);
        else console.log('✅ Tables créées/vérifiées');
    });
});

// ============ ROUTES AVIONS ============
app.get('/avions', (req, res) => {
    db.query('SELECT * FROM avions', (err, results) => {
        if(err) return res.status(500).json(err);
        res.json(results);
    });
});

app.post('/avions', (req, res) => {
    const {immatriculation, modele, capacite, compagnie} = req.body;
    db.query('INSERT INTO avions (immatriculation, modele, capacite, compagnie) VALUES (?,?,?,?)',
        [immatriculation, modele, capacite, compagnie], (err, result) => {
        if(err) return res.status(500).json(err);
        res.json({id: result.insertId});
    });
});

app.put('/avions/:id', (req, res) => {
    const {immatriculation, modele, capacite, compagnie} = req.body;
    db.query('UPDATE avions SET immatriculation=?, modele=?, capacite=?, compagnie=? WHERE id=?',
        [immatriculation, modele, capacite, compagnie, req.params.id], (err) => {
        if(err) return res.status(500).json(err);
        res.json({message: 'Modifié'});
    });
});

app.delete('/avions/:id', (req, res) => {
    db.query('DELETE FROM avions WHERE id=?', [req.params.id], (err) => {
        if(err) return res.status(500).json(err);
        res.json({message: 'Supprimé'});
    });
});

// ============ ROUTES VOLS ============
app.get('/vols', (req, res) => {
    db.query(`SELECT v.*, a.immatriculation, a.modele 
              FROM vols v 
              LEFT JOIN avions a ON v.avion_id = a.id 
              ORDER BY v.date_depart`, (err, results) => {
        if(err) return res.status(500).json(err);
        res.json(results);
    });
});

app.post('/vols', (req, res) => {
    const {numero_vol, ville_depart, ville_arrivee, date_depart, date_arrivee, avion_id} = req.body;
    db.query('INSERT INTO vols (numero_vol, ville_depart, ville_arrivee, date_depart, date_arrivee, avion_id) VALUES (?,?,?,?,?,?)',
        [numero_vol, ville_depart, ville_arrivee, date_depart, date_arrivee, avion_id], (err, result) => {
        if(err) return res.status(500).json(err);
        res.json({id: result.insertId});
    });
});

app.put('/vols/:id', (req, res) => {
    const {numero_vol, ville_depart, ville_arrivee, date_depart, date_arrivee, avion_id} = req.body;
    db.query('UPDATE vols SET numero_vol=?, ville_depart=?, ville_arrivee=?, date_depart=?, date_arrivee=?, avion_id=? WHERE id=?',
        [numero_vol, ville_depart, ville_arrivee, date_depart, date_arrivee, avion_id, req.params.id], (err) => {
        if(err) return res.status(500).json(err);
        res.json({message: 'Modifié'});
    });
});

app.delete('/vols/:id', (req, res) => {
    db.query('DELETE FROM vols WHERE id=?', [req.params.id], (err) => {
        if(err) return res.status(500).json(err);
        res.json({message: 'Supprimé'});
    });
});

// ============ ROUTES PASSAGERS ============
app.get('/passagers', (req, res) => {
    db.query('SELECT * FROM passagers', (err, results) => {
        if(err) return res.status(500).json(err);
        res.json(results);
    });
});

app.post('/passagers', (req, res) => {
    const {nom, email, telephone, numero_passeport} = req.body;
    db.query('INSERT INTO passagers (nom, email, telephone, numero_passeport) VALUES (?,?,?,?)',
        [nom, email, telephone, numero_passeport], (err, result) => {
        if(err) return res.status(500).json(err);
        res.json({id: result.insertId});
    });
});

app.put('/passagers/:id', (req, res) => {
    const {nom, email, telephone, numero_passeport} = req.body;
    db.query('UPDATE passagers SET nom=?, email=?, telephone=?, numero_passeport=? WHERE id=?',
        [nom, email, telephone, numero_passeport, req.params.id], (err) => {
        if(err) return res.status(500).json(err);
        res.json({message: 'Modifié'});
    });
});

app.delete('/passagers/:id', (req, res) => {
    db.query('DELETE FROM passagers WHERE id=?', [req.params.id], (err) => {
        if(err) return res.status(500).json(err);
        res.json({message: 'Supprimé'});
    });
});

// ============ ROUTES RESERVATIONS ============
app.get('/reservations', (req, res) => {
    db.query(`SELECT r.*, v.numero_vol, p.nom as nom_passager 
              FROM reservations r
              JOIN vols v ON r.vol_id = v.id
              JOIN passagers p ON r.passager_id = p.id`, (err, results) => {
        if(err) return res.status(500).json(err);
        res.json(results);
    });
});

app.post('/reservations', (req, res) => {
    const {vol_id, passager_id, classe, numero_siege} = req.body;
    db.query('INSERT INTO reservations (vol_id, passager_id, classe, numero_siege) VALUES (?,?,?,?)',
        [vol_id, passager_id, classe, numero_siege], (err, result) => {
        if(err) return res.status(500).json(err);
        res.json({id: result.insertId});
    });
});

app.put('/reservations/:id', (req, res) => {
    const {vol_id, passager_id, classe, numero_siege} = req.body;
    db.query('UPDATE reservations SET vol_id=?, passager_id=?, classe=?, numero_siege=? WHERE id=?',
        [vol_id, passager_id, classe, numero_siege, req.params.id], (err) => {
        if(err) return res.status(500).json(err);
        res.json({message: 'Modifié'});
    });
});

app.delete('/reservations/:id', (req, res) => {
    db.query('DELETE FROM reservations WHERE id=?', [req.params.id], (err) => {
        if(err) return res.status(500).json(err);
        res.json({message: 'Supprimé'});
    });
});

// Démarrer le serveur
app.listen(3000, () => {
    console.log('🚀 Serveur démarré sur http://localhost:3000');
});