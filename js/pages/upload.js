// ==================== PAGE UPLOAD (DISTRIBUER) ====================
import { getCurrentUser, isProducer } from '../services/auth.js';
import { addTrack, getAllTracks } from '../models/track.js';
import { showToast } from '../core/utils.js';
import { navigateTo } from '../ui/navigation.js';
import { validateTrackTitle, validateTags, validateBpm, validateDescription } from '../core/validation.js';
import { canPerformAction, incrementActionCount, ACTIONS } from '../services/limits.js';

let currentTags = [];
let selectedKeys = [];
let lastUploadTime = 0;
const UPLOAD_COOLDOWN = 5000; // 5 secondes entre chaque upload

export async function renderUploadPage(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    if (!getCurrentUser() || !isProducer()) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-lock"></i><p>Accès réservé aux producteurs</p><button class="auth-btn" id="loginRedirectBtn">Se connecter</button></div>`;
        const loginBtn = document.getElementById('loginRedirectBtn');
        if (loginBtn) loginBtn.onclick = () => showLoginModal();
        return;
    }
    currentTags = [];
    selectedKeys = [];
    container.innerHTML = `
        <div class="upload-section">
            <h3><i class="fas fa-cloud-upload-alt"></i> Distribuer un nouveau morceau</h3>
            <div class="form-group"><label>Titre du morceau *</label><input type="text" id="trackTitle" maxlength="100" placeholder="Ex: Midnight Vibes"></div>
            <div class="form-row">
                <div class="form-group"><label>Fichier audio * (MP3, WAV, OGG)</label><input type="file" id="audioFile" accept="audio/mpeg,audio/wav,audio/ogg"><small>Max 10 Mo</small></div>
                <div class="form-group"><label>Cover (optionnel)</label><input type="file" id="coverFile" accept="image/jpeg,image/png,image/webp"></div>
            </div>
            <div class="form-group"><label>License / Copyright (optionnel)</label><input type="file" id="licenseFile" accept=".pdf,.doc,.docx,.txt"><small>Max 250 Ko</small></div>
            <div class="form-group">
                <label>Tags</label>
                <div class="tag-input-group"><input type="text" id="tagInput" maxlength="20" placeholder="Ex: Trap, Lo-Fi, Electro"><button type="button" id="addTagBtn" class="btn-secondary">+ Ajouter</button></div>
                <div id="tagsContainer" class="tags-list"></div>
            </div>
            <div class="form-row">
                <div class="form-group"><label>BPM</label><input type="number" id="bpm" placeholder="128" min="0" max="250"></div>
                <div class="form-group"><label>Tonalité</label><div class="key-selector"><button type="button" id="keySelectBtn" class="key-select-btn">Sélectionner</button><div id="keyDropdown" class="key-dropdown">${generateKeyCheckboxes()}</div><div id="selectedKeysContainer" class="selected-keys"></div></div></div>
            </div>
            <div class="form-group"><label>Description</label><textarea id="description" rows="3" maxlength="1000" placeholder="Description, crédits, featuring..."></textarea></div>
            <div class="form-group checkbox"><label><input type="checkbox" id="allowDownload"> Autoriser le téléchargement (pour les membres)</label></div>
            <button id="uploadBtn" class="btn-primary">Publier le morceau</button>
        </div>
    `;
    setupEvents();
}

function generateKeyCheckboxes() {
    const keys = ['C','Cm','C#','C#m','D','Dm','D#','D#m','E','Em','F','Fm','F#','F#m','G','Gm','G#','G#m','A','Am','A#','A#m','B','Bm'];
    return keys.map(k => `<label><input type="checkbox" value="${k}"> ${k}</label>`).join('');
}

function setupEvents() {
    const addTagBtn = document.getElementById('addTagBtn');
    const tagInput = document.getElementById('tagInput');
    if (addTagBtn) {
        addTagBtn.onclick = () => {
            const tag = tagInput.value.trim().toLowerCase();
            if (tag && !currentTags.includes(tag) && currentTags.length < 10) {
                currentTags.push(tag);
                renderTags();
                tagInput.value = '';
            } else if (currentTags.length >= 10) showToast('Maximum 10 tags', 'warning');
        };
    }
    if (tagInput) tagInput.onkeypress = (e) => { if (e.key === 'Enter') addTagBtn.click(); };
    setupKeySelector();
    const uploadBtn = document.getElementById('uploadBtn');
    if (uploadBtn) uploadBtn.onclick = submitUpload;
    renderTags();
}

function setupKeySelector() {
    const selectBtn = document.getElementById('keySelectBtn');
    const dropdown = document.getElementById('keyDropdown');
    if (!selectBtn || !dropdown) return;
    selectBtn.onclick = (e) => { e.stopPropagation(); dropdown.classList.toggle('show'); };
    document.addEventListener('click', (e) => { if (!selectBtn.contains(e.target) && !dropdown.contains(e.target)) dropdown.classList.remove('show'); });
    const checkboxes = dropdown.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(cb => {
        cb.onchange = () => {
            if (cb.checked) { if (!selectedKeys.includes(cb.value)) selectedKeys.push(cb.value); }
            else { selectedKeys = selectedKeys.filter(k => k !== cb.value); }
            renderSelectedKeys();
        };
    });
    renderSelectedKeys();
}

