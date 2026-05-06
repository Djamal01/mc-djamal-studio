const sqlite3 = require('sqlite3');
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, 'mcdjamal.db'));

db.serialize(() => {
    // Supprimer l'ancienne table
    db.run("DROP TABLE IF EXISTS announcements", (err) => {
        if (err) console.error('Erreur suppression:', err);
        else console.log('✅ Ancienne table supprimée');
    });
    
    // Recréer la table avec TOUTES les colonnes
    db.run(`
        CREATE TABLE announcements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            message TEXT NOT NULL,
            link TEXT,
            image_url TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) console.error('Erreur création:', err);
        else console.log('✅ Table announcements recréée avec image_url');
    });
});

setTimeout(() => {
    db.close();
    console.log('Base fermée');
}, 1000);