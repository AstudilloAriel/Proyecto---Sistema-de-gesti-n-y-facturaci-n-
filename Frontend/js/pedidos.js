/* ============================================
   GESTIÓN DE PEDIDOS - CONECTADO A MYSQL
   ============================================ */

// URL del backend
const API_PEDIDOS_URL = 'http://localhost:3000/api/pedidos';

// Cargar pedidos desde MySQL
async function loadOrdersFromDB() {
    try {
        const response = await fetch(API_PEDIDOS_URL);
        const result = await response.json();

        if (result.success) {
            return result.data;
        } else {
            console.error('Error al cargar pedidos');
            return [];
        }
    } catch (error) {
        console.error('Error al cargar pedidos:', error);
        return [];
    }
}

// Crear pedido en MySQL
async function createOrder(tipo) {
    try {
        const carrito = getCart();

        if (carrito.length === 0) {
            toast('El carrito está vacío', 'warning');
            return null;
        }

        const totals = getTotals();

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
            clearCart();
            toast('Pedido creado exitosamente: ' + result.codigo_pedido, 'success');

            if (document.body.dataset.page === 'pedidos') {
                renderOrders();
            }

            return result;
        } else {
            toast('Error al crear pedido', 'error');
            return null;
        }
    } catch (error) {
        console.error('Error al crear pedido:', error);
        toast('Error de conexión con el servidor', 'error');
        return null;
    }
}

