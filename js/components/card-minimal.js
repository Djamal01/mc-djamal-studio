// ==================== COMPOSANT CARTE MINIMALISTE ====================
import { escapeHtml, formatDate, showToast ,showConfirmDialog} from '../core/utils.js';
import { getCurrentUser, isMember } from '../services/auth.js';
import { renderStars, attachRatingEvents } from './rating-stars.js';
import { renderCommentForm, attachCommentFormEvents } from './comment-form.js';
import { getRatingsByTrack, getUserRating } from '../models/rating.js';
import { getCommentsByTrack } from '../models/comment.js';
import { deleteTrackById } from '../models/track.js';
import { renderAudioPlayer, initAudioPlayerOnCard } from './player-ui.js'; 
import { showLoginModal } from './modals.js';
import { canPerformAction, incrementActionCount, ACTIONS } from '../services/limits.js';


function parseTags(tags) {
    if (!tags) return [];
    if (Array.isArray(tags)) return tags;
    if (typeof tags === 'string') {
        return tags.split(',').map(t => t.trim()).filter(t => t);
    }
    return [];
}

const ratingCache = new Map();
const commentCache = new Map();

export async function createMinimalTrackCard(track, options = {}) {
    const { showDelete = false, onDelete, refreshCallback } = options;
    
    const currentUser = getCurrentUser();
    const isOwner = currentUser?.role === 'producer' && currentUser?.id === track.producer_id;
    const canDownload = currentUser && isMember() && track.allow_download;
    
    let ratings = ratingCache.get(track.id);
    if (!ratings) {
        ratings = await getRatingsByTrack(track.id);
        ratingCache.set(track.id, ratings);
    }
    const avgRating = ratings.length ? (ratings.reduce((s, r) => s + r.value, 0) / ratings.length).toFixed(1) : 0;
    const userRating = currentUser ? await getUserRating(track.id) : null;
    
    let comments = commentCache.get(track.id);
    if (!comments) {
        comments = await getCommentsByTrack(track.id);
        commentCache.set(track.id, comments);
    }
    
    const recentComments = comments.slice(0, 3);
    
    const audioUrl = track.audio_url ? `http://localhost:3001${track.audio_url}` : '';
    const coverUrl = track.cover_url ? `http://localhost:3001${track.cover_url}` : null;
    const coverHtml = coverUrl 
        ? `<img src="${coverUrl}" alt="cover">`
        : `<div class="default-cover"><i class="fas fa-headphones"></i></div>`;
    
    const tagsArray = parseTags(track.tags);
    const tagsHtml = tagsArray.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('');
    const starsHtml = renderStars(avgRating, userRating, track.id);
    
    const producerName = track.producer_name || track.producer || 'Inconnu';
    
    const card = document.createElement('div');
    card.className = 'minimal-track-card';
    card.dataset.trackId = track.id;
    
    card.innerHTML = `
        <div class="minimal-card-container">
            <div class="minimal-cover">
                <div class="cover-rounded">${coverHtml}</div>
            </div>
            <div class="minimal-content">
                <div class="minimal-info-line">
                    <span class="track-title-text">${escapeHtml(track.title)}</span>
                    <span class="track-artist-link" data-artist="${escapeHtml(producerName)}">
                        <i class="fas fa-user-circle"></i> ${escapeHtml(producerName)}
                    </span>
                    <span class="minimal-date"><i class="fas fa-calendar-alt"></i> ${formatDate(track.created_at)}</span>
                    <div class="minimal-stats">
                        <span><i class="fas fa-play"></i> ${track.plays || 0}</span>
                        <span><i class="fas fa-comment"></i> ${comments.length}</span>
                        <span><i class="fas fa-star"></i> ${avgRating}</span>
                    </div>
                    <div class="minimal-actions">
                        ${isOwner ? `<button class="minimal-edit-btn" data-id="${track.id}" title="Modifier"><i class="fas fa-edit"></i></button>` : ''}
                        <button class="minimal-expand-btn" data-expanded="false" title="Détails">
                            <i class="fas fa-chevron-down"></i>
                        </button>
                        <button class="minimal-share-btn" data-id="${track.id}" title="Partager">
    <i class="fas fa-share-alt"></i>
</button>
                    </div>
                </div>
                <div class="minimal-player-line" id="player-mini-${track.id}">
                    ${renderAudioPlayer(track.id, audioUrl)}
                </div>
            </div>
        </div>
        <div class="minimal-track-details">
            <div class="minimal-details-grid">
                <div class="detail-item"><i class="fas fa-tags"></i> Tags: ${tagsHtml || 'Aucun'}</div>
                <div class="detail-item"><i class="fas fa-tachometer-alt"></i> BPM: ${track.bpm || '---'}</div>
                <div class="detail-item"><i class="fas fa-music"></i> Tonalité: ${track.key || '---'}</div>
                <div class="detail-item"><i class="fas fa-download"></i> Téléchargement: ${track.allow_download ? 'Autorisé' : 'Non autorisé'}</div>
            </div>
<div class="detail-description" style="white-space: pre-wrap;">${escapeHtml(track.description || 'Aucune description')}</div>
            <div class="rating-row" id="rating-${track.id}">${starsHtml}</div>
            ${canDownload ? `<button class="download-btn" data-url="${audioUrl}" data-title="${track.title}"><i class="fas fa-download"></i> Télécharger</button>` : ''}
            <div class="comments-preview" data-track-id="${track.id}" style="cursor:pointer; margin: 0.5rem 0;">
                <i class="fas fa-comment-dots"></i> Voir les commentaires (${comments.length})
            </div>
            ${renderCommentForm(track.id, refreshCallback)}
            ${showDelete && isOwner ? `<button class="delete-track-btn" data-id="${track.id}"><i class="fas fa-trash-alt"></i> Supprimer</button>` : ''}
        </div>
    `;
 
// Bouton partager
const shareBtn = card.querySelector('.minimal-share-btn');
if (shareBtn) {
    shareBtn.onclick = async (e) => {
        e.stopPropagation();
        const { getTrackShareUrl, copyToClipboard } = await import('../core/utils.js');
        const url = getTrackShareUrl(track.id);
        await copyToClipboard(url, '🔗 Lien du morceau copié !');
    };
}
    // Initialiser le lecteur audio avec la bonne fonction
    const playerContainer = card.querySelector(`#player-mini-${track.id}`);
    if (playerContainer && audioUrl) {
        initAudioPlayerOnCard(card, track.id, audioUrl);  // ← MODIFIÉ
    }
    
    // Expand button
    const expandBtn = card.querySelector('.minimal-expand-btn');
    const detailsDiv = card.querySelector('.minimal-track-details');
    if (expandBtn && detailsDiv) {
        expandBtn.onclick = () => {
            const isExpanded = expandBtn.dataset.expanded === 'true';
            if (isExpanded) {
                detailsDiv.classList.remove('show');
                expandBtn.innerHTML = '<i class="fas fa-chevron-down"></i>';
                expandBtn.dataset.expanded = 'false';
            } else {
                detailsDiv.classList.add('show');
                expandBtn.innerHTML = '<i class="fas fa-chevron-up"></i>';
                expandBtn.dataset.expanded = 'true';
            }
        };
    }
    
    const ratingContainer = card.querySelector(`#rating-${track.id}`);
    if (ratingContainer) attachRatingEvents(ratingContainer, track.id, refreshCallback);
    
    const downloadBtn = card.querySelector('.download-btn');
if (downloadBtn) {
    downloadBtn.onclick = async (e) => {
        e.stopPropagation();
        
        console.log('Clic sur téléchargement');
        
        // 1. Vérifier la limite
        const canDownload = await canPerformAction(ACTIONS.DOWNLOAD, true);
        console.log('Peut télécharger?', canDownload);
        
        if (!canDownload) return;
        
        const url = downloadBtn.dataset.url;
        const title = downloadBtn.dataset.title;
        
        if (url) {
            try {
                // 2. Incrémenter d'abord le compteur
                await incrementActionCount(ACTIONS.DOWNLOAD);
                console.log('Compteur incrémenté');
                
                // 3. Puis télécharger
                const response = await fetch(url);
                const blob = await response.blob();
                const blobUrl = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = blobUrl;
                a.download = `${title}.mp3`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(blobUrl);
                
                showToast(`Téléchargement de "${title}" démarré`, 'success');
            } catch (error) {
                console.error('Erreur téléchargement:', error);
                showToast('Erreur lors du téléchargement', 'error');
            }
        }
    };
}
    
    const preview = card.querySelector('.comments-preview');
    if (preview) {
        preview.onclick = () => {
            console.log('Clic sur commentaires pour track:', track.id);
            if (typeof window.openAllCommentsModal === 'function') {
                window.openAllCommentsModal(track.id);
            } else {
                console.error('openAllCommentsModal non défini');
            }
        };
    }

    attachCommentFormEvents(card, track.id, refreshCallback);
    
    const artistLink = card.querySelector('.track-artist-link');
    if (artistLink) {
        artistLink.onclick = (e) => {
            e.stopPropagation();
            const artistNameAttr = artistLink.getAttribute('data-artist');
            if (typeof window.viewArtistProfile === 'function') {
                window.viewArtistProfile(artistNameAttr);
            }
        };
    }
    
    const editBtn = card.querySelector('.minimal-edit-btn');
    if (editBtn && typeof window.openEditModal === 'function') {
        editBtn.onclick = (e) => {
            e.stopPropagation();
            window.openEditModal(
                track.id, 
                track.title, 
                track.description || '', 
                track.tags || [], 
                track.bpm || '', 
                track.key || '', 
                track.allow_download === 1
            );
        };
    }

    const deleteBtn = card.querySelector('.delete-track-btn');
    if (deleteBtn) {
        deleteBtn.onclick = async (e) => {
            e.stopPropagation();
            const confirmed = await showConfirmDialog(`Êtes-vous sûr de vouloir supprimer le morceau "${track.title}" ? Cette action est irréversible.`, 'danger');
            if (confirmed) {
                try {
                    await deleteTrackById(track.id);
                    if (onDelete) onDelete(track.id);
                    if (refreshCallback) refreshCallback();
                    showToast(`"${track.title}" a été supprimé.`, 'success');
                } catch (error) {
                    showToast('Erreur lors de la suppression du morceau', 'error');
                }
            }
        };
    }
    return { card, audioUrl };
}

export async function renderMinimalTracks(tracks, containerId, showDelete = false, refreshCallback = null) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    if (!tracks || tracks.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-music"></i><p>Aucun morceau trouvé</p></div>';
        return;
    }
    
    container.innerHTML = '';
    for (const track of tracks) {
        const { card } = await createMinimalTrackCard(track, { showDelete, refreshCallback });
        container.appendChild(card);
    }
}

export function clearMinimalCardCache() {
    ratingCache.clear();
    commentCache.clear();
}