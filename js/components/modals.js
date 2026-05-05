// ==================== GESTIONNAIRE DE MODALES ====================
import { login, signup } from '../services/auth.js';
import { showToast } from '../core/utils.js';
import { navigateTo } from '../ui/navigation.js';

// Ouvrir une modale
export function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
    }
}

// Fermer une modale
export function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// Fermer toutes les modales
export function closeAllModals() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.style.display = 'none';
    });
}

// Initialiser toutes les modales
export function initModals() {
    // Fermeture avec la croix
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.onclick = () => {
            const modal = btn.closest('.modal');
            if (modal) closeModal(modal.id);
        };
    });
    
    // Fermeture en cliquant à l'extérieur
    window.onclick = (e) => {
        if (e.target.classList.contains('modal')) {
            closeModal(e.target.id);
        }
    };
    
    // Fermeture avec Echap
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllModals();
        }
    });
    
    // Configuration des formulaires de connexion et d'inscription
    setupAuthForms();
    
    // Configuration de la modale d'avatar
    setupAvatarModal();
}

// Configurer les formulaires d'authentification
function setupAuthForms() {
    // Formulaire de connexion
    const loginSubmitBtn = document.getElementById('loginSubmitBtn');
    if (loginSubmitBtn) {
        const newLoginBtn = loginSubmitBtn.cloneNode(true);
        loginSubmitBtn.parentNode.replaceChild(newLoginBtn, loginSubmitBtn);
        
        newLoginBtn.onclick = async () => {
            const username = document.getElementById('loginUsername').value;
            const password = document.getElementById('loginPassword').value;
            const errorEl = document.getElementById('loginError');
            
            if (!username || !password) {
                if (errorEl) errorEl.textContent = 'Veuillez remplir tous les champs';
                return;
            }
            
            const success = await login(username, password);
            if (success) {
                closeModal('loginModal');
                document.getElementById('loginUsername').value = '';
                document.getElementById('loginPassword').value = '';
                if (errorEl) errorEl.textContent = '';
                if (typeof window.updateUILoginState === 'function') {
                    window.updateUILoginState();
                }
                await navigateTo('home');
                showToast(`Bienvenue ${username} !`, 'success');
            }
        };
    }
    
    // Formulaire d'inscription
    const signupSubmitBtn = document.getElementById('signupSubmitBtn');
    if (signupSubmitBtn) {
        const newSignupBtn = signupSubmitBtn.cloneNode(true);
        signupSubmitBtn.parentNode.replaceChild(newSignupBtn, signupSubmitBtn);
        
        newSignupBtn.onclick = async (e) => {
                    e.preventDefault();  // ← IMPORTANT : empêche le rechargement
        e.stopPropagation();

            const username = document.getElementById('signupUsername').value;
            const email = document.getElementById('signupEmail').value;
            const password = document.getElementById('signupPassword').value;
            const role = document.getElementById('signupRole').value;
            const errorEl = document.getElementById('signupError');
            
            if (!username || !email || !password) {
                if (errorEl) errorEl.textContent = 'Veuillez remplir tous les champs';
                return;
            }
            
            if (!email.includes('@') || !email.includes('.')) {
                if (errorEl) errorEl.textContent = 'Email invalide';
                return;
            }
            
            if (password.length < 4) {
                if (errorEl) errorEl.textContent = 'Le mot de passe doit contenir au moins 4 caractères';
                return;
            }
            
            const success = await signup(username, email, password, role);
            if (success) {
                closeModal('signupModal');
                document.getElementById('signupUsername').value = '';
                document.getElementById('signupEmail').value = '';
                document.getElementById('signupPassword').value = '';
                if (errorEl) errorEl.textContent = '';
                if (typeof window.updateUILoginState === 'function') {
                    window.updateUILoginState();
                }
                await navigateTo('home');
                showToast(`Bienvenue ${username} !`, 'success');
            }
        };
    }
    
    // Empêcher la soumission par formulaire
    const loginForm = document.getElementById('loginModal')?.querySelector('.modal-content');
    const signupForm = document.getElementById('signupModal')?.querySelector('.modal-content');
    if (loginForm) loginForm.addEventListener('submit', (e) => e.preventDefault());
    if (signupForm) signupForm.addEventListener('submit', (e) => e.preventDefault());
}

