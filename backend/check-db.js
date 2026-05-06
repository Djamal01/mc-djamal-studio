const db = require('./database.js');

db.all("PRAGMA table_info(announcements)", [], (err, cols) => {
    if (err) {
        console.error('Erreur:', err);
    } else {
        console.log('Colonnes de la table announcements:');
        console.table(cols);
    }
    db.close();
});