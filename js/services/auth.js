// ==================== SERVICE D'AUTHENTIFICATION ====================
import { apiLogin, apiRegister, apiLogout, getCurrentUserAPI, apiUpdateUserProfile } from './api.js';
import { showToast } from '../core/utils.js';
import { eventManager, EVENTS } from '../core/events.js';
import { navigateTo } from '../ui/navigation.js';
import { createNotification } from '../models/notification.js';

let currentUser = null;
let banCheckInterval = null;

const API_URL = 'http://localhost:3001/api';

export async function login(username, password) {
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await response.json();
        
        if (!response.ok) {
            showToast(data.error || 'Erreur de connexion', 'error');
            return false;
        }
        
        localStorage.setItem('token', data.token);
        localStorage.setItem('currentUser', JSON.stringify(data.user));
        currentUser = data.user;
        eventManager.emit(EVENTS.USER_LOGIN, data.user);
        showToast(`Bienvenue ${username} !`, 'success');
        
        // Démarrer la vérification de bannissement
        startBanCheck();
        
        return true;
    } catch (error) {
        showToast('Erreur de connexion', 'error');
        return false;
    }
}

export async function signup(username, email, password, role) {
    try {
        const user = await apiRegister(username, email, password, role);
        currentUser = user;
        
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
        if (typeof navigateTo === 'function') {
            navigateTo('complete-signup');
        }
        // Démarrer la vérification de bannissement
        startBanCheck();
        
        return true;
    } catch (error) {
        console.error('Erreur signup:', error);
        showToast(error.message, 'error');
        return false;
    }
}

export function logout() {
    if (banCheckInterval) {
        clearInterval(banCheckInterval);
        banCheckInterval = null;
    }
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
        startBanCheck();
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

function getToken() {
    return localStorage.getItem('token');
}

export function startBanCheck() {
    if (banCheckInterval) clearInterval(banCheckInterval);
    banCheckInterval = setInterval(async () => {
        const token = getToken();
        if (!token) return;
        
        try {
            const response = await fetch(`${API_URL}/auth/check-ban`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.status === 403) {
                clearInterval(banCheckInterval);
                logout();
                showToast('Votre compte a été banni. Vous êtes déconnecté.', 'error');
                setTimeout(() => {
                    window.location.href = '/';
                }, 2000);
            }
        } catch(e) {
            console.error('Erreur vérification bannissement:', e);
        }
    }, 30000);
}

export function stopBanCheck() {
    if (banCheckInterval) {
        clearInterval(banCheckInterval);
        banCheckInterval = null;
    }
}