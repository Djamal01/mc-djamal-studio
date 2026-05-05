// ==================== PAGE MES PRODUCTIONS ====================
import { getAllTracks } from '../models/track.js';
import { renderMinimalTracks, clearMinimalCardCache } from '../components/card-minimal.js';
import { getCurrentUser, isProducer } from '../services/auth.js';
import { showToast } from '../core/utils.js';
import { navigateTo } from '../ui/navigation.js';

export async function renderMyTracksPage(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const currentUser = getCurrentUser();
    
    if (!currentUser || !isProducer()) {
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
    
    container.innerHTML = '<div class="loading-container"><div class="loading-spinner"></div><p>Chargement...</p></div>';
    
    const allTracks = await getAllTracks();
    const myTracks = allTracks.filter(t => t.producer_id === currentUser.id);
    
    if (myTracks.length === 0) {
        container.innerHTML = `
            <h2 class="section-title"><i class="fas fa-music"></i> Mes productions (0)</h2>
            <div class="empty-state">
                <i class="fas fa-cloud-upload-alt"></i>
                <p>Vous n'avez pas encore publié de morceau</p>
                <button class="upload-redirect-btn" id="goToUploadBtn">Distribuer un morceau</button>
            </div>
        `;
        const uploadBtn = document.getElementById('goToUploadBtn');
        if (uploadBtn && navigateTo) {
            uploadBtn.onclick = () => navigateTo('upload');
        }
        return;
    }
    
    container.innerHTML = `
        <h2 class="section-title"><i class="fas fa-music"></i> Mes productions (${myTracks.length})</h2>
        <div class="tracks-grid" id="myTracksGrid"></div>
    `;
    
    await renderMinimalTracks(myTracks, 'myTracksGrid', true, () => {
        renderMyTracksPage(containerId);
    });
}

function showLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) modal.style.display = 'block';
}

export async function loadPage(containerId) {
    await renderMyTracksPage(containerId);
}