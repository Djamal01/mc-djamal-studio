// ==================== POPUP DE BIENVENUE ====================
import { STORAGE_KEYS } from '../core/config.js';

// Initialiser la popup de bienvenue
export function initWelcomePopup() {
    console.log('Initialisation de la popup de bienvenue...');
    
    const popup = document.getElementById('welcomePopup');
    if (!popup) {
        console.error('Popup non trouvé');
        return;
    }
    
    // Vérifier si déjà vue
    try {
        const hasSeenWelcome = localStorage.getItem(STORAGE_KEYS.WELCOME_SEEN);
        if (hasSeenWelcome === 'true') {
            popup.style.display = 'none';
            console.log('Popup déjà vue, masquée');
            return;
        }
    } catch(e) {
        console.warn('Erreur localStorage:', e);
    }
    
    // S'assurer que la popup est visible
    popup.style.display = 'flex';
    popup.style.opacity = '1';
    popup.classList.remove('hide');
    
    let isClosing = false;
    
    // Fonction de fermeture
    function closeWelcome() {
        if (isClosing) return;
        isClosing = true;
        
        console.log('Fermeture de la popup');
        popup.style.opacity = '0';
        popup.style.transition = 'opacity 0.3s ease';
        
        setTimeout(() => {
            popup.style.display = 'none';
        }, 300);
        
        try {
            localStorage.setItem(STORAGE_KEYS.WELCOME_SEEN, 'true');
        } catch(e) {
            console.warn('Erreur sauvegarde localStorage:', e);
        }
    }
    
    // Bouton de fermeture
    const closeBtn = document.getElementById('closeWelcomeBtn');
    if (closeBtn) {
        const newCloseBtn = closeBtn.cloneNode(true);
        closeBtn.parentNode.replaceChild(newCloseBtn, closeBtn);
        newCloseBtn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            closeWelcome();
        };
    }
    
    // Fermeture en cliquant à l'extérieur (uniquement après 500ms)
    let outsideClickHandler = (e) => {
        const welcomeContent = popup.querySelector('.welcome-content');
        if (welcomeContent && !welcomeContent.contains(e.target)) {
            closeWelcome();
            document.removeEventListener('click', outsideClickHandler);
        }
    };
    
    setTimeout(() => {
        document.addEventListener('click', outsideClickHandler);
    }, 500);
    
    // Fermeture avec la touche Echap
    const escapeHandler = (e) => {
        if (e.key === 'Escape') {
            closeWelcome();
            document.removeEventListener('keydown', escapeHandler);
        }
    };
    document.addEventListener('keydown', escapeHandler);
    
    // Fermeture automatique après 8 secondes (fallback)
    setTimeout(() => {
        if (popup.style.display !== 'none' && !isClosing) {
            closeWelcome();
        }
    }, 8000);
}