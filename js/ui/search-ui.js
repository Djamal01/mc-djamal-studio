import { searchGlobal, getAllGenres, filterByBpmRange } from '../services/search.js';
import { getAllTracks } from '../models/track.js';
import { renderMinimalTracks } from '../components/card-minimal.js';
import { showToast } from '../core/utils.js';
import { validateSearch } from '../core/validation.js';

let searchInput = null;
let genreFilter = null;
let lastSearchTime = 0;
const SEARCH_COOLDOWN = 2000;

export function initSearchUI() {
    searchInput = document.getElementById('globalSearch');
    genreFilter = document.getElementById('filterGenre');
    initBpmSlider();
    initGenreFilter();
    addSearchButton();
    if (searchInput) searchInput.maxLength = 50;
}

function addSearchButton() {
    const searchBar = document.querySelector('.search-bar');
    if (searchBar && !document.getElementById('manualSearchBtn')) {
        const btn = document.createElement('button');
        btn.id = 'manualSearchBtn';
        btn.innerHTML = '<i class="fas fa-search"></i> Rechercher';
        btn.className = 'search-manual-btn';
        btn.onclick = performManualSearch;
        searchBar.appendChild(btn);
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
            if (document.activeElement === sliderMin) min = max;
            else if (document.activeElement === sliderMax) max = min;
            else [min, max] = [Math.min(min, max), Math.max(min, max)];
            sliderMin.value = min;
            sliderMax.value = max;
        }
        if (minValue) minValue.textContent = min;
        if (maxValue) maxValue.textContent = max;
        if (rangeFill) {
            const percentMin = (min / 250) * 100;
            const percentMax = (max / 250) * 100;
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
    genres.forEach(genre => { const opt = document.createElement('option'); opt.value = genre; opt.textContent = genre.charAt(0).toUpperCase() + genre.slice(1); genreFilter.appendChild(opt); });
}

async function performManualSearch() {
    const now = Date.now();
    if (now - lastSearchTime < SEARCH_COOLDOWN) {
        showToast('Recherche trop rapide, veuillez patienter', 'warning');
        return;
    }
    let searchTerm = searchInput?.value || '';
    const searchCheck = validateSearch(searchTerm);
    if (!searchCheck.valid) { showToast(searchCheck.error, 'error'); return; }
    const genre = genreFilter?.value || '';
    const min = parseInt(document.getElementById('bpmMin')?.value || 0);
    const max = parseInt(document.getElementById('bpmMax')?.value || 250);
    let tracks = await getAllTracks();
    if (searchTerm) tracks = await searchGlobal(searchTerm, tracks);
    if (genre) tracks = tracks.filter(t => { let tags = t.tags; if (typeof tags === 'string') tags = tags.split(','); return tags && tags.includes(genre.toLowerCase()); });
    if (min > 0 || max < 250) tracks = filterByBpmRange(tracks, min, max);
    lastSearchTime = now;
    const gridContainer = document.getElementById('homeTracksGrid');
    if (gridContainer) await renderMinimalTracks(tracks, 'homeTracksGrid', false);
    const statsEl = document.getElementById('searchStats');
    if (statsEl) statsEl.textContent = `${tracks.length} morceau(x) trouvé(s)`;
}

export function toggleSearchBar(show) {
    const searchBar = document.querySelector('.search-bar');
    if (searchBar) show ? searchBar.classList.remove('hidden') : searchBar.classList.add('hidden');
}
export function getCurrentBpmRange() {
    const min = parseInt(document.getElementById('bpmMin')?.value || 0);
    const max = parseInt(document.getElementById('bpmMax')?.value || 250);
    return { min, max };
}

export function filterTracksByBpm(tracks, minBpm, maxBpm) {
    if (minBpm === 0 && maxBpm === 250) return tracks;
    return tracks.filter(track => {
        const bpm = parseInt(track.bpm);
        if (isNaN(bpm)) return false;
        return bpm >= minBpm && bpm <= maxBpm;
    });
}