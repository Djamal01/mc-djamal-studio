// ==================== SERVICE DE RECHERCHE ====================
import { getAllTracks } from '../models/track.js';
import { debounce } from '../core/utils.js';

// Filtrer par plage de BPM
export function filterByBpmRange(tracks, minBpm, maxBpm) {
    if (!minBpm && !maxBpm) return tracks;
    if (minBpm === 0 && maxBpm === 250) return tracks;
    
    return tracks.filter(track => {
        const bpm = parseInt(track.bpm);
        if (isNaN(bpm)) return false;
        return bpm >= minBpm && bpm <= maxBpm;
    });
}

// Récupérer tous les genres uniques
export function getAllGenres(tracks) {
    const genres = new Set();
    tracks.forEach(track => {
        let tagsArray = track.tags;
        if (typeof tagsArray === 'string') {
            tagsArray = tagsArray.split(',');
        }
        if (tagsArray && Array.isArray(tagsArray)) {
            tagsArray.forEach(tag => {
                if (tag && tag.trim()) {
                    genres.add(tag.trim());
                }
            });
        }
    });
    return Array.from(genres).sort();
}

// Filtrer les morceaux
export function filterTracks(tracks, filters) {
    let filtered = [...tracks];
    
    if (filters.title) {
        const titleSearch = filters.title.toLowerCase();
        filtered = filtered.filter(t => t.title?.toLowerCase().includes(titleSearch));
    }
    
    if (filters.tag) {
        const tagSearch = filters.tag.toLowerCase();
        filtered = filtered.filter(t => {
            let tagsArray = t.tags;
            if (typeof tagsArray === 'string') tagsArray = tagsArray.split(',');
            return tagsArray && tagsArray.some(tag => tag.toLowerCase().includes(tagSearch));
        });
    }
    
    if (filters.bpm) {
        filtered = filtered.filter(t => parseInt(t.bpm) === parseInt(filters.bpm));
    }
    
    if (filters.bpmRange) {
        const [min, max] = filters.bpmRange.split('-').map(Number);
        filtered = filterByBpmRange(filtered, min, max);
    }
    
    return filtered;
}

// Recherche globale
export async function searchGlobal(searchTerm, tracks = null) {
    const sourceTracks = tracks || await getAllTracks();
    if (!searchTerm) return sourceTracks;
    const term = searchTerm.toLowerCase();
    return sourceTracks.filter(track => 
        track.title?.toLowerCase().includes(term) ||
        track.producer_name?.toLowerCase().includes(term)
    );
}

export const debouncedSearch = debounce(async (searchTerm, callback, tracks) => {
    const results = await searchGlobal(searchTerm, tracks);
    if (callback) callback(results);
}, 300);