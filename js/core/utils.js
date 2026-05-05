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

// Afficher une notification toast
export function showToast(message, type = 'success') {
    const toast = createElement('div', `toast toast-${type}`, message);
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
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