// ==================== VALIDATION DES ENTRÉES ====================
export function sanitize(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, m => m === '&' ? '&amp;' : m === '<' ? '&lt;' : '&gt;');
}

export function validateUsername(username) {
    if (!username || username.length < 3 || username.length > 20)
        return { valid: false, error: 'Le nom d\'utilisateur doit contenir entre 3 et 20 caractères (lettres, chiffres, _)' };
    if (!/^[a-zA-Z0-9_]+$/.test(username))
        return { valid: false, error: 'Caractères autorisés : a-z, A-Z, 0-9, _' };
    return { valid: true };
}

export function validateEmail(email) {
    if (!email || email.length > 100)
        return { valid: false, error: 'Email trop long (max 100 caractères)' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        return { valid: false, error: 'Email invalide' };
    return { valid: true };
}

export function validatePassword(password) {
    if (!password || password.length < 4)
        return { valid: false, error: 'Le mot de passe doit contenir au moins 4 caractères' };
    if (password.length > 50)
        return { valid: false, error: 'Mot de passe trop long (max 50 caractères)' };
    return { valid: true };
}

export function validateBio(bio) {
    if (bio && bio.length > 500)
        return { valid: false, error: 'La bio ne doit pas dépasser 500 caractères' };
    return { valid: true };
}

export function validateTrackTitle(title) {
    if (!title || title.length < 3 || title.length > 100)
        return { valid: false, error: 'Le titre doit contenir entre 3 et 100 caractères' };
    return { valid: true };
}

export function validateTag(tag) {
    if (!tag || tag.length > 20)
        return { valid: false, error: 'Un tag ne doit pas dépasser 20 caractères' };
    if (!/^[a-zA-Z0-9\-]+$/.test(tag))
        return { valid: false, error: 'Tag invalide (lettres, chiffres, tirets uniquement)' };
    return { valid: true };
}

export function validateTags(tags) {
    if (!tags || tags.length === 0) return { valid: true };
    if (tags.length > 10)
        return { valid: false, error: 'Maximum 10 tags par morceau' };
    for (const tag of tags) {
        const r = validateTag(tag);
        if (!r.valid) return r;
    }
    return { valid: true };
}

export function validateBpm(bpm) {
    if (!bpm || bpm === '---') return { valid: true };
    const num = parseInt(bpm);
    if (isNaN(num) || num < 0 || num > 250)
        return { valid: false, error: 'Le BPM doit être compris entre 0 et 250' };
    return { valid: true };
}

export function validateDescription(desc) {
    if (desc && desc.length > 1000)
        return { valid: false, error: 'La description ne doit pas dépasser 1000 caractères' };
    return { valid: true };
}

export function validateSocialLink(value) {
    if (!value) return { valid: true };
    if (value.length > 100)
        return { valid: false, error: 'Un lien ne doit pas dépasser 100 caractères' };
    if (/[<>'"]/.test(value))
        return { valid: false, error: 'Caractères non autorisés dans le lien' };
    return { valid: true };
}

export function validateComment(content) {
    if (!content || content.length < 1 || content.length > 500)
        return { valid: false, error: 'Le commentaire doit contenir entre 1 et 500 caractères' };
    return { valid: true };
}

export function validateSearch(term) {
    if (term && term.length > 50)
        return { valid: false, error: 'Recherche trop longue (max 50 caractères)' };
    return { valid: true };
}