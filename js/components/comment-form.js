import { addComment } from '../models/comment.js';
import { getCurrentUser } from '../services/auth.js';
import { showToast } from '../core/utils.js';
import { validateComment } from '../core/validation.js';

let lastCommentTime = 0;
const COMMENT_COOLDOWN = 3000; // 3 secondes

export function renderCommentForm(trackId, onCommentAdded) {
    const currentUser = getCurrentUser();
    if (!currentUser || (currentUser.role !== 'member' && currentUser.role !== 'producer')) return '';
    return `<div class="add-comment-form" data-track-id="${trackId}"><div class="add-comment-mini"><input type="text" class="comment-input" maxlength="500" placeholder="Ajouter un commentaire..." autocomplete="off"><button class="submit-comment"><i class="fas fa-paper-plane"></i></button></div></div>`;
}

export function attachCommentFormEvents(container, trackId, onCommentAdded) {
    const formContainer = container.querySelector('.add-comment-form');
    if (!formContainer) return;
    const input = formContainer.querySelector('.comment-input');
    const button = formContainer.querySelector('.submit-comment');
    if (!input || !button) return;

    const submitHandler = async () => {
        const now = Date.now();
        if (now - lastCommentTime < COMMENT_COOLDOWN) {
            showToast('Veuillez patienter avant d\'ajouter un autre commentaire', 'warning');
            return;
        }
        const text = input.value.trim();
        const commentCheck = validateComment(text);
        if (!commentCheck.valid) { showToast(commentCheck.error, 'error'); return; }
        const currentUser = getCurrentUser();
        if (!currentUser) { showToast('Connectez-vous pour commenter', 'error'); return; }
        lastCommentTime = now;
        await addComment({ trackId, username: currentUser.username, text, date: Date.now() });
        input.value = '';
        showToast('Commentaire ajouté !', 'success');
        if (onCommentAdded) onCommentAdded();
    };
    button.onclick = submitHandler;
    input.onkeypress = (e) => { if (e.key === 'Enter') submitHandler(); };
}