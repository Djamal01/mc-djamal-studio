// ==================== PAGE STATISTIQUES ====================
import { getAllTracks } from '../models/track.js';
import { renderMinimalTracks } from '../components/card-minimal.js';
import { getCurrentUser, isProducer } from '../services/auth.js';
import { getRatingsByTrack } from '../models/rating.js';
import { getCommentsByTrack } from '../models/comment.js';
import { navigateTo } from '../ui/navigation.js';

export async function renderStatsPage(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const currentUser = getCurrentUser();
    
    if (!currentUser || !isProducer()) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-chart-line"></i>
                <p>Accès réservé aux producteurs</p>
                <button class="auth-btn" id="loginRedirectBtn">Se connecter</button>
            </div>
        `;
        const loginBtn = document.getElementById('loginRedirectBtn');
        if (loginBtn) loginBtn.onclick = () => showLoginModal();
        return;
    }
    
    container.innerHTML = '<div class="loading-container"><div class="loading-spinner"></div><p>Chargement des statistiques...</p></div>';
    
    try {
        // Récupérer tous les morceaux
        const allTracks = await getAllTracks();
        
        // Filtrer les morceaux du producteur connecté
        const myTracks = allTracks.filter(track => track.producer_id === currentUser.id);
        
        // Calculer les statistiques
        let totalPlays = 0;
        let totalRatings = 0;
        let totalRatingSum = 0;
        let totalComments = 0;
        
        for (const track of myTracks) {
            totalPlays += track.plays || 0;
            
            const ratings = await getRatingsByTrack(track.id);
            totalRatings += ratings.length;
            totalRatingSum += ratings.reduce((sum, r) => sum + r.value, 0);
            
            const comments = await getCommentsByTrack(track.id);
            totalComments += comments.length;
        }
        
        const avgRating = totalRatings > 0 ? (totalRatingSum / totalRatings).toFixed(1) : 0;
        
        if (myTracks.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-chart-line"></i>
                    <p>Aucune statistique disponible</p>
                    <button class="auth-btn" id="goToUploadBtn">Distribuer un morceau</button>
                </div>
            `;
            const uploadBtn = document.getElementById('goToUploadBtn');
            if (uploadBtn) uploadBtn.onclick = () => navigateTo('upload');
            return;
        }
        
        container.innerHTML = `
            <h2 class="section-title"><i class="fas fa-chart-line"></i> Mes performances</h2>
            
            <div class="stats-dashboard">
                <div class="stat-card">
                    <i class="fas fa-music"></i>
                    <div class="stat-value">${myTracks.length}</div>
                    <div class="stat-label">Morceaux publiés</div>
                </div>
                <div class="stat-card">
                    <i class="fas fa-play-circle"></i>
                    <div class="stat-value">${totalPlays}</div>
                    <div class="stat-label">Écoutes totales</div>
                </div>
                <div class="stat-card">
                    <i class="fas fa-star"></i>
                    <div class="stat-value">${avgRating}</div>
                    <div class="stat-label">Note moyenne /5</div>
                </div>
                <div class="stat-card">
                    <i class="fas fa-comment"></i>
                    <div class="stat-value">${totalComments}</div>
                    <div class="stat-label">Commentaires reçus</div>
                </div>
            </div>
            
            <div class="top-tracks-section">
                <h3 class="section-title"><i class="fas fa-fire"></i> Mes morceaux (${myTracks.length})</h3>
                <div class="tracks-grid" id="statsTracksGrid"></div>
            </div>
        `;
        
        // Afficher les morceaux avec renderMinimalTracks
        await renderMinimalTracks(myTracks, 'statsTracksGrid', false);
        
    } catch (error) {
        console.error('Erreur chargement stats:', error);
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Erreur lors du chargement des statistiques</p>
                <button class="auth-btn" onclick="location.reload()">Réessayer</button>
            </div>
        `;
    }
}

function showLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) modal.style.display = 'block';
}

export async function loadPage(containerId) {
    await renderStatsPage(containerId);
}