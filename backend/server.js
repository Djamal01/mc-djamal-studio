require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const jwt = require('jsonwebtoken');
const db = require('./database');
const authRoutes = require('./routes/auth');

const app = express();
const PORT = 3001;
const JWT_SECRET = 'mcdjamal_secret_key_2026';
const { sendWelcomeEmail, sendPasswordResetEmail } = require('./services/email');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
// ==================== MIDDLEWARE ====================
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ==================== AUTHENTIFICATION MIDDLEWARE ====================
function authenticate(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ error: 'Non autorisé' });
    }
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.userId;
        req.userRole = decoded.role;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Token invalide' });
    }
}

// ==================== ROUTES D'AUTHENTIFICATION ====================
app.use('/api/auth', authRoutes);

// ==================== CRÉATION DES DOSSIERS D'UPLOAD ====================
const uploadDirs = ['./uploads', './uploads/audio', './uploads/covers', './uploads/licenses', './uploads/avatars'];
uploadDirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`📁 Dossier créé: ${dir}`);
    }
});

// ==================== ROUTES UTILISATEURS ====================

// Récupérer tous les utilisateurs (pour la page artistes)
app.get('/api/users', (req, res) => {
    db.all('SELECT id, username, email, role, bio, avatar_url FROM users', [], (err, users) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(users || []);
    });
});

// Récupérer un utilisateur par son ID
app.get('/api/users/:id', (req, res) => {
    const { id } = req.params;
    db.get('SELECT id, username, email, role, bio, avatar_url FROM users WHERE id = ?', [id], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé' });
        res.json(user);
    });
});

// Récupérer un utilisateur par son nom d'utilisateur
app.get('/api/users/username/:username', (req, res) => {
    const { username } = req.params;
    db.get('SELECT id, username, email, role, bio, avatar_url FROM users WHERE username = ?', [username], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé' });
        res.json(user);
    });
});

// Mettre à jour un utilisateur
app.put('/api/users/:id', authenticate, (req, res) => {
    const { id } = req.params;
    const { bio, socialLinks } = req.body;
    
    if (parseInt(id) !== req.userId) {
        return res.status(403).json({ error: 'Action non autorisée' });
    }
    
    const socialLinksStr = socialLinks ? JSON.stringify(socialLinks) : null;
    
    db.run('UPDATE users SET bio = ?, social_links = ? WHERE id = ?', [bio, socialLinksStr, id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        
        db.get('SELECT id, username, email, role, bio, avatar_url FROM users WHERE id = ?', [id], (err, user) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, user });
        });
    });
});

// ==================== ROUTES TRACKS ====================

// Récupérer tous les morceaux
app.get('/api/tracks', (req, res) => {
    db.all(`
        SELECT t.*, u.username as producer_name 
        FROM tracks t 
        JOIN users u ON t.producer_id = u.id 
        ORDER BY t.created_at DESC
    `, (err, tracks) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(tracks || []);
    });
});

// Configuration multer pour l'upload de morceaux
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        let folder = 'uploads/';
        if (file.fieldname === 'audio') folder += 'audio';
        else if (file.fieldname === 'cover') folder += 'covers';
        else if (file.fieldname === 'license') folder += 'licenses';
        cb(null, folder);
    },
    filename: (req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, unique + path.extname(file.originalname));
    }
});

