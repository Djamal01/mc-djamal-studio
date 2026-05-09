// ==================== CACHE AVEC EXPIRATION ====================
const cache = new Map();

export function setCache(key, data, ttl = 300000) { // ttl = 5 minutes par défaut
    cache.set(key, {
        data: data,
        expires: Date.now() + ttl
    });
}

export function getCache(key) {
    const item = cache.get(key);
    if (!item) return null;
    if (Date.now() > item.expires) {
        cache.delete(key);
        return null;
    }
    return item.data;
}

export function clearCache(key) {
    if (key) cache.delete(key);
    else cache.clear();
}