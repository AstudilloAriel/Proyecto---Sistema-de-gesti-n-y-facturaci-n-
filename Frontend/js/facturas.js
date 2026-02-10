/* ============================================
   GESTIÓN DE FACTURAS - CONECTADO A MYSQL
   ============================================ */

// URL del backend
const API_FACTURAS_URL = 'http://localhost:3000/api/facturas';
const API_PEDIDOS_URL = 'http://localhost:3000/api/pedidos';

// Cargar facturas desde MySQL
async function loadInvoicesFromDB() {
    try {
        const response = await fetch(API_FACTURAS_URL);
        const result = await response.json();

        if (result.success) {
            return result.data;
        } else {
            console.error('Error al cargar facturas');
            return [];
        }
    } catch (error) {
        console.error('Error al cargar facturas:', error);
        return [];
    }
}

// Cargar pedidos desde MySQL
async function loadPedidosFromDB() {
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

// Generar factura en MySQL
async function generateInvoice(pedido, cliente, metodo_pago = 'Efectivo') {
    try {
        const response = await fetch(API_FACTURAS_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id_pedido: pedido.id_pedido,
                tipo_cliente: cliente.tipo_cliente || 'consumidor',
                identificacion: cliente.cedula,
                nombres: cliente.nombres,
                direccion: cliente.direccion || '',
                telefono: cliente.telefono || '',
                email: cliente.correo || '',
                metodo_pago: metodo_pago
            })
        });

        const result = await response.json();

        if (result.success) {
            toast('Factura generada exitosamente: ' + result.codigo_factura, 'success');
            console.log('Factura generada:', result);
            return result;
        } else {
            toast('Error al generar factura', 'error');
            return null;
        }
    } catch (error) {
        console.error('Error al generar factura:', error);
        toast('Error de conexión con el servidor', 'error');
        return null;
    }
}

// Renderizar tabla de facturas
async function renderInvoices() {
    const invoicesTableBody = document.getElementById('invoicesTableBody');
    const emptyInvoices = document.getElementById('emptyInvoices');

    if (!invoicesTableBody) return;

    // Cargar desde MySQL
    const facturas = await loadInvoicesFromDB();

    // Ordenar por fecha (más reciente primero)
    facturas.sort((a, b) => new Date(b.fecha_emision) - new Date(a.fecha_emision));

    // Limpiar tabla
    invoicesTableBody.innerHTML = '';

    if (facturas.length === 0) {
        invoicesTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">No hay facturas registradas</td>
            </tr>
        `;
        if (emptyInvoices) emptyInvoices.style.display = 'block';
        return;
    }

    if (emptyInvoices) emptyInvoices.style.display = 'none';

    // Renderizar facturas
    facturas.forEach(factura => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${factura.codigo_factura}</td>
            <td>${formatDate(factura.fecha_emision)}</td>
            <td>${factura.nombres}</td>
            <td>${factura.identificacion}</td>
            <td>${formatCurrency(factura.total)}</td>
            <td>
                <button class="btn btn-small" onclick="viewInvoiceDetails('${factura.codigo_factura}')">
                    Ver
                </button>
                <button class="btn btn-small btn-secondary" onclick="printInvoice('${factura.codigo_factura}')">
                    Imprimir
                </button>
            </td>
        `;
        invoicesTableBody.appendChild(row);
    });
}

// Ver detalles de factura
async function viewInvoiceDetails(codigo_factura) {
    try {
        const facturas = await loadInvoicesFromDB();
        const factura = facturas.find(f => f.codigo_factura === codigo_factura);

        if (!factura) {
            toast('Factura no encontrada', 'error');
            return;
        }

        // Cargar items del pedido
        const pedidos = await loadPedidosFromDB();
        const pedido = pedidos.find(p => p.id_pedido === factura.id_pedido);

        let detalles = `FACTURA: ${factura.codigo_factura}\n`;
        detalles += `Fecha: ${formatDateTime(factura.fecha_emision)}\n\n`;
        detalles += `CLIENTE:\n`;
        detalles += `Nombre: ${factura.nombres}\n`;
        detalles += `Identificación: ${factura.identificacion}\n`;
        detalles += `Teléfono: ${factura.telefono || 'N/A'}\n`;
        detalles += `Correo: ${factura.email || 'N/A'}\n`;
        detalles += `Dirección: ${factura.direccion || 'N/A'}\n\n`;
        detalles += `PEDIDO: ${factura.codigo_pedido}\n`;
        detalles += `Tipo de servicio: ${factura.tipo_servicio}\n\n`;
        detalles += `PRODUCTOS:\n`;

        if (pedido && pedido.items && pedido.items.length > 0) {
            pedido.items.forEach(item => {
                detalles += `${item.nombre_producto} x${item.cantidad} = ${formatCurrency(item.subtotal)}\n`;
            });
        } else {
            detalles += 'Sin items disponibles\n';
        }

        detalles += `\n`;
        detalles += `Subtotal: ${formatCurrency(factura.subtotal)}\n`;
        detalles += `IVA (12%): ${formatCurrency(factura.iva)}\n`;
        detalles += `TOTAL: ${formatCurrency(factura.total)}\n`;
        detalles += `Método de pago: ${factura.metodo_pago}`;

        alert(detalles);
    } catch (error) {
        console.error('Error al ver detalles:', error);
        toast('Error al cargar detalles', 'error');
    }
}

