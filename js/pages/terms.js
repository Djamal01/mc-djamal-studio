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
            line = line.trim();
            if (line === '') continue;
            
            // Titre principal
            if (line === line.toUpperCase() && line.length > 10 && !line.match(/^\d/)) {
                html += `<h2 class="section-title">${line}</h2>`;
            }
            // Numéros d'article
            else if (line.match(/^\d+\./)) {
                html += `<h3 class="terms-article">${line}</h3>`;
            }
            // Liste à puces (commençant par -)
            else if (line.startsWith('-')) {
                if (!inList) {
                    html += '<ul class="terms-list">';
                    inList = true;
                }
                html += `<li>${line.substring(1).trim()}</li>`;
            }
            else {
                if (inList) {
                    html += '</ul>';
                    inList = false;
                }
                html += `<p class="terms-text">${line}</p>`;
            }
        }
        
        if (inList) html += '</ul>';
        
        html += `
            <div class="terms-footer">
                <p><i class="fas fa-calendar-alt"></i> Dernière mise à jour : 05 Mai 2026</p>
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

export async function loadPage(containerId) {
    await renderTermsPage(containerId);
}