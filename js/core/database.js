// ==================== GESTION DE LA BASE DE DONNÉES ====================
import { DB_CONFIG } from './config.js';

let db = null;

// Ouvrir la base de données
export function openDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_CONFIG.NAME, DB_CONFIG.VERSION);
        
        request.onerror = () => {
            console.error('Erreur ouverture DB:', request.error);
            reject(request.error);
        };
        
        request.onsuccess = () => {
            db = request.result;
            console.log('✅ Base de données ouverte');
            resolve(db);
        };
        
        request.onupgradeneeded = (event) => {
            const dbRef = event.target.result;
            
            // Store des morceaux
            if (!dbRef.objectStoreNames.contains(DB_CONFIG.STORES.TRACKS)) {
                const trackStore = dbRef.createObjectStore(DB_CONFIG.STORES.TRACKS, { 
                    keyPath: 'id', 
                    autoIncrement: true 
                });
                trackStore.createIndex('producer', 'producer', { unique: false });
                trackStore.createIndex('dateAdded', 'dateAdded', { unique: false });
                console.log('✅ Store TRACKS créé');
            }
            
            // Store des utilisateurs
            if (!dbRef.objectStoreNames.contains(DB_CONFIG.STORES.USERS)) {
                const userStore = dbRef.createObjectStore(DB_CONFIG.STORES.USERS, { 
                    keyPath: 'username' 
                });
                console.log('✅ Store USERS créé');
            }
            
            // Store des commentaires
            if (!dbRef.objectStoreNames.contains(DB_CONFIG.STORES.COMMENTS)) {
                const commentStore = dbRef.createObjectStore(DB_CONFIG.STORES.COMMENTS, { 
                    keyPath: 'id', 
                    autoIncrement: true 
                });
                commentStore.createIndex('trackId', 'trackId', { unique: false });
                console.log('✅ Store COMMENTS créé');
            }
            
            // Store des notes
            if (!dbRef.objectStoreNames.contains(DB_CONFIG.STORES.RATINGS)) {
                const ratingStore = dbRef.createObjectStore(DB_CONFIG.STORES.RATINGS, { 
                    keyPath: 'id', 
                    autoIncrement: true 
                });
                ratingStore.createIndex('trackId', 'trackId', { unique: false });
                ratingStore.createIndex('username', 'username', { unique: false });
                console.log('✅ Store RATINGS créé');
            }
            
            // Store des notifications
            if (!dbRef.objectStoreNames.contains(DB_CONFIG.STORES.NOTIFICATIONS)) {
                const notifStore = dbRef.createObjectStore(DB_CONFIG.STORES.NOTIFICATIONS, { 
                    keyPath: 'id', 
                    autoIncrement: true 
                });
                notifStore.createIndex('userId', 'userId', { unique: false });
                notifStore.createIndex('read', 'read', { unique: false });
                console.log('✅ Store NOTIFICATIONS créé');
            }
        };
    });
}

// Obtenir l'instance de la base de données
export function getDB() {
    if (!db) {
        throw new Error('Base de données non initialisée. Appelez openDB() d\'abord.');
    }
    return db;
}

// Fermer la base de données
export function closeDB() {
    if (db) {
        db.close();
        db = null;
        console.log('🔒 Base de données fermée');
    }
}

// Créer une transaction
export function createTransaction(storeNames, mode = 'readonly') {
    if (!db) {
        throw new Error('Base de données non initialisée. Appelez openDB() d\'abord.');
    }
    return db.transaction(storeNames, mode);
}