/**
 * carrito.js - Manejo dinámico del carrito de AgroMarket
 */

let db;
let carritoItems = [];

// Inicializa Firebase para el carrito
async function initFirebaseCarrito() {
    try {
        if (typeof firebase === 'undefined') return false;
        db = firebase.app().firestore();
        return true;
    } catch (e) {
        console.error('Error inicializando Firebase (carrito):', e);
        return false;
    }
}

// Obtener carrito desde Firestore
async function cargarCarrito(userId) {
    if (!db) return;

    try {
        const carritoRef = db.collection('carrito').doc(userId);
        const doc = await carritoRef.get();

        if (doc.exists) {
            carritoItems = doc.data().items || [];
            renderizarCarrito();
            renderizarResumen();
        } else {
            console.log('Carrito vacío o no encontrado');
        }
    } catch (e) {
        console.error('Error cargando carrito desde Firestore:', e);
    }
}

// Renderizar productos en el carrito
function renderizarCarrito() {
    const lista = document.querySelector('.productos-lista');
    if (!lista) return;

    lista.innerHTML = ''; // Limpiar contenido previo

    if (carritoItems.length === 0) {
        lista.innerHTML = '<p>Tu carrito está vacío</p>';
        return;
    }

    carritoItems.forEach(item => {
        const productoHTML = `
        <div class="producto-carrito-item">
            <div class="producto-imagen">
                <img src="${item.imagen || '/static/images/default-product.png'}" alt="${item.nombre}" loading="lazy">
            </div>
            <div class="producto-info">
                <h3>${item.nombre}</h3>
                <div class="producto-details">
                    <span class="producto-origin">${item.origen || 'Local'} • ${item.unidad || 'kg'}</span>
                </div>
                <div class="producto-cantidad">
                    <div class="cantidad-controls">
                        <span class="cantidad-display">${item.cantidad} ${item.unidad || 'kg'}</span>
                    </div>
                </div>
            </div>
            <div class="producto-precio">
                <span>$${(item.precio * item.cantidad).toFixed(2)}</span>
            </div>
        </div>`;
        lista.insertAdjacentHTML('beforeend', productoHTML);
    });
}

// Renderizar resumen del pedido
function renderizarResumen() {
    const resumen = document.querySelector('.checkout-summary');
    if (!resumen) return;

    const subtotal = carritoItems.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
    const envio = 4.50;
    const impuestos = subtotal * 0.1;
    const total = subtotal + envio + impuestos;

    resumen.innerHTML = `
        <h3>Resumen del pedido</h3>
        <div class="summary-line">
            <span>Subtotal</span>
            <span>$${subtotal.toFixed(2)}</span>
        </div>
        <div class="summary-line">
            <span>Envío estimado</span>
            <span>$${envio.toFixed(2)}</span>
        </div>
        <div class="summary-line">
            <span>Impuestos</span>
            <span>$${impuestos.toFixed(2)}</span>
        </div>
        <div class="summary-line total">
            <span>Total</span>
            <span>$${total.toFixed(2)}</span>
        </div>`;
}

// Inicialización
document.addEventListener('DOMContentLoaded', async () => {
    const init = await initFirebaseCarrito();
    if (init) {
        // Suponiendo que tu usuario tiene un ID de sesión en una variable global
        const userId = window.USER_ID || 'usuario_demo';
        cargarCarrito(userId);
        console.log('Carrito dinámico inicializado');
    }
});
