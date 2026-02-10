/* ============================================
   RENDERIZACIÓN DEL CARRITO
   ============================================ */

// Renderizar carrito (solo en página carrito.html)
const API_PEDIDOS_URL = 'http://localhost:3000/api/pedidos';


function renderCart() {
    const cartTableBody = document.getElementById('cartTableBody');
    const summarySubtotal = document.getElementById('summarySubtotal');
    const summaryTax = document.getElementById('summaryTax');
    const summaryTotal = document.getElementById('summaryTotal');

    if (!cartTableBody) return;

    const carrito = getCart();
    const totals = getTotals();

    // Limpiar tabla
    cartTableBody.innerHTML = '';

    if (carrito.length === 0) {
        cartTableBody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center">El carrito está vacío</td>
      </tr>
    `;
    } else {
        carrito.forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
        <td>${item.nombre}</td>
        <td>${formatCurrency(item.precio)}</td>
        <td>
          <input type="number" value="${item.cantidad}" min="1" 
                 data-id="${item.id_producto}" 
                 class="qty-input" 
                 style="width: 60px; padding: 4px; text-align: center; background-color: var(--color-bg-tertiary); color: var(--color-text-primary); border: 1px solid var(--color-border); border-radius: 4px;">
        </td>
        <td>${formatCurrency(item.subtotal)}</td>
        <td>
          <button class="btn btn-small btn-danger btn-remove-item" data-id="${item.id_producto}">
            Eliminar
          </button>
        </td>
      `;
            cartTableBody.appendChild(row);
        });
    }

    // Actualizar totales
    if (summarySubtotal) summarySubtotal.textContent = formatCurrency(totals.subtotal);
    if (summaryTax) summaryTax.textContent = formatCurrency(totals.iva);
    if (summaryTotal) summaryTotal.textContent = formatCurrency(totals.total);

    // Agregar eventos
    attachCartEvents();
}

// Eventos del carrito
function attachCartEvents() {
    // Botones de eliminar (clase específica para evitar conflictos)
    const removeButtons = document.querySelectorAll('.btn-remove-item');
    removeButtons.forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            const productId = parseInt(this.dataset.id);
            console.log('Eliminando producto ID:', productId); // Debug

            if (confirm('¿Eliminar este producto del carrito?')) {
                const success = removeFromCart(productId);
                if (success) {
                    toast('Producto eliminado del carrito', 'info');
                    renderCart(); // Re-renderizar inmediatamente
                } else {
                    toast('Error al eliminar el producto', 'error');
                }
            }
        });
    });

    // Inputs de cantidad
    const qtyInputs = document.querySelectorAll('.qty-input');
    qtyInputs.forEach(input => {
        input.addEventListener('change', function (e) {
            const productId = parseInt(this.dataset.id);
            const newQty = parseInt(this.value);
            console.log('Actualizando cantidad:', productId, newQty); // Debug

            if (newQty > 0) {
                updateQty(productId, newQty);
                renderCart(); // Re-renderizar
                toast('Cantidad actualizada', 'success');
            }
        });
    });

    // Botón vaciar carrito
    const btnClearCart = document.getElementById('btnClearCart');
    if (btnClearCart) {
        // Remover listeners anteriores
        const newBtn = btnClearCart.cloneNode(true);
        btnClearCart.parentNode.replaceChild(newBtn, btnClearCart);

        newBtn.addEventListener('click', function (e) {
            e.preventDefault();
            if (confirm('¿Vaciar todo el carrito?')) {
                clearCart();
                renderCart(); // Re-renderizar
                toast('Carrito vaciado', 'info');
            }
        });
    }

    // Botón confirmar pedido
    const btnCheckout = document.getElementById('btnCheckout');
    if (btnCheckout) {
        // Remover listeners anteriores
        const newBtnCheckout = btnCheckout.cloneNode(true);
        btnCheckout.parentNode.replaceChild(newBtnCheckout, btnCheckout);

        newBtnCheckout.addEventListener('click', async function (e) {  // ← AGREGAR async
            e.preventDefault();
            const carrito = getCart();

            if (carrito.length === 0) {
                toast('El carrito está vacío', 'warning');
                return;
            }

            // Obtener tipo de servicio
            const tipoServicio = document.querySelector('input[name="deliveryType"]:checked');
            const tipo = tipoServicio ? tipoServicio.value : 'local';

            // Calcular totales
            const totals = getTotals();

            // Crear pedido en MySQL
            try {
                const response = await fetch(API_PEDIDOS_URL, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        tipo_servicio: tipo,
                        subtotal: totals.subtotal,
                        iva: totals.iva,
                        total: totals.total,
                        items: carrito
                    })
                });

                const result = await response.json();

                if (result.success) {
                    // Limpiar carrito
                    clearCart();

                    toast('Pedido creado exitosamente: ' + result.codigo_pedido, 'success');

                    setTimeout(() => {
                        window.location.href = 'pedidos.html';
                    }, 1500);
                } else {
                    toast('Error al crear el pedido', 'error');
                }
            } catch (error) {
                console.error('Error al crear pedido:', error);
                toast('Error de conexión con el servidor', 'error');
            }
        });
    }
}

// Inicializar si estamos en la página de carrito
if (document.body.dataset.page === 'carrito') {
    document.addEventListener('DOMContentLoaded', () => {
        renderCart();
        console.log('✅ Página de carrito inicializada');
    });
}