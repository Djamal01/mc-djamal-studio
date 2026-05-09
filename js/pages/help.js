// ==================== PAGE AIDE ====================

export async function renderHelpPage(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '<div class="loading-container"><div class="loading-spinner"></div><p>Chargement...</p></div>';
    
    try {
        const response = await fetch('js/pages/help-content.txt');
        const content = await response.text();
        
        // Traitement du contenu
        const lines = content.split('\n');
        let html = '<div class="help-container">';
        let inCodeBlock = false;
        
        for (let line of lines) {
            line = line.trimEnd();
            
            // Détecter les titres de section (lignes avec des caractères spéciaux)
            if (line.startsWith('═══════════════════════════════════════════════════════════════')) {
                continue; // Ignorer les séparateurs
            }
            else if (line.startsWith('───────────────────────────────────────────────────────────────')) {
                html += '<hr style="margin: 1.5rem 0; border-color: var(--border-color);">';
            }
            // Titre principal
            else if (line.startsWith('🎵') && line.includes('MC DJAMAL STUDIO')) {
                html += `<h1 class="section-title" style="font-size: 1.5rem; margin-bottom: 1rem;">${escapeHtmlStatic(line)}</h1>`;
            }
            // Sous-titre avec emoji (question ou section)
            else if (line.match(/^[🔊⭐💬📤📊👤🔗🔔🎨🔒📱❓📧]/)) {
                const emoji = line.charAt(0);
                const title = line.substring(1).trim();
                html += `<h2 class="faq-item" style="font-size: 1.2rem; margin-top: 1.5rem; margin-bottom: 0.8rem; color: var(--accent);">${emoji} ${escapeHtmlStatic(title)}</h2>`;
            }
            // Questions FAQ
            else if (line.startsWith('Q:')) {
                html += `<div style="margin: 1rem 0 0.5rem 0;"><strong style="color: var(--accent);">${escapeHtmlStatic(line)}</strong></div>`;
            }
            // Réponses FAQ
            else if (line.startsWith('R:')) {
                html += `<div style="margin-left: 1rem; margin-bottom: 0.8rem; color: var(--text-secondary);">${escapeHtmlStatic(line)}</div>`;
            }
            // Ligne vide
            else if (line === '') {
                // Ne rien faire
            }
            // Texte normal
            else {
                if (line.startsWith('- ')) {
                    html += `<div style="margin-left: 1rem; margin-bottom: 0.3rem;">• ${escapeHtmlStatic(line.substring(2))}</div>`;
                } else {
                    html += `<p style="margin-bottom: 0.5rem; line-height: 1.6;">${escapeHtmlStatic(line)}</p>`;
                }
            }
        }
        
        html += `
            <div class="terms-footer" style="margin-top: 2rem; padding-top: 1rem; border-top: 1px solid var(--border-color); text-align: center; font-size: 0.8rem;">
                <p><i class="fas fa-calendar-alt"></i> Dernière mise à jour : Mai 2026</p>
            </div>
        </div>`;
        
        container.innerHTML = html;
        
    } catch (error) {
        console.error('Erreur chargement aide:', error);
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Erreur de chargement de l'aide</p>
                <button onclick="location.reload()" class="upload-btn">Réessayer</button>
            </div>
        `;
    }
}

function escapeHtmlStatic(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, m => m === '&' ? '&amp;' : m === '<' ? '&lt;' : '&gt;');
}

export async function loadPage(containerId) {
    await renderHelpPage(containerId);
}