require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const db = require('./database');
const authRoutes = require('./routes/auth');

const app = express();
const PORT = 3001;
const JWT_SECRET = 'mcdjamal_secret_key_2026';
const { sendWelcomeEmail, sendPasswordResetEmail } = require('./services/email');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

// ==================== RATE LIMITERS ====================
const globalLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 100,
    message: { error: 'Trop de requêtes, veuillez réessayer dans une minute.' },
    standardHeaders: true,
    legacyHeaders: false,
});

const strictLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 10,
    message: { error: 'Trop de tentatives, veuillez réessayer dans 10 minutes.' },
});

const uploadLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    message: { error: 'Limite d\'upload atteinte (5 par heure). Réessayez plus tard.' },
});

const commentLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 20,
    message: { error: 'Trop de commentaires, veuillez ralentir.' },
});

const ratingLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 30,
    message: { error: 'Trop de notes, veuillez ralentir.' },
});

const contactLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    message: { error: 'Trop de messages envoyés. Veuillez réessayer dans une heure.' },
});

// ==================== MIDDLEWARE ====================
app.use(cors());
app.use((req, res, next) => {
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    next();
});
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api/', globalLimiter);

// ==================== AUTH MIDDLEWARE ====================
function authenticate(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Non autorisé' });
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        db.get('SELECT is_banned FROM users WHERE id = ?', [decoded.userId], (err, user) => {
            if (err) return res.status(500).json({ error: err.message });
            if (user && user.is_banned === 1) {
                return res.status(403).json({ error: 'Votre compte a été banni. Contactez l\'administrateur.' });
            }
            req.userId = decoded.userId;
            req.userRole = decoded.role;
            next();
        });
    } catch {
        return res.status(401).json({ error: 'Token invalide' });
    }
}

function authenticateAdmin(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Non autorisé' });
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        if (decoded.role !== 'admin') {
            return res.status(403).json({ error: 'Accès réservé aux administrateurs' });
        }
        req.userId = decoded.userId;
        req.userRole = decoded.role;
        next();
    } catch {
        return res.status(401).json({ error: 'Token invalide' });
    }
}

// ==================== ROUTES ====================
app.use('/api/auth', authRoutes);
app.use('/api/auth/login', strictLimiter);
app.use('/api/auth/register', strictLimiter);

// Création des dossiers
const uploadDirs = ['./uploads', './uploads/audio', './uploads/covers', './uploads/licenses', './uploads/avatars', './uploads/announcements'];
uploadDirs.forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// ==================== ROUTES UTILISATEURS ====================
app.get('/api/users', (req, res) => {
    db.all('SELECT id, username, email, role, bio, avatar_url, account_status FROM users', [], (err, users) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(users || []);
    });
});

app.get('/api/users/:id', (req, res) => {
    const { id } = req.params;
    db.get('SELECT id, username, email, role, bio, avatar_url, social_links, account_status FROM users WHERE id = ?', [id], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé' });
        if (user.social_links) {
            try { user.social_links = JSON.parse(user.social_links); } catch(e) { user.social_links = {}; }
        } else { user.social_links = {}; }
        res.json(user);
    });
});

app.get('/api/users/username/:username', (req, res) => {
    const { username } = req.params;
    db.get('SELECT id, username, email, role, bio, avatar_url, social_links, account_status FROM users WHERE username = ?', [username], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé' });
        if (user.social_links) {
            try { user.social_links = JSON.parse(user.social_links); } catch(e) { user.social_links = {}; }
        } else { user.social_links = {}; }
        res.json(user);
    });
});

app.put('/api/users/:id', authenticate, (req, res) => {
    const { id } = req.params;
    const { bio, socialLinks } = req.body;
    if (parseInt(id) !== req.userId) return res.status(403).json({ error: 'Action non autorisée' });
    const socialLinksStr = socialLinks ? JSON.stringify(socialLinks) : null;
    db.run('UPDATE users SET bio = ?, social_links = ? WHERE id = ?', [bio, socialLinksStr, id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        db.get('SELECT id, username, email, role, bio, avatar_url, account_status FROM users WHERE id = ?', [id], (err, user) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, user });
        });
    });
});

// Compléter le profil utilisateur
app.put('/api/users/:id/complete-profile', authenticate, (req, res) => {
    const { id } = req.params;
    const { gender, country, music_styles, daw, years_experience, profile_completed } = req.body;
    
    if (parseInt(id) !== req.userId) {
        return res.status(403).json({ error: 'Action non autorisée' });
    }
    
    db.run(
        `UPDATE users SET 
            gender = ?, country = ?, music_styles = ?, 
            daw = ?, years_experience = ?, profile_completed = ?
         WHERE id = ?`,
        [gender || '', country || '', music_styles || '', daw || '', years_experience || 0, profile_completed ? 1 : 0, id],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        }
    );
});

