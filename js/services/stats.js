// ==================== SERVICE STATISTIQUES ====================
import { getAllTracks, getTracksByProducer } from '../models/track.js';
import { getRatingsByTrack } from '../models/rating.js';
import { getCommentsByTrack } from '../models/comment.js';
import { getCurrentUser } from './auth.js';

export async function getProducerStats(producerName) {
    const allTracks = await getAllTracks();
    const currentUser = getCurrentUser();
    const tracks = allTracks.filter(t => t.producer_id === currentUser?.id);
    
    let totalPlays = 0;
    let totalRatings = 0;
    let totalRatingSum = 0;
    let totalComments = 0;
    
    for (const track of tracks) {
        totalPlays += track.plays || 0;
        
        const ratings = await getRatingsByTrack(track.id);
        totalRatings += ratings.length;
        totalRatingSum += ratings.reduce((sum, r) => sum + r.value, 0);
        
        const comments = await getCommentsByTrack(track.id);
        totalComments += comments.length;
    }
    
    const avgRating = totalRatings > 0 ? (totalRatingSum / totalRatings).toFixed(1) : 0;
    
    return {
        totalTracks: tracks.length,
        totalPlays,
        totalRatings,
        totalComments,
        avgRating: parseFloat(avgRating)
    };
}

export async function getTopTracks(limit = 10) {
    const tracks = await getAllTracks();
    return [...tracks]
        .sort((a, b) => (b.plays || 0) - (a.plays || 0))
        .slice(0, limit);
}