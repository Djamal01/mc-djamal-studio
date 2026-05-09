// ==================== FONCTIONS UTILITAIRES ====================

// Échapper le HTML pour éviter les injections XSS
export function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Formater une date
// À la fin du fichier utils.js, ajoutez :

export function formatDate(timestamp) {
    if (!timestamp) return 'Date inconnue';
    const date = new Date(timestamp);
    return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

// Formater une date relative (ex: "il y a 5 min")
export function formatTimeAgo(timestamp) {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    
    if (seconds < 60) return 'à l\'instant';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `il y a ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `il y a ${hours} h`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `il y a ${days} j`;
    if (days < 30) return `il y a ${Math.floor(days / 7)} sem`;
    return formatDate(timestamp);
}

// Formater la durée audio (secondes -> MM:SS)
export function formatDuration(seconds) {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return mins + ':' + (secs < 10 ? '0' : '') + secs;
}

// Tronquer un texte
export function truncateText(text, maxLength = 100) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

// Générer un ID unique
export function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Vérifier si un email est valide
export function isValidEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// Vérifier si un BPM est valide
export function isValidBpm(bpm, min = 0, max = 200) {
    const num = parseInt(bpm);
    return !isNaN(num) && num >= min && num <= max;
}

// Créer un élément DOM avec des classes
export function createElement(tag, className, innerHTML = '') {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (innerHTML) element.innerHTML = innerHTML;
    return element;
}
let toastQueue = [];
let toastActive = false;
// Afficher une notification toast
export function showToast(message, type = 'success') {
    // Créer l'élément toast
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    let backgroundColor;
    if (type === 'error') {
        backgroundColor = 'var(--danger, #c44536)';
    } else if (type === 'warning') {
        backgroundColor = 'var(--warning, #ff9800)';
    } else {
        // Pour info et success, utiliser la couleur d'accent du site
        backgroundColor = 'var(--accent, #da7a5c)';
    }
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: ${backgroundColor};
        color: white;
        padding: 12px 20px;
        border-radius: 40px;
        z-index: 10000;
        font-size: 0.85rem;
        font-family: var(--font-body, monospace);
        font-weight: 500;
        animation: slideIn 0.3s ease;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        pointer-events: none;
        backdrop-filter: blur(4px);
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Charger une image et retourner un blob
export function imageToBlob(file) {
    return new Promise((resolve, reject) => {
        if (!file || !file.type.startsWith('image/')) {
            reject(new Error('Format non supporté'));
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            const blob = file.slice(0, file.size, file.type);
            resolve(blob);
        };
        reader.onerror = reject;
        reader.readAsArrayBuffer(file);
    });
}

// Charger un fichier audio et retourner un blob
export function audioToBlob(file) {
    return new Promise((resolve, reject) => {
        if (!file || !file.type.startsWith('audio/')) {
            reject(new Error('Format audio non supporté'));
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            const blob = file.slice(0, file.size, file.type);
            resolve(blob);
        };
        reader.onerror = reject;
        reader.readAsArrayBuffer(file);
    });
}

// Créer une URL d'objet et gérer le nettoyage
export function createObjectURL(blob) {
    return blob ? URL.createObjectURL(blob) : null;
}

// Nettoyer une URL d'objet
export function revokeObjectURL(url) {
    if (url) URL.revokeObjectURL(url);
}

// Debounce pour les recherches
export function debounce(func, delay) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, delay);
    };
}
// Ajoutez dans js/core/utils.js

export function getSelectedKeys(selectElement) {
    const selected = [];
    for (let i = 0; i < selectElement.options.length; i++) {
        if (selectElement.options[i].selected) {
            selected.push(selectElement.options[i].value);
        }
    }
    return selected;
}
// Copier un texte dans le presse-papier
export async function copyToClipboard(text, successMessage = 'Lien copié !') {
    try {
        await navigator.clipboard.writeText(text);
        showToast(successMessage, 'success');
        return true;
    } catch (err) {
        showToast('Erreur de copie', 'error');
        return false;
    }
}

// Générer l'URL de partage d'un morceau
export function getTrackShareUrl(trackId) {
    return `${window.location.origin}?track=${trackId}`;
}

// Générer l'URL de partage d'un artiste
export function getArtistShareUrl(username) {
    return `${window.location.origin}?artist=${encodeURIComponent(username)}`;
}

// ==================== DIALOGUE DE CONFIRMATION PERSONNALISÉ ====================
let confirmDialogModal = null;

export function showConfirmDialog(message, title = 'Confirmation', type = 'warning') {
    return new Promise((resolve) => {
        // Créer la modale si elle n'existe pas
        if (!confirmDialogModal) {
            confirmDialogModal = document.createElement('div');
            confirmDialogModal.id = 'confirmDialogModal';
            confirmDialogModal.className = 'confirm-dialog-modal';
            confirmDialogModal.innerHTML = `
                <div class="confirm-dialog-overlay"></div>
                <div class="confirm-dialog-content ${type}">
                    <div class="confirm-dialog-header">
                        <i class="fas ${type === 'danger' ? 'fa-trash-alt' : type === 'warning' ? 'fa-exclamation-triangle' : 'fa-question-circle'}"></i>
                        <h3 id="confirmDialogTitle">Confirmation</h3>
                    </div>
                    <div class="confirm-dialog-body">
                        <p id="confirmDialogMessage">${message}</p>
                    </div>
                    <div class="confirm-dialog-footer">
                        <button class="confirm-dialog-cancel">Annuler</button>
                        <button class="confirm-dialog-ok ${type}">Confirmer</button>
                    </div>
                </div>
            `;
            document.body.appendChild(confirmDialogModal);
            
            // Styles par défaut (à mettre aussi dans style.css)
            const existingStyle = document.getElementById('confirmDialogStyles');
            if (!existingStyle) {
                const style = document.createElement('style');
                style.id = 'confirmDialogStyles';
                style.textContent = `
                    .confirm-dialog-modal {
                        position: fixed;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                        z-index: 10001;
                        display: none;
                        align-items: center;
                        justify-content: center;
                    }
                    .confirm-dialog-modal.show {
                        display: flex;
                    }
                    .confirm-dialog-overlay {
                        position: absolute;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                        background: rgba(0,0,0,0.7);
                        backdrop-filter: blur(4px);
                    }
                    .confirm-dialog-content {
                        position: relative;
                        background: var(--card-bg, #232229);
                        border-radius: 20px;
                        padding: 1.5rem;
                        max-width: 400px;
                        width: 90%;
                        border: 1px solid var(--border-color, #2e2d35);
                        box-shadow: 0 20px 40px rgba(0,0,0,0.3);
                        animation: confirmDialogSlideIn 0.2s ease;
                    }
                    @keyframes confirmDialogSlideIn {
                        from { opacity: 0; transform: scale(0.95); }
                        to { opacity: 1; transform: scale(1); }
                    }
                    .confirm-dialog-content.danger .confirm-dialog-header i {
                        color: var(--danger, #c44536);
                    }
                    .confirm-dialog-content.warning .confirm-dialog-header i {
                        color: var(--warning, #ff9800);
                    }
                    .confirm-dialog-header {
                        display: flex;
                        align-items: center;
                        gap: 0.8rem;
                        margin-bottom: 1rem;
                        padding-bottom: 0.8rem;
                        border-bottom: 1px solid var(--border-color, #2e2d35);
                    }
                    .confirm-dialog-header i {
                        font-size: 1.8rem;
                    }
                    .confirm-dialog-header h3 {
                        margin: 0;
                        font-size: 1.2rem;
                        color: var(--text-primary, #e8e6e1);
                    }
                    .confirm-dialog-body {
                        margin-bottom: 1.5rem;
                    }
                    .confirm-dialog-body p {
                        color: var(--text-secondary, #8e8c8a);
                        line-height: 1.5;
                        margin: 0;
                        white-space: pre-wrap;
                        word-break: break-word;
                    }
                    .confirm-dialog-footer {
                        display: flex;
                        justify-content: flex-end;
                        gap: 0.8rem;
                    }
                    .confirm-dialog-ok {
                        background: var(--accent, #da7a5c);
                        border: none;
                        padding: 0.5rem 1.2rem;
                        border-radius: 8px;
                        color: white;
                        cursor: pointer;
                        transition: all 0.2s;
                    }
                    .confirm-dialog-ok.danger {
                        background: var(--danger, #c44536);
                    }
                    .confirm-dialog-ok.warning {
                        background: var(--warning, #ff9800);
                    }
                    .confirm-dialog-ok:hover {
                        opacity: 0.9;
                        transform: scale(1.02);
                    }
                    .confirm-dialog-cancel {
                        background: transparent;
                        border: 1px solid var(--border-color, #2e2d35);
                        padding: 0.5rem 1.2rem;
                        border-radius: 8px;
                        color: var(--text-primary, #e8e6e1);
                        cursor: pointer;
                        transition: all 0.2s;
                    }
                    .confirm-dialog-cancel:hover {
                        border-color: var(--accent, #da7a5c);
                        color: var(--accent, #da7a5c);
                    }
                `;
                document.head.appendChild(style);
            }
        }
        
        const modal = confirmDialogModal;
        const titleEl = modal.querySelector('#confirmDialogTitle');
        const messageEl = modal.querySelector('#confirmDialogMessage');
        const okBtn = modal.querySelector('.confirm-dialog-ok');
        const cancelBtn = modal.querySelector('.confirm-dialog-cancel');
        const overlay = modal.querySelector('.confirm-dialog-overlay');
        const contentDiv = modal.querySelector('.confirm-dialog-content');
        
        // Mettre à jour le type
        contentDiv.className = `confirm-dialog-content ${type}`;
        
        if (titleEl) titleEl.textContent = title;
        if (messageEl) messageEl.textContent = message;
        
        const closeModal = () => {
            modal.classList.remove('show');
            okBtn.onclick = null;
            cancelBtn.onclick = null;
            if (overlay) overlay.onclick = null;
        };
        
        okBtn.onclick = () => {
            closeModal();
            resolve(true);
        };
        
        const cancelHandler = () => {
            closeModal();
            resolve(false);
        };
        
        cancelBtn.onclick = cancelHandler;
        if (overlay) overlay.onclick = cancelHandler;
        
        // Touche Echap pour fermer
        const escHandler = (e) => {
            if (e.key === 'Escape') {
                closeModal();
                resolve(false);
                document.removeEventListener('keydown', escHandler);
            }
        };
        document.addEventListener('keydown', escHandler);
        
        modal.classList.add('show');
    });
}