// ==================== MODÈLE COMMENTAIRES ====================
import { apiAddComment, apiGetCommentsByTrack } from '../services/api.js';
import { getCurrentUser } from '../services/auth.js';
import { createNotification } from './notification.js';
import { getTrackById } from './track.js';

export async function getCommentsByTrack(trackId) {
    try {
        return await apiGetCommentsByTrack(trackId);
    } catch (error) {
        console.error('Erreur chargement commentaires:', error);
        return [];
    }
}

export async function addComment(commentData) {
    const currentUser = getCurrentUser();
    if (!currentUser) throw new Error('Non connecté');
    
    // Ajouter le commentaire
    const result = await apiAddComment(commentData.trackId, commentData.text);
    
    // Récupérer le morceau pour connaître le producteur
    const track = await getTrackById(commentData.trackId);
    
    // Notifier le producteur (sauf si c'est lui qui commente)
    if (track && track.producer_id !== currentUser.id) {
        await createNotification({
            user_id: track.producer_id,
            from_user_id: currentUser.id,
            track_id: commentData.trackId,
            title: 'Nouveau commentaire',
            message: `${currentUser.username} a commenté "${track.title}"`,
            type: 'comment'
        });
        
        // Mettre à jour le badge de notifications
        const { updateNotificationBadge } = await import('../components/notification-badge.js');
        await updateNotificationBadge();
    }
    
    return result;
}