// ==================== PAGE PROFIL UTILISATEUR ====================
import { getCurrentUser, updateUser, isProducer, updateCurrentUser } from '../services/auth.js';
import { getAllTracks } from '../models/track.js';
import { renderMinimalTracks } from '../components/card-minimal.js';
import { showToast, escapeHtml } from '../core/utils.js';
import { apiUpdateUserAvatar } from '../services/api.js';
import { compressImage } from '../utils/image-compressor.js';

let isEditMode = false;

export async function renderProfilePage(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const currentUser = getCurrentUser();
    
    if (!currentUser) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-user-circle"></i>
                <p>Connectez-vous pour voir votre profil</p>
                <button class="auth-btn" id="loginRedirectBtn">Se connecter</button>
            </div>
        `;
        const loginBtn = document.getElementById('loginRedirectBtn');
        if (loginBtn) loginBtn.onclick = () => showLoginModal();
        return;
    }
    
    isEditMode = false;
    await displayProfile(container, currentUser, false);
}

async function displayProfile(container, user, editMode = false) {
    const avatarUrl = user.avatar_url ? `http://localhost:3001${user.avatar_url}` : null;
    const avatarHtml = avatarUrl 
        ? `<img src="${avatarUrl}" alt="Avatar">`
        : `<i class="fas fa-user"></i>`;
    
    const socialLinks = user.socialLinks || {
        facebook: '', instagram: '', youtube: '', soundcloud: '', website: '', email: user.email || ''
    };
    
    const allTracks = await getAllTracks();
    const myTracks = allTracks.filter(t => t.producer_id === user.id);
    
    container.innerHTML = `
        <div class="profile-container">
            <div class="profile-header">
                <div class="profile-avatar-wrapper">
                    <div class="profile-avatar" id="profileAvatar">
                        ${avatarHtml}
                    </div>
                    ${!editMode ? `<button class="change-avatar-btn" id="changeAvatarBtn" title="Changer d'avatar"><i class="fas fa-camera"></i></button>` : ''}
                </div>
                <h1 class="profile-name">${escapeHtml(user.username)}</h1>
                <p class="profile-role">${user.role === 'producer' ? '🎧 Producteur' : '🎵 Membre'}</p>
                <p class="profile-bio" id="userBio">${escapeHtml(user.bio || 'Aucune bio pour le moment')}</p>
                
                <div class="profile-actions">
                    <button class="edit-profile-btn" id="editProfileBtn">
                        <i class="fas fa-edit"></i> ${editMode ? 'Annuler' : 'Modifier le profil'}
                    </button>
                </div>
            </div>
            
            <div class="social-section" id="socialSection">
                <h3><i class="fas fa-share-alt"></i> Réseaux sociaux</h3>
                <div class="social-grid" id="socialLinksContainer">
                    ${renderSocialLinks(socialLinks, editMode)}
                </div>
                ${editMode ? '<button id="saveSocialBtn" class="save-social-btn"><i class="fas fa-save"></i> Enregistrer</button>' : ''}
            </div>
            
            ${user.role === 'producer' ? `
                <div class="profile-tracks-section">
                    <h2 class="section-title"><i class="fas fa-music"></i> Mes productions (${myTracks.length})</h2>
                    <div class="tracks-grid" id="profileTracksGrid"></div>
                </div>
            ` : ''}
        </div>
    `;
    
    const changeAvatarBtn = document.getElementById('changeAvatarBtn');
    if (changeAvatarBtn) {
        changeAvatarBtn.onclick = () => openAvatarModal();
    }
    
    const editBtn = document.getElementById('editProfileBtn');
    if (editBtn) {
        editBtn.onclick = async () => {
            if (editMode) {
                await displayProfile(container, user, false);
            } else {
                await displayProfile(container, user, true);
            }
        };
    }
    
    if (editMode) {
        const bioElement = document.getElementById('userBio');
        if (bioElement) {
            bioElement.contentEditable = 'true';
            bioElement.style.cursor = 'text';
            bioElement.style.backgroundColor = 'rgba(0, 242, 254, 0.1)';
            bioElement.style.padding = '0.5rem';
            bioElement.style.borderRadius = '12px';
        }
        
        const saveBtn = document.getElementById('saveSocialBtn');
        if (saveBtn) {
            saveBtn.onclick = async () => {
                const newBio = bioElement ? bioElement.textContent.trim() : user.bio;
                const newSocialLinks = {
                    facebook: document.getElementById('socialFacebook')?.value || '',
                    instagram: document.getElementById('socialInstagram')?.value || '',
                    youtube: document.getElementById('socialYoutube')?.value || '',
                    soundcloud: document.getElementById('socialSoundcloud')?.value || '',
                    website: document.getElementById('socialWebsite')?.value || '',
                    email: document.getElementById('socialEmail')?.value || user.email || ''
                };
                
                await updateUser(user.id, { 
                    bio: newBio,
                    socialLinks: newSocialLinks 
                });
                
                user.bio = newBio;
                user.socialLinks = newSocialLinks;
                
                showToast('Profil mis à jour !', 'success');
                await displayProfile(container, user, false);
            };
        }
    }
    
    if (user.role === 'producer' && myTracks.length > 0) {
        const gridContainer = document.getElementById('profileTracksGrid');
        if (gridContainer) {
            gridContainer.innerHTML = '';
            await renderMinimalTracks(myTracks, 'profileTracksGrid', false);
        }
    }
}

