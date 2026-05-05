// ==================== GESTIONNAIRE D'ÉVÉNEMENTS GLOBAUX ====================

class EventManager {
    constructor() {
        this.events = {};
    }
    
    // Abonner un callback à un événement
    on(eventName, callback) {
        if (!this.events[eventName]) {
            this.events[eventName] = [];
        }
        this.events[eventName].push(callback);
    }
    
    // Se désabonner
    off(eventName, callback) {
        if (!this.events[eventName]) return;
        this.events[eventName] = this.events[eventName].filter(cb => cb !== callback);
    }
    
    // Déclencher un événement
    emit(eventName, data) {
        if (!this.events[eventName]) return;
        this.events[eventName].forEach(callback => {
            try {
                callback(data);
            } catch (error) {
                console.error(`Erreur dans l'événement ${eventName}:`, error);
            }
        });
    }
    
    // Nettoyer tous les événements
    clear() {
        this.events = {};
    }
}

// Instance unique
export const eventManager = new EventManager();

// Événements prédéfinis
export const EVENTS = {
    // Utilisateur
    USER_LOGIN: 'user:login',
    USER_LOGOUT: 'user:logout',
    USER_UPDATE: 'user:update',
    
    // Morceaux
    TRACK_ADDED: 'track:added',
    TRACK_DELETED: 'track:deleted',
    TRACK_UPDATED: 'track:updated',
    TRACK_PLAYED: 'track:played',
    
    // Interface
    THEME_CHANGED: 'theme:changed',
    PAGE_LOADED: 'page:loaded',
    MODAL_OPENED: 'modal:opened',
    MODAL_CLOSED: 'modal:closed',
    
    // Notifications
    NOTIFICATION_NEW: 'notification:new'
};

// Gestionnaire de modales
export class ModalManager {
    constructor() {
        this.activeModal = null;
    }
    
    open(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            this.activeModal = modal;
            modal.style.display = 'block';
            eventManager.emit(EVENTS.MODAL_OPENED, { modalId });
        }
    }
    
    close(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
            if (this.activeModal === modal) {
                this.activeModal = null;
            }
            eventManager.emit(EVENTS.MODAL_CLOSED, { modalId });
        }
    }
    
    closeAll() {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.style.display = 'none';
        });
        this.activeModal = null;
    }
    
    closeCurrent() {
        if (this.activeModal) {
            this.activeModal.style.display = 'none';
            this.activeModal = null;
        }
    }
}

export const modalManager = new ModalManager();