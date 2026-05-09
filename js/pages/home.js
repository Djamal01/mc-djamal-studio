// ==================== PAGE ACCUEIL ====================
import { getAllTracks } from '../models/track.js';
import { renderMinimalTracks, clearMinimalCardCache } from '../components/card-minimal.js';
import { renderPagination, getPaginatedItems } from '../components/pagination.js';
import { APP_CONFIG } from '../core/config.js';
import { escapeHtml } from '../core/utils.js';

let currentPage = 1;
let allTracks = [];

// Fonction pour charger les annonces (publiques)
async function loadAnnouncements(containerId) {
    try {
        const response = await fetch('http://localhost:3001/api/announcements');
        if (!response.ok) throw new Error('Erreur chargement annonces');
        const announcements = await response.json();
        
        const container = document.getElementById(containerId);
        if (!container || !announcements || announcements.length === 0) return;
        
        // Vérifier si les annonces sont déjà affichées
        if (container.querySelector('.announcements-container')) return;
        
        // Créer le conteneur d'annonces
        const announcementsHtml = `
            <div class="announcements-container" style="margin-bottom: 1.5rem;">
                ${announcements.map(ann => `
                    <div class="announcement-banner" style="background: linear-gradient(135deg, #da7a5c, #c44536); border-radius: 16px; padding: 1rem; margin-bottom: 0.8rem; color: white; position: relative;">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                            <div style="flex: 1;">
                                <strong style="font-size: 1rem;">📢 ${escapeHtml(ann.title)}</strong>
                                <p style="margin: 0.5rem 0 0; font-size: 0.85rem; line-height: 1.4;">${escapeHtml(ann.message)}</p>
                                ${ann.image_url ? `<img src="${ann.image_url}" alt="Illustration" style="width: 100%; max-height: 200px; object-fit: cover; border-radius: 12px; margin-top: 0.75rem;">` : ''}
                                ${ann.link ? `<a href="${ann.link}" target="_blank" rel="noopener noreferrer" style="display: inline-block; margin-top: 0.75rem; color: white; text-decoration: underline;">En savoir plus →</a>` : ''}
                            </div>
                            <button class="close-announcement" data-id="${ann.id}" style="background: rgba(0,0,0,0.2); border: none; color: white; cursor: pointer; font-size: 1.2rem; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center;">&times;</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        
        container.insertAdjacentHTML('afterbegin', announcementsHtml);
        
        // Gérer la fermeture individuelle des annonces
        document.querySelectorAll('.close-announcement').forEach(btn => {
            btn.onclick = () => {
                const banner = btn.closest('.announcement-banner');
                if (banner) banner.remove();
            };
        });
        
    } catch (error) {
        console.error('Erreur chargement annonces:', error);
    }
}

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
    
    // Charger les annonces APRÈS avoir rempli le contenu
    await loadAnnouncements(containerId);
}

export async function refreshHomePage() {
    clearMinimalCardCache();
    currentPage = 1;
    await renderHomePage('pageContent');
}

export async function loadPage(containerId) {
    currentPage = 1;
    await renderHomePage(containerId);
}