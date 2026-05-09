// ==================== PAGE COMPLÉTION D'INSCRIPTION (ÉTAPE 2) ====================
import { showToast } from '../core/utils.js';
import { navigateTo } from '../ui/navigation.js';

export async function renderCompleteSignupPage(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    // Récupérer les données temporaires
    const tempData = sessionStorage.getItem('tempSignup');
    if (!tempData) {
        navigateTo('profile');// retourner à mon profile
        return;
    }
    
    const { username, email, password } = JSON.parse(tempData);
    
    container.innerHTML = `
        <div class="complete-signup-container" style="max-width: 600px; margin: 2rem auto;">
            <h2 class="section-title"><i class="fas fa-user-plus"></i> Inscription - Étape 2/2</h2>
            <p style="margin-bottom: 1.5rem; color: var(--text-secondary);">Complétez votre profil</p>
            
            <div class="form-card" style="background: var(--card-bg); border-radius: 20px; padding: 1.5rem; border: 1px solid var(--border-color);">
                <div class="form-group" style="margin-bottom: 1rem;">
                    <label>Type de compte *</label>
                    <select id="signupRole" style="width: 100%; padding: 0.7rem; border-radius: 8px; border: 1px solid var(--border-color); background: var(--input-bg); color: var(--text-primary);">
                        <option value="member">🎵 Membre (commenter et noter)</option>
                        <option value="producer">🎧 Producteur (publier + statistiques)</option>
                    </select>
                </div>

                <div class="form-group">
                    <label>Genre</label>
                    <select id="profileGender" style="width: 100%; padding: 0.7rem; border-radius: 8px; border: 1px solid var(--border-color); background: var(--input-bg); color: var(--text-primary);">
                        <option value="">Non précisé</option>
                        <option value="M">Homme</option>
                        <option value="F">Femme</option>
                        <option value="other">Autre</option>
                    </select>
                </div>

                <div class="form-group">
                    <label>Pays</label>
                    <select id="profileCountry" style="width: 100%; padding: 0.7rem; border-radius: 8px; border: 1px solid var(--border-color); background: var(--input-bg); color: var(--text-primary);">
                        <option value="">Sélectionnez votre pays</option>
                        <option value="France">France</option>
                        <option value="Belgique">Belgique</option>
                        <option value="Suisse">Suisse</option>
                        <option value="Canada">Canada</option>
                        <option value="Madagascar">Madagascar</option>
                        <option value="Côte d'Ivoire">Côte d'Ivoire</option>
                        <option value="Sénégal">Sénégal</option>
                        <option value="Cameroun">Cameroun</option>
                        <option value="Maroc">Maroc</option>
                        <option value="Tunisie">Tunisie</option>
                        <option value="Algérie">Algérie</option>
                        <option value="Autre">Autre</option>
                    </select>
                </div>

                <div class="form-group">
                    <label>Style(s) musical(aux)</label>
                    <input type="text" id="profileMusicStyles" placeholder="Ex: Hip-hop, Electro, R&B, Pop..." maxlength="200" style="width: 100%; padding: 0.7rem; border-radius: 8px; border: 1px solid var(--border-color); background: var(--input-bg); color: var(--text-primary);">
                    <small>Séparez par des virgules</small>
                </div>

                <div id="producerFields" style="display: none;">
                    <div class="form-group">
                        <label>DAW principal (Digital Audio Workstation)</label>
                        <select id="profileDaw" style="width: 100%; padding: 0.7rem; border-radius: 8px; border: 1px solid var(--border-color); background: var(--input-bg); color: var(--text-primary);">
                            <option value="">Sélectionnez votre DAW</option>
                            <option value="Ableton Live">Ableton Live</option>
                            <option value="FL Studio">FL Studio</option>
                            <option value="Logic Pro">Logic Pro</option>
                            <option value="Cubase">Cubase</option>
                            <option value="Studio One">Studio One</option>
                            <option value="Reaper">Reaper</option>
                            <option value="Bitwig Studio">Bitwig Studio</option>
                            <option value="Pro Tools">Pro Tools</option>
                            <option value="Other">Autre</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Années d'expérience en production</label>
                        <input type="number" id="profileYearsExp" min="0" max="50" step="1" value="0" style="width: 100%; padding: 0.7rem; border-radius: 8px; border: 1px solid var(--border-color); background: var(--input-bg); color: var(--text-primary);">
                    </div>

                    <label class="checkbox-label" style="display: flex; align-items: center; gap: 0.5rem; margin: 0.5rem 0;">
                        <input type="checkbox" id="acceptCopyright"> J'accepte les termes de copyright du site *
                    </label>
                </div>

                <label class="checkbox-label" style="display: flex; align-items: center; gap: 0.5rem; margin: 0.5rem 0;">
                    <input type="checkbox" id="acceptTerms"> J'accepte les <a href="#" id="termsLink" style="color: var(--accent);">conditions générales</a> *
                </label>

                <button id="completeSignupBtn" class="btn-primary" style="width: 100%; margin-top: 1rem;">Créer mon compte</button>
            </div>
        </div>
    `;
    
    // Gestion de l'affichage des champs producteur
    const roleSelect = document.getElementById('signupRole');
    const producerFields = document.getElementById('producerFields');
    if (roleSelect && producerFields) {
        roleSelect.addEventListener('change', () => {
            producerFields.style.display = roleSelect.value === 'producer' ? 'block' : 'none';
        });
        producerFields.style.display = roleSelect.value === 'producer' ? 'block' : 'none';
    }
    
    // Lien conditions générales
    const termsLink = document.getElementById('termsLink');
    if (termsLink) {
        termsLink.onclick = (e) => {
            e.preventDefault();
            if (typeof window.showTermsModal === 'function') {
                window.showTermsModal();
            }
        };
    }
    
    // Bouton final d'inscription
    const completeBtn = document.getElementById('completeSignupBtn');
    if (completeBtn) {
        completeBtn.onclick = async () => {
            const role = document.getElementById('signupRole').value;
            const gender = document.getElementById('profileGender').value;
            const country = document.getElementById('profileCountry').value;
            const musicStyles = document.getElementById('profileMusicStyles').value.trim();
            const acceptTerms = document.getElementById('acceptTerms').checked;
            const acceptCopyright = document.getElementById('acceptCopyright')?.checked || false;
            const daw = document.getElementById('profileDaw')?.value || '';
            const yearsExp = parseInt(document.getElementById('profileYearsExp')?.value) || 0;
            
            const errorEl = document.getElementById('signupError') || document.createElement('div');
            
            if (!acceptTerms) {
                alert('Vous devez accepter les conditions générales');
                return;
            }
            if (role === 'producer' && !acceptCopyright) {
                alert('En tant que producteur, vous devez accepter les termes de copyright');
                return;
            }
            
            try {
                const response = await fetch('http://localhost:3001/api/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        username, email, password,
                        role, gender, music_preferences: musicStyles,
                        accepted_terms: acceptTerms ? 1 : 0,
                        daw, years_experience: yearsExp,
                        accepted_copyright: acceptCopyright ? 1 : 0,
                        country
                    })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error);
                
                localStorage.setItem('token', data.token);
                localStorage.setItem('currentUser', JSON.stringify(data.user));
                
                // Nettoyer les données temporaires
                sessionStorage.removeItem('tempSignup');
                
                if (typeof window.updateUILoginState === 'function') window.updateUILoginState();
                showToast(`Bienvenue ${username} !`, 'success');
                navigateTo('home');  

            } catch (err) {
                alert('Erreur: ' + err.message);
            }
        };
    }
}

export async function loadPage(containerId) {
    await renderCompleteSignupPage(containerId);
}