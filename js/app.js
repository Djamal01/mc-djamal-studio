// ==================== POINT D'ENTRÉE PRINCIPAL ====================
import { openDB } from './core/database.js';
import { initSidebar, setupAuthButtons } from './ui/sidebar.js';
import { initTheme } from './ui/theme.js';
import { initWelcomePopup } from './ui/welcome.js';
import { initNavigation, navigateTo } from './ui/navigation.js';
import { initSearchUI } from './ui/search-ui.js';
import { initModals } from './components/modals.js';
import { initAuth, getCurrentUser } from './services/auth.js';
import { getAllTracks } from './models/track.js';
import { eventManager, EVENTS } from './core/events.js';
import { showToast, escapeHtml } from './core/utils.js';
import { openCommentsModal } from './components/modals.js';
// Variables globales
window.currentUser = null;
window.allTracks = [];
window.currentView = 'home';
window.showToast = showToast;
window.navigateTo = navigateTo;
window.escapeHtml = escapeHtml;
window.openCommentsModal = openCommentsModal;

// Fonctions globales
// ==================== FONCTION viewArtistProfile ====================
window.viewArtistProfile = async function(username) {
    console.log('viewArtistProfile appelé pour:', username);
    
    try {
        const { getUserByUsername } = await import('./models/user.js');
        const { getAllTracks } = await import('./models/track.js');
        const { renderMinimalTracks } = await import('./components/card-minimal.js');
        const { escapeHtml } = await import('./core/utils.js');
        
        // Récupérer l'artiste
        const artist = await getUserByUsername(username);
        console.log('Artiste trouvé:', artist);
        
        if (!artist) {
            showToast('Artiste non trouvé', 'error');
            return;
        }
        
        // Récupérer ses morceaux
        const allTracks = await getAllTracks();
        const artistTracks = allTracks.filter(t => t.producer_id === artist.id);
        
        const modal = document.getElementById('artistModal');
        const content = document.getElementById('artistProfileContent');
        
        if (!modal || !content) return;
        
        // Avatar
        let avatarHtml = '<i class="fas fa-user" style="font-size: 2rem; color: #0a0a1a;"></i>';
        if (artist.avatar_url) {
            avatarHtml = `<img src="http://localhost:3001${artist.avatar_url}" style="width:100%; height:100%; object-fit:cover;">`;
        }
        
        // Réseaux sociaux (si existants)
        let socialLinks = {};
        try {
            socialLinks = artist.social_links ? JSON.parse(artist.social_links) : {};
        } catch(e) {}
        
        let socialHtml = '';
        const links = [];
        if (socialLinks.facebook) links.push(`<a href="${socialLinks.facebook}" target="_blank" class="social-link"><i class="fab fa-facebook"></i></a>`);
        if (socialLinks.instagram) links.push(`<a href="${socialLinks.instagram}" target="_blank" class="social-link"><i class="fab fa-instagram"></i></a>`);
        if (socialLinks.youtube) links.push(`<a href="${socialLinks.youtube}" target="_blank" class="social-link"><i class="fab fa-youtube"></i></a>`);
        if (socialLinks.soundcloud) links.push(`<a href="${socialLinks.soundcloud}" target="_blank" class="social-link"><i class="fab fa-soundcloud"></i></a>`);
        if (socialLinks.website) links.push(`<a href="${socialLinks.website}" target="_blank" class="social-link"><i class="fas fa-globe"></i></a>`);
        if (socialLinks.email) links.push(`<a href="mailto:${socialLinks.email}" class="social-link"><i class="fas fa-envelope"></i></a>`);
        if (links.length) {
            socialHtml = `<div class="social-links" style="display: flex; justify-content: center; gap: 0.5rem; margin-top: 0.8rem;">${links.join('')}</div>`;
        }
        
        content.innerHTML = `
            <div class="artist-profile-modal" style="max-height: 80vh; overflow-y: auto;">
                <div class="artist-header-modal" style="text-align: center; padding: 1.5rem; border-bottom: 1px solid var(--glass-border);">
                    <div class="artist-avatar-modal" style="width: 80px; height: 80px; border-radius: 50%; margin: 0 auto 1rem; overflow: hidden; background: linear-gradient(135deg, var(--neon-cyan), var(--neon-violet)); display: flex; align-items: center; justify-content: center;">
                        ${avatarHtml}
                    </div>
                    <h3 style="margin-bottom: 0.5rem;">${escapeHtml(artist.username)}</h3>
                    <p style="color: var(--text-secondary);">${escapeHtml(artist.bio || 'Producteur passionné')}</p>
                    ${socialHtml}
                </div>
                <div style="padding: 1rem;">
                    <h4 style="margin-bottom: 1rem;">Productions (${artistTracks.length})</h4>
                    <div id="artistTracksList" class="tracks-grid"></div>
                </div>
            </div>
        `;
        
        await renderMinimalTracks(artistTracks, 'artistTracksList', false);
        
        modal.style.display = 'block';
        
        const closeBtn = modal.querySelector('.close-modal');
        if (closeBtn) {
            closeBtn.onclick = () => modal.style.display = 'none';
        }
        modal.onclick = (e) => {
            if (e.target === modal) modal.style.display = 'none';
        };
        
    } catch (error) {
        console.error('Erreur viewArtistProfile:', error);
        showToast('Erreur lors du chargement du profil', 'error');
    }
};

