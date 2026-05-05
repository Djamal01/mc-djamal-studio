// ==================== COMPOSANT FORMULAIRE COMMENTAIRE ====================
import { addComment } from '../models/comment.js';
import { getCurrentUser } from '../services/auth.js';
import { showToast } from '../core/utils.js';

// Générer le formulaire d'ajout de commentaire
export function renderCommentForm(trackId, onCommentAdded) {
    const currentUser = getCurrentUser();
    if (!currentUser || (currentUser.role !== 'member' && currentUser.role !== 'producer')) {
        return '';
    }
    
    return `
        <div class="add-comment-form" data-track-id="${trackId}">
            <div class="add-comment-mini">
                <input type="text" class="comment-input" placeholder="Ajouter un commentaire..." autocomplete="off">
                <button class="submit-comment"><i class="fas fa-paper-plane"></i></button>
            </div>
        </div>
    `;
}

// Attacher les événements du formulaire
export function attachCommentFormEvents(container, trackId, onCommentAdded) {
    const formContainer = container.querySelector('.add-comment-form');
    if (!formContainer) return;
    
    const input = formContainer.querySelector('.comment-input');
    const button = formContainer.querySelector('.submit-comment');
    
    if (!input || !button) return;
    
    const submitHandler = async () => {
        const text = input.value.trim();
        if (!text) return;
        
        const currentUser = getCurrentUser();
        if (!currentUser) {
            showToast('Connectez-vous pour commenter', 'error');
            return;
        }
        
        await addComment({
            trackId: trackId,
            username: currentUser.username,
            text: text,
            date: Date.now()
        });
        
        input.value = '';
        showToast('Commentaire ajouté !', 'success');
        if (onCommentAdded) onCommentAdded();
    };
    
    button.onclick = submitHandler;
    input.onkeypress = (e) => {
        if (e.key === 'Enter') submitHandler();
    };
}