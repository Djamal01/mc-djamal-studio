// ==================== INTERFACE DE RECHERCHE ====================
import { searchGlobal, getAllGenres, filterByBpmRange } from '../services/search.js';
import { getAllTracks } from '../models/track.js';
import { renderMinimalTracks } from '../components/card-minimal.js';

let searchInput = null;
let genreFilter = null;
let bpmFilter = null;

export function initSearchUI() {
    searchInput = document.getElementById('globalSearch');
    genreFilter = document.getElementById('filterGenre');
    bpmFilter = document.getElementById('filterBpmRange');
    
    // NE PAS déclencher de recherche automatique au chargement
    // Les événements sont gardés mais ne font que stocker les valeurs
    
    if (searchInput) {
        searchInput.oninput = () => {
            // Seulement stocker la valeur, ne pas chercher
            console.log('Recherche prête - cliquez sur le bouton');
        };
    }
    
    if (genreFilter) {
        genreFilter.onchange = () => {
            console.log('Filtre genre prêt - cliquez sur le bouton');
        };
    }
    
    initBpmSlider();
    initGenreFilter();
    
    // Ajouter un bouton de recherche manuelle
    addSearchButton();
}

function addSearchButton() {
    const searchBar = document.querySelector('.search-bar');
    if (searchBar && !document.getElementById('manualSearchBtn')) {
        const btn = document.createElement('button');
        btn.id = 'manualSearchBtn';
        btn.innerHTML = '<i class="fas fa-search"></i> Rechercher';
        btn.className = 'search-manual-btn';
        btn.style.cssText = `
            background: linear-gradient(135deg, #00f2fe, #b624ff);
            border: none;
            padding: 0.45rem 1rem;
            border-radius: 40px;
            color: #0a0a1a;
            font-weight: 600;
            cursor: pointer;
            margin-left: 0.5rem;
        `;
        btn.onclick = performManualSearch;
        searchBar.appendChild(btn);
    }
}

async function performManualSearch() {
    const searchTerm = searchInput?.value || '';
    const genre = genreFilter?.value || '';
    const min = parseInt(document.getElementById('bpmMin')?.value || 0);
    const max = parseInt(document.getElementById('bpmMax')?.value || 250);
    
    let tracks = await getAllTracks();
    
    if (searchTerm) {
        tracks = await searchGlobal(searchTerm, tracks);
    }
    
    if (genre) {
        tracks = tracks.filter(t => {
            let tags = t.tags;
            if (typeof tags === 'string') tags = tags.split(',');
            return tags && tags.includes(genre.toLowerCase());
        });
    }
    
    if (min > 0 || max < 250) {
        tracks = filterByBpmRange(tracks, min, max);
    }
    
    const gridContainer = document.getElementById('homeTracksGrid');
    if (gridContainer) {
        await renderMinimalTracks(tracks, 'homeTracksGrid', false);
    }
    
    const statsEl = document.getElementById('searchStats');
    if (statsEl) {
        statsEl.textContent = `${tracks.length} morceau(x) trouvé(s)`;
    }
}

export function initBpmSlider() {
    const sliderMin = document.getElementById('bpmMin');
    const sliderMax = document.getElementById('bpmMax');
    const minValue = document.getElementById('bpmMinValue');
    const maxValue = document.getElementById('bpmMaxValue');
    const rangeFill = document.getElementById('bpmRangeFill');
    
    if (!sliderMin || !sliderMax) return;
    
    function updateSlider() {
        let min = parseInt(sliderMin.value);
        let max = parseInt(sliderMax.value);
        
        if (min > max) {
            [min, max] = [max, min];
            sliderMin.value = min;
            sliderMax.value = max;
        }
        
        minValue.textContent = min;
        maxValue.textContent = max;
        
        const percentMin = (min / 250) * 100;
        const percentMax = (max / 250) * 100;
        
        if (rangeFill) {
            rangeFill.style.left = percentMin + '%';
            rangeFill.style.width = (percentMax - percentMin) + '%';
        }
    }
    
    sliderMin.addEventListener('input', updateSlider);
    sliderMax.addEventListener('input', updateSlider);
    updateSlider();
}

async function initGenreFilter() {
    if (!genreFilter) return;
    
    const tracks = await getAllTracks();
    const genres = getAllGenres(tracks);
    
    genreFilter.innerHTML = '<option value="">Tous les genres</option>';
    genres.forEach(genre => {
        const option = document.createElement('option');
        option.value = genre;
        option.textContent = genre.charAt(0).toUpperCase() + genre.slice(1);
        genreFilter.appendChild(option);
    });
}

export function toggleSearchBar(show) {
    const searchBar = document.querySelector('.search-bar');
    if (searchBar) {
        if (show) searchBar.classList.remove('hidden');
        else searchBar.classList.add('hidden');
    }
}