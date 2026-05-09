// ==================== PANEL ADMINISTRATION ====================
import { showToast } from './core/utils.js';

const API_URL = 'http://localhost:3001/api';

let currentSection = 'dashboard';
let currentEditId = null;

function getToken() {
    return localStorage.getItem('adminToken');
}

function setToken(token) {
    localStorage.setItem('adminToken', token);
}

function clearToken() {
    localStorage.removeItem('adminToken');
}

async function checkAdmin() {
    const token = getToken();
    if (!token) {
        window.location.href = '/admin-login.html';
        return false;
    }
    try {
        const response = await fetch(`${API_URL}/admin/verify`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error();
        return true;
    } catch {
        clearToken();
        window.location.href = '/admin-login.html';
        return false;
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, m => m === '&' ? '&amp;' : m === '<' ? '&lt;' : '&gt;');
}

// ==================== MODALE DE CONFIRMATION ====================
let confirmModal = null;

function createConfirmModal() {
    if (confirmModal) return confirmModal;
    
    confirmModal = document.createElement('div');
    confirmModal.id = 'adminConfirmModal';
    confirmModal.className = 'admin-confirm-modal';
    confirmModal.innerHTML = `
        <div class="admin-confirm-overlay"></div>
        <div class="admin-confirm-content">
            <div class="admin-confirm-header">
                <i class="fas fa-exclamation-triangle"></i>
                <h3 id="confirmTitle">Confirmer l'action</h3>
            </div>
            <div class="admin-confirm-body">
                <p id="confirmMessage">Êtes-vous sûr de vouloir effectuer cette action ?</p>
            </div>
            <div class="admin-confirm-footer">
                <button id="confirmCancelBtn" class="btn-secondary">Annuler</button>
                <button id="confirmOkBtn" class="btn-danger">Confirmer</button>
            </div>
        </div>
    `;
    document.body.appendChild(confirmModal);
    return confirmModal;
}

function showConfirmModal(message, title = 'Confirmation') {
    return new Promise((resolve) => {
        const modal = createConfirmModal();
        const titleEl = modal.querySelector('#confirmTitle');
        const messageEl = modal.querySelector('#confirmMessage');
        const okBtn = modal.querySelector('#confirmOkBtn');
        const cancelBtn = modal.querySelector('#confirmCancelBtn');
        const overlay = modal.querySelector('.admin-confirm-overlay');
        
        if (titleEl) titleEl.textContent = title;
        if (messageEl) messageEl.textContent = message;
        
        const closeModal = () => {
            modal.classList.remove('show');
            okBtn.onclick = null;
            cancelBtn.onclick = null;
            if (overlay) overlay.onclick = null;
        };
        
        okBtn.onclick = () => {
            closeModal();
            resolve(true);
        };
        
        const cancelHandler = () => {
            closeModal();
            resolve(false);
        };
        
        cancelBtn.onclick = cancelHandler;
        if (overlay) overlay.onclick = cancelHandler;
        
        modal.classList.add('show');
    });
}

// ==================== NAVIGATION ====================
function initNavigation() {
    document.querySelectorAll('.admin-nav-item').forEach(item => {
        item.onclick = () => {
            const section = item.dataset.section;
            if (section) {
                currentSection = section;
                document.querySelectorAll('.admin-nav-item').forEach(nav => nav.classList.remove('active'));
                item.classList.add('active');
                loadSection(section);
            }
        };
    });

    const mobileBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('adminSidebar');
    if (mobileBtn && sidebar) {
        mobileBtn.onclick = () => {
            sidebar.classList.toggle('open');
        };
    }
}

async function loadSection(section) {
    const container = document.getElementById('adminContent');
    if (!container) return;

    switch (section) {
        case 'dashboard':
            await renderDashboard(container);
            break;
        case 'users':
            await renderUsers(container);
            break;
        case 'tracks':
            await renderTracks(container);
            break;
        case 'comments':
            await renderComments(container);
            break;
        case 'announcement':
            await renderAnnouncement(container);
            break;
        case 'notifications':
            await renderNotifications(container);
            break;
        case 'messages':
            await renderMessages(container);
            break;
    }
}

// ==================== DASHBOARD ====================
async function renderDashboard(container) {
    const stats = await fetchStats();
    container.innerHTML = `
        <h1 class="admin-section-title"><i class="fas fa-tachometer-alt"></i> Tableau de bord</h1>
        <div class="stats-grid">
            <div class="stat-card"><i class="fas fa-users"></i><div class="stat-value">${stats.totalUsers || 0}</div><div class="stat-label">Utilisateurs</div></div>
            <div class="stat-card"><i class="fas fa-music"></i><div class="stat-value">${stats.totalTracks || 0}</div><div class="stat-label">Morceaux</div></div>
            <div class="stat-card"><i class="fas fa-comment"></i><div class="stat-value">${stats.totalComments || 0}</div><div class="stat-label">Commentaires</div></div>
            <div class="stat-card"><i class="fas fa-star"></i><div class="stat-value">${stats.totalRatings || 0}</div><div class="stat-label">Notes</div></div>
        </div>
    `;
}

// ==================== UTILISATEURS ====================
async function renderUsers(container) {
    container.innerHTML = `
        <h1 class="admin-section-title"><i class="fas fa-users"></i> Gestion des utilisateurs</h1>
        <div class="panel">
            <div class="search-box"><input type="text" id="userSearch" placeholder="Rechercher un utilisateur..."></div>
            <div class="user-list" id="userList">Chargement...</div>
        </div>
    `;
    await loadUsers();
    document.getElementById('userSearch')?.addEventListener('input', (e) => loadUsers(e.target.value));
}

async function loadUsers(search = '') {
    try {
        const token = getToken();
        const res = await fetch(`${API_URL}/admin/users?search=${encodeURIComponent(search)}`, { headers: { 'Authorization': `Bearer ${token}` } });
        const users = await res.json();
        const container = document.getElementById('userList');
        if (!users.length) { container.innerHTML = '<div class="empty-state">Aucun utilisateur trouvé</div>'; return; }
        
        container.innerHTML = users.map(user => `
            <div class="user-item">
                <div class="user-info">
                    <strong>${escapeHtml(user.username)}</strong> <small>(${user.role})</small>
                    ${user.is_banned ? '<span class="ban-badge">Banni</span>' : ''}
                    <div style="font-size: 0.7rem; margin-top: 0.2rem;">
                        Statut: ${user.account_status === 'free' ? '🟢 Gratuit' : user.account_status === 'premium' ? '✅ Premium' : '☑️ Certifié'}
                    </div>
                </div>
                <div class="user-actions">
                    <button class="btn-secondary ban-user" data-id="${user.id}" data-banned="${user.is_banned}" data-name="${escapeHtml(user.username)}">${user.is_banned ? 'Débannir' : 'Bannir'}</button>
                    <button class="btn-secondary notify-user" data-id="${user.id}" data-name="${escapeHtml(user.username)}"><i class="fas fa-bell"></i></button>
                    <select class="status-select" data-id="${user.id}" data-name="${escapeHtml(user.username)}" style="padding: 0.3rem; border-radius: 6px; background: var(--input-bg); color: var(--text-primary); border: 1px solid var(--border-color);">
                        <option value="free" ${user.account_status === 'free' ? 'selected' : ''}>🟢 Gratuit</option>
                        <option value="premium" ${user.account_status === 'premium' ? 'selected' : ''}>✅ Premium</option>
                        <option value="certified" ${user.account_status === 'certified' ? 'selected' : ''}>☑️ Certifié</option>
                    </select>
                </div>
            </div>
        `).join('');
        
        attachUserEvents();
        attachStatusEvents();
    } catch (err) { console.error(err); }
}

function attachUserEvents() {
    document.querySelectorAll('.ban-user').forEach(btn => {
        btn.onclick = async () => {
            const userId = btn.dataset.id;
            const userName = btn.dataset.name;
            const isBanned = btn.dataset.banned === 'true';
            const action = isBanned ? 'débannir' : 'bannir';
            
            const confirmed = await showConfirmModal(
                `Êtes-vous sûr de vouloir ${action} l'utilisateur "${userName}" ?`,
                `${isBanned ? 'Débannir' : 'Bannir'} l'utilisateur`
            );
            
            if (confirmed) {
                const token = getToken();
                await fetch(`${API_URL}/admin/users/${userId}/ban`, {
                    method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify({ banned: !isBanned })
                });
                showToast(`Utilisateur ${isBanned ? 'débanni' : 'banni'} avec succès`, 'success');
                loadUsers(document.getElementById('userSearch')?.value || '');
            }
        };
    });
    
    document.querySelectorAll('.notify-user').forEach(btn => {
        btn.onclick = () => {
            const userId = btn.dataset.id;
            const userName = btn.dataset.name;
            const title = prompt(`Notification pour ${userName} : Titre`);
            if (!title) return;
            const message = prompt(`Message :`);
            if (!message) return;
            sendNotificationToUser(userId, title, message);
        };
    });
}

function attachStatusEvents() {
    document.querySelectorAll('.status-select').forEach(select => {
        const newSelect = select.cloneNode(true);
        select.parentNode.replaceChild(newSelect, select);
        
        newSelect.onchange = async () => {
            const userId = newSelect.dataset.id;
            const userName = newSelect.dataset.name;
            const newStatus = newSelect.value;
            const statusText = newStatus === 'free' ? 'Gratuit' : newStatus === 'premium' ? 'Premium' : 'Certifié';
            
            const confirmed = await showConfirmModal(
                `Êtes-vous sûr de vouloir passer l'utilisateur "${userName}" en statut "${statusText}" ?`,
                'Changer le statut'
            );
            
            if (confirmed) {
                const token = getToken();
                try {
                    const response = await fetch(`${API_URL}/admin/users/${userId}/status`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                        body: JSON.stringify({ account_status: newStatus })
                    });
                    if (response.ok) {
                        showToast(`Statut modifié pour ${userName}`, 'success');
                    } else {
                        const error = await response.json();
                        showToast(error.error || 'Erreur', 'error');
                    }
                } catch (err) {
                    console.error(err);
                    showToast('Erreur lors du changement de statut', 'error');
                }
            } else {
                loadUsers(document.getElementById('userSearch')?.value || '');
            }
        };
    });
}