function renderTags() {
    const container = document.getElementById('tagsContainer');
    if (!container) return;
    if (currentTags.length === 0) { container.innerHTML = '<div class="tags-placeholder">Aucun tag</div>'; return; }
    container.innerHTML = currentTags.map(tag => `<span class="tag-chip">${escapeHtml(tag)}<button type="button" class="remove-tag" data-tag="${escapeHtml(tag)}">×</button></span>`).join('');
    document.querySelectorAll('.remove-tag').forEach(btn => {
        btn.onclick = () => { currentTags = currentTags.filter(t => t !== btn.dataset.tag); renderTags(); };
    });
}

function renderSelectedKeys() {
    const container = document.getElementById('selectedKeysContainer');
    if (!container) return;
    if (selectedKeys.length === 0) { container.innerHTML = ''; return; }
    container.innerHTML = selectedKeys.map(key => `<span class="key-chip">${escapeHtml(key)}<button type="button" class="remove-key" data-key="${escapeHtml(key)}">×</button></span>`).join('');
    document.querySelectorAll('.remove-key').forEach(btn => {
        btn.onclick = () => {
            const key = btn.dataset.key;
            selectedKeys = selectedKeys.filter(k => k !== key);
            const checkbox = document.querySelector(`#keyDropdown input[value="${key}"]`);
            if (checkbox) checkbox.checked = false;
            renderSelectedKeys();
        };
    });
}

async function submitUpload() {
    const now = Date.now();
    const canUpload = await canPerformAction(ACTIONS.UPLOAD_TRACK, true);
    if (!canUpload) return;
    if (now - lastUploadTime < UPLOAD_COOLDOWN) {
        showToast('Veuillez patienter avant de publier à nouveau', 'warning');
        return;
    }
    lastUploadTime = now;

    const title = document.getElementById('trackTitle').value.trim();
    const audioFile = document.getElementById('audioFile').files[0];
    const coverFile = document.getElementById('coverFile').files[0];
    const licenseFile = document.getElementById('licenseFile').files[0];
    const bpm = document.getElementById('bpm').value;
    const key = selectedKeys.join(', ') || '---';
    const description = document.getElementById('description').value.trim();
    const allowDownload = document.getElementById('allowDownload').checked;

    // Validations
    const titleCheck = validateTrackTitle(title);
    if (!titleCheck.valid) { showToast(titleCheck.error, 'error'); return; }
    if (!audioFile) { showToast('Veuillez sélectionner un fichier audio', 'error'); return; }
    if (audioFile.size > 10 * 1024 * 1024) { showToast('Le fichier audio ne doit pas dépasser 10 Mo', 'error'); return; }
    const tagsCheck = validateTags(currentTags);
    if (!tagsCheck.valid) { showToast(tagsCheck.error, 'error'); return; }
    const bpmCheck = validateBpm(bpm);
    if (!bpmCheck.valid) { showToast(bpmCheck.error, 'error'); return; }
    const descCheck = validateDescription(description);
    if (!descCheck.valid) { showToast(descCheck.error, 'error'); return; }

    try {
        const trackInfo = {
            title, tags: currentTags.length ? [...currentTags] : ['Experimental'],
            bpm: bpm || '---', key, description: description || 'Production MC Djamal', allowDownload
        };
        await addTrack(trackInfo, audioFile, coverFile, licenseFile);
        showToast('✅ Morceau publié avec succès !', 'success');
        // Reset form
        document.getElementById('trackTitle').value = '';
        document.getElementById('audioFile').value = '';
        document.getElementById('coverFile').value = '';
        document.getElementById('licenseFile').value = '';
        document.getElementById('bpm').value = '';
        document.getElementById('description').value = '';
        document.getElementById('allowDownload').checked = false;
        selectedKeys = [];
        document.querySelectorAll('#keyDropdown input').forEach(cb => cb.checked = false);
        renderSelectedKeys();
        currentTags = [];
        renderTags();
        await getAllTracks(true);
        navigateTo('my-tracks');
            await incrementActionCount(ACTIONS.UPLOAD_TRACK);

    } catch (error) {
        console.error(error);
        showToast('Erreur lors de l\'upload: ' + error.message, 'error');
    }
}

function escapeHtml(str) { if (!str) return ''; return str.replace(/[&<>]/g, m => m === '&' ? '&amp;' : m === '<' ? '&lt;' : '&gt;'); }
function showLoginModal() { const modal = document.getElementById('loginModal'); if (modal) modal.style.display = 'block'; }

export async function loadPage(containerId) { await renderUploadPage(containerId); }