// ==================== CONFIGURATION DES LIMITES PAR STATUT ====================

export const USER_STATUS = {
    FREE: 'free',
    PREMIUM: 'premium',
    CERTIFIED: 'certified'
};

export const ACTIONS = {
    UPLOAD_TRACK: 'upload_track',
    COMMENT: 'comment',
    RATE: 'rate',
    DOWNLOAD: 'download',
    CREATE_PLAYLIST: 'create_playlist',
    FOLLOW: 'follow',
    SHARE: 'share'
};

// Configuration facile à modifier
export const STATUS_LIMITS = {
    [USER_STATUS.FREE]: {
        name: 'Gratuit',
        icon: '🟢',
        limits: {
            [ACTIONS.UPLOAD_TRACK]: {
                perMonth: 10,      // 10 uploads par mois
                lifetime: 30,      // 30 uploads max total (peu importe les mois)
                message: 'Vous avez atteint la limite de 10 uploads par mois (max 30 au total). Passez en Premium pour plus.'
            },
            [ACTIONS.COMMENT]: {
                perDay: 20,
                message: 'Limite de 20 commentaires par jour atteinte.'
            },
            [ACTIONS.RATE]: {
                perDay: 30,
                message: 'Limite de 30 notes par jour atteinte.'
            },
            [ACTIONS.DOWNLOAD]: {
                perDay: 3,
                message: 'Limite de 3 téléchargements par jour. Passez en Premium pour plus.'
            },
            [ACTIONS.CREATE_PLAYLIST]: {
                maxTotal: 3,
                message: 'Limite de 3 playlists. Passez en Premium pour créer plus.'
            },
            [ACTIONS.FOLLOW]: {
                maxTotal: 50,
                message: 'Limite de 50 abonnements.'
            }
        }
    },
    
    [USER_STATUS.PREMIUM]: {
        name: 'Premium',
        icon: '✅',
        limits: {
            [ACTIONS.UPLOAD_TRACK]: {
                perMonth: 30,      // 30 uploads par mois
                lifetime: 100,     // 100 tracks max total
                message: 'Vous avez atteint la limite de 30 uploads par mois (max 100 au total).'
            },
            [ACTIONS.COMMENT]: {
                perDay: 100,
                message: 'Limite de 100 commentaires par jour.'
            },
            [ACTIONS.RATE]: {
                perDay: 150,
                message: 'Limite de 150 notes par jour.'
            },
            [ACTIONS.DOWNLOAD]: {
                perDay: 50,
                message: 'Limite de 50 téléchargements par jour.'
            },
            [ACTIONS.CREATE_PLAYLIST]: {
                maxTotal: 20,
                message: 'Limite de 20 playlists.'
            },
            [ACTIONS.FOLLOW]: {
                maxTotal: 200,
                message: 'Limite de 200 abonnements.'
            }
        }
    },
    
    [USER_STATUS.CERTIFIED]: {
        name: 'Certifié',
        icon: '☑️',
        limits: {
            [ACTIONS.UPLOAD_TRACK]: {
                perMonth: 50,      // 50 uploads par mois
                unlimited: true,   // Pas de limite à vie
                message: 'Vous avez atteint la limite de 50 uploads ce mois-ci.'
            },
            [ACTIONS.COMMENT]: {
                unlimited: true,
                message: null
            },
            [ACTIONS.RATE]: {
                unlimited: true,
                message: null
            },
            [ACTIONS.DOWNLOAD]: {
                unlimited: true,
                message: null
            },
            [ACTIONS.CREATE_PLAYLIST]: {
                unlimited: true,
                message: null
            },
            [ACTIONS.FOLLOW]: {
                unlimited: true,
                message: null
            }
        }
    }
};

// Actions qui ne sont disponibles que pour certains statuts
export const RESTRICTED_ACTIONS = {
    [ACTIONS.UPLOAD_TRACK]: {
        allowedStatuses: [USER_STATUS.PREMIUM, USER_STATUS.CERTIFIED],
        freeAllowed: true,  // Les gratuits peuvent aussi uploader (avec limites)
        message: 'Seuls les producteurs Premium et Certifiés peuvent uploader des morceaux.'
    }
};

// Obtenir la config d'un statut
export function getStatusLimits(status) {
    return STATUS_LIMITS[status] || STATUS_LIMITS[USER_STATUS.FREE];
}

// Obtenir la limite spécifique d'une action
export function getActionLimit(status, action) {
    const statusConfig = getStatusLimits(status);
    if (!statusConfig.limits[action]) return null;
    return statusConfig.limits[action];
}

// Vérifier si une action est illimitée
export function isUnlimited(status, action) {
    const limit = getActionLimit(status, action);
    return limit?.unlimited === true;
}

// Obtenir les limites mensuelles
export function getMonthlyLimit(status, action) {
    const limit = getActionLimit(status, action);
    return limit?.perMonth || null;
}

// Obtenir les limites à vie
export function getLifetimeLimit(status, action) {
    const limit = getActionLimit(status, action);
    return limit?.lifetime || null;
}

// Obtenir le message d'erreur pour une action
export function getLimitMessage(status, action) {
    const limit = getActionLimit(status, action);
    return limit?.message || 'Action non autorisée.';
}

// Vérifier si l'action est autorisée pour le statut
export function isActionAllowed(status, action) {
    const restricted = RESTRICTED_ACTIONS[action];
    if (!restricted) return true;
    if (restricted.freeAllowed && status === USER_STATUS.FREE) return true;
    return restricted.allowedStatuses.includes(status);
}