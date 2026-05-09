import { getCurrentUser } from '../services/auth.js';
import { showToast } from '../core/utils.js';
import { navigateTo } from '../ui/navigation.js';
import { openModal, closeModal } from '../components/modals.js';
import { getUserLimitsForDisplay } from '../services/limits.js';

export async function renderSettingsPage(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const currentUser = getCurrentUser();
    if (!currentUser) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-lock"></i>
                <p>Connectez-vous pour accéder aux paramètres</p>
                <button class="auth-btn" id="loginRedirectBtn">Se connecter</button>
            </div>
        `;
        const loginBtn = document.getElementById('loginRedirectBtn');
        if (loginBtn) loginBtn.onclick = () => openModal('loginModal');
        return;
    }

    container.innerHTML = `
        <h2 class="section-title"><i class="fas fa-cog"></i> Paramètres du compte</h2>
        <div class="settings-container" style="max-width: 600px; margin: 0 auto;">
            <!-- Changer mot de passe -->
            <div class="settings-section" style="background: var(--card-bg); border-radius: 16px; padding: 1.5rem; margin-bottom: 1.5rem; border: 1px solid var(--border-color);">
                <h3 style="margin-bottom: 1rem; color: var(--accent);"><i class="fas fa-key"></i> Changer le mot de passe</h3>
                <input type="password" id="oldPassword" placeholder="Ancien mot de passe" style="width: 100%; margin-bottom: 0.8rem; padding: 0.7rem; border-radius: 8px; border: 1px solid var(--border-color); background: var(--input-bg); color: var(--text-primary);">
                <input type="password" id="newPassword" placeholder="Nouveau mot de passe" style="width: 100%; margin-bottom: 0.8rem; padding: 0.7rem; border-radius: 8px; border: 1px solid var(--border-color); background: var(--input-bg); color: var(--text-primary);">
                <input type="password" id="confirmPassword" placeholder="Confirmer le nouveau mot de passe" style="width: 100%; margin-bottom: 0.8rem; padding: 0.7rem; border-radius: 8px; border: 1px solid var(--border-color); background: var(--input-bg); color: var(--text-primary);">
                <button id="changePasswordBtn" class="upload-btn" style="width: 100%;">Modifier le mot de passe</button>
                <div id="passwordError" class="error-msg" style="text-align: center;"></div>
            </div>

            <!-- Supprimer compte -->
            <div class="settings-section" style="background: var(--card-bg); border-radius: 16px; padding: 1.5rem; border: 1px solid var(--border-color);">
                <h3 style="margin-bottom: 1rem; color: #c44536;"><i class="fas fa-trash-alt"></i> Supprimer le compte</h3>
                <p style="margin-bottom: 1rem; font-size: 0.85rem; color: var(--text-secondary);">⚠️ Cette action est irréversible. Toutes vos données (morceaux, commentaires, notes) seront définitivement effacées.</p>
                <input type="password" id="deletePassword" placeholder="Votre mot de passe pour confirmer" style="width: 100%; margin-bottom: 0.8rem; padding: 0.7rem; border-radius: 8px; border: 1px solid var(--border-color); background: var(--input-bg); color: var(--text-primary);">
                <button id="deleteAccountBtn" class="delete-track-btn" style="width: 100%; background: #c44536; color: white; border: none;">Supprimer définitivement mon compte</button>
                <div id="deleteError" class="error-msg" style="text-align: center;"></div>
            </div>
        </div>
    `;

    // Changer mot de passe
    const limits = getUserLimitsForDisplay(user.account_status);

    const changeBtn = document.getElementById('changePasswordBtn');
    const passwordError = document.getElementById('passwordError');
    if (changeBtn) {
        changeBtn.onclick = async () => {
            const oldPass = document.getElementById('oldPassword').value;
            const newPass = document.getElementById('newPassword').value;
            const confirm = document.getElementById('confirmPassword').value;
            
            if (!oldPass || !newPass || !confirm) {
                if (passwordError) passwordError.textContent = 'Veuillez remplir tous les champs';
                return;
            }
            if (newPass !== confirm) {
                if (passwordError) passwordError.textContent = 'Les mots de passe ne correspondent pas';
                return;
            }
            if (newPass.length < 4) {
                if (passwordError) passwordError.textContent = 'Le mot de passe doit contenir au moins 4 caractères';
                return;
            }

            try {
                const token = localStorage.getItem('token');
                const response = await fetch(`http://localhost:3001/api/users/${currentUser.id}/password`, {
                    method: 'PUT',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ oldPassword: oldPass, newPassword: newPass })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error);
                if (passwordError) passwordError.textContent = '';
                showToast('Mot de passe modifié avec succès', 'success');
                document.getElementById('oldPassword').value = '';
                document.getElementById('newPassword').value = '';
                document.getElementById('confirmPassword').value = '';
            } catch (err) {
                if (passwordError) passwordError.textContent = err.message;
            }
        };
    }

    // Supprimer compte
    const deleteBtn = document.getElementById('deleteAccountBtn');
    const deleteError = document.getElementById('deleteError');
    if (deleteBtn) {
        deleteBtn.onclick = async () => {
            const password = document.getElementById('deletePassword').value;
            if (!password) {
                if (deleteError) deleteError.textContent = 'Veuillez entrer votre mot de passe';
                return;
            }
            
            
            const confirmDelete = confirm('⚠️ ATTENTION : Cette action supprimera définitivement votre compte et toutes vos données (morceaux, commentaires, notes). Êtes-vous absolument sûr ?');
            if (!confirmDelete) return;
            
            try {
                const token = localStorage.getItem('token');
                const response = await fetch(`http://localhost:3001/api/users/${currentUser.id}`, {
                    method: 'DELETE',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ password })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error);
                
                showToast('Compte supprimé avec succès', 'info');
                localStorage.removeItem('token');
                localStorage.removeItem('currentUser');
                setTimeout(() => {
                    window.location.href = window.location.origin;
                }, 1500);
            } catch (err) {
                if (deleteError) deleteError.textContent = err.message;
            }
        };
    }
}

export async function loadPage(containerId) {
    await renderSettingsPage(containerId);
}