// ==================== MORCEAUX ====================
async function renderTracks(container) {
    container.innerHTML = `
        <h1 class="admin-section-title"><i class="fas fa-music"></i> Modération des morceaux</h1>
        <div class="panel">
            <div class="search-box"><input type="text" id="trackSearch" placeholder="Rechercher un morceau..."></div>
            <div class="track-list" id="trackList">Chargement...</div>
        </div>
    `;
    await loadTracks();
    document.getElementById('trackSearch')?.addEventListener('input', (e) => loadTracks(e.target.value));
}

async function loadTracks(search = '') {
    try {
        const token = getToken();
        const res = await fetch(`${API_URL}/admin/tracks?search=${encodeURIComponent(search)}`, { headers: { 'Authorization': `Bearer ${token}` } });
        const tracks = await res.json();
        const container = document.getElementById('trackList');
        if (!tracks.length) { container.innerHTML = '<div class="empty-state">Aucun morceau trouvé</div>'; return; }
        container.innerHTML = tracks.map(track => `
            <div class="track-item">
                <div class="track-info"><strong>${escapeHtml(track.title)}</strong><small>par ${escapeHtml(track.producer_name || 'Inconnu')}</small></div>
                <div class="track-actions"><button class="btn-danger delete-track" data-id="${track.id}" data-title="${escapeHtml(track.title)}" data-producer="${escapeHtml(track.producer_name || 'Inconnu')}">Supprimer</button></div>
            </div>
        `).join('');
        
        document.querySelectorAll('.delete-track').forEach(btn => {
            btn.onclick = async () => {
                const trackTitle = btn.dataset.title;
                const producerName = btn.dataset.producer;
                
                const confirmed = await showConfirmModal(
                    `Êtes-vous sûr de vouloir supprimer le morceau "${trackTitle}" de ${producerName} ?\n\nCette action est irréversible.`,
                    'Supprimer le morceau'
                );
                
                if (confirmed) {
                    const token = getToken();
                    await fetch(`${API_URL}/admin/tracks/${btn.dataset.id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
                    showToast(`Morceau "${trackTitle}" supprimé`, 'success');
                    loadTracks(document.getElementById('trackSearch')?.value || '');
                }
            };
        });
    } catch (err) { console.error(err); }
}

// ==================== COMMENTAIRES ====================
async function renderComments(container) {
    container.innerHTML = `
        <h1 class="admin-section-title"><i class="fas fa-comments"></i> Modération des commentaires</h1>
        <div class="panel full-width"><div class="comment-list" id="commentList">Chargement...</div></div>
    `;
    await loadComments();
}

async function loadComments() {
    try {
        const token = getToken();
        const res = await fetch(`${API_URL}/admin/comments`, { headers: { 'Authorization': `Bearer ${token}` } });
        const comments = await res.json();
        const container = document.getElementById('commentList');
        if (!comments.length) { container.innerHTML = '<div class="empty-state">Aucun commentaire récent</div>'; return; }
        container.innerHTML = comments.map(comment => `
            <div class="comment-item">
                <div class="comment-info">
                    <strong>${escapeHtml(comment.username)}</strong> <small>sur "${escapeHtml(comment.track_title)}"</small>
                    <div>${escapeHtml(comment.content)}</div>
                </div>
                <div class="comment-actions"><button class="btn-danger delete-comment" data-id="${comment.id}" data-author="${escapeHtml(comment.username)}" data-track="${escapeHtml(comment.track_title)}">Supprimer</button></div>
            </div>
        `).join('');
        
        document.querySelectorAll('.delete-comment').forEach(btn => {
            btn.onclick = async () => {
                const author = btn.dataset.author;
                const trackTitle = btn.dataset.track;
                
                const confirmed = await showConfirmModal(
                    `Êtes-vous sûr de vouloir supprimer le commentaire de "${author}" sur le morceau "${trackTitle}" ?`,
                    'Supprimer le commentaire'
                );
                
                if (confirmed) {
                    const token = getToken();
                    await fetch(`${API_URL}/admin/comments/${btn.dataset.id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
                    showToast('Commentaire supprimé', 'success');
                    loadComments();
                }
            };
        });
    } catch (err) { console.error(err); }
}

// ==================== ANNONCES ====================
async function renderAnnouncement(container) {
    container.innerHTML = `
        <h1 class="admin-section-title"><i class="fas fa-bullhorn"></i> Gestion des annonces</h1>
        <div class="panel">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                <h3><i class="fas fa-list"></i> Toutes les annonces</h3>
                <button id="newAnnouncementBtn" class="btn-primary"><i class="fas fa-plus"></i> Nouvelle annonce</button>
            </div>
            
            <div id="announcementForm" style="display: none; border: 1px solid var(--border-color); border-radius: 12px; padding: 1rem; margin-bottom: 1rem;">
                <h4 id="formTitle">Nouvelle annonce</h4>
                <input type="hidden" id="editAnnouncementId" value="">
                <input type="text" id="announcementTitle" placeholder="Titre de l'annonce">
                <textarea id="announcementMessage" rows="3" placeholder="Message de l'annonce"></textarea>
                <input type="text" id="announcementLink" placeholder="Lien optionnel (URL)">
                <div style="margin: 1rem 0;">
                    <label>Image d'illustration (optionnelle)</label>
                    <input type="file" id="announcementImage" accept="image/jpeg,image/png,image/webp,image/gif">
                    <div id="imagePreview" style="margin-top: 0.5rem; max-width: 200px; display: none;">
                        <img id="imagePreviewImg" style="width: 100%; border-radius: 8px;">
                    </div>
                </div>
                <div class="form-group">
                    <label style="display: flex; align-items: center; gap: 0.5rem;">
                        <input type="checkbox" id="announcementActive" checked> Annonce active (visible sur l'accueil)
                    </label>
                </div>
                <div style="display: flex; gap: 0.5rem;">
                    <button id="saveAnnouncementBtn" class="btn-primary">Enregistrer</button>
                    <button id="cancelAnnouncementBtn" class="btn-secondary">Annuler</button>
                </div>
            </div>
            
            <div id="announcementsList" class="announcements-list">
                <div class="empty-state">Chargement...</div>
            </div>
        </div>
    `;
    
    const imageInput = document.getElementById('announcementImage');
    if (imageInput) {
        imageInput.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (ev) => {
                    document.getElementById('imagePreviewImg').src = ev.target.result;
                    document.getElementById('imagePreview').style.display = 'block';
                };
                reader.readAsDataURL(file);
            } else {
                document.getElementById('imagePreview').style.display = 'none';
            }
        };
    }
    
    await loadAnnouncements();
    document.getElementById('newAnnouncementBtn').onclick = () => showForm();
    document.getElementById('saveAnnouncementBtn').onclick = saveAnnouncement;
    document.getElementById('cancelAnnouncementBtn').onclick = hideForm;
}

