import { openDB, eventManager, EVENTS, showToast, escapeHtml } from './core/index.js';
import { initSidebar, setupAuthButtons, updateSidebarUI } from './ui/index.js';
import { initTheme } from './ui/theme.js';
import { initWelcomePopup } from './ui/welcome.js';
import { initNavigation, navigateTo } from './ui/navigation.js';
import { initSearchUI } from './ui/search-ui.js';
import { initModals, openAllCommentsModal, openEditModal } from './components/index.js';
import { initAuth, getCurrentUser } from './services/index.js';
import { getAllTracks } from './models/index.js';
import { viewArtistProfile } from './pages/index.js';

// Exports globaux
window.currentUser = null;
window.allTracks = [];
window.currentView = 'home';
window.showToast = showToast;
window.navigateTo = navigateTo;
window.escapeHtml = escapeHtml;
window.viewArtistProfile = viewArtistProfile;
window.openAllCommentsModal = openAllCommentsModal;
window.updateUILoginState = updateSidebarUI;
window.openEditModal = openEditModal;

async function init() {
    console.log('🚀 Initialisation...');
    try {
        await openDB();
        initAuth();
        window.currentUser = getCurrentUser();
        window.allTracks = await getAllTracks();
        
        initSidebar();
        setupAuthButtons();
        initTheme();
        initModals();
        initNavigation();
        initSearchUI();
        
        setTimeout(() => {
            try { initWelcomePopup(); } catch(e) { console.warn(e); }
        }, 500);
        
        // Gestion des liens de partage
        const urlParams = new URLSearchParams(window.location.search);
        const sharedTrackId = urlParams.get('track');
        const sharedArtist = urlParams.get('artist');
        
        if (sharedArtist) {
            setTimeout(() => {
                if (typeof window.viewArtistProfile === 'function') {
                    window.viewArtistProfile(decodeURIComponent(sharedArtist));
                    window.history.replaceState({}, document.title, window.location.pathname);
                }
            }, 1500);
        } else if (sharedTrackId) {
            let attempts = 0;
            const maxAttempts = 20;
            const checkInterval = setInterval(() => {
                attempts++;
                const card = document.querySelector(`.minimal-track-card[data-track-id="${sharedTrackId}"]`);
                if (card) {
                    clearInterval(checkInterval);
                    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    const expandBtn = card.querySelector('.minimal-expand-btn');
                    if (expandBtn) expandBtn.click();
                    card.style.transition = 'all 0.3s';
                    card.style.borderColor = 'var(--accent)';
                    card.style.boxShadow = '0 0 20px rgba(0, 242, 254, 0.3)';
                    setTimeout(() => {
                        card.style.borderColor = '';
                        card.style.boxShadow = '';
                    }, 3000);
                    window.history.replaceState({}, document.title, window.location.pathname);
                } else if (attempts >= maxAttempts) {
                    clearInterval(checkInterval);
                }
            }, 500);
        }
        
        console.log('✅ Initialisation terminée');
    } catch (error) {
        console.error('❌ Erreur:', error);
        const content = document.getElementById('pageContent');
        if (content) {
            content.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Erreur de chargement: ${error.message}</p>
                    <button onclick="location.reload()" class="upload-btn">Rafraîchir</button>
                </div>
            `;
        }
    }
}

window.eventManager = eventManager;
window.EVENTS = EVENTS;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}