// Changer le mot de passe
app.put('/api/users/:id/password', authenticate, (req, res) => {
    const { id } = req.params;
    const { oldPassword, newPassword } = req.body;
    
    if (parseInt(id) !== req.userId) {
        return res.status(403).json({ error: 'Action non autorisée' });
    }
    
    db.get('SELECT password FROM users WHERE id = ?', [id], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé' });
        
        const isValid = bcrypt.compareSync(oldPassword, user.password);
        if (!isValid) {
            return res.status(401).json({ error: 'Ancien mot de passe incorrect' });
        }
        
        const hashedPassword = bcrypt.hashSync(newPassword, 10);
        db.run('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, id], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, message: 'Mot de passe modifié' });
        });
    });
});

// Supprimer un utilisateur (compte)
app.delete('/api/users/:id', authenticate, (req, res) => {
    const { id } = req.params;
    const { password } = req.body;
    
    if (parseInt(id) !== req.userId) {
        return res.status(403).json({ error: 'Action non autorisée' });
    }
    
    db.get('SELECT password FROM users WHERE id = ?', [id], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé' });
        
        const isValid = bcrypt.compareSync(password, user.password);
        if (!isValid) {
            return res.status(401).json({ error: 'Mot de passe incorrect' });
        }
        
        db.run('DELETE FROM tracks WHERE producer_id = ?', [id]);
        db.run('DELETE FROM comments WHERE user_id = ?', [id]);
        db.run('DELETE FROM ratings WHERE user_id = ?', [id]);
        db.run('DELETE FROM notifications WHERE user_id = ?', [id]);
        db.run('DELETE FROM users WHERE id = ?', [id], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, message: 'Compte supprimé' });
        });
    });
});

// ==================== ROUTES TRACKS ====================
app.get('/api/tracks', (req, res) => {
    db.all(`SELECT t.*, u.username as producer_name, u.account_status as producer_status 
            FROM tracks t 
            JOIN users u ON t.producer_id = u.id 
            WHERE t.is_hidden = 0 OR t.is_hidden IS NULL
            ORDER BY t.created_at DESC`, (err, tracks) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(tracks || []);
    });
});

app.get('/api/tracks/:id', (req, res) => {
    const { id } = req.params;
    db.get(`SELECT t.*, u.username as producer_name 
            FROM tracks t 
            JOIN users u ON t.producer_id = u.id 
            WHERE t.id = ? AND (t.is_hidden = 0 OR t.is_hidden IS NULL)`, [id], (err, track) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!track) return res.status(404).json({ error: 'Morceau non trouvé' });
        res.json(track);
    });
});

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

app.post('/api/tracks', authenticate, uploadLimiter, upload.fields([{ name: 'audio', maxCount: 1 }, { name: 'cover', maxCount: 1 }, { name: 'license', maxCount: 1 }]), (req, res) => {
    const { title, tags, bpm, key, description, allowDownload } = req.body;
    const audioFile = req.files['audio'] ? `/uploads/audio/${req.files['audio'][0].filename}` : null;
    const coverFile = req.files['cover'] ? `/uploads/covers/${req.files['cover'][0].filename}` : null;
    const licenseFile = req.files['license'] ? `/uploads/licenses/${req.files['license'][0].filename}` : null;
    if (!title || !audioFile) return res.status(400).json({ error: 'Titre et fichier audio requis' });
    db.run(`INSERT INTO tracks (title, tags, bpm, key, description, audio_url, cover_url, license_url, producer_id, allow_download) VALUES (?,?,?,?,?,?,?,?,?,?)`,
        [title, tags || '', bpm || null, key || '', description || '', audioFile, coverFile, licenseFile, req.userId, allowDownload === 'true' ? 1 : 0], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, message: 'Morceau ajouté' });
        });
});

app.put('/api/tracks/:id', authenticate, (req, res) => {
    const { id } = req.params;
    const { title, tags, bpm, key, description, allow_download } = req.body;
    db.get('SELECT producer_id FROM tracks WHERE id = ?', [id], (err, track) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!track) return res.status(404).json({ error: 'Morceau non trouvé' });
        if (track.producer_id !== req.userId) return res.status(403).json({ error: 'Non autorisé' });
        db.run(`UPDATE tracks SET title=?, tags=?, bpm=?, key=?, description=?, allow_download=? WHERE id=?`,
            [title, tags || '', bpm || null, key || '', description || '', allow_download ? 1 : 0, id], function(err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ success: true });
            });
    });
});

