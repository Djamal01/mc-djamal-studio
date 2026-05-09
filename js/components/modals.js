// ==================== GESTIONNAIRE DE MODALES ====================
import { login, signup } from '../services/auth.js';
import { showToast } from '../core/utils.js';
import { navigateTo } from '../ui/navigation.js';
import { validateUsername, validateEmail, validatePassword } from '../core/validation.js';

// Ouvrir une modale
export function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.style.display = 'block';
}

export function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.style.display = 'none';
}

export function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => modal.style.display = 'none');
}
export function initForgotPassword() {
    // Bouton envoi lien de réinitialisation
    const sendResetLinkBtn = document.getElementById('sendResetLinkBtn');
    if (sendResetLinkBtn) {
        const newBtn = sendResetLinkBtn.cloneNode(true);
        sendResetLinkBtn.parentNode.replaceChild(newBtn, sendResetLinkBtn);
        newBtn.onclick = async () => {
            const email = document.getElementById('resetEmail').value.trim();
            const errorEl = document.getElementById('resetError');
            
            if (!email) {
                if (errorEl) errorEl.textContent = 'Veuillez entrer votre email';
                return;
            }
            
            const result = await requestPasswordReset(email);
            if (result.success) {
                showToast('Email envoyé ! Vérifiez votre boîte de réception.', 'success');
                closeModal('forgotPasswordModal');
            } else {
                if (errorEl) errorEl.textContent = result.error;
            }
        };
    }
    
    // Gestion du token dans l'URL pour réinitialisation
    const urlParams = new URLSearchParams(window.location.search);
    const resetToken = urlParams.get('token');
    if (resetToken) {
        setTimeout(() => {
            openModal('resetPasswordModal');
            window.history.replaceState({}, document.title, window.location.pathname);
        }, 500);
    }
    
    // Bouton réinitialisation
    const resetPasswordBtn = document.getElementById('resetPasswordBtn');
    if (resetPasswordBtn) {
        const newBtn = resetPasswordBtn.cloneNode(true);
        resetPasswordBtn.parentNode.replaceChild(newBtn, resetPasswordBtn);
        newBtn.onclick = async () => {
            const newPass = document.getElementById('newPassword').value;
            const confirmPass = document.getElementById('confirmNewPassword').value;
            const errorEl = document.getElementById('resetPasswordError');
            
            if (!newPass || newPass.length < 4) {
                if (errorEl) errorEl.textContent = 'Mot de passe trop court (min 4 caractères)';
                return;
            }
            if (newPass !== confirmPass) {
                if (errorEl) errorEl.textContent = 'Les mots de passe ne correspondent pas';
                return;
            }
            
            const result = await resetPassword(resetToken, newPass);
            if (result.success) {
                showToast('Mot de passe modifié ! Connectez-vous.', 'success');
                closeModal('resetPasswordModal');
                showLoginModal();
            } else {
                if (errorEl) errorEl.textContent = result.error;
            }
        };
    }
}
export function initModals() {
    // Fermeture avec la croix
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.onclick = () => {
            const modal = btn.closest('.modal');
            if (modal) closeModal(modal.id);
        };
    });
    window.onclick = (e) => { if (e.target.classList.contains('modal')) closeModal(e.target.id); };
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAllModals(); });
    setupAuthForms();
    setupAvatarModal();
initForgotPassword(); 
    // Attachement du lien des CGU
    const termsLink = document.getElementById('termsLink');
    if (termsLink) {
        termsLink.onclick = (e) => {
            e.preventDefault();
            showTermsModal();
        };
    }

    // Exposition globale pour d'éventuels appels directs (optionnel)
    window.showTermsModal = showTermsModal;
}

