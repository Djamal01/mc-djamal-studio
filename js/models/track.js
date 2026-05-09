// ==================== MODÈLE TRACKS (API) ====================
import { apiGetAllTracks, apiUploadTrack, apiDeleteTrack, apiUpdateTrack } from '../services/api.js';
import { getCurrentUser } from '../services/auth.js';
import { getCache, setCache } from '../core/cache.js';  // ← nouveau, optionnel

export async function getAllTracks(forceRefresh = false) {
    const cacheKey = 'all_tracks';
    if (!forceRefresh) {
        const cached = getCache(cacheKey);
        if (cached) return cached;
    }
    const tracks = await apiGetAllTracks();
    setCache(cacheKey, tracks, 300000); // cache 5 minutes
    return tracks;
}

export async function getTracksByProducer(producerId) {
    const allTracks = await getAllTracks();
    return allTracks.filter(t => t.producer_id === producerId);
}

export async function addTrack(trackData, audioFile, coverFile, licenseFile) {
    const currentUser = getCurrentUser();
    const formData = new FormData();
    formData.append('title', trackData.title);
    formData.append('tags', trackData.tags.join(','));
    formData.append('bpm', trackData.bpm);
    formData.append('key', trackData.key);
    formData.append('description', trackData.description);
    formData.append('allowDownload', trackData.allowDownload);
    formData.append('audio', audioFile);
    if (coverFile) formData.append('cover', coverFile);
    if (licenseFile) formData.append('license', licenseFile);
    const result = await apiUploadTrack(formData);
    // Invalider le cache après ajout
    setCache('all_tracks', null, 0);
    return result;
}

export async function deleteTrackById(id) {
    const result = await apiDeleteTrack(id);
    setCache('all_tracks', null, 0);
    return result;
}

export async function updateTrack(trackId, updates) {
    const token = localStorage.getItem('token');
    const response = await fetch(`http://localhost:3001/api/tracks/${trackId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updates)
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur mise à jour');
    }
    setCache('all_tracks', null, 0);
    return response.json();
}

export async function getTrackById(id) {
    const tracks = await getAllTracks();
    return tracks.find(t => t.id === id);
}

export function createAudioUrl(audioPath) {
    return audioPath ? `http://localhost:3001${audioPath}` : null;
}

export function createCoverUrl(coverPath) {
    return coverPath ? `http://localhost:3001${coverPath}` : null;
}

export function createLicenseUrl(licensePath) {
    return licensePath ? `http://localhost:3001${licensePath}` : null;
}