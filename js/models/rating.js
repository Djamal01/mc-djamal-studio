// ==================== MODÈLE NOTES (API) ====================
import { apiGetRatingsByTrack, apiAddRating, apiGetUserRating } from '../services/api.js';
import { getCurrentUser } from '../services/auth.js';
import { createNotification } from './notification.js';
import { getTrackById } from './track.js';

export async function getRatingsByTrack(trackId) {
    try {
        return await apiGetRatingsByTrack(trackId);
    } catch (error) {
        console.warn('Erreur chargement notes:', error);
        return [];
    }
}

export async function addRating(ratingData) {
    const currentUser = getCurrentUser();
    if (!currentUser) throw new Error('Non connecté');
    
    const result = await apiAddRating(ratingData.trackId, ratingData.value);
    
    // Récupérer le morceau pour connaître le producteur
    const track = await getTrackById(ratingData.trackId);
    
    // Notifier le producteur (sauf si c'est lui qui note)
    if (track && track.producer_id !== currentUser.id) {
        await createNotification({
            user_id: track.producer_id,
            from_user_id: currentUser.id,
            track_id: ratingData.trackId,
            title: 'Nouvelle note',
            message: `${currentUser.username} a noté "${track.title}" ${ratingData.value}/5`,
            type: 'rating'
        });
        
        // Mettre à jour le badge de notifications
        const { updateNotificationBadge } = await import('../components/notification-badge.js');
        await updateNotificationBadge();
    }
    
    return result;
}

export async function getUserRating(trackId) {
    try {
        const currentUser = getCurrentUser();
        if (!currentUser) return null;
        return await apiGetUserRating(trackId);
    } catch (error) {
        return null;
    }
}