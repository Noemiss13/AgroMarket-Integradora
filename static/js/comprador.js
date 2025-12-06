// JavaScript para el panel de comprador con Firebase y persistencia offline

document.addEventListener("DOMContentLoaded", () => {
    console.log("Panel de comprador cargado");

    // ===== Estado de conexión =====
    let estaOnline = navigator.onLine;

    window.addEventListener('online', () => {
        estaOnline = true;
        mostrarNotificacion('✅ Conexión restaurada');
    });

    window.addEventListener('offline', () => {
        estaOnline = false;
        mostrarNotificacion('⚠️ Conexión perdida');
    });

    // Inicializar Firebase
    if (typeof inicializarFirebase === "function") {
        const app = inicializarFirebase();
        var db = firebase.firestore();
    } else {
        console.error("❌ Función inicializarFirebase no disponible");
        return;
    }

    // ===== Funcionalidad de filtros =====
    const filterButtons = document.querySelectorAll('.filter-btn');
    const filtersContainer = document.querySelector('.filters-container');

    filterButtons.forEach(btn => {
        if (btn.textContent === 'Filtrar') {
            btn.addEventListener('click', () => {
                if (filtersContainer) {
                    filtersContainer.style.display = filtersContainer.style.display === 'none' ? 'block' : 'none';
                }
            });
        }
    });

    // Botones de ordenamiento
    const sortButtons = document.querySelectorAll('.sort-btn');
    sortButtons.forEach(btn => {
        if (btn.textContent === 'Ordenar') {
            btn.addEventListener('click', () => {
                alert('Función de ordenamiento próximamente');
            });
        }
    });

    // ===== Función para renderizar productos dinámicamente =====
    function renderizarProductos(productos) {
        const grid = document.querySelector('.products-grid');
        if (!grid) return;
        grid.innerHTML = ''; // Limpiar grid

        productos.forEach(producto => {
            const card = document.createElement('div');
            card.classList.add('product-card');
            card.innerHTML = `
                <img src="${producto.imagen || '/static/images/farmer_round.jpg'}" alt="${producto.nombre}" class="product-image">
                <h3>${producto.nombre}</h3>
                <p>${producto.descripcion || ''}</p>
                <span class="price">$${producto.precio || '0.00'}</span>
                <button class="add-to-cart-btn" onclick="agregarAlCarrito('${producto.id}')">Agregar al carrito</button>
            `;
            grid.appendChild(card);
        });
    }

    // ===== Función para agregar productos al carrito =====
    async function agregarAlCarrito(productoId) {
        if (!estaOnline) {
            mostrarNotificacion('❌ No hay conexión a Internet. No se puede agregar al carrito.');
            return;
        }

        try {
            console.log('🛒 Agregando producto al carrito:', productoId);
            const user = firebase.auth().currentUser;
            if (!user) {
                mostrarNotificacion('❌ Debes iniciar sesión para agregar productos al carrito.');
                return;
            }

            const productoRef = db.collection('productos').doc(productoId);
            const productoSnap = await productoRef.get();

            if (!productoSnap.exists) {
                mostrarNotificacion('❌ Producto no encontrado.');
                return;
            }

            const productoData = productoSnap.data();
            const cantidad = 1;

            // Agregar al carrito
            await db.collection('carrito').add({
                producto_id: productoId,
                nombre: productoData.nombre,
                precio: productoData.precio,
                cantidad: cantidad,
                unidad: productoData.unidad || 'kg',
                usuario_id: user.uid,
                fecha_agregado: new Date().toISOString()
            });

            mostrarNotificacion(`✅ ${cantidad} ${productoData.unidad || 'kg'} de ${productoData.nombre} agregado al carrito`);

        } catch (error) {
            console.error('❌ Error agregando al carrito:', error);
            mostrarNotificacion('❌ Error al agregar al carrito. Intenta nuevamente.');
        }
    }

    // ===== Función para mostrar notificaciones =====
    function mostrarNotificacion(mensaje) {
        const notificacion = document.createElement('div');
        notificacion.className = 'notificacion-carrito';
        notificacion.textContent = mensaje;
        notificacion.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--green);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: var(--shadow);
            z-index: 1000;
            font-weight: 500;
        `;
        document.body.appendChild(notificacion);

        setTimeout(() => {
            if (notificacion.parentNode) {
                notificacion.parentNode.removeChild(notificacion);
            }
        }, 3000);
    }

    // ===== Suscribirse a Firestore para datos en tiempo real =====
    db.collection("productos")
      .orderBy("nombre") // Opcional: ordenamiento inicial
      .onSnapshot(snapshot => {
        const productos = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderizarProductos(productos);
        console.log(`🌐 ${productos.length} productos cargados desde Firestore`);
      }, err => {
        console.warn("⚠️ Error al obtener productos:", err);
      });

    console.log("✅ Panel listo con Firebase y persistencia offline");
});
