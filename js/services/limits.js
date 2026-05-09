// ==================== SERVICE DE LIMITES PAR STATUT ====================
import { getCurrentUser } from './auth.js';
import { showToast } from '../core/utils.js';

// Configuration des statuts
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
    FOLLOW: 'follow'
};

// Configuration des limites
export const STATUS_LIMITS = {
    [USER_STATUS.FREE]: {
        name: 'Gratuit',
        icon: '🟢',
        limits: {
            [ACTIONS.UPLOAD_TRACK]: {
                perMonth: 10,
                lifetime: 30,
                message: 'Limite atteinte : 10 uploads/mois (max 30)'
            },
            [ACTIONS.COMMENT]: {
                perDay: 20,
                message: 'Limite de 20 commentaires/jour atteinte'
            },
            [ACTIONS.RATE]: {
                perDay: 30,
                message: 'Limite de 30 notes/jour atteinte'
            },
            [ACTIONS.DOWNLOAD]: {
                perDay: 5,
                message: 'Limite de 5 téléchargements/jour'
            },
            [ACTIONS.CREATE_PLAYLIST]: {
                maxTotal: 3,
                message: 'Limite de 3 playlists'
            }
        }
    },
    
    [USER_STATUS.PREMIUM]: {
        name: 'Premium',
        icon: '✅',
        limits: {
            [ACTIONS.UPLOAD_TRACK]: {
                perMonth: 30,
                lifetime: 100,
                message: 'Limite : 30 uploads/mois (max 100)'
            },
            [ACTIONS.COMMENT]: {
                perDay: 100,
                message: 'Limite de 100 commentaires/jour'
            },
            [ACTIONS.RATE]: {
                perDay: 150,
                message: 'Limite de 150 notes/jour'
            },
            [ACTIONS.DOWNLOAD]: {
                perDay: 50,
                message: 'Limite de 50 téléchargements/jour'
            },
            [ACTIONS.CREATE_PLAYLIST]: {
                maxTotal: 20,
                message: 'Limite de 20 playlists'
            }
        }
    },
    
    [USER_STATUS.CERTIFIED]: {
        name: 'Certifié',
        icon: '☑️',
        limits: {
            [ACTIONS.UPLOAD_TRACK]: {
                perMonth: 50,
                unlimited: true,
                message: 'Limite de 50 uploads/mois'
            },
            [ACTIONS.COMMENT]: {
                unlimited: true
            },
            [ACTIONS.RATE]: {
                unlimited: true
            },
            [ACTIONS.DOWNLOAD]: {
                unlimited: true
            },
            [ACTIONS.CREATE_PLAYLIST]: {
                unlimited: true
            }
        }
    }
};

export function getStatusLimits(status) {
    return STATUS_LIMITS[status] || STATUS_LIMITS[USER_STATUS.FREE];
}

export function getActionLimit(status, action) {
    const statusConfig = getStatusLimits(status);
    return statusConfig.limits[action] || null;
}

export function isUnlimited(status, action) {
    const limit = getActionLimit(status, action);
    return limit?.unlimited === true;
}

export function getMonthlyLimit(status, action) {
    const limit = getActionLimit(status, action);
    return limit?.perMonth || null;
}

export function getLifetimeLimit(status, action) {
    const limit = getActionLimit(status, action);
    return limit?.lifetime || null;
}

export function getLimitMessage(status, action) {
    const limit = getActionLimit(status, action);
    return limit?.message || 'Action non autorisée';
}

