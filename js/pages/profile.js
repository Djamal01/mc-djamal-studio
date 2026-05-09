// ==================== PAGE PROFIL UTILISATEUR ====================
import { getCurrentUser, updateUser, isProducer, updateCurrentUser } from '../services/auth.js';
import { getAllTracks } from '../models/track.js';
import { renderMinimalTracks } from '../components/card-minimal.js';
import { showToast, escapeHtml } from '../core/utils.js';
import { apiUpdateUserAvatar } from '../services/api.js';
import { compressImage } from '../utils/image-compressor.js';
import { validateBio, validateSocialLink } from '../core/validation.js';
import { getUserLimitsForDisplay, USER_STATUS } from '../services/limits.js';

let isEditMode = false;

function getSocialUrl(platform, identifier) {
    if (!identifier) return null;
    const cleanId = identifier.trim().replace(/^@/, '');
    switch (platform) {
        case 'facebook': return `https://facebook.com/${cleanId}`;
        case 'instagram': return `https://instagram.com/${cleanId}`;
        case 'youtube': return cleanId.includes('youtube.com') ? cleanId : `https://youtube.com/@${cleanId}`;
        case 'soundcloud': return cleanId.includes('soundcloud.com') ? cleanId : `https://soundcloud.com/${cleanId}`;
        case 'website': return cleanId.startsWith('http') ? cleanId : `https://${cleanId}`;
        case 'email': return `mailto:${cleanId}`;
        default: return null;
    }
}

function renderSocialLinks(socialLinks, editMode) {
    if (editMode) {
        return `
            <div class="social-input"><i class="fab fa-facebook"></i><input type="text" id="socialFacebook" maxlength="100" placeholder="Facebook (pseudo ou URL)" value="${escapeHtml(socialLinks.facebook || '')}"></div>
            <div class="social-input"><i class="fab fa-instagram"></i><input type="text" id="socialInstagram" maxlength="100" placeholder="Instagram (pseudo ou URL)" value="${escapeHtml(socialLinks.instagram || '')}"></div>
            <div class="social-input"><i class="fab fa-youtube"></i><input type="text" id="socialYoutube" maxlength="100" placeholder="YouTube (pseudo ou URL)" value="${escapeHtml(socialLinks.youtube || '')}"></div>
            <div class="social-input"><i class="fab fa-soundcloud"></i><input type="text" id="socialSoundcloud" maxlength="100" placeholder="SoundCloud (pseudo ou URL)" value="${escapeHtml(socialLinks.soundcloud || '')}"></div>
            <div class="social-input"><i class="fas fa-globe"></i><input type="text" id="socialWebsite" maxlength="100" placeholder="Site web (URL)" value="${escapeHtml(socialLinks.website || '')}"></div>
            <div class="social-input"><i class="fas fa-envelope"></i><input type="email" id="socialEmail" maxlength="100" placeholder="Email" value="${escapeHtml(socialLinks.email || '')}"></div>
        `;
    } else {
        const links = [];
        if (socialLinks.facebook) links.push(`<a href="${getSocialUrl('facebook', socialLinks.facebook)}" target="_blank" class="social-link"><i class="fab fa-facebook"></i> <span>${escapeHtml(socialLinks.facebook)}</span></a>`);
        if (socialLinks.instagram) links.push(`<a href="${getSocialUrl('instagram', socialLinks.instagram)}" target="_blank" class="social-link"><i class="fab fa-instagram"></i> <span>${escapeHtml(socialLinks.instagram)}</span></a>`);
        if (socialLinks.youtube) links.push(`<a href="${getSocialUrl('youtube', socialLinks.youtube)}" target="_blank" class="social-link"><i class="fab fa-youtube"></i> <span>${escapeHtml(socialLinks.youtube)}</span></a>`);
        if (socialLinks.soundcloud) links.push(`<a href="${getSocialUrl('soundcloud', socialLinks.soundcloud)}" target="_blank" class="social-link"><i class="fab fa-soundcloud"></i> <span>${escapeHtml(socialLinks.soundcloud)}</span></a>`);
        if (socialLinks.website) links.push(`<a href="${getSocialUrl('website', socialLinks.website)}" target="_blank" class="social-link"><i class="fas fa-globe"></i> <span>${escapeHtml(socialLinks.website)}</span></a>`);
        if (socialLinks.email) links.push(`<a href="${getSocialUrl('email', socialLinks.email)}" class="social-link"><i class="fas fa-envelope"></i> <span>${escapeHtml(socialLinks.email)}</span></a>`);
        if (links.length === 0) return '<div class="empty-social" style="text-align:center; color:var(--text-secondary); padding:1rem;">Aucun réseau social renseigné</div>';
        return `<div class="social-links-display">${links.join('')}</div>`;
    }
}

