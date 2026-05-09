// ==================== PAGE NOTIFICATIONS ====================
import { getUserNotifications, markAsRead, deleteNotification, markAllAsRead } from '../models/notification.js';
import { getCurrentUser } from '../services/auth.js';
import { formatTimeAgo, escapeHtml, showToast } from '../core/utils.js';
import { updateNotificationBadge } from '../components/notification-badge.js';

let currentPage = 1;
let itemsPerPage = 10;
let allNotifications = [];

export async function renderNotificationsPage(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const currentUser = getCurrentUser();
    
    if (!currentUser) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-bell-slash"></i>
                <p>Connectez-vous pour voir vos notifications</p>
                <button class="auth-btn" id="loginRedirectBtn">Se connecter</button>
            </div>
        `;
        const loginBtn = document.getElementById('loginRedirectBtn');
        if (loginBtn) loginBtn.onclick = () => showLoginModal();
        return;
    }
    
    container.innerHTML = '<div class="loading-container"><div class="loading-spinner"></div><p>Chargement...</p></div>';
    
    allNotifications = await getUserNotifications();
    console.log('Notifications reçues:', allNotifications);
    
    const unreadCount = allNotifications.filter(n => !n.is_read).length;
    const totalPages = Math.ceil(allNotifications.length / itemsPerPage);
    
    if (allNotifications.length === 0) {
        container.innerHTML = `
            <div class="notifications-header">
                <h2 class="section-title"><i class="fas fa-bell"></i> Notifications</h2>
            </div>
            <div class="empty-notifications">
                <i class="fas fa-inbox"></i>
                <p>Aucune notification pour le moment</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <div class="notifications-header">
            <h2 class="section-title"><i class="fas fa-bell"></i> Notifications ${unreadCount > 0 ? `<span style="color: var(--neon-cyan);">(${unreadCount})</span>` : ''}</h2>
            <button id="markAllReadBtn" class="notif-action-btn"><i class="fas fa-check-double"></i> Tout lire</button>
        </div>
        <div id="notificationsList" class="notifications-list"></div>
        <div id="notifPagination" class="notif-pagination"></div>
    `;
    
    renderNotificationsList();
    renderPagination(totalPages);
    
    const markAllBtn = document.getElementById('markAllReadBtn');
    if (markAllBtn) {
        markAllBtn.onclick = async () => {
            await markAllAsRead();
            await updateNotificationBadge();
            renderNotificationsPage(containerId);
        };
    }
}

function renderNotificationsList() {
    const start = (currentPage - 1) * itemsPerPage;
    const paginatedNotifs = allNotifications.slice(start, start + itemsPerPage);
    const listContainer = document.getElementById('notificationsList');
    if (!listContainer) return;
    
    listContainer.innerHTML = '';
    
    for (const notif of paginatedNotifs) {
        const notifDiv = document.createElement('div');
        notifDiv.className = `notif-item ${!notif.is_read ? 'unread' : ''}`;
        
        // Si la notification a un track_id, la rendre cliquable
        const hasTrack = notif.track_id && notif.track_id > 0;
        
        let iconHtml = '<i class="fas fa-bell"></i>';
        if (notif.type === 'comment') iconHtml = '<i class="fas fa-comment" style="color: #00f2fe;"></i>';
        else if (notif.type === 'rating') iconHtml = '<i class="fas fa-star" style="color: #ffc107;"></i>';
        else if (notif.type === 'welcome') iconHtml = '<i class="fas fa-hand-peace" style="color: #4caf50;"></i>';
        
        notifDiv.innerHTML = `
            <div class="notif-icon">${iconHtml}</div>
            <div class="notif-content ${hasTrack ? 'clickable-notif' : ''}" ${hasTrack ? `data-track-id="${notif.track_id}"` : ''}>
                <div class="notif-title">${escapeHtml(notif.title)}</div>
                <div class="notif-message">${escapeHtml(notif.message)}</div>
                <div class="notif-date"><i class="fas fa-clock"></i> ${formatTimeAgo(notif.created_at)}</div>
            </div>
            <div class="notif-actions">
                ${!notif.is_read ? `<button class="notif-mark-read" data-id="${notif.id}" title="Marquer comme lu"><i class="fas fa-check"></i></button>` : ''}
                <button class="notif-delete" data-id="${notif.id}" title="Supprimer"><i class="fas fa-trash-alt"></i></button>
            </div>
        `;
        
        // Ajouter l'événement clic pour aller au morceau
        const notifContent = notifDiv.querySelector('.clickable-notif');
        if (notifContent && hasTrack) {
            notifContent.style.cursor = 'pointer';
            notifContent.onclick = async () => {
                // Marquer comme lue si pas encore lue
                if (!notif.is_read) {
                    await markAsRead(notif.id);
                    await updateNotificationBadge();
                }
                
                // Fermer la modale des notifications
                const notificationsModal = document.getElementById('notificationsModal');
                if (notificationsModal) notificationsModal.style.display = 'none';
                
                // Naviguer vers l'accueil et ouvrir les détails du morceau
                if (typeof window.navigateTo === 'function') {
                    await window.navigateTo('home');
                }
                
                // Attendre que le DOM soit chargé puis ouvrir les détails
                setTimeout(() => {
                    const trackCard = document.querySelector(`.minimal-track-card[data-track-id="${notif.track_id}"]`);
                    if (trackCard) {
                        const expandBtn = trackCard.querySelector('.minimal-expand-btn');
                        if (expandBtn) expandBtn.click();
                        
                        // Scroll vers la carte
                        trackCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        
                        // Ajouter un effet de highlight
                        trackCard.style.transition = 'all 0.3s';
                        trackCard.style.borderColor = 'var(--neon-cyan)';
                        trackCard.style.boxShadow = '0 0 20px rgba(0, 242, 254, 0.5)';
                        setTimeout(() => {
                            trackCard.style.borderColor = '';
                            trackCard.style.boxShadow = '';
                        }, 2000);
                    } else {
                        // Si la carte n'est pas dans la page courante, recharger
                        window.location.hash = `track-${notif.track_id}`;
                    }
                }, 300);
            };
        }
        
        listContainer.appendChild(notifDiv);
        
        const markBtn = notifDiv.querySelector('.notif-mark-read');
        if (markBtn) {
            markBtn.onclick = async (e) => {
                e.stopPropagation();
                await markAsRead(notif.id);
                await updateNotificationBadge();
                renderNotificationsPage('pageContent');
            };
        }
        
        const deleteBtn = notifDiv.querySelector('.notif-delete');
        if (deleteBtn) {
            deleteBtn.onclick = async (e) => {
                e.stopPropagation();
                if (confirm('Supprimer cette notification ?')) {
                    await deleteNotification(notif.id);
                    await updateNotificationBadge();
                    renderNotificationsPage('pageContent');
                }
            };
        }
    }
}

function renderPagination(totalPages) {
    const container = document.getElementById('notifPagination');
    if (!container) return;
    
    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }
    
    let html = '<div class="pagination">';
    for (let i = 1; i <= totalPages; i++) {
        html += `<button class="notif-page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
    }
    html += '</div>';
    container.innerHTML = html;
    
    document.querySelectorAll('.notif-page-btn').forEach(btn => {
        btn.onclick = () => {
            currentPage = parseInt(btn.dataset.page);
            renderNotificationsList();
            renderPagination(totalPages);
        };
    });
}

function showLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) modal.style.display = 'block';
}

export async function loadPage(containerId) {
    await renderNotificationsPage(containerId);
}