function showForm(editId = null) {
    const form = document.getElementById('announcementForm');
    const formTitle = document.getElementById('formTitle');
    if (editId) {
        formTitle.textContent = 'Modifier l\'annonce';
        currentEditId = editId;
        loadAnnouncementForEdit(editId);
    } else {
        formTitle.textContent = 'Nouvelle annonce';
        currentEditId = null;
        document.getElementById('editAnnouncementId').value = '';
        document.getElementById('announcementTitle').value = '';
        document.getElementById('announcementMessage').value = '';
        document.getElementById('announcementLink').value = '';
        document.getElementById('announcementActive').checked = true;
        document.getElementById('announcementImage').value = '';
        document.getElementById('imagePreview').style.display = 'none';
    }
    form.style.display = 'block';
}

function hideForm() {
    document.getElementById('announcementForm').style.display = 'none';
    currentEditId = null;
}

async function loadAnnouncementForEdit(id) {
    try {
        const token = getToken();
        const res = await fetch(`${API_URL}/admin/announcements/${id}`, { headers: { 'Authorization': `Bearer ${token}` } });
        const ann = await res.json();
        document.getElementById('editAnnouncementId').value = ann.id;
        document.getElementById('announcementTitle').value = ann.title;
        document.getElementById('announcementMessage').value = ann.message;
        document.getElementById('announcementLink').value = ann.link || '';
        document.getElementById('announcementActive').checked = ann.is_active === 1;
        if (ann.image_url) {
            document.getElementById('imagePreviewImg').src = ann.image_url;
            document.getElementById('imagePreview').style.display = 'block';
        }
    } catch (err) { console.error(err); }
}

