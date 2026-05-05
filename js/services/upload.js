// ==================== SERVICE UPLOAD ====================
import { addTrack } from '../models/track.js';
import { getCurrentUser, isProducer } from './auth.js';
import { showToast } from '../core/utils.js';

let uploadTags = [];
let selectedKeys = [];

export function getUploadTags() {
    return [...uploadTags];
}

export function addUploadTag(tag) {
    if (tag && !uploadTags.includes(tag) && uploadTags.length < 10) {
        uploadTags.push(tag);
        return true;
    }
    return false;
}

export function removeUploadTag(tag) {
    uploadTags = uploadTags.filter(t => t !== tag);
}

export function clearUploadTags() {
    uploadTags = [];
}

export function getSelectedKeys() {
    return selectedKeys.join(', ') || '---';
}

export function addSelectedKey(key) {
    if (key && !selectedKeys.includes(key)) {
        selectedKeys.push(key);
    }
}

export function removeSelectedKey(key) {
    selectedKeys = selectedKeys.filter(k => k !== key);
}

export function clearSelectedKeys() {
    selectedKeys = [];
}

export async function publishTrack(trackData, audioFile, coverFile, licenseFile) {
    const currentUser = getCurrentUser();
    if (!currentUser || !isProducer()) {
        showToast('Accès réservé aux producteurs', 'error');
        return false;
    }
    
    if (!trackData.title) {
        showToast('Titre requis', 'error');
        return false;
    }
    if (!audioFile) {
        showToast('Fichier audio requis', 'error');
        return false;
    }
    
    const MAX_AUDIO_SIZE = 10 * 1024 * 1024;
    const MAX_LICENSE_SIZE = 250 * 1024;
    
    if (audioFile.size > MAX_AUDIO_SIZE) {
        showToast('Le fichier audio ne doit pas dépasser 10 Mo', 'error');
        return false;
    }
    if (licenseFile && licenseFile.size > MAX_LICENSE_SIZE) {
        showToast('Le fichier license ne doit pas dépasser 250 Ko', 'error');
        return false;
    }
    
    try {
        const trackInfo = {
            title: trackData.title,
            tags: uploadTags.length ? [...uploadTags] : ['Experimental'],
            bpm: trackData.bpm || '---',
            key: getSelectedKeys(),
            description: trackData.description || 'Production MC Djamal',
            allowDownload: trackData.allowDownload || false
        };
        
        await addTrack(trackInfo, audioFile, coverFile, licenseFile);
        
        // Réinitialiser
        uploadTags = [];
        selectedKeys = [];
        
        showToast('✅ Morceau publié avec succès !', 'success');
        return true;
        
    } catch (error) {
        console.error('Erreur upload:', error);
        showToast('Erreur lors de la publication', 'error');
        return false;
    }
}