const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// Ajouter un morceau
app.post('/api/tracks', authenticate, upload.fields([
    { name: 'audio', maxCount: 1 },
    { name: 'cover', maxCount: 1 },
    { name: 'license', maxCount: 1 }
]), (req, res) => {
    const { title, tags, bpm, key, description, allowDownload } = req.body;
    const audioFile = req.files['audio'] ? `/uploads/audio/${req.files['audio'][0].filename}` : null;
    const coverFile = req.files['cover'] ? `/uploads/covers/${req.files['cover'][0].filename}` : null;
    const licenseFile = req.files['license'] ? `/uploads/licenses/${req.files['license'][0].filename}` : null;

    if (!title || !audioFile) {
        return res.status(400).json({ error: 'Titre et fichier audio requis' });
    }

    db.run(`
        INSERT INTO tracks (title, tags, bpm, key, description, audio_url, cover_url, license_url, producer_id, allow_download)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [title, tags || '', bpm || null, key || '', description || '', audioFile, coverFile, licenseFile, req.userId, allowDownload === 'true' ? 1 : 0], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, message: 'Morceau ajouté' });
    });
});

// Incrémenter le compteur d'écoutes
app.post('/api/tracks/:id/play', (req, res) => {
    const { id } = req.params;
    db.run('UPDATE tracks SET plays = plays + 1 WHERE id = ?', [id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// ==================== ROUTES COMMENTAIRES ====================
app.get('/api/tracks/:id/comments', (req, res) => {
    const { id } = req.params;
    db.all(`
        SELECT c.*, u.username 
        FROM comments c 
        JOIN users u ON c.user_id = u.id 
        WHERE c.track_id = ? 
        ORDER BY c.created_at DESC
    `, [id], (err, comments) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(comments || []);
    });
});

app.post('/api/tracks/:id/comments', authenticate, (req, res) => {
    const { id } = req.params;
    const { content } = req.body;
    
    db.run(`
        INSERT INTO comments (track_id, user_id, content)
        VALUES (?, ?, ?)
    `, [id, req.userId, content], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, message: 'Commentaire ajouté' });
    });
});

// ==================== ROUTES NOTES ====================
app.get('/api/tracks/:id/ratings', (req, res) => {
    const { id } = req.params;
    db.all('SELECT * FROM ratings WHERE track_id = ?', [id], (err, ratings) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(ratings || []);
    });
});

app.post('/api/tracks/:id/ratings', authenticate, (req, res) => {
    const { id } = req.params;
    const { value } = req.body;
    
    db.run(`
        INSERT OR REPLACE INTO ratings (track_id, user_id, value)
        VALUES (?, ?, ?)
    `, [id, req.userId, value], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.get('/api/tracks/:id/my-rating', authenticate, (req, res) => {
    const { id } = req.params;
    db.get('SELECT value FROM ratings WHERE track_id = ? AND user_id = ?', [id, req.userId], (err, rating) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rating ? rating.value : null);
    });
});

// ==================== ROUTES UPLOAD AVATAR ====================
const avatarStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, './uploads/avatars');
    },
    filename: (req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, unique + path.extname(file.originalname));
    }
});

const uploadAvatar = multer({ 
    storage: avatarStorage,
    limits: { fileSize: 5 * 1024 * 1024 }
});

app.post('/api/users/:id/avatar', authenticate, uploadAvatar.single('avatar'), (req, res) => {
    const { id } = req.params;
    
    if (parseInt(id) !== req.userId) {
        return res.status(403).json({ error: 'Action non autorisée' });
    }
    
    if (!req.file) {
        return res.status(400).json({ error: 'Aucun fichier uploadé' });
    }
    
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    
    db.run('UPDATE users SET avatar_url = ? WHERE id = ?', [avatarUrl, id], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        db.get('SELECT id, username, email, role, bio, avatar_url FROM users WHERE id = ?', [id], (err, user) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, user });
        });
    });
});

// ==================== ROUTES NOTIFICATIONS ====================
app.get('/api/notifications', authenticate, (req, res) => {
    db.all('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC', [req.userId], (err, notifications) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(notifications || []);
    });
});

app.put('/api/notifications/:id/read', authenticate, (req, res) => {
    const { id } = req.params;
    db.run('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [id, req.userId], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.put('/api/notifications/read-all', authenticate, (req, res) => {
    db.run('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [req.userId], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.delete('/api/notifications/:id', authenticate, (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM notifications WHERE id = ? AND user_id = ?', [id, req.userId], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.post('/api/notifications', authenticate, (req, res) => {
    const { user_id, title, message, type } = req.body;
    
    db.run(`
        INSERT INTO notifications (user_id, title, message, type)
        VALUES (?, ?, ?, ?)
    `, [user_id, title, message, type || 'info'], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, success: true });
    });
});

// ==================== DÉMARRAGE DU SERVEUR ====================
app.listen(PORT, () => {
    console.log(`🚀 Serveur backend lancé sur http://localhost:${PORT}`);
});
// ==================== ROUTES NOTIFICATIONS GROUPÉES ====================

// Récupérer les notifications groupées
app.get('/api/notifications/grouped', authenticate, (req, res) => {
    db.all(`
        SELECT 
            n.type,
            n.track_id,
            t.title as track_title,
            COUNT(*) as count,
            GROUP_CONCAT(DISTINCT u.username) as users,
            MAX(n.created_at) as last_created_at,
            MIN(n.is_read) as all_read
        FROM notifications n
        LEFT JOIN tracks t ON n.track_id = t.id
        LEFT JOIN users u ON n.from_user_id = u.id
        WHERE n.user_id = ?
        GROUP BY n.type, n.track_id
        ORDER BY last_created_at DESC
    `, [req.userId], (err, notifications) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(notifications || []);
    });
});

