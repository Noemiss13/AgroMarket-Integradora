// ===== Service Worker - AgroMarket PWA (Mejorado Offline Dinámico) =====

const CACHE_STATIC = "agromarket-static-v10";
const CACHE_DYNAMIC = "agromarket-dynamic-v10";

// Archivos estáticos esenciales
const STATIC_ASSETS = [
  "/static/css/estilos_comprador.css",
  "/static/js/comprador.js",
  "/static/images/logo.png",
  "/static/images/icons/icon-48.png",
  "/static/images/icons/icon-72.png",
  "/static/images/icons/icon-144.png",
  "/static/images/icons/icon-192.png",
  "/static/images/icons/icon-512.png",
  "/static/catalogo_offline.html",
  "/static/offline.html",
  "/static/restringido_offline.html",
];

// Rutas restringidas que no deben usarse offline
const OFFLINE_RESTRICTED = [
  "/auth/register",
  "/auth/login",
  "/vendedor/agregar_producto",
  "/vendedor/editar_producto",
  "/vendedor/editar_perfil",
];

// ===== Instalación =====
self.addEventListener("install", (event) => {
  console.log("📦 Instalando Service Worker...");
  event.waitUntil(
    caches.open(CACHE_STATIC).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// ===== Activación =====
self.addEventListener("activate", (event) => {
  console.log("✅ Service Worker activo");
  const allowedCaches = [CACHE_STATIC, CACHE_DYNAMIC];
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (!allowedCaches.includes(key)) return caches.delete(key);
        })
      )
    )
  );
  self.clients.claim();
});

// ===== Interceptar peticiones =====
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Ignorar métodos distintos a GET
  if (event.request.method !== "GET") return;

  // 🔒 Rutas restringidas
  if (OFFLINE_RESTRICTED.includes(url.pathname)) {
    event.respondWith(
      fetch(event.request).catch(() => {
        console.warn(`🔒 Ruta restringida sin conexión: ${url.pathname}`);
        return caches.match("/static/restringido_offline.html");
      })
    );
    return;
  }

  // 🧭 Navegación (páginas HTML)
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_DYNAMIC).then((cache) =>
            cache.put(event.request, copy)
          );
          console.log("🌐 Página HTML cargada desde red:", url.pathname);
          return response;
        })
        .catch(async () => {
          console.warn("⚠️ Offline, mostrando página en caché:", url.pathname);
          const cached = await caches.match(event.request);
          return cached || caches.match("/static/catalogo_offline.html");
        })
    );
    return;
  }

  // 📦 Datos dinámicos de productos (Firestore / JSON)
  if (url.pathname.includes("/productos") || url.pathname.includes("/detalle_producto")) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_DYNAMIC).then((cache) => {
            cache.put(event.request, clone);
          });
          console.log("🌐 Datos de productos actualizados desde red:", url.pathname);
          return res;
        })
        .catch(() => {
          console.warn("⚠️ Sin conexión, usando datos cacheados:", url.pathname);
          return caches.match(event.request).then((cachedRes) => {
            return (
              cachedRes ||
              new Response(JSON.stringify([]), {
                headers: { "Content-Type": "application/json" },
              })
            );
          });
        })
    );
    return;
  }

  // 🖼️ Archivos estáticos (CSS, JS, imágenes)
  if (url.pathname.match(/\.(css|js|png|jpg|jpeg|svg|ico)$/)) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        return (
          cached ||
          fetch(event.request)
            .then((res) => {
              const resClone = res.clone();
              caches.open(CACHE_DYNAMIC).then((cache) =>
                cache.put(event.request, resClone)
              );
              return res;
            })
            .catch(() => caches.match("/static/offline.html"))
        );
      })
    );
    return;
  }

  
  // ⚡ Fallback general
  event.respondWith(
    fetch(event.request).catch(() => caches.match("/static/offline.html"))
  );
});
