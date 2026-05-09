const sqlite3 = require('sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

const db = new sqlite3.Database(path.join(__dirname, 'mcdjamal.db'));

// Fonction pour ajouter une colonne sans erreur
function addColumn(table, column, type, defaultValue = '') {
    db.run(`ALTER TABLE ${table} ADD COLUMN ${column} ${type} DEFAULT '${defaultValue}'`, (err) => {
        if (err && !err.message.includes('duplicate column name')) {
            // Ignorer l'erreur si la colonne existe déjà
        } else if (!err) {
            console.log(`✅ Colonne ${column} ajoutée à ${table}`);
        }
    });
}

db.serialize(() => {
    // === TABLE USERS ===
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT DEFAULT 'member',
            bio TEXT,
            avatar_url TEXT,
            social_links TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) console.error('Erreur table users:', err);
        else console.log('✅ Table users prête');
    });

    // Ajout des colonnes supplémentaires
    setTimeout(() => {
        addColumn('users', 'gender', 'TEXT', '');
        addColumn('users', 'music_preferences', 'TEXT', '');
        addColumn('users', 'accepted_terms', 'INTEGER', '0');
        addColumn('users', 'daw', 'TEXT', '');
        addColumn('users', 'years_experience', 'INTEGER', '0');
        addColumn('users', 'accepted_copyright', 'INTEGER', '0');
        addColumn('users', 'is_banned', 'INTEGER', '0');
        addColumn('users', 'is_verified', 'INTEGER', '1');
        addColumn('users', 'country', 'TEXT', '');
        addColumn('users', 'music_styles', 'TEXT', '');
        addColumn('users', 'profile_completed', 'INTEGER', '0');
        addColumn('users', 'account_status', 'TEXT', 'free');
    }, 100);

    // === TABLE TRACKS ===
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
            is_hidden INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (producer_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `, (err) => {
        if (err) console.error('Erreur table tracks:', err);
        else console.log('✅ Table tracks prête');
    });

    // === TABLE COMMENTS ===
    db.run(`
        CREATE TABLE IF NOT EXISTS comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            track_id INTEGER NOT NULL,
            user_id INTEGER NOT NULL,
            content TEXT NOT NULL,
            is_hidden INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (track_id) REFERENCES tracks(id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `, (err) => {
        if (err) console.error('Erreur table comments:', err);
        else console.log('✅ Table comments prête');
    });

    // === TABLE RATINGS ===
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

    // === TABLE NOTIFICATIONS ===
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

    // === TABLE CONTACT MESSAGES ===
    db.run(`
        CREATE TABLE IF NOT EXISTS contact_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            message TEXT NOT NULL,
            user_id INTEGER,
            is_read INTEGER DEFAULT 0,
            ip_address TEXT,
            user_agent TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
        )
    `, (err) => {
        if (err) console.error('Erreur table contact_messages:', err);
        else console.log('✅ Table contact_messages prête');
    });

    // === TABLE VERIFICATION TOKENS ===
    db.run(`
        CREATE TABLE IF NOT EXISTS verification_tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            token TEXT NOT NULL UNIQUE,
            expires_at DATETIME NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `, (err) => {
        if (err) console.error('Erreur table verification_tokens:', err);
        else console.log('✅ Table verification_tokens prête');
    });

    // === TABLE PASSWORD RESET TOKENS ===
    db.run(`
        CREATE TABLE IF NOT EXISTS password_reset_tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            token TEXT NOT NULL UNIQUE,
            expires_at DATETIME NOT NULL,
            used INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `, (err) => {
        if (err) console.error('Erreur table password_reset_tokens:', err);
        else console.log('✅ Table password_reset_tokens prête');
    });

    // === TABLE ANNOUNCEMENTS ===
    db.run(`
        CREATE TABLE IF NOT EXISTS announcements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            message TEXT NOT NULL,
            link TEXT,
            image_url TEXT,
            is_active INTEGER DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) console.error('Erreur table announcements:', err);
        else console.log('✅ Table announcements prête');
    });

    // === COMPTES PAR DÉFAUT ===
    setTimeout(() => {
        // Admin
        db.get("SELECT * FROM users WHERE username = 'admin'", (err, row) => {
            if (!row && !err) {
                const hashedPassword = bcrypt.hashSync('admin123', 10);
                db.run(`
                    INSERT INTO users (username, email, password, role, bio, is_verified, is_banned, account_status)
                    VALUES ('admin', 'admin@mcdjamal.com', ?, 'admin', 'Administrateur', 1, 0, 'certified')
                `, [hashedPassword], (err) => {
                    if (err) console.error('Erreur création admin:', err);
                    else console.log('✅ Compte admin créé (admin/admin123)');
                });
            }
        });

        // Producteur
        db.get("SELECT * FROM users WHERE username = 'producer'", (err, row) => {
            if (!row && !err) {
                const hashedPassword = bcrypt.hashSync('producer123', 10);
                db.run(`
                    INSERT INTO users (username, email, password, role, bio, is_verified, is_banned, account_status)
                    VALUES ('producer', 'producer@mcdjamal.com', ?, 'producer', 'Producteur passionné', 1, 0, 'premium')
                `, [hashedPassword], (err) => {
                    if (err) console.error('Erreur création producer:', err);
                    else console.log('✅ Compte producteur créé (producer/producer123)');
                });
            }
        });

        // Membre
        db.get("SELECT * FROM users WHERE username = 'member'", (err, row) => {
            if (!row && !err) {
                const hashedPassword = bcrypt.hashSync('member123', 10);
                db.run(`
                    INSERT INTO users (username, email, password, role, bio, is_verified, is_banned, account_status)
                    VALUES ('member', 'member@test.com', ?, 'member', 'Amateur de musique', 1, 0, 'free')
                `, [hashedPassword], (err) => {
                    if (err) console.error('Erreur création member:', err);
                    else console.log('✅ Compte membre créé (member/member123)');
                });
            }
        });
    }, 500);
});// Créer la table user_stats pour les compteurs
db.run(`
    CREATE TABLE IF NOT EXISTS user_stats (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        action TEXT NOT NULL,
        date TEXT,
        count INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, action, date),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
`, (err) => {
    if (err) console.error('Erreur création user_stats:', err);
    else console.log('✅ Table user_stats prête');
});
db.run("ALTER TABLE comments ADD COLUMN is_hidden INTEGER DEFAULT 0", () => {});
db.run("ALTER TABLE tracks ADD COLUMN is_hidden INTEGER DEFAULT 0", () => {});
module.exports = db;