async function saveAnnouncement() {
    const title = document.getElementById('announcementTitle').value.trim();
    const message = document.getElementById('announcementMessage').value.trim();
    const link = document.getElementById('announcementLink').value.trim();
    const is_active = document.getElementById('announcementActive').checked;
    const imageFile = document.getElementById('announcementImage').files[0];
    const editId = currentEditId;
    
    if (!title || !message) { alert('Titre et message requis'); return; }
    
    const action = editId ? 'modifier' : 'créer';
    const confirmed = await showConfirmModal(
        `Êtes-vous sûr de vouloir ${action} l'annonce "${title}" ?`,
        action === 'créer' ? 'Créer une annonce' : 'Modifier l\'annonce'
    );
    if (!confirmed) return;
    
    try {
        const token = getToken();
        let imageBase64 = null;
        if (imageFile) {
            const reader = new FileReader();
            imageBase64 = await new Promise((resolve) => { reader.onloadend = () => resolve(reader.result); reader.readAsDataURL(imageFile); });
        }
        
        const payload = { title, message, link, is_active };
        if (imageBase64) payload.image = imageBase64;
        
        let url, method;
        if (editId) { url = `${API_URL}/admin/announcements/${editId}`; method = 'PUT'; }
        else { url = `${API_URL}/admin/announcements`; method = 'POST'; }
        
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(payload)
        });
        const result = await response.json();
        if (response.ok) {
            showToast(editId ? 'Annonce modifiée' : 'Annonce créée', 'success');
            hideForm();
            await loadAnnouncements();
        } else alert(result.error || 'Erreur');
    } catch (err) { console.error(err); alert('Erreur: ' + err.message); }
}

