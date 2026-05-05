// ==================== GESTION DU THÈME (CLAIR/SOMBRE) ====================
import { STORAGE_KEYS, THEMES } from '../core/config.js';
import { eventManager, EVENTS } from '../core/events.js';

let currentTheme = THEMES.DARK;

// Initialiser le thème
export function initTheme() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
    currentTheme = savedTheme === THEMES.LIGHT ? THEMES.LIGHT : THEMES.DARK;
    applyTheme(currentTheme);
    
    // Nouveau bouton dans la sidebar
    const themeToggle = document.getElementById('themeToggleSidebar');
    if (themeToggle) {
        themeToggle.onclick = toggleTheme;
        updateToggleIcon(themeToggle);
    }
}

// Appliquer un thème
function applyTheme(theme) {
    if (theme === THEMES.LIGHT) {
        document.body.classList.add('light-mode');
        document.body.classList.remove('dark-mode');
    } else {
        document.body.classList.add('dark-mode');
        document.body.classList.remove('light-mode');
    }
    
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
    currentTheme = theme;
    eventManager.emit(EVENTS.THEME_CHANGED, { theme });
}

// Basculer entre les thèmes
export function toggleTheme() {
    const newTheme = currentTheme === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK;
    applyTheme(newTheme);
    
    const themeToggle = document.getElementById('themeToggleSidebar');
    if (themeToggle) updateToggleIcon(themeToggle);
}

// Mettre à jour l'icône du bouton
function updateToggleIcon(button) {
    if (currentTheme === THEMES.LIGHT) {
        button.innerHTML = '<i class="fas fa-moon"></i><span>Mode sombre</span>';
    } else {
        button.innerHTML = '<i class="fas fa-sun"></i><span>Mode clair</span>';
    }
}

// Obtenir le thème actuel
export function getCurrentTheme() {
    return currentTheme;
}