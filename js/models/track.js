// ==================== MODÈLE TRACKS (API) ====================
import { apiGetAllTracks, apiUploadTrack, apiDeleteTrack, apiUpdateTrack } from '../services/api.js';
import { getCurrentUser } from '../services/auth.js';

export async function getAllTracks() {
    return await apiGetAllTracks();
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
    
    return await apiUploadTrack(formData);
}

export async function deleteTrackById(id) {
    return await apiDeleteTrack(id);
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