async function loadAnnouncements() {
    try {
        const token = getToken();
        const res = await fetch(`${API_URL}/admin/announcements`, { headers: { 'Authorization': `Bearer ${token}` } });
        const annonces = await res.json();
        const container = document.getElementById('announcementsList');
        if (!annonces.length) {
            container.innerHTML = '<div class="empty-state">Aucune annonce pour le moment</div>';
            return;
        }
        container.innerHTML = annonces.map(ann => `
            <div class="announcement-item" style="background: var(--bg-dark); border-radius: 12px; padding: 1rem; margin-bottom: 1rem; border-left: 4px solid ${ann.is_active ? 'var(--success)' : 'var(--danger)'};">
                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <div style="flex: 1;">
                        <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                            <strong style="font-size: 1rem;">📢 ${escapeHtml(ann.title)}</strong>
                            <span style="font-size: 0.7rem; padding: 0.2rem 0.5rem; border-radius: 20px; background: ${ann.is_active ? 'var(--success)' : 'var(--danger)'};">${ann.is_active ? 'Active' : 'Inactive'}</span>
                        </div>
                        <p style="margin: 0.5rem 0; font-size: 0.85rem;">${escapeHtml(ann.message)}</p>
                        ${ann.image_url ? `<img src="${ann.image_url}" style="max-width: 100%; max-height: 100px; border-radius: 8px; margin-top: 0.5rem;">` : ''}
                        ${ann.link ? `<a href="${ann.link}" target="_blank" style="font-size: 0.75rem;">Lien →</a>` : ''}
                        <div style="font-size: 0.65rem; color: var(--text-secondary); margin-top: 0.5rem;">Créé le: ${new Date(ann.created_at).toLocaleDateString()}</div>
                    </div>
                    <div class="announcement-actions" style="display: flex; gap: 0.3rem;">
                        <button class="edit-announcement btn-secondary" data-id="${ann.id}" data-title="${escapeHtml(ann.title)}" style="padding: 0.3rem 0.6rem;" title="Modifier"><i class="fas fa-edit"></i></button>
                        <button class="toggle-announcement ${ann.is_active ? 'btn-secondary' : 'btn-primary'}" data-id="${ann.id}" data-active="${ann.is_active}" data-title="${escapeHtml(ann.title)}" style="padding: 0.3rem 0.6rem;" title="${ann.is_active ? 'Désactiver' : 'Activer'}"><i class="fas ${ann.is_active ? 'fa-eye-slash' : 'fa-eye'}"></i></button>
                        <button class="delete-announcement btn-danger" data-id="${ann.id}" data-title="${escapeHtml(ann.title)}" style="padding: 0.3rem 0.6rem;" title="Supprimer"><i class="fas fa-trash"></i></button>
                    </div>
                </div>
            </div>
        `).join('');
        
        document.querySelectorAll('.edit-announcement').forEach(btn => btn.onclick = () => showForm(parseInt(btn.dataset.id)));
        
        document.querySelectorAll('.toggle-announcement').forEach(btn => {
            btn.onclick = async () => {
                const annTitle = btn.dataset.title;
                const isActive = btn.dataset.active === 'true';
                const action = isActive ? 'désactiver' : 'activer';
                
                const confirmed = await showConfirmModal(
                    `Êtes-vous sûr de vouloir ${action} l'annonce "${annTitle}" ?`,
                    `${isActive ? 'Désactiver' : 'Activer'} l'annonce`
                );
                if (confirmed) {
                    toggleAnnouncement(parseInt(btn.dataset.id), isActive);
                }
            };
        });
        
        document.querySelectorAll('.delete-announcement').forEach(btn => {
            btn.onclick = async () => {
                const annTitle = btn.dataset.title;
                
                const confirmed = await showConfirmModal(
                    `Êtes-vous sûr de vouloir supprimer définitivement l'annonce "${annTitle}" ?\n\nCette action est irréversible.`,
                    'Supprimer l\'annonce'
                );
                if (confirmed) {
                    deleteAnnouncement(parseInt(btn.dataset.id));
                }
            };
        });
    } catch (err) { console.error('Erreur chargement annonces:', err); }
}

