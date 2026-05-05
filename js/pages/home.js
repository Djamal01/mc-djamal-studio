// ==================== PAGE ACCUEIL ====================
import { getAllTracks } from '../models/track.js';
import { renderMinimalTracks, clearMinimalCardCache } from '../components/card-minimal.js';
import { renderPagination, getPaginatedItems } from '../components/pagination.js';
import { APP_CONFIG } from '../core/config.js';

let currentPage = 1;
let allTracks = [];

export async function renderHomePage(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '<div class="loading-container"><div class="loading-spinner"></div><p>Chargement...</p></div>';
    
    allTracks = await getAllTracks();
    
    const { items: paginatedTracks, totalPages } = getPaginatedItems(allTracks, currentPage, APP_CONFIG.ITEMS_PER_PAGE);
    
    container.innerHTML = `
        <h2 class="section-title"><i class="fas fa-home"></i> Accueil</h2>
        <div class="tracks-grid" id="homeTracksGrid"></div>
        <div id="homePagination"></div>
    `;
    
    await renderMinimalTracks(paginatedTracks, 'homeTracksGrid', false, () => {
        renderHomePage(containerId);
    });
    
    if (totalPages > 1) {
        renderPagination(allTracks.length, currentPage, APP_CONFIG.ITEMS_PER_PAGE, 'homePagination', (newPage) => {
            currentPage = newPage;
            renderHomePage(containerId);
        });
    }
}

export async function refreshHomePage() {
    clearMinimalCardCache();
    await renderHomePage('pageContent');
}

export async function loadPage(containerId) {
    await renderHomePage(containerId);
}