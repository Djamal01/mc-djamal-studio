// ==================== MODÈLE NOTIFICATIONS ====================
const API_URL = 'http://localhost:3001/api';

function getToken() {
    return localStorage.getItem('token');
}

// Récupérer les notifications de l'utilisateur
export async function getUserNotifications() {
    try {
        const token = getToken();
        if (!token) return [];
        
        const response = await fetch(`${API_URL}/notifications`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) return [];
        return await response.json();
    } catch (error) {
        console.error('Erreur getUserNotifications:', error);
        return [];
    }
}

// Créer une notification
export async function createNotification(notification) {
    try {
        const token = getToken();
        const response = await fetch(`${API_URL}/notifications`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(notification)
        });
        if (!response.ok) throw new Error('Erreur création notification');
        return await response.json();
    } catch (error) {
        console.error('Erreur createNotification:', error);
        return null;
    }
}

// Marquer comme lue
export async function markAsRead(notificationId) {
    try {
        const token = getToken();
        await fetch(`${API_URL}/notifications/${notificationId}/read`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return true;
    } catch (error) {
        console.error('Erreur markAsRead:', error);
        return false;
    }
}

// Marquer toutes comme lues
export async function markAllAsRead() {
    try {
        const token = getToken();
        await fetch(`${API_URL}/notifications/read-all`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return true;
    } catch (error) {
        console.error('Erreur markAllAsRead:', error);
        return false;
    }
}

// Supprimer une notification
export async function deleteNotification(notificationId) {
    try {
        const token = getToken();
        await fetch(`${API_URL}/notifications/${notificationId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return true;
    } catch (error) {
        console.error('Erreur deleteNotification:', error);
        return false;
    }
}

// Récupérer les notifications groupées
export async function getGroupedNotifications() {
    try {
        const token = getToken();
        if (!token) return [];
        
        const response = await fetch(`${API_URL}/notifications/grouped`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) return [];
        return await response.json();
    } catch (error) {
        console.error('Erreur getGroupedNotifications:', error);
        return [];
    }
}

// Marquer un groupe comme lu
export async function markGroupAsRead(type, trackId) {
    try {
        const token = getToken();
        await fetch(`${API_URL}/notifications/mark-group-read`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ type, track_id: trackId })
        });
        return true;
    } catch (error) {
        console.error('Erreur markGroupAsRead:', error);
        return false;
    }
}

// Supprimer un groupe de notifications
export async function deleteGroupedNotification(type, trackId) {
    try {
        const token = getToken();
        await fetch(`${API_URL}/notifications/delete-group`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ type, track_id: trackId })
        });
        return true;
    } catch (error) {
        console.error('Erreur deleteGroupedNotification:', error);
        return false;
    }
}
// Créer une notification avec lien vers le morceau
export async function createTrackNotification(userId, fromUserId, trackId, type, message) {
    try {
        const token = getToken();
        const track = await getTrackById(trackId);
        
        let title = '';
        if (type === 'comment') title = '💬 Nouveau commentaire';
        else if (type === 'rating') title = '⭐ Nouvelle note';
        
        const response = await fetch(`${API_URL}/notifications`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                user_id: userId,
                from_user_id: fromUserId,
                track_id: trackId,
                title: title,
                message: message,
                type: type
            })
        });
        return await response.json();
    } catch (error) {
        console.error('Erreur createTrackNotification:', error);
        return null;
    }
}

// Récupérer un morceau par ID
async function getTrackById(id) {
    try {
        const response = await fetch(`${API_URL}/tracks/${id}`);
        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        return null;
    }
}