app.delete('/api/tracks/:id', authenticate, (req, res) => {
    const { id } = req.params;
    db.get('SELECT producer_id, audio_url, cover_url, license_url FROM tracks WHERE id = ?', [id], (err, track) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!track) return res.status(404).json({ error: 'Morceau non trouvé' });
        if (track.producer_id !== req.userId) return res.status(403).json({ error: 'Non autorisé' });
        if (track.audio_url) { const p = path.join(__dirname, track.audio_url); if (fs.existsSync(p)) fs.unlinkSync(p); }
        if (track.cover_url) { const p = path.join(__dirname, track.cover_url); if (fs.existsSync(p)) fs.unlinkSync(p); }
        if (track.license_url) { const p = path.join(__dirname, track.license_url); if (fs.existsSync(p)) fs.unlinkSync(p); }
        db.run('DELETE FROM comments WHERE track_id = ?', [id]);
        db.run('DELETE FROM ratings WHERE track_id = ?', [id]);
        db.run('DELETE FROM notifications WHERE track_id = ?', [id]);
        db.run('DELETE FROM tracks WHERE id = ?', [id], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        });
    });
});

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
    db.all(`SELECT c.*, u.username FROM comments c JOIN users u ON c.user_id = u.id WHERE c.track_id = ? AND c.is_hidden = 0 ORDER BY c.created_at DESC`, [id], (err, comments) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(comments || []);
    });
});