function setupAuthForms() {
    // ==================== FORMULAIRE DE CONNEXION ====================
    const loginBtn = document.getElementById('loginSubmitBtn');
    if (loginBtn) {
        const newBtn = loginBtn.cloneNode(true);
        loginBtn.parentNode.replaceChild(newBtn, loginBtn);
        newBtn.onclick = async () => {
            const username = document.getElementById('loginUsername').value.trim();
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
                if (typeof window.updateUILoginState === 'function') window.updateUILoginState();
                await navigateTo('home');
                showToast(`Bienvenue ${username} !`, 'success');
            }
        };
    }
    
    // ==================== MOT DE PASSE OUBLIÉ (LIEN) ====================
    const forgotPasswordLink = document.getElementById('forgotPasswordLink');
    if (forgotPasswordLink) {
        forgotPasswordLink.onclick = (e) => {
            e.preventDefault();
            closeModal('loginModal');
            showForgotPasswordModal();
        };
    }
    
    // ==================== FORMULAIRE D'INSCRIPTION (ÉTAPE 1) ====================
    const signupBtn = document.getElementById('signupSubmitBtn');
    if (signupBtn) {
        const newBtn = signupBtn.cloneNode(true);
        signupBtn.parentNode.replaceChild(newBtn, signupBtn);
        newBtn.onclick = async (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const username = document.getElementById('signupUsername').value.trim();
            const email = document.getElementById('signupEmail').value.trim();
            const password = document.getElementById('signupPassword').value;
            const confirmPassword = document.getElementById('signupConfirmPassword').value;
            const errorEl = document.getElementById('signupError');
            
            // Validations
            const usernameCheck = validateUsername(username);
            if (!usernameCheck.valid) { if (errorEl) errorEl.textContent = usernameCheck.error; return; }
            const emailCheck = validateEmail(email);
            if (!emailCheck.valid) { if (errorEl) errorEl.textContent = emailCheck.error; return; }
            const passwordCheck = validatePassword(password);
            if (!passwordCheck.valid) { if (errorEl) errorEl.textContent = passwordCheck.error; return; }
            
            if (password !== confirmPassword) {
                if (errorEl) errorEl.textContent = 'Les mots de passe ne correspondent pas';
                return;
            }
            
            // Stocker les données temporairement dans sessionStorage
            sessionStorage.setItem('tempSignup', JSON.stringify({
                username, email, password
            }));
            
            // Fermer la modale et ouvrir la page de complétion
            closeModal('signupModal');
            navigateTo('complete-signup');
        };
    }
    
    // Empêcher la soumission par formulaire
    const loginForm = document.getElementById('loginModal')?.querySelector('.modal-content');
    const signupForm = document.getElementById('signupModal')?.querySelector('.modal-content');
    if (loginForm) loginForm.addEventListener('submit', (e) => e.preventDefault());
    if (signupForm) signupForm.addEventListener('submit', (e) => e.preventDefault());
}

