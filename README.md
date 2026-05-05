markdown
# 🎵 MC DJAMAL STUDIO

Plateforme de distribution et de partage de productions musicales (beats) avec système d'authentification, notation 5 étoiles, commentaires, notifications groupées et statistiques.

## ✨ Fonctionnalités

### 👥 Rôles utilisateurs

| Rôle | Accès |
|------|-------|
| **Visiteur** | Consultation des morceaux, affichage des notes moyennes et commentaires |
| **Membre** | Notation 5 étoiles + commentaires sur les morceaux |
| **Producteur** | Upload de morceaux, gestion des productions, dashboard de statistiques, notifications |

### 🎵 Gestion des morceaux

- Upload de fichiers audio (MP3, WAV, OGG) - limite 10 Mo
- Ajout de cover (JPG, PNG, WEBP)
- Ajout de fichier license (PDF, DOC, TXT) - limite 250 Ko
- Tags multiples (genre, ambiance)
- Métadonnées : BPM, Tonalité (multi-sélection)
- Option de téléchargement autorisé pour les membres
- Modification des publications
- Suppression des publications
- Préchargement audio (lecture instantanée)

### ⭐ Interaction

- Notation 5 étoiles (moyenne calculée automatiquement)
- Commentaires avec horodatage
- Clic sur le nom d'un artiste pour voir son profil
- Notifications groupées par type et par morceau

### 🔍 Navigation et recherche

- Barre de recherche par titre, artiste, tag
- Filtrage par genre
- Filtrage par plage BPM (slider double curseur)
- Pagination (10 morceaux par page)

### 👤 Profil utilisateur

- Avatar personnalisable avec compression d'image (200x200px)
- Bio modifiable
- Réseaux sociaux (Facebook, Instagram, YouTube, SoundCloud, Site web, Email)
- Liens automatiques vers les profils sociaux
- Statistiques personnelles (écoutes, notes, commentaires)

### 🎨 Interface

- Thème clair / sombre
- Design responsive (desktop, tablette, mobile)
- Sidebar masquable sur mobile
- Cartes minimalistiques avec vue détaillée (expand)
- Auto-hide de la sidebar sur mobile

## 📁 Structure du projet
mc-djamal-studio/
├── index.html # Page principale
├── style.css # Styles globaux
├── terms.html # Conditions générales (fallback)
│
├── js/
│ ├── app.js # Point d'entrée principal
│ │
│ ├── core/ # Cœur de l'application
│ │ ├── config.js # Constantes
│ │ ├── database.js # Gestion IndexedDB
│ │ ├── utils.js # Utilitaires
│ │ └── events.js # Gestionnaire d'événements
│ │
│ ├── models/ # Accès aux données
│ │ ├── user.js # CRUD utilisateurs
│ │ ├── track.js # CRUD morceaux
│ │ ├── comment.js # CRUD commentaires
│ │ ├── rating.js # CRUD notes
│ │ └── notification.js # CRUD notifications
│ │
│ ├── services/ # Logique métier
│ │ ├── api.js # Communication API
│ │ ├── auth.js # Authentification
│ │ ├── upload.js # Upload fichiers
│ │ ├── search.js # Recherche et filtres
│ │ ├── player.js # Lecteur audio
│ │ └── stats.js # Calculs statistiques
│ │
│ ├── components/ # Éléments réutilisables
│ │ ├── card-minimal.js # Carte musicale
│ │ ├── rating-stars.js # Système d'étoiles
│ │ ├── pagination.js # Pagination
│ │ ├── comment-item.js # Affichage commentaire
│ │ ├── comment-form.js # Formulaire commentaire
│ │ ├── player-ui.js # Interface lecteur
│ │ ├── modals.js # Gestionnaire de modales
│ │ └── notification-badge.js # Badge notifications
│ │
│ ├── pages/ # Pages de l'application
│ │ ├── home.js # Accueil
│ │ ├── explore.js # Explorer / Tendance
│ │ ├── artists.js # Liste des artistes
│ │ ├── upload.js # Upload de morceaux
│ │ ├── my-tracks.js # Mes productions
│ │ ├── stats.js # Performances
│ │ ├── profile.js # Mon compte
│ │ ├── notifications.js # Notifications
│ │ ├── help.js # Aide
│ │ ├── terms.js # CGU
│ │ └── contact.js # Nous contacter
│ │
│ ├── ui/ # Interface utilisateur
│ │ ├── sidebar.js # Navigation latérale
│ │ ├── theme.js # Mode clair/sombre
│ │ ├── welcome.js # Popup de bienvenue
│ │ ├── navigation.js # Gestion des routes
│ │ └── search-ui.js # Interface de recherche
│ │
│ └── utils/ # Utilitaires
│ └── image-compressor.js # Compression d'images
│
└── backend/
├── server.js # Serveur Node.js
├── database.js # Base SQLite
├── package.json
├── routes/
│ └── auth.js # Routes d'authentification
├── middleware/
│ └── auth.js # Middleware JWT
└── uploads/ # Fichiers uploadés
├── audio/
├── covers/
├── licenses/
└── avatars/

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