app.post('/api/tracks/:id/comments', authenticate, commentLimiter, (req, res) => {
    const { id } = req.params;
    const { content } = req.body;
    db.run(`INSERT INTO comments (track_id, user_id, content) VALUES (?,?,?)`, [id, req.userId, content], function(err) {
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

app.post('/api/tracks/:id/ratings', authenticate, ratingLimiter, (req, res) => {
    const { id } = req.params;
    const { value } = req.body;
    db.run(`INSERT OR REPLACE INTO ratings (track_id, user_id, value) VALUES (?,?,?)`, [id, req.userId, value], function(err) {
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

// ==================== ROUTES AVATAR ====================
const avatarStorage = multer.diskStorage({
    destination: (req, file, cb) => { cb(null, './uploads/avatars'); },
    filename: (req, file, cb) => { const unique = Date.now() + '-' + Math.round(Math.random() * 1E9); cb(null, unique + path.extname(file.originalname)); }
});
const uploadAvatar = multer({ storage: avatarStorage, limits: { fileSize: 5 * 1024 * 1024 } });

app.post('/api/users/:id/avatar', authenticate, uploadAvatar.single('avatar'), (req, res) => {
    const { id } = req.params;
    if (parseInt(id) !== req.userId) return res.status(403).json({ error: 'Action non autorisée' });
    if (!req.file) return res.status(400).json({ error: 'Aucun fichier uploadé' });
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    db.run('UPDATE users SET avatar_url = ? WHERE id = ?', [avatarUrl, id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        db.get('SELECT id, username, email, role, bio, avatar_url, account_status FROM users WHERE id = ?', [id], (err, user) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, user });
        });
    });
});

// ==================== ROUTES CONTACT ====================
function sanitizeInput(str) {
    if (!str) return '';
    return str.replace(/<[^>]*>/g, '')
              .replace(/javascript:/gi, '')
              .replace(/onclick=/gi, '')
              .replace(/onerror=/gi, '')
              .replace(/onload=/gi, '')
              .trim();
}

function isValidEmail(email) {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email) && email.length <= 100;
}

function isValidName(name) {
    return name && name.length >= 2 && name.length <= 50 && /^[a-zA-ZÀ-ÿ\s'-]+$/.test(name);
}

function isValidMessage(message) {
    return message && message.length >= 5 && message.length <= 2000;
}

app.post('/api/contact', contactLimiter, (req, res) => {
    let { name, email, message } = req.body;
    
    name = sanitizeInput(name);
    email = sanitizeInput(email);
    message = sanitizeInput(message);
    
    if (!isValidName(name)) {
        return res.status(400).json({ error: 'Nom invalide (2-50 caractères, lettres uniquement)' });
    }
    if (!isValidEmail(email)) {
        return res.status(400).json({ error: 'Email invalide' });
    }
    if (!isValidMessage(message)) {
        return res.status(400).json({ error: 'Message invalide (5-2000 caractères)' });
    }
    
    const forbiddenWords = ['viagra', 'crypto', 'bitcoin', 'spam', 'sex', 'porn'];
    const lowerMessage = message.toLowerCase();
    for (const word of forbiddenWords) {
        if (lowerMessage.includes(word)) {
            console.log(`⚠️ Tentative de spam bloquée: ${name} - ${email}`);
            return res.status(403).json({ error: 'Contenu non autorisé' });
        }
    }
    
    const urlRegex = /(https?:\/\/[^\s]+)/gi;
    const urls = message.match(urlRegex);
    if (urls && urls.length > 2) {
        return res.status(403).json({ error: 'Trop de liens dans le message' });
    }
    
    let userId = null;
    const token = req.headers.authorization?.split(' ')[1];
    if (token) {
        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            userId = decoded.userId;
        } catch(e) {}
    }
    
    db.run(
        `INSERT INTO contact_messages (name, email, message, user_id, ip_address, user_agent) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [name, email, message, userId, req.ip, req.headers['user-agent']],
        function(err) {
            if (err) {
                console.error('Erreur insertion message:', err);
                return res.status(500).json({ error: 'Erreur lors de l\'envoi' });
            }
            console.log(`📧 Nouveau message de ${name} (${email})`);
            res.json({ success: true, message: 'Message envoyé avec succès' });
        }
    );
});

// ==================== ROUTES NOTIFICATIONS ====================
app.get('/api/notifications', authenticate, (req, res) => {
    db.all('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC', [req.userId], (err, notifs) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(notifs || []);
    });
});

app.put('/api/notifications/:id/read', authenticate, (req, res) => {
    db.run('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [req.params.id, req.userId], (err) => {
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
    db.run('DELETE FROM notifications WHERE id = ? AND user_id = ?', [req.params.id, req.userId], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.post('/api/notifications', authenticate, (req, res) => {
    const { user_id, title, message, type, track_id, from_user_id } = req.body;
    db.run(`INSERT INTO notifications (user_id, title, message, type, track_id, from_user_id) VALUES (?,?,?,?,?,?)`,
        [user_id, title, message, type || 'info', track_id || null, from_user_id || null], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, success: true });
        });
});

app.get('/api/notifications/grouped', authenticate, (req, res) => {
    db.all(`SELECT n.type, n.track_id, t.title as track_title, COUNT(*) as count, GROUP_CONCAT(DISTINCT u.username) as users, MAX(n.created_at) as last_created_at, MIN(n.is_read) as all_read FROM notifications n LEFT JOIN tracks t ON n.track_id = t.id LEFT JOIN users u ON n.from_user_id = u.id WHERE n.user_id = ? GROUP BY n.type, n.track_id ORDER BY last_created_at DESC`, [req.userId], (err, notifs) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(notifs || []);
    });
});

// ==================== ROUTES AUTH SUPPLÉMENTAIRES ====================
app.post('/api/auth/register', async (req, res) => {
    const { 
        username, email, password, role, 
        gender, music_preferences, accepted_terms, 
        daw, years_experience, accepted_copyright 
    } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ error: 'Champs requis' });
    }
    if (!accepted_terms) {
        return res.status(400).json({ error: 'Vous devez accepter les conditions générales' });
    }
    if (role === 'producer' && !accepted_copyright) {
        return res.status(400).json({ error: 'Les producteurs doivent accepter les termes de copyright' });
    }

    db.get('SELECT * FROM users WHERE username = ? OR email = ?', [username, email], async (err, existing) => {
        if (err) return res.status(500).json({ error: err.message });
        if (existing) {
            return res.status(400).json({ error: 'Nom d\'utilisateur ou email déjà pris' });
        }

        const hashedPassword = bcrypt.hashSync(password, 10);

        db.run(`
            INSERT INTO users (
                username, email, password, role, 
                gender, music_preferences, accepted_terms, 
                daw, years_experience, accepted_copyright, 
                is_verified, account_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            username, email, hashedPassword, role || 'member',
            gender || '', music_preferences || '', accepted_terms || 0,
            daw || '', years_experience || 0, accepted_copyright || 0,
            0, 'free'
        ], function(err) {
            if (err) {
                console.error('Erreur insertion:', err);
                return res.status(500).json({ error: err.message });
            }

            const verificationToken = crypto.randomBytes(32).toString('hex');
            const expiresAt = new Date();
            expiresAt.setHours(expiresAt.getHours() + 24);

            db.run(`
                INSERT INTO verification_tokens (user_id, token, expires_at)
                VALUES (?, ?, ?)
            `, [this.lastID, verificationToken, expiresAt.toISOString()], async (err) => {
                if (err) console.error('Erreur création token:', err);

                await sendWelcomeEmail(email, username, verificationToken);
                console.log(`📧 Email de bienvenue envoyé à ${email} (mode test)`);

                const token = jwt.sign({ userId: this.lastID, role: role || 'member' }, JWT_SECRET);
                res.json({
                    token,
                    user: {
                        id: this.lastID,
                        username,
                        email,
                        role: role || 'member',
                        isVerified: false,
                        account_status: 'free'
                    }
                });
            });
        });
    });
});

app.get('/api/auth/verify', (req, res) => {
    const { token } = req.query;
    db.get(`SELECT vt.*, u.id as user_id FROM verification_tokens vt JOIN users u ON vt.user_id = u.id WHERE vt.token = ? AND vt.expires_at > datetime('now')`, [token], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!result) return res.status(400).json({ error: 'Lien invalide ou expiré' });
        db.run('UPDATE users SET is_verified = 1 WHERE id = ?', [result.user_id], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            db.run('DELETE FROM verification_tokens WHERE id = ?', [result.id]);
            res.json({ success: true, message: 'Email vérifié avec succès' });
        });
    });
});