// Avatar modal (inchangé)
export function setupAvatarModal() {
    const modal = document.getElementById('avatarModal');
    if (!modal) return;
    const closeBtn = modal.querySelector('.close-modal');
    const saveBtn = document.getElementById('saveAvatarBtn');
    const avatarFile = document.getElementById('avatarFile');
    const fileNameSpan = document.getElementById('avatarFileName');
    const preview = document.getElementById('avatarPreview');
    const errorEl = document.getElementById('avatarError');
    if (closeBtn) closeBtn.onclick = () => modal.style.display = 'none';
    if (avatarFile) {
        avatarFile.onchange = function(e) {
            if (e.target.files && e.target.files[0]) {
                const file = e.target.files[0];
                if (!file.type.startsWith('image/')) {
                    if (errorEl) errorEl.textContent = 'Veuillez sélectionner une image (JPEG, PNG, WEBP)';
                    avatarFile.value = '';
                    return;
                }
                if (file.size > 5 * 1024 * 1024) {
                    if (errorEl) errorEl.textContent = 'L\'image ne doit pas dépasser 5 Mo';
                    avatarFile.value = '';
                    return;
                }
                if (fileNameSpan) fileNameSpan.textContent = file.name;
                const reader = new FileReader();
                reader.onload = function(ev) {
                    if (preview) preview.innerHTML = `<img src="${ev.target.result}" style="width:100%; height:100%; object-fit:cover;">`;
                    if (errorEl) errorEl.textContent = '';
                };
                reader.readAsDataURL(file);
            } else {
                if (fileNameSpan) fileNameSpan.textContent = 'Choisir une image';
                if (preview) preview.innerHTML = '<i class="fas fa-user-circle"></i>';
            }
        };
    }
    if (saveBtn) {
        saveBtn.onclick = async function() {
            const file = avatarFile.files[0];
            if (!file) { modal.style.display = 'none'; return; }
            if (!file.type.startsWith('image/')) { if (errorEl) errorEl.textContent = 'Format non supporté'; return; }
            const originalText = saveBtn.textContent;
            saveBtn.disabled = true;
            saveBtn.textContent = 'Chargement...';
            try {
                const { updateUserAvatar } = await import('../models/user.js');
                const { getCurrentUser, setCurrentUser } = await import('../services/auth.js');
                const reader = new FileReader();
                reader.onload = async function() {
                    try {
                        const blob = file.slice(0, file.size, file.type);
                        const currentUser = getCurrentUser();
                        if (!currentUser) throw new Error('Utilisateur non connecté');
                        await updateUserAvatar(currentUser.username, blob);
                        const { getUser } = await import('../models/user.js');
                        const updatedUser = await getUser(currentUser.username);
                        if (updatedUser) {
                            setCurrentUser(updatedUser);
                            localStorage.setItem('currentUser_mc_djamal', JSON.stringify(updatedUser));
                        }
                        if (typeof window.updateUILoginState === 'function') window.updateUILoginState();
                        if (window.currentView === 'profile') {
                            const { renderProfilePage } = await import('../pages/profile.js');
                            await renderProfilePage('pageContent');
                        }
                        modal.style.display = 'none';
                        showToast('Avatar mis à jour !', 'success');
                        avatarFile.value = '';
                        if (fileNameSpan) fileNameSpan.textContent = 'Choisir une image';
                        if (preview) preview.innerHTML = '<i class="fas fa-user-circle"></i>';
                    } catch (err) {
                        console.error(err);
                        if (errorEl) errorEl.textContent = 'Erreur lors de la sauvegarde';
                    } finally {
                        saveBtn.disabled = false;
                        saveBtn.textContent = originalText;
                    }
                };
                reader.readAsArrayBuffer(file);
            } catch (err) {
                console.error(err);
                if (errorEl) errorEl.textContent = 'Erreur lors de la sauvegarde';
                saveBtn.disabled = false;
                saveBtn.textContent = originalText;
            }
        };
    }
}

