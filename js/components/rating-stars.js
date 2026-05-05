// ==================== COMPOSANT ÉTOILES ====================
import { addRating } from '../models/rating.js';
import { getCurrentUser, isMember } from '../services/auth.js';
import { showToast } from '../core/utils.js';

// Générer le HTML des étoiles
export function renderStars(avgRating, userRating, trackId) {
    let starsHtml = '<div class="stars" data-track-id="' + trackId + '">';
    for (let i = 1; i <= 5; i++) {
        const isActive = (userRating && userRating >= i) || (!userRating && avgRating && avgRating >= i);
        starsHtml += '<i class="fas fa-star star' + (isActive ? ' active' : '') + '" data-value="' + i + '"></i>';
    }
    starsHtml += '</div>';
    return starsHtml;
}

// Attacher les événements des étoiles
export function attachRatingEvents(container, trackId, refreshCallback) {
    const stars = container.querySelectorAll('.star');
    if (!stars.length) return;
    
    const currentUser = getCurrentUser();
    if (!isMember()) {
        // Les visiteurs ne peuvent pas noter
        stars.forEach(star => {
            star.style.cursor = 'not-allowed';
            star.style.opacity = '0.5';
        });
        return;
    }
    
    stars.forEach(star => {
        star.onclick = async function(e) {
            e.stopPropagation();
            const value = parseInt(this.dataset.value);
            
            await addRating({
                trackId: trackId,
                username: currentUser.username,
                value: value,
                date: Date.now()
            });
            
            showToast('Note enregistrée !', 'success');
            if (refreshCallback) refreshCallback();
        };
        
        star.onmouseover = function() {
            const val = parseInt(this.dataset.value);
            stars.forEach((s, idx) => {
                if (idx < val) s.classList.add('hover');
                else s.classList.remove('hover');
            });
        };
        
        star.onmouseout = function() {
            stars.forEach(s => s.classList.remove('hover'));
        };
    });
}