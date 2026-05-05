// ==================== COMPRESSION D'IMAGE ====================

// Compresser une image avant upload
export async function compressImage(file, maxWidth = 200, maxHeight = 200, quality = 0.7) {
    return new Promise((resolve, reject) => {
        // Vérifier si c'est une image
        if (!file.type.startsWith('image/')) {
            reject(new Error('Format non supporté'));
            return;
        }
        
        const reader = new FileReader();
        reader.readAsDataURL(file);
        
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            
            img.onload = () => {
                // Calculer les nouvelles dimensions (conserver le ratio)
                let width = img.width;
                let height = img.height;
                
                if (width > height) {
                    if (width > maxWidth) {
                        height = (height * maxWidth) / width;
                        width = maxWidth;
                    }
                } else {
                    if (height > maxHeight) {
                        width = (width * maxHeight) / height;
                        height = maxHeight;
                    }
                }
                
                // Créer un canvas pour redimensionner
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                
                // Convertir en blob avec compression
                canvas.toBlob((blob) => {
                    // Créer un nouveau fichier avec le blob compressé
                    const compressedFile = new File([blob], file.name, {
                        type: 'image/jpeg',
                        lastModified: Date.now()
                    });
                    resolve(compressedFile);
                }, 'image/jpeg', quality);
            };
            
            img.onerror = () => {
                reject(new Error('Erreur chargement image'));
            };
        };
        
        reader.onerror = () => {
            reject(new Error('Erreur lecture fichier'));
        };
    });
}

// Obtenir une URL d'aperçu
export function getImagePreview(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Erreur lecture fichier'));
    });
}