// ==================== COMPOSANT PAGINATION ====================

// Générer la pagination
export function renderPagination(totalItems, currentPage, itemsPerPage, containerId, onPageChange) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const container = document.getElementById(containerId);
    if (!container) return;
    
    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }
    
    let html = '<div class="pagination">';
    
    // Bouton précédent
    html += `<button class="page-btn prev-btn" ${currentPage === 1 ? 'disabled' : ''} data-page="${currentPage - 1}">
        <i class="fas fa-chevron-left"></i>
    </button>`;
    
    // Pages
    const maxVisible = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);
    
    if (endPage - startPage + 1 < maxVisible) {
        startPage = Math.max(1, endPage - maxVisible + 1);
    }
    
    if (startPage > 1) {
        html += `<button class="page-btn" data-page="1">1</button>`;
        if (startPage > 2) html += '<span>...</span>';
    }
    
    for (let i = startPage; i <= endPage; i++) {
        html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
    }
    
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) html += '<span>...</span>';
        html += `<button class="page-btn" data-page="${totalPages}">${totalPages}</button>`;
    }
    
    // Bouton suivant
    html += `<button class="page-btn next-btn" ${currentPage === totalPages ? 'disabled' : ''} data-page="${currentPage + 1}">
        <i class="fas fa-chevron-right"></i>
    </button>`;
    
    html += '</div>';
    container.innerHTML = html;
    
    // Attacher les événements
    const pageBtns = container.querySelectorAll('.page-btn:not([disabled])');
    pageBtns.forEach(btn => {
        btn.onclick = () => {
            const page = parseInt(btn.dataset.page);
            if (!isNaN(page) && page !== currentPage && onPageChange) {
                onPageChange(page);
            }
        };
    });
}

// Calculer les éléments à afficher pour la page courante
export function getPaginatedItems(items, currentPage, itemsPerPage) {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return {
        items: items.slice(start, end),
        totalPages: Math.ceil(items.length / itemsPerPage),
        hasNext: end < items.length,
        hasPrev: currentPage > 1
    };
}