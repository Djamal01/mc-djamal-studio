// ==================== PAGE UPLOAD (DISTRIBUER) ====================
import { getCurrentUser, isProducer } from '../services/auth.js';
import { addTrack, getAllTracks } from '../models/track.js';
import { showToast } from '../core/utils.js';
import { navigateTo } from '../ui/navigation.js';

let currentTags = [];
let selectedKeys = [];

export async function renderUploadPage(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    if (!getCurrentUser() || !isProducer()) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-lock"></i>
                <p>Accès réservé aux producteurs</p>
                <button class="auth-btn" id="loginRedirectBtn">Se connecter</button>
            </div>
        `;
        const loginBtn = document.getElementById('loginRedirectBtn');
        if (loginBtn) loginBtn.onclick = () => showLoginModal();
        return;
    }
    
    currentTags = [];
    selectedKeys = [];
    
    container.innerHTML = `
        <div class="upload-section">
            <h3><i class="fas fa-cloud-upload-alt"></i> Distribuer un nouveau morceau</h3>
            
            <div class="form-group">
                <label>Titre du morceau *</label>
                <input type="text" id="trackTitle" placeholder="Ex: Midnight Vibes">
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label>Fichier audio * (MP3, WAV, OGG)</label>
                    <input type="file" id="audioFile" accept="audio/mpeg,audio/wav,audio/ogg">
                    <small>Max 10 Mo</small>
                </div>
                <div class="form-group">
                    <label>Cover (optionnel)</label>
                    <input type="file" id="coverFile" accept="image/jpeg,image/png,image/webp">
                </div>
            </div>
            
            <div class="form-group">
                <label>License / Copyright (optionnel)</label>
                <input type="file" id="licenseFile" accept=".pdf,.doc,.docx,.txt">
                <small>Max 250 Ko</small>
            </div>
            
            <div class="form-group">
                <label>Tags</label>
                <div class="tag-input-group">
                    <input type="text" id="tagInput" placeholder="Ex: Trap, Lo-Fi, Electro">
                    <button type="button" id="addTagBtn" class="btn-secondary">+ Ajouter</button>
                </div>
                <div id="tagsContainer" class="tags-list"></div>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label>BPM</label>
                    <input type="number" id="bpm" placeholder="128" min="0" max="200">
                </div>
                <div class="form-group">
                    <label>Tonalité</label>
                    <div class="key-selector">
                        <button type="button" id="keySelectBtn" class="key-select-btn">Sélectionner</button>
                        <div id="keyDropdown" class="key-dropdown">
                            <label><input type="checkbox" value="C"> C (Do majeur)</label>
                            <label><input type="checkbox" value="Cm"> Cm (Do mineur)</label>
                            <label><input type="checkbox" value="C#"> C# (Do# majeur)</label>
                            <label><input type="checkbox" value="C#m"> C#m (Do# mineur)</label>
                            <label><input type="checkbox" value="D"> D (Ré majeur)</label>
                            <label><input type="checkbox" value="Dm"> Dm (Ré mineur)</label>
                            <label><input type="checkbox" value="D#"> D# (Ré# majeur)</label>
                            <label><input type="checkbox" value="D#m"> D#m (Ré# mineur)</label>
                            <label><input type="checkbox" value="E"> E (Mi majeur)</label>
                            <label><input type="checkbox" value="Em"> Em (Mi mineur)</label>
                            <label><input type="checkbox" value="F"> F (Fa majeur)</label>
                            <label><input type="checkbox" value="Fm"> Fm (Fa mineur)</label>
                            <label><input type="checkbox" value="F#"> F# (Fa# majeur)</label>
                            <label><input type="checkbox" value="F#m"> F#m (Fa# mineur)</label>
                            <label><input type="checkbox" value="G"> G (Sol majeur)</label>
                            <label><input type="checkbox" value="Gm"> Gm (Sol mineur)</label>
                            <label><input type="checkbox" value="G#"> G# (Sol# majeur)</label>
                            <label><input type="checkbox" value="G#m"> G#m (Sol# mineur)</label>
                            <label><input type="checkbox" value="A"> A (La majeur)</label>
                            <label><input type="checkbox" value="Am"> Am (La mineur)</label>
                            <label><input type="checkbox" value="A#"> A# (La# majeur)</label>
                            <label><input type="checkbox" value="A#m"> A#m (La# mineur)</label>
                            <label><input type="checkbox" value="B"> B (Si majeur)</label>
                            <label><input type="checkbox" value="Bm"> Bm (Si mineur)</label>
                        </div>
                        <div id="selectedKeysContainer" class="selected-keys"></div>
                    </div>
                </div>
            </div>
            
            <div class="form-group">
                <label>Description</label>
                <textarea id="description" rows="3" placeholder="Description, crédits, featuring..."></textarea>
            </div>
            
            <div class="form-group checkbox">
                <label>
                    <input type="checkbox" id="allowDownload">
                    Autoriser le téléchargement (pour les membres)
                </label>
            </div>
            
            <button id="uploadBtn" class="btn-primary">Publier le morceau</button>
        </div>
    `;
    
    setupEvents();
}

function setupEvents() {
    // Tags
    const addTagBtn = document.getElementById('addTagBtn');
    const tagInput = document.getElementById('tagInput');
    
    if (addTagBtn) {
        addTagBtn.onclick = () => {
            const tag = tagInput.value.trim().toLowerCase();
            if (tag && !currentTags.includes(tag)) {
                currentTags.push(tag);
                renderTags();
                tagInput.value = '';
            }
        };
    }
    
    if (tagInput) {
        tagInput.onkeypress = (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                addTagBtn.click();
            }
        };
    }
    
    // Key selector
    setupKeySelector();
    
    // Upload
    const uploadBtn = document.getElementById('uploadBtn');
    if (uploadBtn) uploadBtn.onclick = submitUpload;
    
    renderTags();
}

function setupKeySelector() {
    const selectBtn = document.getElementById('keySelectBtn');
    const dropdown = document.getElementById('keyDropdown');
    
    if (!selectBtn || !dropdown) return;
    
    selectBtn.onclick = (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('show');
    };
    
    document.addEventListener('click', (e) => {
        if (!selectBtn.contains(e.target) && !dropdown.contains(e.target)) {
            dropdown.classList.remove('show');
        }
    });
    
    const checkboxes = dropdown.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(cb => {
        cb.onchange = () => {
            if (cb.checked) {
                if (!selectedKeys.includes(cb.value)) {
                    selectedKeys.push(cb.value);
                }
            } else {
                selectedKeys = selectedKeys.filter(k => k !== cb.value);
            }
            renderSelectedKeys();
        };
    });
    
    renderSelectedKeys();
}

function renderTags() {
    const container = document.getElementById('tagsContainer');
    if (!container) return;
    
    if (currentTags.length === 0) {
        container.innerHTML = '<div class="tags-placeholder">Aucun tag</div>';
        return;
    }
    
    container.innerHTML = currentTags.map(tag => `
        <span class="tag-chip">
            ${escapeHtml(tag)}
            <button type="button" class="remove-tag" data-tag="${escapeHtml(tag)}">×</button>
        </span>
    `).join('');
    
    document.querySelectorAll('.remove-tag').forEach(btn => {
        btn.onclick = () => {
            const tag = btn.dataset.tag;
            currentTags = currentTags.filter(t => t !== tag);
            renderTags();
        };
    });
}

function renderSelectedKeys() {
    const container = document.getElementById('selectedKeysContainer');
    if (!container) return;
    
    if (selectedKeys.length === 0) {
        container.innerHTML = '';
        return;
    }
    
    container.innerHTML = selectedKeys.map(key => `
        <span class="key-chip">
            ${escapeHtml(key)}
            <button type="button" class="remove-key" data-key="${escapeHtml(key)}">×</button>
        </span>
    `).join('');
    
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
    const title = document.getElementById('trackTitle').value.trim();
    const audioFile = document.getElementById('audioFile').files[0];
    const coverFile = document.getElementById('coverFile').files[0];
    const licenseFile = document.getElementById('licenseFile').files[0];
    const bpm = document.getElementById('bpm').value;
    const key = selectedKeys.join(', ') || '---';
    const description = document.getElementById('description').value.trim();
    const allowDownload = document.getElementById('allowDownload').checked;
    
    if (!title) {
        alert('Veuillez entrer un titre');
        return;
    }
    if (!audioFile) {
        alert('Veuillez sélectionner un fichier audio');
        return;
    }
    
    const MAX_AUDIO_SIZE = 10 * 1024 * 1024;
    if (audioFile.size > MAX_AUDIO_SIZE) {
        alert('Le fichier audio ne doit pas dépasser 10 Mo');
        return;
    }
    
    try {
        const trackInfo = {
            title: title,
            tags: currentTags.length ? [...currentTags] : ['Experimental'],
            bpm: bpm || '---',
            key: key,
            description: description || 'Production MC Djamal',
            allowDownload: allowDownload
        };
        
        await addTrack(trackInfo, audioFile, coverFile, licenseFile);
        
        alert('✅ Morceau publié avec succès !');
        
        // Réinitialiser
        document.getElementById('trackTitle').value = '';
        document.getElementById('audioFile').value = '';
        document.getElementById('coverFile').value = '';
        document.getElementById('licenseFile').value = '';
        document.getElementById('bpm').value = '';
        document.getElementById('description').value = '';
        document.getElementById('allowDownload').checked = false;
        
        selectedKeys = [];
        const checkboxes = document.querySelectorAll('#keyDropdown input');
        checkboxes.forEach(cb => cb.checked = false);
        renderSelectedKeys();
        
        currentTags = [];
        renderTags();
        
        await getAllTracks();
        navigateTo('my-tracks');
        
    } catch (error) {
        console.error('Erreur upload:', error);
        alert('Erreur lors de l\'upload: ' + error.message);
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

function showLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) modal.style.display = 'block';
}

export async function loadPage(containerId) {
    await renderUploadPage(containerId);
}