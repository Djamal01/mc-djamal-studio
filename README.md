markdown
# 🎵 MC DJAMAL STUDIO

Plateforme de distribution et de partage de productions musicales (beats) avec système d'authentification, notation 5 étoiles, commentaires, notifications, panel administrateur, annonces multiples et profils utilisateur enrichis.

## ✨ Fonctionnalités

### 👥 Rôles utilisateurs

| Rôle | Accès |
|------|-------|
| **Visiteur** | Consultation des morceaux, affichage des notes moyennes et commentaires |
| **Membre** | Notation 5 étoiles + commentaires sur les morceaux, téléchargement si autorisé |
| **Producteur** | Upload de morceaux, gestion des productions, dashboard de statistiques, notifications |
| **Administrateur** | Panel d'administration complet (gestion utilisateurs, modération, annonces, notifications, messages, statuts) |

### 🎵 Gestion des morceaux

- Upload de fichiers audio (MP3, WAV, OGG) - limite 10 Mo
- Ajout de cover (JPG, PNG, WEBP)
- Ajout de fichier license (PDF, DOC, TXT) - limite 250 Ko
- Tags multiples (genre, ambiance) - max 10 tags
- Métadonnées : BPM, Tonalité (multi-sélection)
- Option de téléchargement autorisé pour les membres
- Modification et suppression des publications
- Préchargement audio (lecture instantanée)
- Compteur d'écoutes (incrémentation après 50% du morceau écouté)

### ⭐ Interaction

- Notation 5 étoiles (moyenne calculée automatiquement)
- Commentaires avec horodatage (multilignes supporté)
- Partage de morceaux (lien direct vers la carte)
- Partage de profil (lien direct vers la modale artiste)
- Notifications groupées par type et par morceau (cliquables)

### 🔍 Navigation et recherche

- Barre de recherche par titre, artiste, tag
- Filtrage par genre
- Filtrage par plage BPM (slider double curseur)
- Pagination (10 morceaux par page)

### 👤 Profil utilisateur

- Avatar personnalisable avec compression d'image (200x200px)
- Bio modifiable (multilignes)
- Réseaux sociaux (Facebook, Instagram, YouTube, SoundCloud, Site web, Email)
- Liens automatiques vers les profils sociaux
- Statistiques personnelles (écoutes, notes, commentaires)
- Changement de mot de passe
- Suppression de compte
- **Nouveau :** Statut de compte (Gratuit / Premium / Certifié)
- **Nouveau :** Complétion de profil en deux étapes

### 📝 Inscription en deux étapes

