const db = require('./database.js');

db.all("SELECT name FROM sqlite_master WHERE type='table'", [], (err, tables) => {
    if (err) {
        console.error(err);
        return;
    }
    console.log('Tables dans la base:', tables);
    
    // Vérifier si la table notifications existe
    const hasNotifications = tables.some(t => t.name === 'notifications');
    console.log('Table notifications existe:', hasNotifications);
    
    if (!hasNotifications) {
        console.log('Création de la table notifications...');
        db.run(`
            CREATE TABLE IF NOT EXISTS notifications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                message TEXT NOT NULL,
                type TEXT DEFAULT 'info',
                is_read INTEGER DEFAULT 0,
                read_at DATETIME,
                metadata TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `, (err) => {
            if (err) console.error('Erreur création:', err);
            else console.log('✅ Table notifications créée');
        });
    }
    
    setTimeout(() => process.exit(), 1000);
});