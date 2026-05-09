// Remplacer par :
export { 
    apiLogin, apiRegister, apiLogout, getCurrentUserAPI,
    apiGetAllTracks, apiUploadTrack, apiDeleteTrack, apiUpdateTrack,
    apiGetCommentsByTrack, apiAddComment,
    apiGetRatingsByTrack, apiAddRating, apiGetUserRating,
    apiGetAllUsers, apiGetUserByUsername, apiUpdateUserProfile, apiUpdateUserAvatar,
    apiGetNotifications, apiMarkAsRead, apiDeleteNotification, apiMarkAllAsRead
} from './api.js';

export { 
    login, signup, logout, getCurrentUser, initAuth, 
    isAuthenticated, isProducer, isMember, updateCurrentUser, 
    updateUser, startBanCheck, stopBanCheck
} from './auth.js';

export { searchGlobal, getAllGenres, filterByBpmRange, debouncedSearch } from './search.js';
export { getProducerStats, getTopTracks } from './stats.js';