// Dans app.js, assure-toi que cette fonction existe :
window.openAllCommentsModal = async function(trackId) {
    console.log('openAllCommentsModal appelé pour:', trackId);
    
    try {
        const { getCommentsByTrack } = await import('./models/comment.js');
        const { getAllTracks } = await import('./models/track.js');
        const { formatTimeAgo, escapeHtml, showToast } = await import('./core/utils.js');
        
        const allTracks = await getAllTracks();
        const track = allTracks.find(t => t.id === trackId);
        if (!track) return;
        
        const comments = await getCommentsByTrack(trackId);
        console.log('Commentaires reçus:', comments);
        
        let modal = document.getElementById('allCommentsModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'allCommentsModal';
            modal.className = 'modal';
            modal.innerHTML = `
                <div class="modal-content comments-modal-content">
                    <span class="close-modal">&times;</span>
                    <div id="allCommentsContent"></div>
                </div>
            `;
            document.body.appendChild(modal);
            
            const closeBtn = modal.querySelector('.close-modal');
            if (closeBtn) {
                closeBtn.onclick = () => modal.style.display = 'none';
            }
        }
        
        const content = document.getElementById('allCommentsContent');
        if (!content) return;
        
        content.innerHTML = `
            <h3><i class="fas fa-comments"></i> Commentaires sur "${escapeHtml(track.title)}"</h3>
            <div class="all-comments-list" style="max-height: 50vh; overflow-y: auto; margin: 1rem 0;">
                ${comments.length === 0 ? '<p style="text-align:center; padding:1rem;">Aucun commentaire</p>' : comments.map(c => `
                    <div class="comment-item" style="margin-bottom: 0.8rem; padding: 0.8rem; background: rgba(0,0,0,0.3); border-radius: 12px;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem; flex-wrap: wrap;">
                            <span class="comment-author" style="color: var(--neon-cyan); cursor: pointer; font-weight: bold;" onclick="window.viewArtistProfile('${escapeHtml(c.username)}'); document.getElementById('allCommentsModal').style.display='none';">
                                <i class="fas fa-user-circle"></i> ${escapeHtml(c.username)}
                            </span>
                            <span style="font-size: 0.7rem; color: var(--text-secondary);">${formatTimeAgo(c.created_at || c.date)}</span>
                        </div>
                        <div class="comment-text" style="font-size: 0.85rem;">${escapeHtml(c.content || c.text || 'Commentaire vide')}</div>
                    </div>
                `).join('')}
            </div>
            <div style="text-align: center; margin-top: 1rem;">
                <button id="closeCommentModalBtn" class="modal-btn" style="width: auto; padding: 0.5rem 1.5rem;">Fermer</button>
            </div>
        `;
        
        modal.style.display = 'block';
        
        const closeCommentBtn = document.getElementById('closeCommentModalBtn');
        if (closeCommentBtn) {
            closeCommentBtn.onclick = () => modal.style.display = 'none';
        }
        
        modal.onclick = (e) => {
            if (e.target === modal) modal.style.display = 'none';
        };
        
    } catch (error) {
        console.error('Erreur openAllCommentsModal:', error);
        showToast('Erreur lors du chargement des commentaires', 'error');
    }
};

