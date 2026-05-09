// ==================== GESTION DE LA SIDEBAR ====================
import { getCurrentUser, logout } from '../services/auth.js';
import { getUserAvatarUrl } from '../models/user.js';
import { showLoginModal, showSignupModal } from '../components/modals.js';
import { navigateTo } from './navigation.js';
import { eventManager, EVENTS } from '../core/events.js';
import { showToast } from '../core/utils.js';

let sidebar = null;
let sidebarToggle = null;
let mainContent = null;

export function initSidebar() {
    sidebar = document.getElementById('sidebar');
    sidebarToggle = document.getElementById('sidebarToggle');
    mainContent = document.querySelector('.main-content');

    if (sidebarToggle && sidebar && mainContent) {
        sidebarToggle.onclick = toggleSidebar;
        
        if (window.innerWidth <= 768) {
            sidebar.classList.remove('visible');
            if (mainContent) mainContent.classList.add('expanded');
        }
        
        window.onresize = handleResize;
    setupAutoHideOnContentClick();
    }
    setupAuthButtons();
    updateSidebarUI();
    
    eventManager.on(EVENTS.USER_LOGIN, () => updateSidebarUI());
    eventManager.on(EVENTS.USER_LOGOUT, () => updateSidebarUI());
}

export function toggleSidebar() {
    if (!sidebar || !mainContent) return;
    sidebar.classList.toggle('visible');
    mainContent.classList.toggle('expanded');
}

export function closeSidebar() {
    if (!sidebar || !mainContent) return;
    sidebar.classList.remove('visible');
    mainContent.classList.add('expanded');
}

export function openSidebar() {
    if (!sidebar || !mainContent) return;
    sidebar.classList.add('visible');
    mainContent.classList.remove('expanded');
}

function handleResize() {
    if (!sidebar || !mainContent) return;
    if (window.innerWidth > 768) {
        sidebar.classList.remove('visible');
        mainContent.classList.remove('expanded');
    } else {
        sidebar.classList.remove('visible');
        mainContent.classList.add('expanded');
    }
}

export function updateSidebarUI() {
    const currentUser = getCurrentUser();
    const sidebarUserName = document.getElementById('sidebarUserName');
    const sidebarUserRole = document.getElementById('sidebarUserRole');
    const authButtons = document.getElementById('authButtonsSidebar');
    const logoutBtn = document.getElementById('logoutBtnSidebar');
    const producerMenu = document.getElementById('producerMenu');
    const userAvatarSmall = document.getElementById('userAvatarSmall');
    
    if (currentUser) {
        if (sidebarUserName) sidebarUserName.textContent = currentUser.username;
        if (sidebarUserRole) {
            sidebarUserRole.textContent = currentUser.role === 'producer' ? 'Producteur' : 'Membre';
            sidebarUserRole.style.display = 'block';
        }
        if (authButtons) authButtons.style.display = 'none';
        if (logoutBtn) logoutBtn.style.display = 'block';
        
        if (userAvatarSmall) {
            try {
                const avatarUrl = currentUser.avatar_url ? `http://localhost:3001${currentUser.avatar_url}` : null;
                if (avatarUrl) {
                    userAvatarSmall.innerHTML = `<img src="${avatarUrl}" style="width:100%; height:100%; object-fit:cover;">`;
                } else {
                    userAvatarSmall.innerHTML = '<i class="fas fa-user-circle"></i>';
                }
            } catch(e) {
                userAvatarSmall.innerHTML = '<i class="fas fa-user-circle"></i>';
            }
        }
        
        if (currentUser.role === 'producer') {
            document.body.classList.add('producer');
            if (producerMenu) producerMenu.style.display = 'block';
        } else {
            document.body.classList.remove('producer');
            if (producerMenu) producerMenu.style.display = 'none';
        }
        const statusMap = {
        'free': '🟢 Gratuit',
        'premium': '✅​ Premium',
        'certified': '☑️ Certifié'
    };
    const statusText = statusMap[currentUser.account_status] || '🟢 Gratuit';
    
    // Ajouter ou mettre à jour l'élément de statut
    let statusElement = document.getElementById('userAccountStatus');
    if (!statusElement) {
        statusElement = document.createElement('div');
        statusElement.id = 'userAccountStatus';
        statusElement.className = 'user-status';
        const userInfoDiv = document.querySelector('.user-info-sidebar');
        if (userInfoDiv) userInfoDiv.appendChild(statusElement);
    }
    statusElement.textContent = statusText;
    statusElement.style.cssText = 'font-size: 0.65rem; margin-top: 0.2rem; color: var(--accent);';
        
    } else {
        if (sidebarUserName) sidebarUserName.textContent = 'Visiteur';
        if (sidebarUserRole) sidebarUserRole.style.display = 'none';
        if (authButtons) authButtons.style.display = 'flex';
        if (logoutBtn) logoutBtn.style.display = 'none';
        if (userAvatarSmall) userAvatarSmall.innerHTML = '<i class="fas fa-user-circle"></i>';
        document.body.classList.remove('producer');
        if (producerMenu) producerMenu.style.display = 'none';
    }
}

export function setupAuthButtons() {
    const loginBtn = document.getElementById('loginBtnSidebar');
    const signupBtn = document.getElementById('signupBtnSidebar');
    const logoutBtn = document.getElementById('logoutBtnSidebar');
    
    if (loginBtn) {
        const newLoginBtn = loginBtn.cloneNode(true);
        loginBtn.parentNode.replaceChild(newLoginBtn, loginBtn);
        newLoginBtn.onclick = () => showLoginModal();
    }
    
    if (signupBtn) {
        const newSignupBtn = signupBtn.cloneNode(true);
        signupBtn.parentNode.replaceChild(newSignupBtn, signupBtn);
        newSignupBtn.onclick = () => showSignupModal();
    }
    
    if (logoutBtn) {
        const newLogoutBtn = logoutBtn.cloneNode(true);
        logoutBtn.parentNode.replaceChild(newLogoutBtn, logoutBtn);
        newLogoutBtn.onclick = () => {
            logout();
            updateSidebarUI();
            navigateTo('home');
            showToast('Déconnecté', 'info');
        };
    }
}
function setupAutoHideOnContentClick() {
    if (!mainContent) return;
    
    mainContent.addEventListener('click', (e) => {
        // Vérifier si on est sur mobile (largeur <= 768px)
        if (window.innerWidth <= 768) {
            // Vérifier si la sidebar est visible
            if (sidebar && sidebar.classList.contains('visible')) {
                // Masquer la sidebar
                sidebar.classList.remove('visible');
                mainContent.classList.add('expanded');
            }
        }
    });
    
    // Également masquer quand on clique sur un lien de navigation dans la sidebar
    const navLinks = document.querySelectorAll('.nav-item');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 768 && sidebar) {
                sidebar.classList.remove('visible');
                if (mainContent) mainContent.classList.add('expanded');
            }
        });
    });
}