async function toggleAnnouncement(id, currentActive) {
    try {
        const token = getToken();
        const response = await fetch(`${API_URL}/admin/announcements/${id}/toggle`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ is_active: !currentActive })
        });
        if (response.ok) {
            showToast(`Annonce ${!currentActive ? 'activée' : 'désactivée'}`, 'success');
            await loadAnnouncements();
        } else {
            const result = await response.json();
            alert(result.error || 'Erreur');
        }
    } catch (err) { console.error(err); alert('Erreur: ' + err.message); }
}

async function deleteAnnouncement(id) {
    try {
        const token = getToken();
        const response = await fetch(`${API_URL}/admin/announcements/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
            showToast('Annonce supprimée', 'success');
            await loadAnnouncements();
        } else {
            const result = await response.json();
            alert(result.error || 'Erreur');
        }
    } catch (err) { console.error(err); alert('Erreur: ' + err.message); }
}

// ==================== NOTIFICATIONS ====================
async function renderNotifications(container) {
    container.innerHTML = `
        <h1 class="admin-section-title"><i class="fas fa-bell"></i> Envoyer une notification</h1>
        <div class="panel">
            <select id="notifRecipient">
                <option value="">Tous les utilisateurs</option>
                <option value="member">Membres uniquement</option>
                <option value="producer">Producteurs uniquement</option>
            </select>
            <input type="text" id="notifTitle" placeholder="Titre de la notification">
            <textarea id="notifMessage" rows="2" placeholder="Message"></textarea>
            <button id="sendNotificationBtn" class="btn-primary">Envoyer</button>
        </div>
    `;
    document.getElementById('sendNotificationBtn').onclick = async () => {
        const role = document.getElementById('notifRecipient').value;
        const title = document.getElementById('notifTitle').value.trim();
        const message = document.getElementById('notifMessage').value.trim();
        if (!title || !message) { alert('Titre et message requis'); return; }
        
        const recipientText = role === 'member' ? 'aux membres' : role === 'producer' ? 'aux producteurs' : 'à tous les utilisateurs';
        const confirmed = await showConfirmModal(
            `Envoyer la notification "${title}" ${recipientText} ?`,
            'Envoyer une notification'
        );
        if (confirmed) {
            sendNotificationToGroup(role || null, title, message);
            document.getElementById('notifTitle').value = '';
            document.getElementById('notifMessage').value = '';
        }
    };
}

// ==================== MESSAGES CONTACT ====================
async function renderMessages(container) {
    container.innerHTML = `
        <h1 class="admin-section-title"><i class="fas fa-envelope"></i> Messages reçus</h1>
        <div class="panel full-width">
            <div class="messages-list" id="messagesList">
                <div class="empty-state">Chargement...</div>
            </div>
        </div>
    `;
    await loadMessages();
}

async function loadMessages() {
    try {
        const token = getToken();
        const res = await fetch(`${API_URL}/admin/messages`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const messages = await res.json();
        const container = document.getElementById('messagesList');
        
        if (!messages.length) {
            container.innerHTML = '<div class="empty-state">Aucun message reçu</div>';
            return;
        }
        
        container.innerHTML = messages.map(msg => {
            let roleBadge = '';
            if (msg.user_id) {
                if (msg.user_role === 'producer') {
                    roleBadge = '<span style="font-size: 0.7rem; background: var(--accent); padding: 0.2rem 0.5rem; border-radius: 20px;">🎧 Producteur</span>';
                } else if (msg.user_role === 'admin') {
                    roleBadge = '<span style="font-size: 0.7rem; background: var(--danger); padding: 0.2rem 0.5rem; border-radius: 20px;">👑 Admin</span>';
                } else {
                    roleBadge = '<span style="font-size: 0.7rem; background: var(--success); padding: 0.2rem 0.5rem; border-radius: 20px;">🎵 Membre</span>';
                }
            } else {
                roleBadge = '<span style="font-size: 0.7rem; background: var(--warning); padding: 0.2rem 0.5rem; border-radius: 20px;">👤 Visiteur</span>';
            }
            
            return `
            <div class="message-item" style="background: var(--bg-dark); border-radius: 12px; padding: 1rem; margin-bottom: 1rem; border-left: 4px solid ${msg.is_read ? 'var(--border-color)' : 'var(--accent)'};">
                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <div style="flex: 1;">
                        <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                            <strong>${escapeHtml(msg.name)}</strong>
                            <span style="font-size: 0.7rem; color: var(--text-secondary);">${escapeHtml(msg.email)}</span>
                            ${roleBadge}
                        </div>
                        <p style="margin: 0.8rem 0; padding: 0.5rem; background: var(--card-bg); border-radius: 8px;">${escapeHtml(msg.message)}</p>
                        <div style="font-size: 0.65rem; color: var(--text-secondary);">Reçu le: ${new Date(msg.created_at).toLocaleString()}</div>
                    </div>
                    <div class="message-actions" style="display: flex; gap: 0.3rem;">
                        ${!msg.is_read ? `<button class="mark-read-btn btn-secondary" data-id="${msg.id}" style="padding: 0.3rem 0.6rem;">Marquer lu</button>` : ''}
                        <button class="delete-message-btn btn-danger" data-id="${msg.id}" style="padding: 0.3rem 0.6rem;">Supprimer</button>
                    </div>
                </div>
            </div>
        `}).join('');
        
        document.querySelectorAll('.mark-read-btn').forEach(btn => {
            btn.onclick = async () => {
                const id = btn.dataset.id;
                const token = getToken();
                await fetch(`${API_URL}/admin/messages/${id}/read`, {
                    method: 'PUT',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                loadMessages();
            };
        });
        
        document.querySelectorAll('.delete-message-btn').forEach(btn => {
            btn.onclick = async () => {
                const confirmed = await showConfirmModal(
                    'Êtes-vous sûr de vouloir supprimer ce message ?',
                    'Supprimer le message'
                );
                if (confirmed) {
                    const id = btn.dataset.id;
                    const token = getToken();
                    await fetch(`${API_URL}/admin/messages/${id}`, {
                        method: 'DELETE',
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    loadMessages();
                }
            };
        });
        
    } catch (err) {
        console.error('Erreur chargement messages:', err);
        const container = document.getElementById('messagesList');
        if (container) container.innerHTML = '<div class="empty-state">Erreur de chargement</div>';
    }
}

// ==================== FONCTIONS API GÉNÉRALES ====================
async function fetchStats() {
    try {
        const token = getToken();
        const res = await fetch(`${API_URL}/admin/stats`, { headers: { 'Authorization': `Bearer ${token}` } });
        return await res.json();
    } catch { return {}; }
}

async function sendNotificationToUser(userId, title, message) {
    try {
        const token = getToken();
        await fetch(`${API_URL}/admin/notifications`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ user_id: userId, title, message, type: 'admin' })
        });
        showToast('Notification envoyée', 'success');
    } catch (err) { console.error(err); }
}

async function sendNotificationToGroup(role, title, message) {
    try {
        const token = getToken();
        await fetch(`${API_URL}/admin/notifications/group`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ role, title, message, type: 'admin' })
        });
        showToast(`Notification envoyée à ${role || 'tous'} les utilisateurs`, 'success');
    } catch (err) { console.error(err); }
}

// ==================== INITIALISATION ====================
async function init() {
    const isAdmin = await checkAdmin();
    if (!isAdmin) return;
    initNavigation();
    await loadSection('dashboard');
}

init();