// ==================== COMPOSANT LECTEUR AUDIO ====================

export function renderAudioPlayer(trackId, audioUrl) {
    return `
        <audio id="audio-${trackId}" preload="auto" style="display: none;">
            <source src="${audioUrl}" type="audio/mpeg">
        </audio>
        <div class="audio-player-compact">
            <div class="player-row">
                <button class="play-btn-mini" data-track="${trackId}">
                    <i class="fas fa-play"></i>
                </button>
                <div class="progress-mini" data-track="${trackId}">
                    <div class="progress-bg">
                        <div class="progress-fill" id="progress-${trackId}"></div>
                    </div>
                </div>
                <div class="time-mini">
                    <span class="time-current" id="current-${trackId}">0:00</span> / 
                    <span class="time-duration" id="duration-${trackId}">0:00</span>
                </div>
                <div class="volume-control">
                    <button class="volume-btn" data-track="${trackId}">
                        <i class="fas fa-volume-up"></i>
                    </button>
                    <input type="range" class="volume-slider" data-track="${trackId}" min="0" max="1" step="0.01" value="0.7">
                </div>
            </div>
        </div>
    `;
}

export function initAudioPlayerOnCard(card, trackId, audioUrl) {
    const audio = card.querySelector(`#audio-${trackId}`);
    const playBtn = card.querySelector(`.play-btn-mini[data-track="${trackId}"]`);
    const progressFill = card.querySelector(`#progress-${trackId}`);
    const progressContainer = card.querySelector(`.progress-mini[data-track="${trackId}"]`);
    const currentTimeSpan = card.querySelector(`#current-${trackId}`);
    const durationSpan = card.querySelector(`#duration-${trackId}`);
    const volumeBtn = card.querySelector(`.volume-btn[data-track="${trackId}"]`);
    const volumeSlider = card.querySelector(`.volume-slider[data-track="${trackId}"]`);
    
    if (!audio) return;
    
    // Préchargement
    audio.src = audioUrl;
    audio.preload = 'auto';
    audio.load();
    
    let isLoading = true;
    let loadingTimeout = setTimeout(() => {
        if (isLoading && durationSpan && (!durationSpan.textContent || durationSpan.textContent === '0:00')) {
            const timeSpan = card.querySelector('.time-mini');
            if (timeSpan && !timeSpan.querySelector('.loading-indicator')) {
                const indicator = document.createElement('span');
                indicator.className = 'loading-indicator';
                indicator.innerHTML = '<i class="fas fa-spinner fa-pulse"></i>';
                timeSpan.appendChild(indicator);
            }
        }
    }, 500);
    
    if (volumeSlider) audio.volume = parseFloat(volumeSlider.value);
    
    function formatTime(seconds) {
        if (!seconds || isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return mins + ':' + (secs < 10 ? '0' : '') + secs;
    }
    
    function updateProgress() {
        if (audio.duration && !isNaN(audio.duration)) {
            const percent = (audio.currentTime / audio.duration) * 100;
            if (progressFill) progressFill.style.width = percent + '%';
            if (currentTimeSpan) currentTimeSpan.textContent = formatTime(audio.currentTime);
            
            if (isLoading) {
                isLoading = false;
                clearTimeout(loadingTimeout);
                const indicator = card.querySelector('.loading-indicator');
                if (indicator) indicator.remove();
            }
        }
    }
    
    if (playBtn) {
        playBtn.onclick = () => {
            if (audio.paused) {
                document.querySelectorAll('audio').forEach(otherAudio => {
                    if (otherAudio !== audio && !otherAudio.paused) {
                        otherAudio.pause();
                        const otherBtn = document.querySelector(`.play-btn-mini[data-track="${otherAudio.id.split('-')[1]}"]`);
                        if (otherBtn) otherBtn.innerHTML = '<i class="fas fa-play"></i>';
                    }
                });
                audio.play();
                playBtn.innerHTML = '<i class="fas fa-pause"></i>';
            } else {
                audio.pause();
                playBtn.innerHTML = '<i class="fas fa-play"></i>';
            }
        };
    }
    
    if (progressContainer) {
        progressContainer.onclick = (e) => {
            const rect = progressContainer.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            if (audio.duration) {
                audio.currentTime = percent * audio.duration;
                updateProgress();
            }
        };
    }
    
    if (volumeSlider) {
        volumeSlider.oninput = (e) => {
            audio.volume = parseFloat(e.target.value);
            if (volumeBtn) {
                if (audio.volume === 0) volumeBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
                else volumeBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
            }
        };
    }
    
    if (volumeBtn) {
        volumeBtn.onclick = () => {
            if (audio.volume > 0) {
                audio.dataset.prevVolume = audio.volume;
                audio.volume = 0;
                if (volumeSlider) volumeSlider.value = 0;
                volumeBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
            } else {
                const prev = parseFloat(audio.dataset.prevVolume) || 0.7;
                audio.volume = prev;
                if (volumeSlider) volumeSlider.value = prev;
                volumeBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
            }
        };
    }
    
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('loadedmetadata', () => {
        isLoading = false;
        clearTimeout(loadingTimeout);
        const indicator = card.querySelector('.loading-indicator');
        if (indicator) indicator.remove();
        if (durationSpan) durationSpan.textContent = formatTime(audio.duration);
    });
    audio.addEventListener('ended', () => {
        if (playBtn) playBtn.innerHTML = '<i class="fas fa-play"></i>';
        if (progressFill) progressFill.style.width = '0%';
        if (currentTimeSpan) currentTimeSpan.textContent = '0:00';
    });
    audio.addEventListener('error', (e) => {
        console.error('Erreur audio:', e);
        if (playBtn) playBtn.innerHTML = '<i class="fas fa-play"></i>';
        isLoading = false;
        clearTimeout(loadingTimeout);
        const indicator = card.querySelector('.loading-indicator');
        if (indicator) indicator.remove();
    });
}

// Mettre à jour l'interface utilisateur
window.updateUILoginState = () => {
    import('./ui/sidebar.js').then(module => {
        if (module.updateSidebarUI) module.updateSidebarUI();
    });
};
window.openEditModal = async function(trackId, title, description, tags, bpm, key, allowDownload) {
    console.log('🔧 openEditModal appelé pour le morceau:', trackId);
    
    try {
        const { updateTrack, getAllTracks } = await import('./models/track.js');
        const { showToast } = await import('./core/utils.js');
        
        // Créer ou récupérer la modale
        let modal = document.getElementById('editSimpleModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'editSimpleModal';
            modal.className = 'modal';
            modal.innerHTML = `
                <div class="modal-content" style="max-width: 500px;">
                    <span class="close-modal">&times;</span>
                    <h3><i class="fas fa-edit"></i> Modifier la production</h3>
                    <div class="input-modern-wrapper">
                        <input type="text" id="editTitle" placeholder="Titre">
                        <i class="fas fa-music"></i>
                    </div>
                    <div class="textarea-wrapper">
                        <textarea id="editDescription" rows="3" placeholder="Description"></textarea>
                        <i class="fas fa-align-left"></i>
                    </div>
                    <div class="form-group two-cols">
                        <div class="input-modern-wrapper">
                            <input type="number" id="editBpm" placeholder="BPM">
                            <i class="fas fa-tachometer-alt"></i>
                        </div>
                        <div class="input-modern-wrapper select-wrapper">
                            <select id="editKey">
                                <option value="">Tonalité</option>
                                <optgroup label="Majeur">
                                    <option value="Do majeur">Do majeur</option>
                                    <option value="Re majeur">Re majeur</option>
                                    <option value="Mi majeur">Mi majeur</option>
                                    <option value="Fa majeur">Fa majeur</option>
                                    <option value="Sol majeur">Sol majeur</option>
                                    <option value="La majeur">La majeur</option>
                                    <option value="Si majeur">Si majeur</option>
                                </optgroup>
                                <optgroup label="Mineur">
                                    <option value="Do mineur">Do mineur</option>
                                    <option value="Re mineur">Re mineur</option>
                                    <option value="Mi mineur">Mi mineur</option>
                                    <option value="Fa mineur">Fa mineur</option>
                                    <option value="Sol mineur">Sol mineur</option>
                                    <option value="La mineur">La mineur</option>
                                    <option value="Si mineur">Si mineur</option>
                                </optgroup>
                            </select>
                            <i class="fas fa-music"></i>
                        </div>
                    </div>
                    <div class="form-group">
                        <input type="text" id="editTags" placeholder="Tags (séparés par des virgules)">
                    </div>
                    <div class="checkbox-wrapper">
                        <input type="checkbox" id="editAllowDownload">
                        <label for="editAllowDownload">Autoriser le téléchargement</label>
                    </div>
                    <button id="saveEditBtn" class="modal-btn">Enregistrer</button>
                </div>
            `;
            document.body.appendChild(modal);
            
            const closeBtn = modal.querySelector('.close-modal');
            if (closeBtn) {
                closeBtn.onclick = () => modal.style.display = 'none';
            }
        }
        
        // Remplir les champs
        document.getElementById('editTitle').value = title || '';
        document.getElementById('editDescription').value = description || '';
        document.getElementById('editBpm').value = (bpm === '---' || bpm === '--') ? '' : bpm;
        document.getElementById('editKey').value = (key === '---' || key === '--') ? '' : key;
        
        // Gérer les tags
        let tagsString = '';
        if (Array.isArray(tags)) {
            tagsString = tags.join(', ');
        } else if (typeof tags === 'string') {
            tagsString = tags;
        }
        document.getElementById('editTags').value = tagsString;
        document.getElementById('editAllowDownload').checked = allowDownload === true;
        
        modal.style.display = 'block';
        
        const saveBtn = document.getElementById('saveEditBtn');
        if (saveBtn) {
            const newSaveBtn = saveBtn.cloneNode(true);
            saveBtn.parentNode.replaceChild(newSaveBtn, saveBtn);
            
            newSaveBtn.onclick = async () => {
                const newTitle = document.getElementById('editTitle').value.trim();
                const newDescription = document.getElementById('editDescription').value.trim();
                const newBpm = document.getElementById('editBpm').value;
                const newKey = document.getElementById('editKey').value;
                const newAllowDownload = document.getElementById('editAllowDownload').checked;
                const tagsInput = document.getElementById('editTags').value;
                const newTags = tagsInput.split(',').map(t => t.trim().toLowerCase()).filter(t => t);
                
                if (!newTitle) {
                    showToast('Le titre est requis', 'error');
                    return;
                }
                
                await updateTrack(trackId, {
                    title: newTitle,
                    description: newDescription,
                    bpm: newBpm || '---',
                    key: newKey || '---',
                    tags: newTags.length ? newTags : ['Experimental'],
                    allow_download: newAllowDownload ? 1 : 0
                });
                
                modal.style.display = 'none';
                showToast('✅ Production mise à jour !', 'success');
                
                // Recharger les données
                await getAllTracks();
                location.reload();
            };
        }
        
    } catch (error) {
        console.error('Erreur édition:', error);
        alert('Erreur lors de la modification: ' + error.message);
    }
};
// ==================== FONCTION init ====================
async function init() {
    console.log('🚀 Initialisation de l\'application...');
    
    try {
        await openDB();
        console.log('✅ Base de données ouverte');
        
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
            try {
                initWelcomePopup();
            } catch(e) {
                console.warn('Erreur popup:', e);
            }
        }, 500);
        
        console.log('✅ Application initialisée avec succès');
        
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

// Exposer les fonctions globales
window.eventManager = eventManager;
window.EVENTS = EVENTS;

// Démarrer l'application
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}