async function displayProfile(container, user, editMode = false) {
    const avatarUrl = user.avatar_url ? `http://localhost:3001${user.avatar_url}` : null;
    const avatarHtml = avatarUrl ? `<img src="${avatarUrl}" alt="Avatar">` : `<i class="fas fa-user"></i>`;
    const socialLinks = user.socialLinks || { facebook: '', instagram: '', youtube: '', soundcloud: '', website: '', email: user.email || '' };
    const allTracks = await getAllTracks();
    const myTracks = allTracks.filter(t => t.producer_id === user.id);
    
    const limits = getUserLimitsForDisplay(user.account_status || 'free');
    let monthlyCount = 0;
    let lifetimeCount = 0;
    let limitsHtml = '';

    if (user.role === 'producer') {
        try {
            const token = localStorage.getItem('token');
            const monthlyRes = await fetch(`http://localhost:3001/api/users/${user.id}/stats/uploads/monthly`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const monthlyData = await monthlyRes.json();
            monthlyCount = monthlyData.count || 0;
            
            const lifetimeRes = await fetch(`http://localhost:3001/api/users/${user.id}/stats/uploads/lifetime`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const lifetimeData = await lifetimeRes.json();
            lifetimeCount = lifetimeData.count || 0;
        } catch(e) {
            console.error('Erreur chargement stats:', e);
        }

        const monthlyLimit = limits.uploadsPerMonth;
        const lifetimeLimit = limits.uploadsLifetime;
        const monthlyRemaining = monthlyLimit === 'Illimité' ? 'Illimité' : monthlyLimit - monthlyCount;
        const lifetimeRemaining = lifetimeLimit === 'Illimité' ? 'Illimité' : lifetimeLimit - lifetimeCount;
        
        limitsHtml = `
            <div class="profile-limits" style="margin-top: 1rem; padding: 1rem; background: rgba(0,0,0,0.05); border-radius: 12px;">
                <h4 style="margin-bottom: 0.5rem; font-size: 0.85rem;"><i class="fas fa-chart-line"></i> Mes limites</h4>
                <div style="display: flex; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; font-size: 0.75rem;">
                    <span><strong>Statut :</strong> ${limits.statusIcon} ${limits.statusName}</span>
                    <span><strong>Uploads ce mois :</strong> ${monthlyCount}/${monthlyLimit}</span>
                    <span><strong>Uploads restants :</strong> ${monthlyRemaining}</span>
                    <span><strong>Total uploads :</strong> ${lifetimeCount}/${lifetimeLimit}</span>
                    <span><strong>Uploads restants à vie :</strong> ${lifetimeRemaining}</span>
                </div>
            </div>
        `;
    }
    
    container.innerHTML = `
        <div class="profile-container">
            <div class="profile-header">
                <div class="profile-avatar-wrapper"><div class="profile-avatar" id="profileAvatar">${avatarHtml}</div>${!editMode ? `<button class="change-avatar-btn" id="changeAvatarBtn" title="Changer d'avatar"><i class="fas fa-camera"></i></button>` : ''}</div>
                <h1 class="profile-name">${escapeHtml(user.username)}</h1>
                <p class="profile-role">${user.role === 'producer' ? '🎧 Producteur' : '🎵 Membre'}</p>
                ${limitsHtml}
                <p class="profile-bio" id="userBio" ${editMode ? 'contenteditable="true"' : ''}>${escapeHtml(user.bio || 'Aucune bio pour le moment')}</p>
                <div class="profile-actions"><button class="edit-profile-btn" id="editProfileBtn"><i class="fas fa-edit"></i> ${editMode ? 'Annuler' : 'Modifier le profil'}</button></div>
            </div>
            <div class="social-section" id="socialSection"><h3><i class="fas fa-share-alt"></i> Réseaux sociaux</h3><div class="social-grid" id="socialLinksContainer">${renderSocialLinks(socialLinks, editMode)}</div>${editMode ? '<button id="saveSocialBtn" class="save-social-btn"><i class="fas fa-save"></i> Enregistrer</button>' : ''}</div>
            ${user.role === 'producer' ? `<div class="profile-tracks-section"><h2 class="section-title"><i class="fas fa-music"></i> Mes productions (${myTracks.length})</h2><div class="tracks-grid" id="profileTracksGrid"></div></div>` : ''}
        </div>
    `;
    
    const changeAvatarBtn = document.getElementById('changeAvatarBtn');
    if (changeAvatarBtn) changeAvatarBtn.onclick = () => openAvatarModal();
    const editBtn = document.getElementById('editProfileBtn');
    if (editBtn) editBtn.onclick = async () => { if (editMode) await displayProfile(container, user, false); else await displayProfile(container, user, true); };
    
    if (editMode) {
        const bioElement = document.getElementById('userBio');
        if (bioElement) {
            bioElement.contentEditable = 'true';
            bioElement.style.cssText = 'cursor:text; background:rgba(0,242,254,0.1); padding:0.5rem; border-radius:12px;';
        }
        const saveBtn = document.getElementById('saveSocialBtn');
        if (saveBtn) {
            saveBtn.onclick = async () => {
                const newBio = bioElement ? bioElement.textContent.trim() : user.bio;
                const bioCheck = validateBio(newBio);
                if (!bioCheck.valid) { showToast(bioCheck.error, 'error'); return; }
                const newSocialLinks = {
                    facebook: document.getElementById('socialFacebook')?.value.trim() || '',
                    instagram: document.getElementById('socialInstagram')?.value.trim() || '',
                    youtube: document.getElementById('socialYoutube')?.value.trim() || '',
                    soundcloud: document.getElementById('socialSoundcloud')?.value.trim() || '',
                    website: document.getElementById('socialWebsite')?.value.trim() || '',
                    email: document.getElementById('socialEmail')?.value.trim() || user.email || ''
                };
                for (const [key, val] of Object.entries(newSocialLinks)) {
                    const linkCheck = validateSocialLink(val);
                    if (!linkCheck.valid) { showToast(`Erreur pour ${key}: ${linkCheck.error}`, 'error'); return; }
                }
                await updateUser(user.id, { bio: newBio, socialLinks: newSocialLinks });
                user.bio = newBio;
                user.socialLinks = newSocialLinks;
                showToast('Profil mis à jour !', 'success');
                await displayProfile(container, user, false);
            };
        }
    }
    
    if (user.role === 'producer' && myTracks.length > 0) {
        const grid = document.getElementById('profileTracksGrid');
        if (grid) await renderMinimalTracks(myTracks, 'profileTracksGrid', false);
    }
}

export async function renderProfilePage(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const currentUser = getCurrentUser();
    if (!currentUser) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-user-circle"></i><p>Connectez-vous pour voir votre profil</p><button class="auth-btn" id="loginRedirectBtn">Se connecter</button></div>`;
        const loginBtn = document.getElementById('loginRedirectBtn');
        if (loginBtn) loginBtn.onclick = () => showLoginModal();
        return;
    }
    isEditMode = false;
    await displayProfile(container, currentUser, false);
}

function openAvatarModal() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/jpeg,image/png,image/webp';
    input.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) { showToast('Format non supporté', 'error'); return; }
        if (file.size > 5 * 1024 * 1024) { showToast('L\'image ne doit pas dépasser 5 Mo', 'error'); return; }
        showToast('Compression...', 'info');
        try {
            const compressed = await compressImage(file, 200, 200, 0.7);
            const currentUser = getCurrentUser();
            if (!currentUser) return;
            const formData = new FormData();
            formData.append('avatar', compressed);
            const result = await apiUpdateUserAvatar(currentUser.id, formData);
            if (result.user) {
                updateCurrentUser(result.user);
                showToast('Avatar mis à jour !', 'success');
                await renderProfilePage('pageContent');
                const { updateSidebarUI } = await import('../ui/sidebar.js');
                updateSidebarUI();
            }
        } catch (err) { console.error(err); showToast('Erreur upload', 'error'); }
    };
    input.click();
}

function showLoginModal() { const modal = document.getElementById('loginModal'); if (modal) modal.style.display = 'block'; }

export async function loadPage(containerId) { await renderProfilePage(containerId); }