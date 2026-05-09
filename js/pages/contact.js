// ==================== PAGE CONTACT ====================
import { showToast } from '../core/utils.js';
import { getCurrentUser } from '../services/auth.js';

// Générer un token CSRF
function generateCSRFToken() {
    return Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
}

// Charger et afficher la page contact
export async function renderContactPage(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const currentUser = getCurrentUser();
    const csrfToken = generateCSRFToken();
    sessionStorage.setItem('csrf_token', csrfToken);
    
    // Générer un simple calcul anti-spam
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    const captchaResult = num1 + num2;
    sessionStorage.setItem('captcha_result', captchaResult);
    
    container.innerHTML = `
        <div class="contact-container">
            <h2 class="section-title"><i class="fas fa-envelope"></i> Nous contacter</h2>
            
            <div class="contact-info-cards">
                <div class="contact-card">
                    <i class="fas fa-envelope"></i>
                    <h3>Email</h3>
                    <p>henintsoaclyde@gmail.com</p>
                </div>
                <div class="contact-card">
                    <i class="fab fa-instagram"></i>
                    <h3>Instagram</h3>
                    <p>@MC_Djamal</p>
                </div>
                <div class="contact-card">
                    <i class="fab fa-soundcloud"></i>
                    <h3>SoundCloud</h3>
                    <p>MC Djamal</p>
                </div>
                <div class="contact-card">
                    <i class="fas fa-phone-alt"></i>
                    <h3>Téléphone/Whatsapp</h3>
                    <p>+261 38 80 514 99</p>
                </div>
            </div>
            
            <div class="contact-form-container">
                <h3><i class="fas fa-paper-plane"></i> Envoyez-nous un message</h3>
                <form id="contactForm">
                    <!-- HONEYPOT - Piège à bots invisible -->
                    <div class="honeypot" style="position: absolute; left: -9999px; top: -9999px;">
                        <input type="text" id="website" name="website" tabindex="-1" autocomplete="off" placeholder="Laissez vide">
                    </div>
                    
                    <input type="hidden" id="csrfToken" value="${csrfToken}">
                    
                    <div class="input-modern-wrapper">
                        <input type="text" id="contactName" placeholder="Votre nom" maxlength="50" value="${currentUser ? currentUser.username : ''}" style="background: var(--input-bg); color: var(--text-primary); border: 1px solid var(--border-color);">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="input-modern-wrapper">
                        <input type="email" id="contactEmail" placeholder="Votre email" maxlength="100" value="${currentUser ? currentUser.email : ''}" style="background: var(--input-bg); color: var(--text-primary); border: 1px solid var(--border-color);">
                        <i class="fas fa-envelope"></i>
                    </div>
                    <div class="textarea-wrapper">
                        <textarea id="contactMessage" rows="4" maxlength="2000" placeholder="Votre message... (5 à 2000 caractères)" style="background: var(--input-bg); color: var(--text-primary); border: 1px solid var(--border-color);"></textarea>
                        <i class="fas fa-align-left"></i>
                    </div>
                    
                    <!-- CAPTCHA simple -->
                    <div class="captcha-container" style="margin: 1rem 0;">
                        <label style="color: var(--text-primary);">Vérification : ${num1} + ${num2} = ?</label>
                        <input type="number" id="captchaAnswer" placeholder="Résultat" style="width: 100px; display: inline-block; margin-left: 0.5rem; background: var(--input-bg); color: var(--text-primary); border: 1px solid var(--border-color); padding: 0.5rem; border-radius: 8px;">
                    </div>
                    
                    <button type="submit" class="upload-btn"><i class="fas fa-paper-plane"></i> Envoyer</button>
                </form>
            </div>
        </div>
    `;
    
    const form = document.getElementById('contactForm');
    if (form) {
        form.onsubmit = async (e) => {
            e.preventDefault();
            
            // 🔒 VÉRIFICATION HONEYPOT
            const honeypot = document.getElementById('website').value;
            if (honeypot !== '') {
                console.log('🐝 Bot spam bloqué par honeypot');
                showToast('Message envoyé !', 'success');
                form.reset();
                return;
            }
            
            // 🔒 VÉRIFICATION CSRF
            const token = document.getElementById('csrfToken').value;
            const storedToken = sessionStorage.getItem('csrf_token');
            if (!token || token !== storedToken) {
                showToast('Erreur de sécurité, veuillez rafraîchir la page', 'error');
                return;
            }
            
            // 🔒 VÉRIFICATION CAPTCHA
            const captchaAnswer = parseInt(document.getElementById('captchaAnswer').value);
            const expectedResult = parseInt(sessionStorage.getItem('captcha_result'));
            if (isNaN(captchaAnswer) || captchaAnswer !== expectedResult) {
                showToast('Vérification anti-spam incorrecte', 'error');
                return;
            }
            
            const name = document.getElementById('contactName').value.trim();
            const email = document.getElementById('contactEmail').value.trim();
            const message = document.getElementById('contactMessage').value.trim();
            
            // Validations
            if (!name || name.length < 2 || name.length > 50) {
                showToast('Nom invalide (2-50 caractères)', 'error');
                return;
            }
            if (!email || !email.includes('@') || !email.includes('.')) {
                showToast('Email invalide', 'error');
                return;
            }
            if (!message || message.length < 5 || message.length > 2000) {
                showToast('Message invalide (5-2000 caractères)', 'error');
                return;
            }
            
            try {
                const tokenAuth = localStorage.getItem('token');
                const response = await fetch('http://localhost:3001/api/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(tokenAuth && { 'Authorization': `Bearer ${tokenAuth}` })
                    },
                    body: JSON.stringify({ name, email, message })
                });
                
                const result = await response.json();
                
                if (response.ok) {
                    showToast('Message envoyé ! Nous vous répondrons rapidement.', 'success');
                    document.getElementById('contactMessage').value = '';
                    document.getElementById('captchaAnswer').value = '';
                    
                    // Générer un nouveau token CSRF et nouveau CAPTCHA
                    const newToken = generateCSRFToken();
                    document.getElementById('csrfToken').value = newToken;
                    sessionStorage.setItem('csrf_token', newToken);
                    
                    const newNum1 = Math.floor(Math.random() * 10) + 1;
                    const newNum2 = Math.floor(Math.random() * 10) + 1;
                    document.querySelector('.captcha-container label').innerHTML = `Vérification : ${newNum1} + ${newNum2} = ?`;
                    sessionStorage.setItem('captcha_result', newNum1 + newNum2);
                    
                    if (!currentUser) {
                        document.getElementById('contactName').value = '';
                        document.getElementById('contactEmail').value = '';
                    }
                } else {
                    showToast(result.error || 'Erreur lors de l\'envoi', 'error');
                }
            } catch (err) {
                console.error(err);
                showToast('Erreur lors de l\'envoi', 'error');
            }
        };
    }
}

// Alias pour compatibilité
export async function loadPage(containerId) {
    await renderContactPage(containerId);
}