# Avec Node.js (sans live reload)
npx http-server -p 3000 --no-reload
Puis ouvre http://localhost:3000

🔑 Comptes de démonstration
Rôle	Username	Password
Producteur	producer	producer123
Membre	member	member123
🛠 Technologies utilisées
Technologie	Usage
HTML5	Structure
CSS3	Styles, animations, responsive
JavaScript (ES6+)	Frontend
Node.js + Express	Backend API
SQLite3	Base de données
Multer	Upload de fichiers
JWT	Authentification
Font Awesome 6	Icônes
📡 API Endpoints
Méthode	Endpoint	Description
POST	/api/auth/register	Inscription
POST	/api/auth/login	Connexion
GET	/api/tracks	Liste des morceaux
POST	/api/tracks	Ajouter un morceau
PUT	/api/tracks/:id	Modifier un morceau
DELETE	/api/tracks/:id	Supprimer un morceau
GET	/api/tracks/:id/comments	Commentaires
POST	/api/tracks/:id/comments	Ajouter un commentaire
GET	/api/tracks/:id/ratings	Notes
POST	/api/tracks/:id/ratings	Ajouter une note
POST	/api/tracks/:id/play	Incrémenter compteur écoutes
GET	/api/notifications	Notifications
POST	/api/notifications	Créer notification
PUT	/api/notifications/:id/read	Marquer comme lue
DELETE	/api/notifications/:id	Supprimer notification
GET	/api/users	Liste des utilisateurs
PUT	/api/users/:id	Mettre à jour profil
POST	/api/users/:id/avatar	Upload avatar
⚠️ Fonctionnalités non implémentées
Fonctionnalité	Statut
Reset mot de passe	❌ Non implémenté
Vérification email	❌ Non implémentée
Modération automatique	❌ À implémenter
Statistiques avancées (graphiques)	⚠️ À venir
Player en continu (playlist)	⚠️ À venir
Partage sur réseaux sociaux	⚠️ À venir
Limitations connues
Stockage local : Les fichiers sont stockés localement sur le serveur

Taille des fichiers : Audio limité à 10 Mo, License à 250 Ko, Avatar compressé à 200px

Formats audio : MP3, WAV et OGG supportés

🎨 Personnalisation
Changer les couleurs
Modifiez les variables CSS dans :root (dans style.css) :

css
:root {
    --neon-cyan: #00f2fe;
    --neon-violet: #b624ff;
    --neon-pink: #ff2e9e;
}
Modifier la compression d'avatar
Dans js/utils/image-compressor.js :

javascript
compressImage(file, 200, 200, 0.7)  // maxWidth, maxHeight, qualité
Modifier le nombre d'éléments par page
Dans js/core/config.js :

javascript
export const APP_CONFIG = {
    ITEMS_PER_PAGE: 10,
};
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