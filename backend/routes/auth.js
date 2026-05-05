const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database');

const router = express.Router();  // ← TRÈS IMPORTANT : Déclarer router
const JWT_SECRET = 'mcdjamal_secret_key_2026';

// Inscription
router.post('/register', (req, res) => {
    const { username, email, password, role } = req.body;
    
    if (!username || !email || !password) {
        return res.status(400).json({ error: 'Champs requis' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    
    db.run(
        'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
        [username, email, hashedPassword, role || 'member'],
        function(err) {
            if (err) {
                return res.status(400).json({ error: 'Nom d\'utilisateur ou email déjà pris' });
            }
            const token = jwt.sign({ userId: this.lastID, role: role || 'member' }, JWT_SECRET);
            res.json({ 
                token, 
                user: { 
                    id: this.lastID, 
                    username, 
                    email, 
                    role: role || 'member',
                    avatar_url: null,
                    bio: null,
                    socialLinks: {}
                } 
            });
        }
    );
});

// Connexion
router.post('/login', (req, res) => {
    const { username, password } = req.body;
    
    db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
        if (err || !user) {
            return res.status(401).json({ error: 'Identifiants incorrects' });
        }
        
        const validPassword = bcrypt.compareSync(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Identifiants incorrects' });
        }
        
        const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET);
        
        let socialLinks = {};
        try {
            socialLinks = user.social_links ? JSON.parse(user.social_links) : {};
        } catch(e) {}
        
        res.json({
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
                bio: user.bio,
                avatar_url: user.avatar_url,
                socialLinks: socialLinks
            }
        });
    });
});

module.exports = router;