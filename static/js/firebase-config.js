// Configuración de Firebase para AgroMarket Web
// Configuración real de Firebase para agromarket-625b2

const firebaseConfig = {
  apiKey: "AIzaSyDZWmY0ggZthOKv17yHH57pkXsie_U2YnI",
  authDomain: "agromarket-625b2.firebaseapp.com",
  projectId: "agromarket-625b2",
  storageBucket: "agromarket-625b2.firebasestorage.app",
  messagingSenderId: "18163605615",
  appId: "1:18163605615:web:6910d608e280b028d6ad9a",
  measurementId: "G-CVL9DRNMG1"
};

// Exportar la configuración para uso en otros archivos
window.firebaseConfig = firebaseConfig;

// Función para inicializar Firebase (corregida)
function inicializarFirebase() {
  try {
    console.log('🔄 Inicializando Firebase...');
    const startTime = performance.now();
    
    if (typeof firebase === 'undefined') {
      throw new Error('Firebase SDK no está cargado');
    }
    
    // Verificar si ya está inicializado
    if (firebase.apps.length > 0) {
      console.log('✅ Firebase ya está inicializado');
      return firebase.app();
    }
    
    // Verificar que la configuración esté completa
    if (!firebaseConfig || !firebaseConfig.apiKey) {
      throw new Error('Configuración de Firebase incompleta');
    }
    
    // Inicializar Firebase con configuración completa
    const app = firebase.initializeApp(firebaseConfig);
    console.log('✅ Firebase inicializado correctamente');
    
    // ======================================================
    // 🔹 CONFIGURAR FIRESTORE SOLO SI NO EXISTE INSTANCIA PREVIA
    // ======================================================
    let db;
    if (!window.dbInstance) {
      db = firebase.firestore();

      try {
        db.settings({
          cacheSizeBytes: firebase.firestore.CACHE_SIZE_UNLIMITED,
          ignoreUndefinedProperties: true
        });

        // 🔹 Habilitar modo offline (persistencia local)
        db.enablePersistence()
          .then(() => {
            console.log('📦 Persistencia offline activada correctamente.');
          })
          .catch(function (err) {
            if (err.code === 'failed-precondition') {
              console.warn('⚠️ Persistencia no disponible: varias pestañas abiertas.');
            } else if (err.code === 'unimplemented') {
              console.warn('⚠️ Persistencia no soportada en este navegador.');
            } else {
              console.error('❌ Error al activar persistencia:', err);
            }
          });

        // Guardar instancia global para no reconfigurar Firestore
        window.dbInstance = db;

      } catch (error) {
        console.warn('⚠️ Firestore ya estaba configurado:', error.message);
        db = firebase.firestore();
      }
    } else {
      console.log('⚙️ Reutilizando instancia existente de Firestore.');
      db = window.dbInstance;
    }
    // ======================================================
    
    const endTime = performance.now();
    console.log(`✅ Firebase configurado en ${(endTime - startTime).toFixed(2)}ms`);
    return app;
    
  } catch (error) {
    console.error('❌ Error inicializando Firebase:', error);
    console.error('❌ Configuración:', firebaseConfig);
    throw error;
  }
}

// Exportar la función de inicialización
window.inicializarFirebase = inicializarFirebase;

// Inicializar Firebase cuando esté disponible (solo si no hay otros scripts)
if (typeof firebase !== 'undefined' && !window.firebaseInitialized) {
  try {
    // Verificar que la configuración esté disponible
    if (window.firebaseConfig) {
      inicializarFirebase();
      window.firebaseInitialized = true;
    } else {
      console.error('❌ Configuración de Firebase no disponible');
    }
  } catch (error) {
    console.error('❌ Error en inicialización automática:', error);
  }
}