// Configurer la modale d'avatar
export function setupAvatarModal() {
    const modal = document.getElementById('avatarModal');
    if (!modal) return;
    
    const closeBtn = modal.querySelector('.close-modal');
    const saveBtn = document.getElementById('saveAvatarBtn');
    const avatarFile = document.getElementById('avatarFile');
    const fileNameSpan = document.getElementById('avatarFileName');
    const preview = document.getElementById('avatarPreview');
    const errorEl = document.getElementById('avatarError');
    
    // Fermeture
    if (closeBtn) {
        closeBtn.onclick = () => modal.style.display = 'none';
    }
    
    // Aperçu de l'image sélectionnée
    if (avatarFile) {
        avatarFile.onchange = function(e) {
            if (e.target.files && e.target.files[0]) {
                const file = e.target.files[0];
                
                // Vérifier le type
                if (!file.type.startsWith('image/')) {
                    if (errorEl) errorEl.textContent = 'Veuillez sélectionner une image (JPEG, PNG, WEBP)';
                    avatarFile.value = '';
                    return;
                }
                
                // Taille max 5MB
                if (file.size > 5 * 1024 * 1024) {
                    if (errorEl) errorEl.textContent = 'L\'image ne doit pas dépasser 5 Mo';
                    avatarFile.value = '';
                    return;
                }
                
                // Afficher le nom du fichier
                if (fileNameSpan) fileNameSpan.textContent = file.name;
                
                // Afficher l'aperçu
                const reader = new FileReader();
                reader.onload = function(ev) {
                    if (preview) {
                        preview.innerHTML = `<img src="${ev.target.result}" style="width:100%; height:100%; object-fit:cover;">`;
                    }
                    if (errorEl) errorEl.textContent = '';
                };
                reader.readAsDataURL(file);
            } else {
                if (fileNameSpan) fileNameSpan.textContent = 'Choisir une image';
                if (preview) {
                    preview.innerHTML = '<i class="fas fa-user-circle"></i>';
                }
            }
        };
    }
    
    // Sauvegarde
   // Dans setupAvatarModal, remplacez la partie sauvegarde par :

if (saveBtn) {
    saveBtn.onclick = async function() {
        const file = avatarFile.files[0];
        
        if (!file) {
            modal.style.display = 'none';
            return;
        }
        
        if (!file.type.startsWith('image/')) {
            if (errorEl) errorEl.textContent = 'Format non supporté';
            return;
        }
        
        // Afficher un indicateur de chargement
        const originalText = saveBtn.textContent;
        saveBtn.disabled = true;
        saveBtn.textContent = 'Chargement...';
        
        try {
            const { updateUserAvatar } = await import('../models/user.js');
            const { getCurrentUser, setCurrentUser, updateUser } = await import('../services/auth.js');
            
            const reader = new FileReader();
            reader.onload = async function() {
                try {
                    const blob = file.slice(0, file.size, file.type);
                    const currentUser = getCurrentUser();
                    
                    if (!currentUser) {
                        throw new Error('Utilisateur non connecté');
                    }
                    
                    // Mettre à jour l'avatar
                    await updateUserAvatar(currentUser.username, blob);
                    
                    // Recharger l'utilisateur pour avoir les données à jour
                    const { getUser } = await import('../models/user.js');
                    const updatedUser = await getUser(currentUser.username);
                    
                    if (updatedUser) {
                        setCurrentUser(updatedUser);
                        localStorage.setItem('currentUser_mc_djamal', JSON.stringify(updatedUser));
                    }
                    
                    // Mettre à jour l'interface
                    if (typeof window.updateUILoginState === 'function') {
                        window.updateUILoginState();
                    }
                    
                    // Recharger la page de profil
                    if (window.currentView === 'profile') {
                        const { renderProfilePage } = await import('../pages/profile.js');
                        await renderProfilePage('pageContent');
                    }
                    
                    modal.style.display = 'none';
                    showToast('Avatar mis à jour !', 'success');
                    
                    // Réinitialiser
                    avatarFile.value = '';
                    if (fileNameSpan) fileNameSpan.textContent = 'Choisir une image';
                    if (preview) preview.innerHTML = '<i class="fas fa-user-circle"></i>';
                    
                } catch (err) {
                    console.error('Erreur sauvegarde avatar:', err);
                    if (errorEl) errorEl.textContent = 'Erreur lors de la sauvegarde';
                } finally {
                    saveBtn.disabled = false;
                    saveBtn.textContent = originalText;
                }
            };
            reader.readAsArrayBuffer(file);
            
        } catch (err) {
            console.error('Erreur:', err);
            if (errorEl) errorEl.textContent = 'Erreur lors de la sauvegarde';
            saveBtn.disabled = false;
            saveBtn.textContent = originalText;
        }
    };
}
}
export async function openCommentsModal(trackId, trackTitle) {
    try {
        const { getCommentsByTrack } = await import('../models/comment.js');
        const { formatTimeAgo, escapeHtml, showToast } = await import('../core/utils.js');
        
        const comments = await getCommentsByTrack(trackId);
        
        let modal = document.getElementById('commentsModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'commentsModal';
            modal.className = 'modal';
            modal.innerHTML = `
                <div class="modal-content" style="max-width: 500px; max-height: 80vh; overflow-y: auto;">
                    <span class="close-modal">&times;</span>
                    <div id="commentsModalContent"></div>
                </div>
            `;
            document.body.appendChild(modal);
            
            const closeBtn = modal.querySelector('.close-modal');
            if (closeBtn) {
                closeBtn.onclick = () => modal.style.display = 'none';
            }
        }
        
        const content = document.getElementById('commentsModalContent');
        if (!content) return;
        
        content.innerHTML = `
            <h3><i class="fas fa-comments"></i> Commentaires sur "${escapeHtml(trackTitle)}"</h3>
            <div class="all-comments-list" style="max-height: 50vh; overflow-y: auto; margin: 1rem 0;">
                ${comments.length === 0 ? '<p style="text-align:center; padding:1rem;">Aucun commentaire</p>' : comments.map(c => `
                    <div class="comment-item" style="margin-bottom: 0.8rem; padding: 0.8rem; background: rgba(0,0,0,0.3); border-radius: 12px;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem; flex-wrap: wrap;">
                            <span class="comment-author" style="color: var(--neon-cyan); cursor: pointer; font-weight: bold;" onclick="window.viewArtistProfile('${escapeHtml(c.username)}'); document.getElementById('commentsModal').style.display='none';">
                                <i class="fas fa-user-circle"></i> ${escapeHtml(c.username)}
                            </span>
                            <span style="font-size: 0.7rem; color: var(--text-secondary);">${formatTimeAgo(c.date)}</span>
                        </div>
                        <div class="comment-text" style="font-size: 0.85rem;">${escapeHtml(c.text)}</div>
                    </div>
                `).join('')}
            </div>
            <div style="text-align: center; margin-top: 1rem;">
                <button id="closeCommentsModalBtn" class="modal-btn" style="width: auto; padding: 0.5rem 1.5rem;">Fermer</button>
            </div>
        `;
        
        modal.style.display = 'block';
        
        const closeBtn = document.getElementById('closeCommentsModalBtn');
        if (closeBtn) {
            closeBtn.onclick = () => modal.style.display = 'none';
        }
        
        modal.onclick = (e) => {
            if (e.target === modal) modal.style.display = 'none';
        };
        
    } catch (error) {
        console.error('Erreur ouverture modale commentaires:', error);
        showToast('Erreur lors du chargement des commentaires', 'error');
    }
}
// Modale de connexion
export function showLoginModal() {
    document.getElementById('loginError').textContent = '';
    document.getElementById('loginUsername').value = '';
    document.getElementById('loginPassword').value = '';
    openModal('loginModal');
}

