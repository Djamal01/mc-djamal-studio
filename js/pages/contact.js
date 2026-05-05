// ==================== PAGE CONTACT ====================
import { showToast } from '../core/utils.js';

// Charger et afficher la page contact
export async function renderContactPage(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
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
                    <h3>Téléphone</h3>
                    <p>+261 38 34 001 22</p>
                </div>
            </div>
            
            <div class="contact-form-container">
                <h3><i class="fas fa-paper-plane"></i> Envoyez-nous un message</h3>
                <form id="contactForm">
                    <div class="input-modern-wrapper">
                        <input type="text" id="contactName" placeholder="Votre nom" required>
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="input-modern-wrapper">
                        <input type="email" id="contactEmail" placeholder="Votre email" required>
                        <i class="fas fa-envelope"></i>
                    </div>
                    <div class="textarea-wrapper">
                        <textarea id="contactMessage" rows="4" placeholder="Votre message..." required></textarea>
                        <i class="fas fa-align-left"></i>
                    </div>
                    <button type="submit" class="upload-btn"><i class="fas fa-paper-plane"></i> Envoyer</button>
                </form>
            </div>
        </div>
    `;
    
    const form = document.getElementById('contactForm');
    if (form) {
        form.onsubmit = (e) => {
            e.preventDefault();
            showToast('Message envoyé ! Nous vous répondrons rapidement.', 'success');
            form.reset();
        };
    }
}
// Alias pour compatibilité
// À la fin du fichier, après toutes les fonctions existantes

// Alias pour compatibilité
export async function loadPage(containerId) {
    await renderContactPage(containerId);
}