// Fonction pour générer les URLs des réseaux sociaux
function getSocialUrl(platform, identifier) {
    if (!identifier) return null;
    
    // Nettoyer l'identifiant (enlever les @, espaces, etc.)
    const cleanId = identifier.trim().replace(/^@/, '');
    
    switch (platform) {
        case 'facebook':
            return `https://www.facebook.com/${cleanId}`;
        case 'instagram':
            return `https://instagram.com/${cleanId}`;
        case 'youtube':
            // Si c'est une URL complète, la garder
            if (cleanId.includes('youtube.com') || cleanId.includes('youtu.be')) {
                return cleanId;
            }
            return `https://youtube.com/@${cleanId}`;
        case 'soundcloud':
            if (cleanId.includes('soundcloud.com')) {
                return cleanId;
            }
            return `https://soundcloud.com/${cleanId}`;
        case 'website':
            if (!cleanId.startsWith('http')) {
                return `https://${cleanId}`;
            }
            return cleanId;
        case 'email':
            return `mailto:${cleanId}`;
        default:
            return null;
    }
}

function renderSocialLinks(socialLinks, editMode) {
    if (editMode) {
        // Mode édition : champs de saisie
        return `
            <div class="social-input">
                <i class="fab fa-facebook"></i>
                <input type="text" id="socialFacebook" placeholder="Facebook (pseudo ou URL)" value="${escapeHtml(socialLinks.facebook || '')}">
            </div>
            <div class="social-input">
                <i class="fab fa-instagram"></i>
                <input type="text" id="socialInstagram" placeholder="Instagram (pseudo ou URL)" value="${escapeHtml(socialLinks.instagram || '')}">
            </div>
            <div class="social-input">
                <i class="fab fa-youtube"></i>
                <input type="text" id="socialYoutube" placeholder="YouTube (pseudo ou URL)" value="${escapeHtml(socialLinks.youtube || '')}">
            </div>
            <div class="social-input">
                <i class="fab fa-soundcloud"></i>
                <input type="text" id="socialSoundcloud" placeholder="SoundCloud (pseudo ou URL)" value="${escapeHtml(socialLinks.soundcloud || '')}">
            </div>
            <div class="social-input">
                <i class="fas fa-globe"></i>
                <input type="text" id="socialWebsite" placeholder="Site web (URL)" value="${escapeHtml(socialLinks.website || '')}">
            </div>
            <div class="social-input">
                <i class="fas fa-envelope"></i>
                <input type="email" id="socialEmail" placeholder="Email" value="${escapeHtml(socialLinks.email || '')}">
            </div>
        `;
    } else {
        // Mode lecture : liens cliquables
        const links = [];
        
        if (socialLinks.facebook) {
            const url = getSocialUrl('facebook', socialLinks.facebook);
            links.push(`<a href="${url}" target="_blank" rel="noopener noreferrer" class="social-link"><i class="fab fa-facebook"></i> Facebook</a>`);
        }
        if (socialLinks.instagram) {
            const url = getSocialUrl('instagram', socialLinks.instagram);
            links.push(`<a href="${url}" target="_blank" rel="noopener noreferrer" class="social-link"><i class="fab fa-instagram"></i> Instagram</a>`);
        }
        if (socialLinks.youtube) {
            const url = getSocialUrl('youtube', socialLinks.youtube);
            links.push(`<a href="${url}" target="_blank" rel="noopener noreferrer" class="social-link"><i class="fab fa-youtube"></i> YouTube</a>`);
        }
        if (socialLinks.soundcloud) {
            const url = getSocialUrl('soundcloud', socialLinks.soundcloud);
            links.push(`<a href="${url}" target="_blank" rel="noopener noreferrer" class="social-link"><i class="fab fa-soundcloud"></i> SoundCloud</a>`);
        }
        if (socialLinks.website) {
            const url = getSocialUrl('website', socialLinks.website);
            links.push(`<a href="${url}" target="_blank" rel="noopener noreferrer" class="social-link"><i class="fas fa-globe"></i> Site web</a>`);
        }
        if (socialLinks.email) {
            const url = getSocialUrl('email', socialLinks.email);
            links.push(`<a href="${url}" class="social-link"><i class="fas fa-envelope"></i> Email</a>`);
        }
        
        if (links.length === 0) {
            return '<div class="empty-social">Aucun réseau social renseigné</div>';
        }
        return `<div class="social-links-display">${links.join('')}</div>`;
    }
}

function openAvatarModal() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/jpeg,image/png,image/webp';
    input.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        if (!file.type.startsWith('image/')) {
            showToast('Format non supporté', 'error');
            return;
        }
        
        if (file.size > 5 * 1024 * 1024) {
            showToast('L\'image ne doit pas dépasser 5 Mo', 'error');
            return;
        }
        
        showToast('Compression de l\'image...', 'info');
        
        try {
            const compressedFile = await compressImage(file, 200, 200, 0.7);
            const currentUser = getCurrentUser();
            if (!currentUser) return;
            
            const formData = new FormData();
            formData.append('avatar', compressedFile);
            
            showToast('Upload en cours...', 'info');
            const result = await apiUpdateUserAvatar(currentUser.id, formData);
            
            if (result.user) {
                updateCurrentUser(result.user);
                showToast('Avatar mis à jour !', 'success');
                await renderProfilePage('pageContent');
                const { updateSidebarUI } = await import('../ui/sidebar.js');
                updateSidebarUI();
            }
        } catch (error) {
            console.error('Erreur upload avatar:', error);
            showToast('Erreur lors de l\'upload', 'error');
        }
    };
    input.click();
}

function showLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) modal.style.display = 'block';
}