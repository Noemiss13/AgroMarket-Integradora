// perfil.js
let auth = null;
let db = null;
let currentUser = null;
let userData = null;

// Inicializar Firebase usando la instancia de firebase-config.js
async function initializeFirebase() {
    try {
        if (typeof firebase === 'undefined') {
            throw new Error('Firebase SDK no está cargado');
        }
        auth = firebase.auth();
        db = window.dbInstance; // 👈 importante
        console.log('✅ Firebase inicializado correctamente (perfil)');
        return true;
    } catch (error) {
        console.error('❌ Error inicializando Firebase:', error);
        return false;
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    const ok = await initializeFirebase();
    if (ok) {
        await loadUserData();
    }
});

// Aquí iría todo el resto de funciones: loadUserData(), updateProfileUI(), updateNavbarVisibility()...
