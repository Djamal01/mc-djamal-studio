// ==================== SERVICE API ====================
const API_URL = 'http://localhost:3001/api';

function getToken() {
    return localStorage.getItem('token');
}

// ==================== AUTHENTIFICATION ====================
export async function apiLogin(username, password) {
    const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
    }
    const data = await response.json();
    localStorage.setItem('token', data.token);
    localStorage.setItem('currentUser', JSON.stringify(data.user));
    return data.user;
}

export async function apiRegister(username, email, password, role) {
    const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, role })
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
    }
    const data = await response.json();
    localStorage.setItem('token', data.token);
    localStorage.setItem('currentUser', JSON.stringify(data.user));
    return data.user;
}

export function apiLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
}

export function getCurrentUserAPI() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

// ==================== TRACKS ====================
export async function apiGetAllTracks() {
    const response = await fetch(`${API_URL}/tracks`);
    if (!response.ok) throw new Error('Erreur chargement tracks');
    return response.json();
}

export async function apiUploadTrack(formData) {
    const token = getToken();
    const response = await fetch(`${API_URL}/tracks`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
    }
    return response.json();
}

export async function apiDeleteTrack(trackId) {
    const token = getToken();
    const response = await fetch(`${API_URL}/tracks/${trackId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Erreur suppression');
    return response.json();
}

export async function apiUpdateTrack(trackId, updates) {
    const token = getToken();
    const response = await fetch(`${API_URL}/tracks/${trackId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updates)
    });
    if (!response.ok) throw new Error('Erreur mise à jour');
    return response.json();
}

// ==================== COMMENTAIRES ====================
export async function apiGetCommentsByTrack(trackId) {
    const response = await fetch(`${API_URL}/tracks/${trackId}/comments`);
    if (!response.ok) throw new Error('Erreur chargement commentaires');
    return response.json();
}

export async function apiAddComment(trackId, text) {
    const token = getToken();
    const response = await fetch(`${API_URL}/tracks/${trackId}/comments`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content: text })
    });
    if (!response.ok) throw new Error('Erreur ajout commentaire');
    return response.json();
}

// ==================== NOTES ====================
export async function apiGetRatingsByTrack(trackId) {
    const response = await fetch(`${API_URL}/tracks/${trackId}/ratings`);
    if (!response.ok) throw new Error('Erreur chargement notes');
    return response.json();
}

export async function apiAddRating(trackId, value) {
    const token = getToken();
    const response = await fetch(`${API_URL}/tracks/${trackId}/ratings`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ value })
    });
    if (!response.ok) throw new Error('Erreur ajout note');
    return response.json();
}

export async function apiGetUserRating(trackId) {
    const token = getToken();
    const response = await fetch(`${API_URL}/tracks/${trackId}/my-rating`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) return null;
    return response.json();
}

// ==================== UTILISATEURS ====================
export async function apiGetAllUsers() {
    const response = await fetch(`${API_URL}/users`);
    if (!response.ok) throw new Error('Erreur chargement utilisateurs');
    return response.json();
}

export async function apiGetUserByUsername(username) {
    const response = await fetch(`${API_URL}/users/username/${username}`);
    if (!response.ok) return null;
    return response.json();
}

export async function apiUpdateUserProfile(userId, updates) {
    const token = getToken();
    const response = await fetch(`${API_URL}/users/${userId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updates)
    });
    if (!response.ok) throw new Error('Erreur mise à jour profil');
    return response.json();
}

export async function apiUpdateUserAvatar(userId, formData) {
    const token = getToken();
    const response = await fetch(`${API_URL}/users/${userId}/avatar`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
    });
    if (!response.ok) throw new Error('Erreur upload avatar');
    return response.json();
}

// ==================== NOTIFICATIONS ====================
export async function apiGetNotifications() {
    const token = getToken();
    const response = await fetch(`${API_URL}/notifications`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Erreur chargement notifications');
    return response.json();
}

export async function apiMarkAsRead(notificationId) {
    const token = getToken();
    const response = await fetch(`${API_URL}/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Erreur marquage');
    return response.json();
}

export async function apiDeleteNotification(notificationId) {
    const token = getToken();
    const response = await fetch(`${API_URL}/notifications/${notificationId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Erreur suppression');
    return response.json();
}

export async function apiMarkAllAsRead() {
    const token = getToken();
    const response = await fetch(`${API_URL}/notifications/read-all`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Erreur marquage tout');
    return response.json();
}