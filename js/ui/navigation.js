// ==================== GESTION DE LA NAVIGATION ====================
import { renderHomePage } from '../pages/home.js';
import { renderExplorePage } from '../pages/explore.js';
import { renderArtistsPage } from '../pages/artists.js';
import { renderUploadPage } from '../pages/upload.js';
import { renderMyTracksPage } from '../pages/my-tracks.js';
import { renderStatsPage } from '../pages/stats.js';
import { renderProfilePage } from '../pages/profile.js';
import { renderNotificationsPage } from '../pages/notifications.js';
import { renderHelpPage } from '../pages/help.js';
import { renderTermsPage } from '../pages/terms.js';
import { renderContactPage } from '../pages/contact.js';
import { toggleSearchBar } from './search-ui.js';
import { renderSettingsPage } from '../pages/settings.js';
import { renderCompleteSignupPage } from '../pages/complete-signup.js';

let currentPage = 'home';

const pageRenderers = {
    home: renderHomePage,
    explore: renderExplorePage,
    artists: renderArtistsPage,
    upload: renderUploadPage,
    'my-tracks': renderMyTracksPage,
    stats: renderStatsPage,
    profile: renderProfilePage,
    settings: renderSettingsPage, 
    notifications: renderNotificationsPage,
'complete-signup': renderCompleteSignupPage,   
 help: renderHelpPage,
    terms: renderTermsPage,
    contact: renderContactPage
};

const pagesWithSearch = ['home', 'explore'];

export function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    
    for (const item of navItems) {
        const newItem = item.cloneNode(true);
        item.parentNode.replaceChild(newItem, item);
        
        newItem.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            const page = newItem.getAttribute('data-page');
            if (page && pageRenderers[page]) {
                navigateTo(page);
            }
            return false;
        };
    }
    
    const savedPage = localStorage.getItem('lastPage');
    if (savedPage && pageRenderers[savedPage]) {
        navigateTo(savedPage);
    } else {
        navigateTo('home');
    }
}

export async function navigateTo(page) {
    if (!pageRenderers[page]) {
        console.error(`Page "${page}" non trouvée`);
        return;
    }
    
    currentPage = page;
    localStorage.setItem('lastPage', page);
    
    const allNavs = document.querySelectorAll('.nav-item');
    for (const nav of allNavs) {
        nav.classList.remove('active');
        if (nav.getAttribute('data-page') === page) {
            nav.classList.add('active');
        }
    }
    
    const showSearch = pagesWithSearch.includes(page);
    toggleSearchBar(showSearch);
    
    const contentContainer = document.getElementById('pageContent');
    if (contentContainer) {
        contentContainer.innerHTML = '<div class="loading-container"><div class="loading-spinner"></div><p>Chargement...</p></div>';
        await pageRenderers[page]('pageContent');
    }
}

export function getCurrentPage() {
    return currentPage;
}

export async function refreshCurrentPage() {
    if (currentPage && pageRenderers[currentPage]) {
        await pageRenderers[currentPage]('pageContent');
    }
}