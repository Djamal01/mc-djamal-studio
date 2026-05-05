// ==================== SERVICE D'EMAIL (MODE TEST) ====================
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// Version TEST - Affiche juste le lien dans la console
async function sendWelcomeEmail(email, username, verificationToken) {
    const verificationUrl = `${FRONTEND_URL}/verify?token=${verificationToken}`;
    
    console.log('\n📧 ===== EMAIL DE BIENVENUE (MODE TEST) =====');
    console.log(`👤 Utilisateur: ${username}`);
    console.log(`📧 Email: ${email}`);
    console.log(`🔗 Lien de vérification: ${verificationUrl}`);
    console.log('==========================================\n');
    
    return true;
}

// Version TEST pour réinitialisation
async function sendPasswordResetEmail(email, username, resetToken) {
    const resetUrl = `${FRONTEND_URL}/reset-password?token=${resetToken}`;
    
    console.log('\n📧 ===== EMAIL DE RÉINITIALISATION (MODE TEST) =====');
    console.log(`👤 Utilisateur: ${username}`);
    console.log(`📧 Email: ${email}`);
    console.log(`🔗 Lien de réinitialisation: ${resetUrl}`);
    console.log('==================================================\n');
    
    return true;
}

module.exports = { sendWelcomeEmail, sendPasswordResetEmail };