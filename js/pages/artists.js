// ==================== PAGE ARTISTES ====================
import { getAllUsers } from '../models/user.js';
import { getAllTracks } from '../models/track.js';
import { escapeHtml } from '../core/utils.js';

export async function renderArtistsPage(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '<div class="loading-container"><div class="loading-spinner"></div><p>Chargement des artistes...</p></div>';
    
    try {
        const users = await getAllUsers();
        console.log('Tous les utilisateurs:', users);
        
        // Filtrer uniquement les producteurs
        const producers = users.filter(u => u.role === 'producer');
        console.log('Producteurs:', producers);
        
        const allTracks = await getAllTracks();
        
        // Compter les morceaux par producteur
        const trackCount = {};
        allTracks.forEach(track => {
            if (track.producer_id) {
                trackCount[track.producer_id] = (trackCount[track.producer_id] || 0) + 1;
            }
        });
        
        if (producers.length === 0) {
            container.innerHTML = `
                <h2 class="section-title"><i class="fas fa-users"></i> Artistes</h2>
                <div class="empty-state">
                    <i class="fas fa-user-friends"></i>
                    <p>Aucun artiste pour le moment</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = `
            <h2 class="section-title"><i class="fas fa-users"></i> Artistes</h2>
            <div class="artists-grid" id="artistsGrid"></div>
        `;
        
        const gridContainer = document.getElementById('artistsGrid');
        gridContainer.className = 'artists-grid';
        
        for (const producer of producers) {
            let avatarHtml = '';
            if (producer.avatar_url) {
                avatarHtml = `<img src="http://localhost:3001${producer.avatar_url}" alt="${producer.username}" style="width:100%; height:100%; object-fit:cover;">`;
            } else {
                avatarHtml = '<i class="fas fa-user" style="font-size: 2rem; color: #0a0a1a;"></i>';
            }
            
            const card = document.createElement('div');
            card.className = 'artist-card';
            card.setAttribute('data-artist', producer.username);
            card.onclick = () => {
                console.log('Clic sur artiste:', producer.username);
                if (typeof window.viewArtistProfile === 'function') {
                    window.viewArtistProfile(producer.username);
                } else {
                    console.error('viewArtistProfile non défini');
                }
            };
            
            card.innerHTML = `
                <div class="artist-avatar">
                    ${avatarHtml}
                </div>
                <h3 title="${escapeHtml(producer.username)}">${escapeHtml(producer.username)}</h3>
                <div class="artist-bio" title="${escapeHtml(producer.bio || 'Producteur')}">${escapeHtml(producer.bio || 'Producteur')}</div>
                <div class="artist-stats">
                    <span class="tag"><i class="fas fa-music"></i> ${trackCount[producer.id] || 0} titre(s)</span>
                </div>
            `;
            
            gridContainer.appendChild(card);
        }
        
    } catch (error) {
        console.error('Erreur chargement artistes:', error);
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Erreur lors du chargement des artistes</p>
                <button onclick="location.reload()" class="upload-btn">Réessayer</button>
            </div>
        `;
    }
}

export async function loadPage(containerId) {
    await renderArtistsPage(containerId);
}