// ==================== SERVICE D'AUTHENTIFICATION ====================
import { apiLogin, apiRegister, apiLogout, getCurrentUserAPI, apiUpdateUserProfile } from './api.js';
import { showToast } from '../core/utils.js';
import { eventManager, EVENTS } from '../core/events.js';
import { navigateTo } from '../ui/navigation.js';
import { createNotification } from '../models/notification.js';

let currentUser = null;

export async function login(username, password) {
    try {
        const user = await apiLogin(username, password);
        currentUser = user;
        eventManager.emit(EVENTS.USER_LOGIN, user);
        showToast(`Bienvenue ${username} !`, 'success');
        const savedPage = localStorage.getItem('lastPage') || 'home';
        if (typeof navigateTo === 'function') {
            navigateTo(savedPage);
        }
        return true;
    } catch (error) {
        showToast(error.message, 'error');
        return false;
    }
}

export async function signup(username, email, password, role) {
    try {
        const user = await apiRegister(username, email, password, role);
        currentUser = user;
        
        // Notification de bienvenue
        try {
            await createNotification({
                user_id: user.id,
                title: '🎉 Bienvenue sur MC Djamal Studio',
                message: `Bienvenue ${username} ! Commencez à explorer et partager votre musique.`,
                type: 'welcome'
            });
        } catch (notifError) {
            console.warn('Erreur notification bienvenue:', notifError);
        }
        
        eventManager.emit(EVENTS.USER_LOGIN, user);
        showToast(`Bienvenue ${username} !`, 'success');
        return true;
    } catch (error) {
        console.error('Erreur signup:', error);
        showToast(error.message, 'error');
        return false;
    }
}

export function logout() {
    apiLogout();
    currentUser = null;
    eventManager.emit(EVENTS.USER_LOGOUT);
    showToast('Déconnecté', 'info');
    if (typeof navigateTo === 'function') {
        navigateTo('home');
    }
}

export function getCurrentUser() {
    if (!currentUser) {
        currentUser = getCurrentUserAPI();
    }
    return currentUser;
}

export function initAuth() {
    const savedUser = getCurrentUserAPI();
    if (savedUser) {
        currentUser = savedUser;
        eventManager.emit(EVENTS.USER_LOGIN, savedUser);
    }
    return currentUser;
}

export function isAuthenticated() {
    return getCurrentUser() !== null;
}

export function isProducer() {
    const user = getCurrentUser();
    return user?.role === 'producer';
}

export function isMember() {
    const user = getCurrentUser();
    return user && (user.role === 'member' || user.role === 'producer');
}

export function updateCurrentUser(user) {
    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
}

export async function updateUser(userId, updates) {
    try {
        const result = await apiUpdateUserProfile(userId, updates);
        if (result.user) {
            updateCurrentUser(result.user);
        }
        showToast('Profil mis à jour', 'success');
        return result.user;
    } catch (error) {
        showToast(error.message, 'error');
        return null;
    }
}