// Créer une notification (modifiée pour inclure track_id et from_user_id)
app.post('/api/notifications', authenticate, (req, res) => {
    const { user_id, title, message, type, track_id, from_user_id } = req.body;
    
    db.run(`
        INSERT INTO notifications (user_id, title, message, type, track_id, from_user_id)
        VALUES (?, ?, ?, ?, ?, ?)
    `, [user_id, title, message, type || 'info', track_id || null, from_user_id || null], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, success: true });
    });
});
// Mettre à jour un morceau
app.put('/api/tracks/:id', authenticate, (req, res) => {
    const { id } = req.params;
    const { title, tags, bpm, key, description, allow_download } = req.body;
    
    // Vérifier que l'utilisateur est le propriétaire
    db.get('SELECT producer_id FROM tracks WHERE id = ?', [id], (err, track) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!track) return res.status(404).json({ error: 'Morceau non trouvé' });
        if (track.producer_id !== req.userId) {
            return res.status(403).json({ error: 'Non autorisé' });
        }
        
        db.run(`
            UPDATE tracks 
            SET title = ?, tags = ?, bpm = ?, key = ?, description = ?, allow_download = ?
            WHERE id = ?
        `, [title, tags, bpm, key, description, allow_download, id], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        });
    });
});
app.post('/api/auth/register', async (req, res) => {
    const { username, email, password, role } = req.body;
    
    if (!username || !email || !password) {
        return res.status(400).json({ error: 'Champs requis' });
    }
    
    // Vérifier si l'utilisateur existe
    db.get('SELECT * FROM users WHERE username = ? OR email = ?', [username, email], async (err, existing) => {
        if (err) return res.status(500).json({ error: err.message });
        if (existing) {
            return res.status(400).json({ error: 'Nom d\'utilisateur ou email déjà pris' });
        }
        
        const hashedPassword = bcrypt.hashSync(password, 10);
        
        db.run(`
            INSERT INTO users (username, email, password, role)
            VALUES (?, ?, ?, ?)
        `, [username, email, hashedPassword, role || 'member'], async function(err) {
            if (err) return res.status(500).json({ error: err.message });
            
            // Créer un token de vérification
            const verificationToken = crypto.randomBytes(32).toString('hex');
            const expiresAt = new Date();
            expiresAt.setHours(expiresAt.getHours() + 24);
            
            db.run(`
                INSERT INTO verification_tokens (user_id, token, expires_at)
                VALUES (?, ?, ?)
            `, [this.lastID, verificationToken, expiresAt.toISOString()], async (err) => {
                if (err) console.error('Erreur création token:', err);
                
                // Envoyer email de bienvenue
                await sendWelcomeEmail(email, username, verificationToken);
                
                const token = jwt.sign({ userId: this.lastID, role: role || 'member' }, JWT_SECRET);
                res.json({
                    token,
                    user: {
                        id: this.lastID,
                        username,
                        email,
                        role: role || 'member',
                        isVerified: false
                    }
                });
            });
        });
    });
});

// Route de vérification d'email
app.get('/api/auth/verify', (req, res) => {
    const { token } = req.query;
    
    db.get(`
        SELECT vt.*, u.id as user_id 
        FROM verification_tokens vt
        JOIN users u ON vt.user_id = u.id
        WHERE vt.token = ? AND vt.expires_at > datetime('now') AND vt.type = 'verification'
    `, [token], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!result) {
            return res.status(400).json({ error: 'Lien invalide ou expiré' });
        }
        
        db.run('UPDATE users SET is_verified = 1 WHERE id = ?', [result.user_id], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            
            db.run('DELETE FROM verification_tokens WHERE id = ?', [result.id], () => {});
            
            res.json({ success: true, message: 'Email vérifié avec succès' });
        });
    });
});

// Route pour demander la réinitialisation du mot de passe
app.post('/api/auth/forgot-password', (req, res) => {
    const { email } = req.body;
    
    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) {
            return res.status(404).json({ error: 'Email non trouvé' });
        }
        
        const resetToken = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 1);
        
        db.run(`
            INSERT INTO password_reset_tokens (user_id, token, expires_at)
            VALUES (?, ?, ?)
        `, [user.id, resetToken, expiresAt.toISOString()], async (err) => {
            if (err) return res.status(500).json({ error: err.message });
            
            await sendPasswordResetEmail(email, user.username, resetToken);
            res.json({ success: true, message: 'Email de réinitialisation envoyé' });
        });
    });
});

// Route pour réinitialiser le mot de passe
app.post('/api/auth/reset-password', (req, res) => {
    const { token, newPassword } = req.body;
    
    db.get(`
        SELECT * FROM password_reset_tokens 
        WHERE token = ? AND expires_at > datetime('now') AND used = 0
    `, [token], (err, resetToken) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!resetToken) {
            return res.status(400).json({ error: 'Lien invalide ou expiré' });
        }
        
        const hashedPassword = bcrypt.hashSync(newPassword, 10);
        
        db.run('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, resetToken.user_id], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            
            db.run('UPDATE password_reset_tokens SET used = 1 WHERE id = ?', [resetToken.id], () => {});
            
            res.json({ success: true, message: 'Mot de passe réinitialisé' });
        });
    });
});