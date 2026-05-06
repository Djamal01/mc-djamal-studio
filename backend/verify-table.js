// backend/verify-table.js
const db = require('./database.js');

db.get("SELECT sql FROM sqlite_master WHERE type='table' AND name='announcements'", [], (err, row) => {
    if (err) console.error(err);
    else console.log('Structure table:', row?.sql);
    db.close();
});