// Actualizar estado del pedido en MySQL
async function updateOrderStatus(id_pedido, nuevoEstado) {
    try {
        const response = await fetch(`${API_PEDIDOS_URL}/${id_pedido}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ estado: nuevoEstado })
        });

        const result = await response.json();

        if (result.success) {
            toast('Estado del pedido actualizado', 'success');

            if (document.body.dataset.page === 'pedidos') {
                renderOrders();
            }

            return true;
        } else {
            toast('Error al actualizar pedido', 'error');
            return false;
        }
    } catch (error) {
        console.error('Error al actualizar pedido:', error);
        toast('Error de conexión', 'error');
        return false;
    }
}

// Renderizar tabla de pedidos
async function renderOrders(filtroEstado = 'todos') {
    const ordersTableBody = document.getElementById('ordersTableBody');

    if (!ordersTableBody) return;

    // Cargar desde MySQL
    const pedidos = await loadOrdersFromDB();

    // Filtrar por estado
    let pedidosFiltrados = pedidos;
    if (filtroEstado !== 'todos') {
        pedidosFiltrados = pedidos.filter(p => p.estado === filtroEstado);
    }

    // Ordenar por fecha (más reciente primero)
    pedidosFiltrados.sort((a, b) => new Date(b.fecha_pedido) - new Date(a.fecha_pedido));

    // Limpiar tabla
    ordersTableBody.innerHTML = '';

    if (pedidosFiltrados.length === 0) {
        ordersTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center">No hay pedidos con este filtro</td>
            </tr>
        `;
        return;
    }

    // Renderizar pedidos
    pedidosFiltrados.forEach(pedido => {
        const row = document.createElement('tr');

        // Determinar clase de estado
        let estadoClass = '';
        switch (pedido.estado) {
            case 'pendiente': estadoClass = 'status-pending'; break;
            case 'preparando': estadoClass = 'status-preparing'; break;
            case 'listo': estadoClass = 'status-ready'; break;
            case 'entregado': estadoClass = 'status-delivered'; break;
            case 'cancelado': estadoClass = 'status-cancelled'; break;
        }

        row.innerHTML = `
            <td>${pedido.codigo_pedido}</td>
            <td>${pedido.tipo_servicio}</td>
            <td>${formatDateTime(pedido.fecha_pedido)}</td>
            <td>${pedido.num_items || 0}</td>
            <td>${formatCurrency(pedido.total)}</td>
            <td>
                <span class="badge ${estadoClass}">${pedido.estado}</span>
            </td>
            <td class="actions-cell">
                <button class="btn btn-small" onclick="viewOrderDetails(${pedido.id_pedido})">
                    Ver
                </button>
                ${pedido.estado === 'pendiente' ? `
                    <button class="btn btn-small btn-primary" onclick="updateOrderStatus(${pedido.id_pedido}, 'preparando')">
                        Preparar
                    </button>
                ` : ''}
                ${pedido.estado === 'preparando' ? `
                    <button class="btn btn-small btn-success" onclick="updateOrderStatus(${pedido.id_pedido}, 'listo')">
                        Listo
                    </button>
                ` : ''}
                ${pedido.estado === 'listo' ? `
                    <button class="btn btn-small btn-success" onclick="updateOrderStatus(${pedido.id_pedido}, 'entregado')">
                        Entregar
                    </button>
                ` : ''}
                ${pedido.estado !== 'entregado' && pedido.estado !== 'cancelado' ? `
                    <button class="btn btn-small btn-danger" onclick="updateOrderStatus(${pedido.id_pedido}, 'cancelado')">
                        Cancelar
                    </button>
                ` : ''}
            </td>
        `;

        ordersTableBody.appendChild(row);
    });
}

// Ver detalles del pedido
async function viewOrderDetails(id_pedido) {
    try {
        const pedidos = await loadOrdersFromDB();
        const pedido = pedidos.find(p => p.id_pedido === id_pedido);

        if (!pedido) {
            toast('Pedido no encontrado', 'error');
            return;
        }

        let detalles = `PEDIDO: ${pedido.codigo_pedido}\n`;
        detalles += `Fecha: ${formatDateTime(pedido.fecha_pedido)}\n`;
        detalles += `Tipo: ${pedido.tipo_servicio}\n`;
        detalles += `Estado: ${pedido.estado}\n\n`;
        detalles += `PRODUCTOS:\n`;

        if (pedido.items && pedido.items.length > 0) {
            pedido.items.forEach(item => {
                detalles += `${item.nombre_producto} x${item.cantidad} = ${formatCurrency(item.subtotal)}\n`;
            });
        } else {
            detalles += 'Sin items\n';
        }

        detalles += `\n`;
        detalles += `Subtotal: ${formatCurrency(pedido.subtotal)}\n`;
        detalles += `IVA (12%): ${formatCurrency(pedido.iva)}\n`;
        detalles += `TOTAL: ${formatCurrency(pedido.total)}`;

        alert(detalles);
    } catch (error) {
        console.error('Error al ver detalles:', error);
        toast('Error al cargar detalles', 'error');
    }
}

// Configurar filtros de estado
function setupOrderFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', function () {
            // Remover clase active de todos
            filterButtons.forEach(b => b.classList.remove('active'));

            // Agregar clase active al clickeado
            this.classList.add('active');

            // Obtener estado y filtrar
            const status = this.dataset.status;
            renderOrders(status);
        });
    });
}

// Configurar botón de nuevo pedido
function setupNewOrderButton() {
    const btnNewOrder = document.getElementById('btnNewOrder');

    if (btnNewOrder) {
        btnNewOrder.addEventListener('click', () => {
            window.location.href = 'menu.html';
        });
    }
}

// Actualizar info del carrito actual
function updateCurrentOrderInfo() {
    const currentItems = document.getElementById('currentItems');
    const currentTotal = document.getElementById('currentTotal');

    if (!currentItems || !currentTotal) return;

    const totals = getTotals();

    currentItems.textContent = totals.items;
    currentTotal.textContent = formatCurrency(totals.total);
}

// Inicializar si estamos en la página de pedidos
if (document.body.dataset.page === 'pedidos') {
    document.addEventListener('DOMContentLoaded', async () => {
        await renderOrders();
        setupOrderFilters();
        setupNewOrderButton();
        updateCurrentOrderInfo();
        console.log('✅ Página de pedidos inicializada (conectada a MySQL)');
    });
}