// --- Modale des commentaires ---
export async function openAllCommentsModal(trackId) {
    // ... (conserve l'ancien code inchangé)
    try {
        const { getCommentsByTrack } = await import('../models/comment.js');
        const { getAllTracks } = await import('../models/track.js');
        const { formatTimeAgo, escapeHtml, showToast } = await import('../core/utils.js');
        const allTracks = await getAllTracks();
        const track = allTracks.find(t => t.id === trackId);
        if (!track) return;
        const comments = await getCommentsByTrack(trackId);
        let modal = document.getElementById('allCommentsModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'allCommentsModal';
            modal.className = 'modal';
            modal.innerHTML = `<div class="modal-content comments-modal-content"><span class="close-modal">&times;</span><div id="allCommentsContent"></div></div>`;
            document.body.appendChild(modal);
            const closeBtn = modal.querySelector('.close-modal');
            if (closeBtn) closeBtn.onclick = () => modal.style.display = 'none';
        }
        const content = document.getElementById('allCommentsContent');
        if (!content) return;
        content.innerHTML = `
            <h3><i class="fas fa-comments"></i> Commentaires sur "${escapeHtml(track.title)}"</h3>
            <div class="all-comments-list" style="max-height:50vh; overflow-y:auto; margin:1rem 0;">
                ${comments.length === 0 ? '<p style="text-align:center; padding:1rem;">Aucun commentaire</p>' : comments.map(c => `
                    <div class="comment-item" style="margin-bottom:0.8rem; padding:0.8rem; background:rgba(0,0,0,0.3); border-radius:12px;">
                        <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem; flex-wrap:wrap;">
                            <span class="comment-author" style="color:var(--neon-cyan); cursor:pointer; font-weight:bold;" onclick="window.viewArtistProfile('${escapeHtml(c.username)}'); document.getElementById('allCommentsModal').style.display='none';">
                                <i class="fas fa-user-circle"></i> ${escapeHtml(c.username)}
                            </span>
                            <span style="font-size:0.7rem; color:var(--text-secondary);">${formatTimeAgo(c.created_at || c.date)}</span>
                        </div>
                        <div class="comment-text" style="font-size:0.85rem;">${escapeHtml(c.content || c.text || 'Commentaire vide')}</div>
                    </div>
                `).join('')}
            </div>
            <div style="text-align:center; margin-top:1rem;">
                <button id="closeCommentModalBtn" class="modal-btn" style="width:auto; padding:0.5rem 1.5rem;">Fermer</button>
            </div>
        `;
        modal.style.display = 'block';
        const closeCommentBtn = document.getElementById('closeCommentModalBtn');
        if (closeCommentBtn) closeCommentBtn.onclick = () => modal.style.display = 'none';
        modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    } catch (error) {
        console.error(error);
        showToast('Erreur lors du chargement des commentaires', 'error');
    }
}

export async function openCommentsModal(trackId, trackTitle) {
    // ... (identique à avant)
    try {
        const { getCommentsByTrack } = await import('../models/comment.js');
        const { formatTimeAgo, escapeHtml, showToast } = await import('../core/utils.js');
        const comments = await getCommentsByTrack(trackId);
        let modal = document.getElementById('commentsModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'commentsModal';
            modal.className = 'modal';
            modal.innerHTML = `<div class="modal-content" style="max-width:500px; max-height:80vh; overflow-y:auto;"><span class="close-modal">&times;</span><div id="commentsModalContent"></div></div>`;
            document.body.appendChild(modal);
            const closeBtn = modal.querySelector('.close-modal');
            if (closeBtn) closeBtn.onclick = () => modal.style.display = 'none';
        }
        const content = document.getElementById('commentsModalContent');
        if (!content) return;
        content.innerHTML = `
            <h3><i class="fas fa-comments"></i> Commentaires sur "${escapeHtml(trackTitle)}"</h3>
            <div class="all-comments-list" style="max-height:50vh; overflow-y:auto; margin:1rem 0;">
                ${comments.length === 0 ? '<p style="text-align:center; padding:1rem;">Aucun commentaire</p>' : comments.map(c => `
                    <div class="comment-item" style="margin-bottom:0.8rem; padding:0.8rem; background:rgba(0,0,0,0.3); border-radius:12px;">
                        <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem; flex-wrap:wrap;">
                            <span class="comment-author" style="color:var(--neon-cyan); cursor:pointer; font-weight:bold;" onclick="window.viewArtistProfile('${escapeHtml(c.username)}'); document.getElementById('commentsModal').style.display='none';">
                                <i class="fas fa-user-circle"></i> ${escapeHtml(c.username)}
                            </span>
                            <span style="font-size:0.7rem; color:var(--text-secondary);">${formatTimeAgo(c.date)}</span>
                        </div>
                        <div class="comment-text" style="font-size:0.85rem;">${escapeHtml(c.text)}</div>
                    </div>
                `).join('')}
            </div>
            <div style="text-align:center; margin-top:1rem;">
                <button id="closeCommentsModalBtn" class="modal-btn" style="width:auto; padding:0.5rem 1.5rem;">Fermer</button>
            </div>
        `;
        modal.style.display = 'block';
        const closeBtn = document.getElementById('closeCommentsModalBtn');
        if (closeBtn) closeBtn.onclick = () => modal.style.display = 'none';
        modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    } catch (error) {
        console.error(error);
        showToast('Erreur lors du chargement des commentaires', 'error');
    }
}

