// ==================== PAGE AIDE ====================

export async function renderHelpPage(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '<div class="loading-container"><div class="loading-spinner"></div><p>Chargement...</p></div>';
    
    try {
        const response = await fetch('js/pages/help-content.txt');
        const content = await response.text();
        
        // Parser le contenu
        const lines = content.split('\n');
        let html = '<div class="help-container">';
        let currentSection = '';
        
        for (let line of lines) {
            line = line.trim();
            if (line === '') continue;
            
            // Détecter les titres de section (sans ===)
            if (line === line.toUpperCase() && line.length > 5 && !line.includes('?') && !line.includes('🔊')) {
                html += `<h2 class="section-title">${line}</h2>`;
            }
            // Détecter les questions avec emoji
            else if (line.match(/[🔊⭐💬📤📊🔒📱🎵📄❓]/)) {
                const match = line.match(/^([🔊⭐💬📤📊🔒📱🎵📄❓])\s*(.+)/);
                if (match) {
                    const emoji = match[1];
                    const question = match[2];
                    html += `
                        <div class="faq-item">
                            <h3>${emoji} ${question}</h3>
                        </div>
                    `;
                }
            }
            // Détecter les réponses
            else if (line.startsWith('Cliquez') || line.startsWith('Connectez') || line.startsWith('Inscrivez') || 
                     line.startsWith('En tant que') || line.startsWith('Oui') || line.startsWith('Contactez') ||
                     line.startsWith('MP3') || line.startsWith('Le site')) {
                html += `<p class="faq-answer">${line}</p>`;
            }
            else {
                html += `<p>${line}</p>`;
            }
        }
        
        html += '</div>';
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

export async function loadPage(containerId) {
    await renderHelpPage(containerId);
}