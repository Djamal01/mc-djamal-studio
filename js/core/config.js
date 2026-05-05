// ==================== CONFIGURATION GLOBALE ====================

// Configuration IndexedDB
export const DB_CONFIG = {
    NAME: 'MC_Djamal_Studio_v7',
    VERSION: 3,
    STORES: {
        TRACKS: 'tracks',
        USERS: 'users',
        COMMENTS: 'comments',
        RATINGS: 'ratings',
        NOTIFICATIONS: 'notifications'
    }
};

// Configuration de l'application
export const APP_CONFIG = {
    ITEMS_PER_PAGE: 10,
    MAX_TAGS_PER_TRACK: 10,
    MAX_COMMENT_LENGTH: 500,
    MIN_BPM: 0,
    MAX_BPM: 200,
    DEFAULT_VOLUME: 0.7
};

// Clés pour localStorage
export const STORAGE_KEYS = {
    THEME: 'theme_mc_djamal',
    CURRENT_USER: 'currentUser_mc_djamal',
    WELCOME_SEEN: 'hasSeenWelcome_mc_djamal'
};

// Thèmes disponibles
export const THEMES = {
    DARK: 'dark',
    LIGHT: 'light'
};

// Rôles utilisateur
export const USER_ROLES = {
    VISITOR: 'visitor',
    MEMBER: 'member',
    PRODUCER: 'producer'
};

// Types de notifications
export const NOTIFICATION_TYPES = {
    COMMENT: 'comment',
    RATING: 'rating'
};