app.post('/api/auth/forgot-password', (req, res) => {
    const { email } = req.body;
    
    if (!email) {
        return res.status(400).json({ error: 'Email requis' });
    }
    
    db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
        if (err) {
            console.error('Erreur recherche utilisateur:', err);
            return res.status(500).json({ error: err.message });
        }
        if (!user) {
            console.log(`🔐 Demande de réinitialisation pour email inexistant: ${email}`);
            return res.json({ success: true, message: 'Si un compte existe avec cet email, un lien vous a été envoyé.' });
        }
        
        const resetToken = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 1);
        
        db.run('DELETE FROM password_reset_tokens WHERE user_id = ?', [user.id], (err) => {
            if (err) console.error('Erreur suppression anciens tokens:', err);
            
            db.run(
                'INSERT INTO password_reset_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
                [user.id, resetToken, expiresAt.toISOString()],
                (err) => {
                    if (err) {
                        console.error('Erreur insertion token:', err);
                        return res.status(500).json({ error: err.message });
                    }
                    
                    const resetUrl = `http://localhost:3000?reset_token=${resetToken}`;
                    console.log('\n📧 ===== RÉINITIALISATION MOT DE PASSE (MODE TEST) =====');
                    console.log(`👤 Utilisateur: ${user.username}`);
                    console.log(`📧 Email: ${email}`);
                    console.log(`🔗 Lien de réinitialisation: ${resetUrl}`);
                    console.log('==================================================\n');
                    
                    res.json({ success: true, message: 'Un lien de réinitialisation vous a été envoyé par email.' });
                }
            );
        });
    });
});

app.post('/api/auth/reset-password', (req, res) => {
    const { token, newPassword } = req.body;
    
    if (!token || !newPassword) {
        return res.status(400).json({ error: 'Token et nouveau mot de passe requis' });
    }
    if (newPassword.length < 4) {
        return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 4 caractères' });
    }
    
    db.get(
        'SELECT * FROM password_reset_tokens WHERE token = ? AND used = 0 AND expires_at > datetime("now")',
        [token],
        (err, resetToken) => {
            if (err) {
                console.error('Erreur recherche token:', err);
                return res.status(500).json({ error: err.message });
            }
            if (!resetToken) {
                return res.status(400).json({ error: 'Lien invalide ou expiré' });
            }
            
            const hashedPassword = bcrypt.hashSync(newPassword, 10);
            
            db.run('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, resetToken.user_id], (err) => {
                if (err) {
                    console.error('Erreur mise à jour mot de passe:', err);
                    return res.status(500).json({ error: err.message });
                }
                
                db.run('UPDATE password_reset_tokens SET used = 1 WHERE id = ?', [resetToken.id], (err) => {
                    if (err) console.error('Erreur mise à jour token:', err);
                });
                
                console.log(`✅ Mot de passe réinitialisé pour l'utilisateur ID: ${resetToken.user_id}`);
                res.json({ success: true, message: 'Mot de passe modifié avec succès' });
            });
        }
    );
});

app.get('/api/auth/check-ban', authenticate, (req, res) => {
    res.json({ success: true });
});

// ==================== ROUTES ADMIN ====================
app.get('/api/admin/verify', authenticateAdmin, (req, res) => {
    res.json({ success: true });
});

app.get('/api/admin/stats', authenticateAdmin, (req, res) => {
    db.get('SELECT COUNT(*) as totalUsers FROM users', [], (err, users) => {
        if (err) return res.status(500).json({ error: err.message });
        db.get('SELECT COUNT(*) as totalTracks FROM tracks', [], (err, tracks) => {
            if (err) return res.status(500).json({ error: err.message });
            db.get('SELECT COUNT(*) as totalComments FROM comments', [], (err, comments) => {
                if (err) return res.status(500).json({ error: err.message });
                db.get('SELECT COUNT(*) as totalRatings FROM ratings', [], (err, ratings) => {
                    if (err) return res.status(500).json({ error: err.message });
                    res.json({ totalUsers: users.totalUsers, totalTracks: tracks.totalTracks, totalComments: comments.totalComments, totalRatings: ratings.totalRatings });
                });
            });
        });
    });
});

app.get('/api/admin/users', authenticateAdmin, (req, res) => {
    const search = req.query.search || '';
    const query = search ? `SELECT id, username, email, role, is_banned, account_status, created_at FROM users WHERE username LIKE ? OR email LIKE ? ORDER BY created_at DESC` : `SELECT id, username, email, role, is_banned, account_status, created_at FROM users ORDER BY created_at DESC`;
    const params = search ? [`%${search}%`, `%${search}%`] : [];
    db.all(query, params, (err, users) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(users.map(u => ({ ...u, is_banned: u.is_banned === 1 })));
    });
});

