// ==================== PAGE CONDITIONS GÉNÉRALES ====================

export async function renderTermsPage(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '<div class="loading-container"><div class="loading-spinner"></div><p>Chargement...</p></div>';
    
    try {
        const response = await fetch('js/pages/terms-content.txt');
        const content = await response.text();
        
        const lines = content.split('\n');
        let html = '<div class="terms-container">';
        let inList = false;
        
        for (let line of lines) {
            line = line.trimEnd();
            
            // Ignorer les séparateurs décoratifs
            if (line.startsWith('═══════════════════════════════════════════════════════════════')) {
                continue;
            }
            else if (line.startsWith('───────────────────────────────────────────────────────────────')) {
                html += '<hr style="margin: 1.5rem 0; border-color: var(--border-color);">';
            }
            // Titre principal (version)
            else if (line.startsWith('Version')) {
                html += `<div style="text-align: right; color: var(--text-secondary); font-size: 0.8rem; margin-bottom: 1rem;">${escapeHtmlStatic(line)}</div>`;
            }
            // Numéros d'article
            else if (line.match(/^\d+\./)) {
                if (inList) {
                    html += '</ul>';
                    inList = false;
                }
                html += `<h2 class="terms-article" style="font-size: 1.2rem; margin-top: 1.5rem; margin-bottom: 0.8rem; color: var(--accent);">${escapeHtmlStatic(line)}</h2>`;
            }
            // Liste à puces (commençant par a., b., - ou •)
            else if (line.match(/^[a-z]\./) || line.startsWith('- ') || line.startsWith('• ')) {
                if (!inList) {
                    html += '<ul class="terms-list" style="margin-left: 1.5rem; margin-bottom: 1rem;">';
                    inList = true;
                }
                html += `<li style="margin-bottom: 0.5rem;">${escapeHtmlStatic(line.replace(/^[a-z]\. /, '').replace(/^- /, '').replace(/^• /, ''))}</li>`;
            }
            // Sous-titre (a., b., etc mais pas en liste)
            else if (line.match(/^[a-z]\./) && !inList) {
                html += `<h3 style="font-size: 1rem; margin-top: 1rem; margin-bottom: 0.5rem; color: var(--text-primary);">${escapeHtmlStatic(line)}</h3>`;
            }
            // Ligne vide
            else if (line === '') {
                // Ne rien faire, gérer les espaces
            }
            // Texte normal
            else {
                if (inList) {
                    html += '</ul>';
                    inList = false;
                }
                html += `<p class="terms-text" style="margin-bottom: 0.8rem; line-height: 1.5;">${escapeHtmlStatic(line)}</p>`;
            }
        }
        
        if (inList) html += '</ul>';
        
        html += `
            <div class="terms-footer" style="margin-top: 2rem; padding-top: 1rem; border-top: 1px solid var(--border-color); text-align: center; font-size: 0.8rem; color: var(--text-secondary);">
                <p><i class="fas fa-calendar-alt"></i> Dernière mise à jour : Mai 2026</p>
            </div>
        </div>`;
        
        container.innerHTML = html;
        
    } catch (error) {
        console.error('Erreur chargement conditions:', error);
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Erreur de chargement des conditions</p>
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
    await renderTermsPage(containerId);
}