// Modale d'inscription
export function showSignupModal() {
    document.getElementById('signupError').textContent = '';
    document.getElementById('signupUsername').value = '';
    document.getElementById('signupEmail').value = '';
    document.getElementById('signupPassword').value = '';
    openModal('signupModal');
}

// Modale d'avatar
export function showAvatarModal() {
    // Réinitialiser le formulaire
    const avatarFile = document.getElementById('avatarFile');
    const fileNameSpan = document.getElementById('avatarFileName');
    const preview = document.getElementById('avatarPreview');
    const errorEl = document.getElementById('avatarError');
    
    if (avatarFile) avatarFile.value = '';
    if (fileNameSpan) fileNameSpan.textContent = 'Choisir une image';
    if (preview) preview.innerHTML = '<i class="fas fa-user-circle"></i>';
    if (errorEl) errorEl.textContent = '';
    
    openModal('avatarModal');
}

// Modale artiste
export function showArtistModal(artistUsername) {
    if (typeof window.viewArtistProfile === 'function') {
        window.viewArtistProfile(artistUsername);
    }
}

// Modale des commentaires
export function showCommentsModal(trackId, trackTitle, comments) {
    const modal = document.getElementById('allCommentsModal');
    const content = document.getElementById('allCommentsContent');
    
    if (!modal || !content) return;
    
    const { escapeHtml, formatTimeAgo } = require('../core/utils.js');
    
    content.innerHTML = `
        <h3><i class="fas fa-comments"></i> Commentaires sur "${escapeHtml(trackTitle)}"</h3>
        <div class="all-comments-list">
            ${comments.length === 0 ? '<p style="text-align:center; padding:1rem;">Aucun commentaire</p>' : comments.map(c => `
                <div class="comment-item">
                    <div class="comment-header">
                        <span class="comment-author" onclick="window.viewArtistProfile('${escapeHtml(c.username)}'); document.getElementById('allCommentsModal').style.display='none';">
                            <i class="fas fa-user-circle"></i> ${escapeHtml(c.username)}
                        </span>
                        <span class="comment-date">${formatTimeAgo(c.date)}</span>
                    </div>
                    <div class="comment-text">${escapeHtml(c.text)}</div>
                </div>
            `).join('')}
        </div>
        <div style="text-align: center; margin-top: 1rem;">
            <button id="closeCommentModalBtn" class="modal-btn">Fermer</button>
        </div>
    `;
    
    modal.style.display = 'block';
    
    const closeBtn = document.getElementById('closeCommentModalBtn');
    if (closeBtn) {
        closeBtn.onclick = () => modal.style.display = 'none';
    }
}