// Vérifier si l'utilisateur peut effectuer une action
export async function canPerformAction(action, showAlert = true) {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        if (showAlert) showToast('Connectez-vous pour effectuer cette action', 'warning');
        return false;
    }
    
    const status = currentUser.account_status || USER_STATUS.FREE;
    const limit = getActionLimit(status, action);
    
    if (!limit) return true;
    if (limit.unlimited) return true;
    
    // Pour l'upload, vérifier les compteurs
    if (action === ACTIONS.UPLOAD_TRACK) {
        try {
            const token = localStorage.getItem('token');
            
            // Compter les uploads du mois
            const monthlyRes = await fetch(`http://localhost:3001/api/users/${currentUser.id}/stats/uploads/monthly`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const monthlyData = await monthlyRes.json();
            const monthlyCount = monthlyData.count || 0;
            
            if (monthlyCount >= limit.perMonth) {
                if (showAlert) showToast(limit.message, 'error');
                return false;
            }
            
            // Compter les uploads à vie
            if (limit.lifetime) {
                const lifetimeRes = await fetch(`http://localhost:3001/api/users/${currentUser.id}/stats/uploads/lifetime`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const lifetimeData = await lifetimeRes.json();
                const lifetimeCount = lifetimeData.count || 0;
                
                if (lifetimeCount >= limit.lifetime) {
                    if (showAlert) showToast(`Limite à vie atteinte : ${limit.lifetime} tracks maximum.`, 'error');
                    return false;
                }
            }
        } catch (error) {
            console.error('Erreur vérification limites:', error);
        }
    }
    if ( action === ACTIONS.DOWNLOAD) {
    try {
        const token = localStorage.getItem('token');
                console.log('Vérification téléchargement pour user:', currentUser.id);
const dailyRes = await fetch(`http://localhost:3001/api/users/${currentUser.id}/stats/downloads/daily`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
         if (!dailyRes.ok) {
            console.error('Erreur API:', dailyRes.status);
            return true; // Autoriser quand même si erreur API
        }
        const dailyData = await dailyRes.json();
        const dailyCount = dailyData.count || 0;
                console.log(`Téléchargements aujourd'hui: ${dailyCount}/${limit.perDay}`);

        if (dailyCount >= limit.perDay) {
            if (showAlert) showToast(limit.message, 'error');
            return false;
        }
        return true;
    } catch (error) {
        console.error('Erreur vérification téléchargements:', error);
        return true;
    }
}
    
}

// Incrémenter le compteur d'une action (après succès)
export async function incrementActionCount(action) {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    if (action === ACTIONS.UPLOAD_TRACK) {
        try {
            const token = localStorage.getItem('token');
            await fetch(`http://localhost:3001/api/users/${currentUser.id}/stats/${action}/increment`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
        } catch (error) {
            console.error('Erreur incrémentation:', error);
        }
    }
    if (action === ACTIONS.DOWNLOAD) {
    try {
        const token = localStorage.getItem('token');
                const currentUser = getCurrentUser();
console.log('Incrémentation téléchargement pour user:', currentUser?.id);
        const response = await fetch(`http://localhost:3001/api/users/${currentUser.id}/stats/download/increment`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });
    if (response.ok) {
            console.log('Téléchargement comptabilisé');
        } else {
            console.error('Erreur incrémentation:', await response.text());
        }
    } catch (error) {
        console.error('Erreur incrémentation téléchargement:', error);
    }
}

// Obtenir les limites pour affichage
export function getUserLimitsForDisplay(status) {
    const statusConfig = getStatusLimits(status);
    const limits = statusConfig.limits;
    
    return {
        statusName: statusConfig.name,
        statusIcon: statusConfig.icon,
        uploadsPerMonth: limits[ACTIONS.UPLOAD_TRACK]?.perMonth || 
                        (limits[ACTIONS.UPLOAD_TRACK]?.unlimited ? 'Illimité' : 0),
        uploadsLifetime: limits[ACTIONS.UPLOAD_TRACK]?.lifetime || 
                        (limits[ACTIONS.UPLOAD_TRACK]?.unlimited ? 'Illimité' : 0),
        commentsPerDay: limits[ACTIONS.COMMENT]?.perDay || 
                       (limits[ACTIONS.COMMENT]?.unlimited ? 'Illimité' : 0),
        ratingsPerDay: limits[ACTIONS.RATE]?.perDay || 
                      (limits[ACTIONS.RATE]?.unlimited ? 'Illimité' : 0),
        downloadsPerDay: limits[ACTIONS.DOWNLOAD]?.perDay || 
                        (limits[ACTIONS.DOWNLOAD]?.unlimited ? 'Illimité' : 0),
        maxPlaylists: limits[ACTIONS.CREATE_PLAYLIST]?.maxTotal || 
                     (limits[ACTIONS.CREATE_PLAYLIST]?.unlimited ? 'Illimité' : 0)
    };
}