// ==================== MODÈLE UTILISATEUR ====================
const API_URL = 'http://localhost:3001/api';
import { getCache, setCache } from '../core/cache.js';

export async function getUser(username) {
    try {
        const response = await fetch(`${API_URL}/users/username/${username}`);
        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error('Erreur getUser:', error);
        return null;
    }
}
export async function getUserByUsername(username) {
    try {
        const response = await fetch(`http://localhost:3001/api/users/username/${username}`);
        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error('Erreur getUserByUsername:', error);
        return null;
    }
}
export async function getUserById(id) {
    try {
        const response = await fetch(`${API_URL}/users/${id}`);
        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error('Erreur getUserById:', error);
        return null;
    }
}

export async function getAllUsers(forceRefresh = false) {
    const cacheKey = 'all_users';
    if (!forceRefresh) {
        const cached = getCache(cacheKey);
        if (cached) return cached;
    }
    try {
        const response = await fetch(`${API_URL}/users`);
        if (!response.ok) {
            console.error('Response status:', response.status);
            return [];
        }
        const users = await response.json();
        setCache(cacheKey, users, 300000); // cache 5 minutes
        return users;
    } catch (error) {
        console.error('Erreur getAllUsers:', error);
        return [];
    }
}

export async function updateUser(userId, updates) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/users/${userId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(updates)
        });
        if (!response.ok) throw new Error('Erreur mise à jour');
        return await response.json();
    } catch (error) {
        console.error('Erreur updateUser:', error);
        return null;
    }
}

export async function updateUserAvatar(userId, formData) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/users/${userId}/avatar`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });
        if (!response.ok) throw new Error('Erreur upload avatar');
        return await response.json();
    } catch (error) {
        console.error('Erreur updateUserAvatar:', error);
        return null;
    }
}

export function getUserAvatarUrl(avatarUrl) {
    if (!avatarUrl) return null;
    if (avatarUrl.startsWith('http')) return avatarUrl;
    return `http://localhost:3001${avatarUrl}`;
}

export function saveCurrentUser(user) {
    if (user) {
        localStorage.setItem('currentUser_mc_djamal', JSON.stringify(user));
    } else {
        localStorage.removeItem('currentUser_mc_djamal');
    }
}

export function loadCurrentUser() {
    const saved = localStorage.getItem('currentUser_mc_djamal');
    return saved ? JSON.parse(saved) : null;
}