app.put('/api/admin/users/:id/ban', authenticateAdmin, (req, res) => {
    const { id } = req.params;
    const { banned } = req.body;
    db.run('UPDATE users SET is_banned = ? WHERE id = ?', [banned ? 1 : 0, id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.patch('/api/admin/users/:id/status', authenticateAdmin, (req, res) => {
    const { id } = req.params;
    const { account_status } = req.body;
    
    const validStatuses = ['free', 'premium', 'certified'];
    if (!validStatuses.includes(account_status)) {
        return res.status(400).json({ error: 'Statut invalide' });
    }
    
    db.run('UPDATE users SET account_status = ? WHERE id = ?', [account_status, id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.get('/api/admin/tracks', authenticateAdmin, (req, res) => {
    const search = req.query.search || '';
    if (search) {
        db.all(`SELECT t.*, u.username as producer_name FROM tracks t JOIN users u ON t.producer_id = u.id WHERE t.title LIKE ? OR u.username LIKE ? ORDER BY t.created_at DESC`, [`%${search}%`, `%${search}%`], (err, tracks) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(tracks);
        });
    } else {
        db.all(`SELECT t.*, u.username as producer_name FROM tracks t JOIN users u ON t.producer_id = u.id ORDER BY t.created_at DESC`, [], (err, tracks) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(tracks);
        });
    }
});

app.delete('/api/admin/tracks/:id', authenticateAdmin, (req, res) => {
    const { id } = req.params;
    db.get('SELECT audio_url, cover_url, license_url FROM tracks WHERE id = ?', [id], (err, track) => {
        if (err) return res.status(500).json({ error: err.message });
        if (track) {
            if (track.audio_url) { const p = path.join(__dirname, track.audio_url); if (fs.existsSync(p)) fs.unlinkSync(p); }
            if (track.cover_url) { const p = path.join(__dirname, track.cover_url); if (fs.existsSync(p)) fs.unlinkSync(p); }
            if (track.license_url) { const p = path.join(__dirname, track.license_url); if (fs.existsSync(p)) fs.unlinkSync(p); }
        }
        db.run('DELETE FROM comments WHERE track_id = ?', [id]);
        db.run('DELETE FROM ratings WHERE track_id = ?', [id]);
        db.run('DELETE FROM notifications WHERE track_id = ?', [id]);
        db.run('DELETE FROM tracks WHERE id = ?', [id], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        });
    });
});

app.get('/api/admin/comments', authenticateAdmin, (req, res) => {
    db.all(`SELECT c.*, u.username, t.title as track_title FROM comments c JOIN users u ON c.user_id = u.id JOIN tracks t ON c.track_id = t.id ORDER BY c.created_at DESC LIMIT 100`, [], (err, comments) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(comments);
    });
});

app.delete('/api/admin/comments/:id', authenticateAdmin, (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM comments WHERE id = ?', [id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.get('/api/admin/messages', authenticateAdmin, (req, res) => {
    db.all(
        `SELECT m.*, u.username as user_username, u.role as user_role
         FROM contact_messages m 
         LEFT JOIN users u ON m.user_id = u.id 
         ORDER BY m.created_at DESC 
         LIMIT 100`,
        [],
        (err, messages) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(messages || []);
        }
    );
});

app.put('/api/admin/messages/:id/read', authenticateAdmin, (req, res) => {
    const { id } = req.params;
    db.run('UPDATE contact_messages SET is_read = 1 WHERE id = ?', [id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.delete('/api/admin/messages/:id', authenticateAdmin, (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM contact_messages WHERE id = ?', [id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.post('/api/admin/notifications', authenticateAdmin, (req, res) => {
    const { user_id, title, message, type } = req.body;
    db.run(`INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)`, [user_id, title, message, type || 'admin'], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.post('/api/admin/notifications/group', authenticateAdmin, (req, res) => {
    const { role, title, message, type } = req.body;
    let query = 'SELECT id FROM users';
    if (role === 'member') query += ' WHERE role = "member"';
    else if (role === 'producer') query += ' WHERE role = "producer"';
    db.all(query, [], (err, users) => {
        if (err) return res.status(500).json({ error: err.message });
        let inserted = 0;
        users.forEach(user => {
            db.run(`INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)`, [user.id, title, message, type || 'admin'], (err) => {
                if (!err) inserted++;
                if (inserted === users.length) res.json({ success: true, count: inserted });
            });
        });
        if (users.length === 0) res.json({ success: true, count: 0 });
    });
});

// ==================== ROUTES ANNONCES ====================
app.get('/api/announcements', (req, res) => {
    db.all('SELECT * FROM announcements WHERE is_active = 1 ORDER BY created_at DESC', [], (err, annonces) => {
        if (err) return res.status(500).json({ error: err.message });
        const annoncesWithUrl = (annonces || []).map(ann => ({
            ...ann,
            image_url: ann.image_url ? `http://localhost:3001${ann.image_url}` : null
        }));
        res.json(annoncesWithUrl);
    });
});

app.get('/api/admin/announcements', authenticateAdmin, (req, res) => {
    db.all('SELECT * FROM announcements ORDER BY created_at DESC', [], (err, annonces) => {
        if (err) return res.status(500).json({ error: err.message });
        const annoncesWithUrl = (annonces || []).map(ann => ({
            ...ann,
            image_url: ann.image_url ? `http://localhost:3001${ann.image_url}` : null
        }));
        res.json(annoncesWithUrl);
    });
});

app.get('/api/admin/announcements/:id', authenticateAdmin, (req, res) => {
    const { id } = req.params;
    db.get('SELECT * FROM announcements WHERE id = ?', [id], (err, ann) => {
        if (err) return res.status(500).json({ error: err.message });
        if (ann && ann.image_url) {
            ann.image_url = `http://localhost:3001${ann.image_url}`;
        }
        res.json(ann || null);
    });
});

app.post('/api/admin/announcements', authenticateAdmin, express.json({ limit: '5mb' }), (req, res) => {
    const { title, message, link, image, is_active } = req.body;
    
    if (!title || title.trim() === '') {
        return res.status(400).json({ error: 'Le titre est requis' });
    }
    if (!message || message.trim() === '') {
        return res.status(400).json({ error: 'Le message est requis' });
    }
    
    let image_url = null;
    if (image && image.startsWith('data:image')) {
        try {
            const matches = image.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
            if (matches && matches.length === 3) {
                const ext = matches[1].split('+')[0];
                const buffer = Buffer.from(matches[2], 'base64');
                const filename = Date.now() + '-' + Math.round(Math.random() * 1E9) + '.' + ext;
                const filepath = path.join(__dirname, 'uploads', 'announcements', filename);
                if (!fs.existsSync(path.join(__dirname, 'uploads', 'announcements'))) {
                    fs.mkdirSync(path.join(__dirname, 'uploads', 'announcements'), { recursive: true });
                }
                fs.writeFileSync(filepath, buffer);
                image_url = `/uploads/announcements/${filename}`;
            }
        } catch (err) {
            console.error('Erreur sauvegarde image:', err);
        }
    }
    
    db.run(
        `INSERT INTO announcements (title, message, link, image_url, is_active) VALUES (?, ?, ?, ?, ?)`,
        [title.trim(), message.trim(), link || null, image_url, is_active !== undefined ? (is_active ? 1 : 0) : 1],
        function(err) {
            if (err) {
                console.error('Erreur insertion:', err);
                return res.status(500).json({ error: err.message });
            }
            res.json({ success: true, id: this.lastID });
        }
    );
});

app.put('/api/admin/announcements/:id', authenticateAdmin, express.json({ limit: '5mb' }), (req, res) => {
    const { id } = req.params;
    const { title, message, link, image, is_active } = req.body;
    
    if (!title || title.trim() === '') {
        return res.status(400).json({ error: 'Le titre est requis' });
    }
    if (!message || message.trim() === '') {
        return res.status(400).json({ error: 'Le message est requis' });
    }
    
    db.get('SELECT image_url FROM announcements WHERE id = ?', [id], (err, oldAnn) => {
        let image_url = oldAnn?.image_url || null;
        
        if (image && image.startsWith('data:image')) {
            if (oldAnn && oldAnn.image_url) {
                const oldPath = path.join(__dirname, oldAnn.image_url);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
            try {
                const matches = image.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
                if (matches && matches.length === 3) {
                    const ext = matches[1].split('+')[0];
                    const buffer = Buffer.from(matches[2], 'base64');
                    const filename = Date.now() + '-' + Math.round(Math.random() * 1E9) + '.' + ext;
                    const filepath = path.join(__dirname, 'uploads', 'announcements', filename);
                    fs.writeFileSync(filepath, buffer);
                    image_url = `/uploads/announcements/${filename}`;
                }
            } catch (err) {
                console.error('Erreur sauvegarde image:', err);
            }
        }
        
        db.run(
            `UPDATE announcements SET title = ?, message = ?, link = ?, image_url = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
            [title.trim(), message.trim(), link || null, image_url, is_active !== undefined ? (is_active ? 1 : 0) : 1, id],
            function(err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ success: true });
            }
        );
    });
});

app.delete('/api/admin/announcements/:id', authenticateAdmin, (req, res) => {
    const { id } = req.params;
    db.get('SELECT image_url FROM announcements WHERE id = ?', [id], (err, ann) => {
        if (ann && ann.image_url) {
            const oldPath = path.join(__dirname, ann.image_url);
            if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
        db.run('DELETE FROM announcements WHERE id = ?', [id], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        });
    });
});

app.patch('/api/admin/announcements/:id/toggle', authenticateAdmin, (req, res) => {
    const { id } = req.params;
    const { is_active } = req.body;
    db.run('UPDATE announcements SET is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [is_active ? 1 : 0, id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});
// ==================== STATISTIQUES POUR LIMITES ====================
app.get('/api/users/:id/stats/uploads/monthly', authenticate, (req, res) => {
    const { id } = req.params;
    if (parseInt(id) !== req.userId) {
        return res.status(403).json({ error: 'Non autorisé' });
    }
    
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    
    db.get(
        'SELECT COUNT(*) as count FROM tracks WHERE producer_id = ? AND created_at >= ?',
        [id, startOfMonth.toISOString()],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ count: result.count });
        }
    );
});

app.get('/api/users/:id/stats/uploads/lifetime', authenticate, (req, res) => {
    const { id } = req.params;
    if (parseInt(id) !== req.userId) {
        return res.status(403).json({ error: 'Non autorisé' });
    }
    
    db.get(
        'SELECT COUNT(*) as count FROM tracks WHERE producer_id = ?',
        [id],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ count: result.count });
        }
    );
});

app.post('/api/users/:id/stats/upload_track/increment', authenticate, (req, res) => {
    const { id } = req.params;
    if (parseInt(id) !== req.userId) {
        return res.status(403).json({ error: 'Non autorisé' });
    }
    res.json({ success: true });
});
// ==================== STATISTIQUES POUR LIMITES ====================

// Compter les téléchargements du jour pour un utilisateur
app.get('/api/users/:id/stats/downloads/daily', authenticate, (req, res) => {
    const { id } = req.params;
    
    if (parseInt(id) !== req.userId) {
        return res.status(403).json({ error: 'Non autorisé' });
    }
    
    const today = new Date().toISOString().split('T')[0];
    
    // Vérifier si la table user_stats existe, sinon retourner 0
    db.get(
        'SELECT COUNT(*) as count FROM user_stats WHERE user_id = ? AND action = ? AND date = ?',
        [id, 'download', today],
        (err, result) => {
            if (err) {
                // Si la table n'existe pas encore, retourner 0
                if (err.message.includes('no such table')) {
                    return res.json({ count: 0 });
                }
                return res.status(500).json({ error: err.message });
            }
            res.json({ count: result?.count || 0 });
        }
    );
});
// Route de test pour vérifier les téléchargements
app.get('/api/users/:id/stats/downloads/today', authenticate, (req, res) => {
    const { id } = req.params;
    
    if (parseInt(id) !== req.userId) {
        return res.status(403).json({ error: 'Non autorisé' });
    }
    
    const today = new Date().toISOString().split('T')[0];
    
    db.get(
        'SELECT COUNT(*) as count FROM user_stats WHERE user_id = ? AND action = ? AND date = ?',
        [id, 'download', today],
        (err, result) => {
            if (err) {
                console.error('Erreur DB:', err);
                return res.json({ count: 0 });
            }
            console.log(`Téléchargements pour user ${id} aujourd'hui: ${result?.count || 0}`);
            res.json({ count: result?.count || 0 });
        }
    );
});
// Incrémenter le compteur de téléchargement
app.post('/api/users/:id/stats/download/increment', authenticate, (req, res) => {
    const { id } = req.params;
    
    if (parseInt(id) !== req.userId) {
        return res.status(403).json({ error: 'Non autorisé' });
    }
    
    const today = new Date().toISOString().split('T')[0];
    
    db.run(
        `INSERT INTO user_stats (user_id, action, date, count) 
         VALUES (?, ?, ?, 1)
         ON CONFLICT(user_id, action, date) DO UPDATE SET count = count + 1`,
        [id, 'download', today],
        (err) => {
            if (err) {
                // Si la table n'existe pas, la créer
                if (err.message.includes('no such table')) {
                    db.run(`CREATE TABLE IF NOT EXISTS user_stats (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        user_id INTEGER NOT NULL,
                        action TEXT NOT NULL,
                        date TEXT,
                        count INTEGER DEFAULT 1,
                        UNIQUE(user_id, action, date)
                    )`, (err2) => {
                        if (!err2) {
                            // Réessayer l'insertion
                            db.run(
                                `INSERT INTO user_stats (user_id, action, date, count) VALUES (?, ?, ?, 1)`,
                                [id, 'download', today]
                            );
                        }
                    });
                }
                return res.status(500).json({ error: err.message });
            }
            res.json({ success: true });
        }
    );
});
// ==================== DÉMARRAGE ====================
app.listen(PORT, () => console.log(`🚀 Serveur backend lancé sur http://localhost:${PORT}`));