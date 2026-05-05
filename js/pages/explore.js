// ==================== PAGE EXPLORER (TENDANCE) ====================
import { getAllTracks } from '../models/track.js';
import { renderMinimalTracks, clearMinimalCardCache } from '../components/card-minimal.js';
import { renderPagination, getPaginatedItems } from '../components/pagination.js';
import { APP_CONFIG } from '../core/config.js';

let currentPage = 1;
let sortedTracks = [];

// Charger et afficher la page explore
export async function renderExplorePage(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '<div class="loading-container"><div class="loading-spinner"></div><p>Chargement...</p></div>';
    
    const allTracks = await getAllTracks();
    sortedTracks = [...allTracks].sort((a, b) => (b.plays || 0) - (a.plays || 0));
    
    const { items: paginatedTracks, totalPages } = getPaginatedItems(sortedTracks, currentPage, APP_CONFIG.ITEMS_PER_PAGE);
    
    container.innerHTML = `
        <h2 class="section-title"><i class="fas fa-fire"></i> Tendance</h2>
        <div class="tracks-grid" id="exploreTracksGrid"></div>
        <div id="explorePagination"></div>
    `;
    
    await renderMinimalTracks(paginatedTracks, 'exploreTracksGrid', false, () => {
        renderExplorePage(containerId);
    });
    
    if (totalPages > 1) {
        renderPagination(sortedTracks.length, currentPage, APP_CONFIG.ITEMS_PER_PAGE, 'explorePagination', (newPage) => {
            currentPage = newPage;
            renderExplorePage(containerId);
        });
    }
}

// Alias pour compatibilité
export async function loadPage(containerId) {
    await renderExplorePage(containerId);
}