// Imprimir factura (simulación)
function printInvoice(codigo_factura) {
    toast('Preparando impresión...', 'info');
    setTimeout(() => {
        viewInvoiceDetails(codigo_factura);
    }, 500);
}

// Configurar formulario de facturación
function setupBillingForm() {
    const billingForm = document.getElementById('billingForm');

    if (!billingForm) {
        console.log('Formulario de facturación no encontrado');
        return;
    }

    billingForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        console.log('Formulario de facturación enviado');

        // Obtener datos del formulario
        const customerType = document.getElementById('customerType')?.value || 'consumidor';
        const identification = document.getElementById('customerIdentification')?.value || '';
        const name = document.getElementById('customerNameBilling')?.value || '';
        const address = document.getElementById('customerAddress')?.value || '';
        const phone = document.getElementById('customerPhoneBilling')?.value || '';
        const email = document.getElementById('customerEmailBilling')?.value || '';
        const orderRef = document.getElementById('orderReference')?.value || '';

        console.log('Datos del formulario:', { customerType, identification, name, phone, email, orderRef });

        // Validar campos obligatorios
        if (!name || name.trim() === '') {
            toast('Ingrese el nombre del cliente', 'warning');
            return;
        }

        if (!identification || identification.trim() === '') {
            toast('Ingrese la identificación del cliente', 'warning');
            return;
        }

        // Validar cédula si el tipo es "cedula"
        if (customerType === 'cedula') {
            if (!isCedulaValid(identification)) {
                toast('Cédula inválida (debe tener 10 dígitos)', 'error');
                return;
            }
        }

        // Buscar pedido
        let pedido = null;
        const pedidos = await loadPedidosFromDB();

        console.log('Pedidos disponibles:', pedidos);

        if (orderRef && orderRef.trim() !== '') {
            // Buscar por código de pedido
            pedido = pedidos.find(p => p.codigo_pedido === orderRef.trim() || p.id_pedido == orderRef.trim());

            if (!pedido) {
                toast('Pedido no encontrado: ' + orderRef, 'error');
                return;
            }
        } else {
            // Buscar el último pedido disponible para facturar
            const pedidosDisponibles = pedidos.filter(p =>
                p.estado === 'pendiente' ||
                p.estado === 'listo' ||
                p.estado === 'preparando'
            );

            console.log('Pedidos disponibles para facturar:', pedidosDisponibles);

            if (pedidosDisponibles.length === 0) {
                toast('No hay pedidos disponibles para facturar. Por favor, cree un pedido primero.', 'warning');
                return;
            }

            // Tomar el más reciente
            pedido = pedidosDisponibles[pedidosDisponibles.length - 1];
            console.log('Usando pedido:', pedido);
        }

        // Crear objeto cliente
        const cliente = {
            tipo_cliente: customerType,
            cedula: identification,
            nombres: name,
            telefono: phone,
            correo: email,
            direccion: address
        };

        console.log('Generando factura con:', { pedido, cliente });

        // Generar factura
        const factura = await generateInvoice(pedido, cliente, 'Efectivo');

        if (factura) {
            // Limpiar formulario
            billingForm.reset();

            // Re-renderizar tabla de facturas
            await renderInvoices();

            // Mostrar detalles de la factura generada
            setTimeout(() => {
                if (confirm('¿Desea ver los detalles de la factura generada?')) {
                    viewInvoiceDetails(factura.codigo_factura);
                }
            }, 1000);
        }
    });

    console.log('Formulario de facturación configurado');
}

// Configurar filtros de fecha
function setupInvoiceFilters() {
    const btnFilterInvoices = document.getElementById('btnFilterInvoices');

    if (btnFilterInvoices) {
        btnFilterInvoices.addEventListener('click', async function () {
            const dateFrom = document.getElementById('filterDateFrom')?.value;
            const dateTo = document.getElementById('filterDateTo')?.value;

            console.log('Filtrando facturas:', dateFrom, dateTo);

            // Por ahora solo mostrar todas
            // Aquí se puede implementar el filtrado real
            toast('Mostrando todas las facturas', 'info');
            await renderInvoices();
        });
    }
}

// Inicializar si estamos en la página de facturas
if (document.body.dataset.page === 'facturas') {
    document.addEventListener('DOMContentLoaded', async () => {
        console.log('Inicializando página de facturas');

        // Verificar si hay pedidos disponibles
        const pedidos = await loadPedidosFromDB();
        console.log('Pedidos en sistema:', pedidos.length);

        if (pedidos.length === 0) {
            console.warn('No hay pedidos en el sistema');
            toast('No hay pedidos en el sistema. Cree un pedido primero desde el menú.', 'warning');
        }

        await renderInvoices();
        setupBillingForm();
        setupInvoiceFilters();

        console.log('✅ Página de facturas inicializada (conectada a MySQL)');
    });
}