const sqlite3 = require('sqlite3');
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, 'mcdjamal.db'));

db.run("ALTER TABLE announcements ADD COLUMN image_url TEXT", (err) => {
    if (err) {
        if (err.message.includes('duplicate column')) {
            console.log('✅ La colonne image_url existe déjà');
        } else {
            console.error('Erreur:', err.message);
        }
    } else {
        console.log('✅ Colonne image_url ajoutée avec succès');
    }
    db.close();
});