1. **Étape 1 :** Informations de base (nom d'utilisateur, email, mot de passe)
2. **Étape 2 :** Complétion du profil avec :
   - Type de compte (Membre / Producteur)
   - Genre
   - Pays
   - Styles musicaux
   - Pour les producteurs : DAW utilisé, années d'expérience

### 🛡️ Administration (Panel Admin)

Accès via `/admin-login.html` avec le compte administrateur.

| Section | Fonctionnalités |
|---------|-----------------|
| **Tableau de bord** | Statistiques globales (utilisateurs, morceaux, commentaires, notes) |
| **Utilisateurs** | Recherche, bannissement/débannissement, changement de statut (Gratuit/Premium/Certifié), envoi de notifications individuelles |
| **Morceaux** | Recherche et suppression de morceaux |
| **Commentaires** | Suppression de commentaires |
| **Annonces** | Création, modification, activation/désactivation, suppression d'annonces avec images |
| **Notifications** | Envoi de notifications à tous les utilisateurs, membres ou producteurs |
| **Messages** | Consultation et suppression des messages du formulaire de contact |

### 📢 Annonces

- Plusieurs annonces simultanées
- Titre, message, lien optionnel, image optionnelle
- Activation/désactivation individuelle
- Affichage sur la page d'accueil (uniquement les actives)
- Fermeture individuelle par l'utilisateur

### 📧 Formulaire de contact

- Envoi de messages à l'administrateur
- Protection CSRF (token anti-falsification)
- Honeypot anti-bot
- CAPTCHA simple (calcul mathématique aléatoire)
- Rate limiting (5 messages/heure par IP)
- Validation et nettoyage des entrées

### 🔒 Sécurité

| Protection | Implémentation |
|------------|----------------|
| Rate limiting | 100 requêtes/minute global, 5 uploads/heure, 20 commentaires/minute |
| Validation des entrées | Longueur, caractères, types |
| Protection XSS | Échappement HTML (`escapeHtml`) |
| Protection SQL Injection | Requêtes paramétrées |
| CSRF Protection | Tokens sur formulaires sensibles |
| Authentification sécurisée | JWT avec expiration |
| Bannissement utilisateur | Blocage connexion + déconnexion automatique |
| Honeypot | Champ invisible anti-bot |
| CAPTCHA | Calcul mathématique aléatoire |
| Limite taille fichiers | Audio 10 Mo, Image 5 Mo, License 250 Ko |
| En-têtes de sécurité | X-Frame-Options, X-Content-Type-Options |

### 🎨 Interface

- Thème clair / sombre (bascule via la barre latérale)
- Design responsive (desktop, tablette, mobile)
- Sidebar masquable sur mobile
- Police monospace (style technique)
- Textures de fond (papier grain / ardoise points)
- Toasts de notification stylisés
- Support des sauts de ligne (multilignes)

## 📁 Structure du projet
mc-djamal-studio/
├── index.html # Page principale
├── admin.html # Panel d'administration
├── admin-login.html # Connexion administrateur
├── style.css # Styles globaux
├── admin-style.css # Styles du panel admin
│
├── js/
│ ├── app.js # Point d'entrée principal
│ ├── admin.js # Panel d'administration
│ │
│ ├── core/ # Cœur de l'application
│ │ ├── config.js # Constantes
│ │ ├── database.js # Gestion IndexedDB
│ │ ├── utils.js # Utilitaires (toast, copy, format)
│ │ ├── events.js # Gestionnaire d'événements
│ │ ├── validation.js # Validation des entrées
│ │ └── cache.js # Cache des données
│ │
│ ├── models/ # Accès aux données
│ │ ├── user.js
│ │ ├── track.js
│ │ ├── comment.js
│ │ ├── rating.js
│ │ └── notification.js
│ │
│ ├── services/ # Logique métier
│ │ ├── api.js # Communication API
│ │ ├── auth.js # Authentification
│ │ ├── search.js # Recherche et filtres
│ │ ├── player.js # Lecteur audio
│ │ └── stats.js # Calculs statistiques
│ │
│ ├── components/ # Éléments réutilisables
│ │ ├── card-minimal.js # Carte musicale
│ │ ├── rating-stars.js # Système d'étoiles
│ │ ├── pagination.js # Pagination
│ │ ├── comment-form.js # Formulaire commentaire
│ │ ├── player-ui.js # Interface lecteur
│ │ ├── modals.js # Gestionnaire de modales
│ │ ├── notification-badge.js
│ │ └── edit-track-modal.js
│ │
│ ├── pages/ # Pages de l'application
│ │ ├── home.js # Accueil
│ │ ├── explore.js # Tendance
│ │ ├── artists.js # Liste des artistes
│ │ ├── upload.js # Upload de morceaux
│ │ ├── my-tracks.js # Mes productions
│ │ ├── stats.js # Performances
│ │ ├── profile.js # Mon compte
│ │ ├── settings.js # Paramètres
│ │ ├── notifications.js # Notifications
│ │ ├── complete-signup.js # Complétion d'inscription
│ │ ├── help.js # Aide
│ │ ├── terms.js # CGU
│ │ └── contact.js # Nous contacter
│ │
│ ├── ui/ # Interface utilisateur
│ │ ├── sidebar.js
│ │ ├── theme.js
│ │ ├── welcome.js
│ │ ├── navigation.js
│ │ └── search-ui.js
│ │
│ └── utils/
│ └── image-compressor.js
│
└── backend/
├── server.js # Serveur Node.js
├── database.js # Base SQLite
├── package.json
├── routes/
│ └── auth.js
├── services/
│ └── email.js # Service d'emails (mode test)
└── uploads/ # Fichiers uploadés
├── audio/
├── covers/
├── licenses/
├── avatars/
└── announcements/

text

## 🚀 Installation

### Prérequis

- Node.js (v18 ou supérieur)
- Navigateur moderne (Chrome, Firefox, Edge, Opera)

### Étapes

1. **Cloner le repository**

```bash
git clone https://github.com/votre-username/mc-djamal-studio.git
cd mc-djamal-studio
Installer et démarrer le backend

bash
cd backend
npm install
node server.js
Le serveur backend tourne sur http://localhost:3001

Démarrer le frontend

bash
# Avec Python
python -m http.server 3000

# Avec Node.js
npx serve . -p 3000
Puis ouvre http://localhost:3000

🔑 Comptes de démonstration
Rôle	Username	Password
Administrateur	admin	admin123
Producteur	producer	producer123
Membre	member	member123
Accès au panel administrateur
Va sur http://localhost:3000/admin-login.html

Connecte-toi avec les identifiants admin

Accède au panel complet

🛠 Technologies utilisées
Technologie	Usage
HTML5	Structure
CSS3	Styles, animations, responsive
JavaScript (ES6+)	Frontend
Node.js + Express	Backend API
SQLite3	Base de données
Multer	Upload de fichiers
JWT	Authentification
Express Rate Limit	Protection contre les attaques
bcryptjs	Hachage des mots de passe
Font Awesome 6	Icônes
📡 API Endpoints
Authentification
Méthode	Endpoint	Description
POST	/api/auth/register	Inscription
POST	/api/auth/login	Connexion
POST	/api/auth/forgot-password	Mot de passe oublié
POST	/api/auth/reset-password	Réinitialisation
Utilisateurs
Méthode	Endpoint	Description
GET	/api/users	Liste des utilisateurs
PUT	/api/users/:id	Mettre à jour profil
PUT	/api/users/:id/complete-profile	Compléter profil
PUT	/api/users/:id/password	Changer mot de passe
DELETE	/api/users/:id	Supprimer compte
Morceaux
Méthode	Endpoint	Description
GET	/api/tracks	Liste des morceaux
GET	/api/tracks/:id	Détail d'un morceau
POST	/api/tracks	Ajouter un morceau
PUT	/api/tracks/:id	Modifier un morceau
DELETE	/api/tracks/:id	Supprimer un morceau
POST	/api/tracks/:id/play	Incrémenter compteur écoutes
Commentaires
Méthode	Endpoint	Description
GET	/api/tracks/:id/comments	Commentaires d'un morceau
POST	/api/tracks/:id/comments	Ajouter un commentaire
Notes
Méthode	Endpoint	Description
GET	/api/tracks/:id/ratings	Notes d'un morceau
POST	/api/tracks/:id/ratings	Ajouter une note
Notifications
Méthode	Endpoint	Description
GET	/api/notifications	Notifications de l'utilisateur
PUT	/api/notifications/:id/read	Marquer comme lue
Annonces
Méthode	Endpoint	Description
GET	/api/announcements	Annonces actives (public)
GET	/api/admin/announcements	Toutes les annonces (admin)
POST	/api/admin/announcements	Créer une annonce (admin)
PUT	/api/admin/announcements/:id	Modifier une annonce (admin)
DELETE	/api/admin/announcements/:id	Supprimer une annonce (admin)
Contact
Méthode	Endpoint	Description
POST	/api/contact	Envoyer un message
Administration
Méthode	Endpoint	Description
GET	/api/admin/verify	Vérifier token admin
GET	/api/admin/stats	Statistiques globales
GET	/api/admin/users	Liste utilisateurs
PUT	/api/admin/users/:id/ban	Bannir/débannir
PATCH	/api/admin/users/:id/status	Changer statut (free/premium/certified)
DELETE	/api/admin/tracks/:id	Supprimer morceau
DELETE	/api/admin/comments/:id	Supprimer commentaire
POST	/api/admin/notifications/group	Notification groupée
GET	/api/admin/messages	Messages contact
⚠️ Limitations connues
Stockage local : Les fichiers sont stockés localement sur le serveur

Taille des fichiers : Audio limité à 10 Mo, License à 250 Ko

Formats audio : MP3, WAV et OGG supportés

Email : Mode test (les liens sont affichés dans la console)

🎨 Personnalisation
Changer les couleurs
Modifiez les variables CSS dans style.css :

css
:root {
    --accent: #da7a5c;      /* Couleur principale */
    --danger: #c44536;       /* Couleur d'alerte */
    --success: #4caf50;      /* Couleur de succès */
}
Modifier les limites
Dans backend/server.js :

javascript
// Rate limiting
max: 100  // Requêtes par minute

// Upload
max: 5    // Uploads par heure
🤝 Contribuer
Fork le projet

Créez une branche (git checkout -b feature/amazing-feature)

Commitez (git commit -m 'Add amazing feature')

Pushez (git push origin feature/amazing-feature)

Ouvrez une Pull Request

📄 Licence
Ce projet est sous licence MIT.

👨‍💻 Auteur
MC Djamal - Producteur & Développeur

Email : henintsoaclyde@gmail.com

Instagram : @MC_Djamal

SoundCloud : MC Djamal

<div align="center"> <i>Fait avec 🎵 pour la communauté musicale</i> <br> <sub>© 2026 MC Djamal Studio - Tous droits réservés</sub> </div> ```