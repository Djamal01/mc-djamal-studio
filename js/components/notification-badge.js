// ==================== BADGE NOTIFICATIONS ====================
import { getUserNotifications } from '../models/notification.js';
import { getCurrentUser } from '../services/auth.js';

// Mise à jour manuelle uniquement (pas de polling automatique)
export async function updateNotificationBadge() {
    const currentUser = getCurrentUser();
    const badge = document.getElementById('notificationBadge');
    
    if (!currentUser) {
        if (badge) badge.style.display = 'none';
        return;
    }
    
    try {
        const notifications = await getUserNotifications();
        const unreadCount = notifications.filter(n => !n.is_read).length;
        
        if (badge) {
            if (unreadCount > 0) {
                badge.textContent = unreadCount > 99 ? '99+' : unreadCount;
                badge.style.display = 'inline-flex';
            } else {
                badge.style.display = 'none';
            }
        }
    } catch (error) {
        console.error('Erreur mise à jour badge:', error);
        if (badge) badge.style.display = 'none';
    }
}

// Fonction vide - plus de polling automatique
export function startNotificationPolling() {
    // NE RIEN FAIRE - plus de mise à jour automatique
}