// --- Fonctions d'affichage ---
export function showLoginModal() {
    document.getElementById('loginError').textContent = '';
    document.getElementById('loginUsername').value = '';
    document.getElementById('loginPassword').value = '';
    openModal('loginModal');
}

export function showSignupModal() {
    // Réinitialiser uniquement les champs qui existent
    const errorEl = document.getElementById('signupError');
    const usernameInput = document.getElementById('signupUsername');
    const emailInput = document.getElementById('signupEmail');
    const passwordInput = document.getElementById('signupPassword');
    const confirmInput = document.getElementById('signupConfirmPassword');
    
    if (errorEl) errorEl.textContent = '';
    if (usernameInput) usernameInput.value = '';
    if (emailInput) emailInput.value = '';
    if (passwordInput) passwordInput.value = '';
    if (confirmInput) confirmInput.value = '';
    
    openModal('signupModal');
}

export function showAvatarModal() {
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

export function showArtistModal(artistUsername) {
    if (typeof window.viewArtistProfile === 'function') window.viewArtistProfile(artistUsername);
}

// --- Modale des CGU ---
export function showTermsModal() {
    let modal = document.getElementById('termsModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'termsModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 600px; max-height: 80vh; overflow-y: auto;">
                <span class="close-modal">&times;</span>
                <h3>Conditions générales</h3>
                <div id="termsModalContent" style="margin: 1rem 0; font-size: 0.8rem;">
                    <p>Chargement...</p>
                </div>
                <button class="modal-btn" id="closeTermsModal">Fermer</button>
            </div>
        `;
        document.body.appendChild(modal);
        modal.querySelector('.close-modal').onclick = () => modal.style.display = 'none';
        modal.querySelector('#closeTermsModal').onclick = () => modal.style.display = 'none';

        fetch('../js/pages/terms-content.txt')
            .then(res => res.text())
            .then(text => {
                const contentDiv = document.getElementById('termsModalContent');
                if (contentDiv) contentDiv.innerHTML = `<pre style="white-space: pre-wrap; font-family: inherit;">${escapeHtmlLocal(text)}</pre>`;
            })
            .catch(() => {
                const contentDiv = document.getElementById('termsModalContent');
                if (contentDiv) contentDiv.innerHTML = '<p>Impossible de charger les conditions. Veuillez les consulter sur la page dédiée.</p>';
            });
    }
    modal.style.display = 'block';
}

// Helper local
function escapeHtmlLocal(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, m => m === '&' ? '&amp;' : m === '<' ? '&lt;' : '&gt;');
}
// ==================== MOT DE PASSE OUBLIÉ ====================

export function showForgotPasswordModal() {
    const errorEl = document.getElementById('resetError');
    const emailInput = document.getElementById('resetEmail');
    if (errorEl) errorEl.textContent = '';
    if (emailInput) emailInput.value = '';
    openModal('forgotPasswordModal');
}

// Demander un lien de réinitialisation
async function requestPasswordReset(email) {
    try {
        const response = await fetch('http://localhost:3001/api/auth/forgot-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        return { success: true, message: data.message };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Réinitialiser le mot de passe
async function resetPassword(token, newPassword) {
    try {
        const response = await fetch('http://localhost:3001/api/auth/reset-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token, newPassword })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}


// Initialiser les événements du mot de passe oublié (à appeler dans initModals)
