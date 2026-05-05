// ==================== GESTION DE LA BASE DE DONNÉES ====================
const sqlite3 = require('sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

const db = new sqlite3.Database(path.join(__dirname, 'mcdjamal.db'));

// Création des tables
db.serialize(() => {
    // Table des utilisateurs
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT DEFAULT 'member',
                    is_verified INTEGER DEFAULT 1,

            bio TEXT,
            avatar_url TEXT,
            social_links TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) console.error('Erreur table users:', err);
        else console.log('✅ Table users prête');
    });

    // Table des morceaux
    db.run(`
        CREATE TABLE IF NOT EXISTS tracks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            tags TEXT,
            bpm INTEGER,
            key TEXT,
            description TEXT,
            audio_url TEXT NOT NULL,
            cover_url TEXT,
            license_url TEXT,
            producer_id INTEGER NOT NULL,
            allow_download INTEGER DEFAULT 0,
            plays INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (producer_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `, (err) => {
        if (err) console.error('Erreur table tracks:', err);
        else console.log('✅ Table tracks prête');
    });

    // Table des commentaires
    db.run(`
        CREATE TABLE IF NOT EXISTS comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            track_id INTEGER NOT NULL,
            user_id INTEGER NOT NULL,
            content TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (track_id) REFERENCES tracks(id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `, (err) => {
        if (err) console.error('Erreur table comments:', err);
        else console.log('✅ Table comments prête');
    });

    // Table des notes
    db.run(`
        CREATE TABLE IF NOT EXISTS ratings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            track_id INTEGER NOT NULL,
            user_id INTEGER NOT NULL,
            value INTEGER CHECK(value >= 1 AND value <= 5),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(track_id, user_id),
            FOREIGN KEY (track_id) REFERENCES tracks(id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `, (err) => {
        if (err) console.error('Erreur table ratings:', err);
        else console.log('✅ Table ratings prête');
    });

    // Table des notifications
    db.run(`
    CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        from_user_id INTEGER,
        track_id INTEGER,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        type TEXT DEFAULT 'info',
        is_read INTEGER DEFAULT 0,
        read_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (track_id) REFERENCES tracks(id) ON DELETE CASCADE
    )
    `, (err) => {
        if (err) console.error('Erreur table notifications:', err);
        else console.log('✅ Table notifications prête');
    });
    db.run("ALTER TABLE notifications ADD COLUMN track_id INTEGER", () => {});
db.run("ALTER TABLE notifications ADD COLUMN from_user_id INTEGER", () => {});

    // ===== COMPTES PAR DÉFAUT =====
    
    // Producteur par défaut (mot de passe: producer123)
    db.get("SELECT * FROM users WHERE username = 'producer'", (err, row) => {
        if (!row) {
            const hashedPassword = bcrypt.hashSync('producer123', 10);
            db.run(`
                INSERT INTO users (username, email, password, role, bio)
                VALUES ('producer', 'producer@mcdjamal.com', ?, 'producer', 'Producteur passionné de musique électronique')
            `, [hashedPassword], (err) => {
                if (err) console.error('Erreur création producer:', err);
                else console.log('✅ Compte producteur créé (producer/producer123)');
            });
        }
    });

    // Membre par défaut (mot de passe: member123)
    db.get("SELECT * FROM users WHERE username = 'member'", (err, row) => {
        if (!row) {
            const hashedPassword = bcrypt.hashSync('member123', 10);
            db.run(`
                INSERT INTO users (username, email, password, role, bio)
                VALUES ('member', 'member@test.com', ?, 'member', 'Amateur de musique')
            `, [hashedPassword], (err) => {
                if (err) console.error('Erreur création member:', err);
                else console.log('✅ Compte membre créé (member/member123)');
            });
        }
    });
});

module.exports = db;