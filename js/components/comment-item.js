// ==================== COMPOSANT COMMENTAIRE ====================
import { escapeHtml, formatTimeAgo } from '../core/utils.js';

// Générer le HTML d'un commentaire
export function renderComment(comment, onAuthorClick) {
    const authorClickHandler = onAuthorClick 
        ? `onclick="(${onAuthorClick.toString()})('${escapeHtml(comment.username)}')"` 
        : '';
    
    return `
        <div class="comment-item" data-comment-id="${comment.id}">
            <div class="comment-header">
                <span class="comment-author" ${authorClickHandler}>
                    <i class="fas fa-user-circle"></i> ${escapeHtml(comment.username)}
                </span>
                <span class="comment-date">${formatTimeAgo(comment.date)}</span>
            </div>
<div class="comment-text" style="white-space: pre-wrap;">${escapeHtml(comment.text)}</div>        </div>
    `;
}

// Générer la liste des commentaires
export function renderCommentList(comments, onAuthorClick) {
    if (!comments.length) {
        return '<div class="empty-comments"><i class="fas fa-comment-slash"></i> Aucun commentaire</div>';
    }
    
    return comments.map(comment => renderComment(comment, onAuthorClick)).join('');
}