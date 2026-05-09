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
        
        const producers = users.filter(u => u.role === 'producer');
        console.log('Producteurs:', producers);
        
        const allTracks = await getAllTracks();
        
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

// ==================== VIEW ARTIST PROFILE ====================
export async function viewArtistProfile(username) {
    console.log('viewArtistProfile pour:', username);
    
    try {
        const { getUserByUsername } = await import('../models/user.js');
        const { getAllTracks } = await import('../models/track.js');
        const { renderMinimalTracks } = await import('../components/card-minimal.js');
        const { escapeHtml, showToast } = await import('../core/utils.js');
        
        const artist = await getUserByUsername(username);
        if (!artist) {
            showToast('Artiste non trouvé', 'error');
            return;
        }
        
        const allTracks = await getAllTracks();
        const artistTracks = allTracks.filter(t => t.producer_id === artist.id);
        
        const modal = document.getElementById('artistModal');
        const content = document.getElementById('artistProfileContent');
        
        if (!modal || !content) return;
        
        let avatarHtml = '<i class="fas fa-user" style="font-size: 2rem; color: #0a0a1a;"></i>';
        if (artist.avatar_url) {
            avatarHtml = `<img src="http://localhost:3001${artist.avatar_url}" style="width:100%; height:100%; object-fit:cover;">`;
        }
        
        let socialLinks = {};
        try {
            if (artist.social_links) {
                if (typeof artist.social_links === 'object') {
                    socialLinks = artist.social_links;
                } else if (typeof artist.social_links === 'string') {
                    socialLinks = JSON.parse(artist.social_links);
                }
            }
        } catch(e) {
            console.warn('Erreur parsing social_links:', e);
            socialLinks = {};
        }
        
        console.log('Réseaux sociaux artiste:', socialLinks);
        
        function getSocialUrl(platform, value) {
            if (!value) return null;
            const cleanId = value.trim().replace(/^@/, '');
            
            switch(platform) {
                case 'facebook':
                    return `https://facebook.com/${cleanId}`;
                case 'instagram':
                    return `https://instagram.com/${cleanId}`;
                case 'youtube':
                    if (cleanId.includes('youtube.com') || cleanId.includes('youtu.be')) return cleanId;
                    return `https://youtube.com/@${cleanId}`;
                case 'soundcloud':
                    if (cleanId.includes('soundcloud.com')) return cleanId;
                    return `https://soundcloud.com/${cleanId}`;
                case 'website':
                    if (!cleanId.startsWith('http')) return `https://${cleanId}`;
                    return cleanId;
                case 'email':
                    return `mailto:${cleanId}`;
                default:
                    return null;
            }
        }
        
        const socialItems = [];
        
        if (socialLinks.facebook) {
            const url = getSocialUrl('facebook', socialLinks.facebook);
            socialItems.push(`
                <a href="${url}" target="_blank" rel="noopener noreferrer" class="social-link">
                    <i class="fab fa-facebook"></i> 
                    <span>Facebook: ${escapeHtml(socialLinks.facebook)}</span>
                </a>
            `);
        }
        
        if (socialLinks.instagram) {
            const url = getSocialUrl('instagram', socialLinks.instagram);
            socialItems.push(`
                <a href="${url}" target="_blank" rel="noopener noreferrer" class="social-link">
                    <i class="fab fa-instagram"></i> 
                    <span>Instagram: ${escapeHtml(socialLinks.instagram)}</span>
                </a>
            `);
        }
        
        if (socialLinks.youtube) {
            const url = getSocialUrl('youtube', socialLinks.youtube);
            socialItems.push(`
                <a href="${url}" target="_blank" rel="noopener noreferrer" class="social-link">
                    <i class="fab fa-youtube"></i> 
                    <span>YouTube: ${escapeHtml(socialLinks.youtube)}</span>
                </a>
            `);
        }
        
        if (socialLinks.soundcloud) {
            const url = getSocialUrl('soundcloud', socialLinks.soundcloud);
            socialItems.push(`
                <a href="${url}" target="_blank" rel="noopener noreferrer" class="social-link">
                    <i class="fab fa-soundcloud"></i> 
                    <span>SoundCloud: ${escapeHtml(socialLinks.soundcloud)}</span>
                </a>
            `);
        }
        
        if (socialLinks.website) {
            const url = getSocialUrl('website', socialLinks.website);
            socialItems.push(`
                <a href="${url}" target="_blank" rel="noopener noreferrer" class="social-link">
                    <i class="fas fa-globe"></i> 
                    <span>Site web: ${escapeHtml(socialLinks.website)}</span>
                </a>
            `);
        }
        
        if (socialLinks.email) {
            const url = getSocialUrl('email', socialLinks.email);
            socialItems.push(`
                <a href="${url}" class="social-link">
                    <i class="fas fa-envelope"></i> 
                    <span>Email: ${escapeHtml(socialLinks.email)}</span>
                </a>
            `);
        }
        
        const socialHtml = socialItems.length > 0 
            ? `<div class="social-links" style="display: flex; flex-direction: column; gap: 0.5rem; align-items: center; margin-top: 1rem;">${socialItems.join('')}</div>`
            : '<div class="social-links" style="text-align: center; margin-top: 1rem; color: var(--text-secondary);"><i class="fas fa-link"></i> Aucun réseau social renseigné</div>';
        
       content.innerHTML = `
    <div class="artist-profile-modal" style="max-height: 80vh; overflow-y: auto;">
        <div class="artist-header-modal" style="text-align: center; padding: 1.5rem; border-bottom: 1px solid var(--glass-border);">
            <div class="artist-avatar-modal" style="width: 80px; height: 80px; border-radius: 50%; margin: 0 auto 1rem; overflow: hidden; background: linear-gradient(135deg, var(--neon-cyan), var(--neon-violet)); display: flex; align-items: center; justify-content: center;">
                ${avatarHtml}
            </div>
            <h3 style="margin-bottom: 0.5rem; color: var(--text-primary);">${escapeHtml(artist.username)}</h3>
            <p style="color: var(--text-secondary); margin-bottom: 0.5rem;">${escapeHtml(artist.bio || 'Producteur passionné')}</p>
            <button id="shareProfileBtn" class="auth-btn" style="margin: 0.5rem auto; background: var(--accent);">Partager le profil</button>
            ${socialHtml}
        </div>
        <div style="padding: 1rem;">
            <h4 style="margin-bottom: 1rem; color: var(--neon-cyan);">Productions (${artistTracks.length})</h4>
            <div id="artistTracksList" class="tracks-grid"></div>
        </div>
    </div>
`;
        
        await renderMinimalTracks(artistTracks, 'artistTracksList', false);
        modal.style.display = 'block';
        setTimeout(() => {
    const shareProfileBtn = document.getElementById('shareProfileBtn');
    if (shareProfileBtn) {
        // Supprimer l'ancien écouteur en clonant
        const newShareBtn = shareProfileBtn.cloneNode(true);
        shareProfileBtn.parentNode.replaceChild(newShareBtn, shareProfileBtn);
        
        newShareBtn.onclick = async (e) => {
            e.stopPropagation();
            const { getArtistShareUrl, copyToClipboard } = await import('../core/utils.js');
            const url = getArtistShareUrl(artist.username);
            copyToClipboard(url, '👤 Lien du profil copié !');
        };
    }
}, 100);
        const closeBtn = modal.querySelector('.close-modal');
        if (closeBtn) closeBtn.onclick = () => modal.style.display = 'none';
        modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
        
    } catch (error) {
        console.error('Erreur viewArtistProfile:', error);
        const { showToast } = await import('../core/utils.js');
        showToast('Erreur lors du chargement', 'error');
    }
}

// ==================== EXPORT POUR NAVIGATION ====================
export async function loadPage(containerId) {
    await renderArtistsPage(containerId);
}