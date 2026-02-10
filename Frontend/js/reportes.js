/* ============================================
   REPORTES Y ESTADÍSTICAS  (CONECTADO A MYSQL)
   ============================================ */

// URLs del backend (mismo estilo que productos.js)
const API_PRODUCTOS_URL = 'http://localhost:3000/api/productos';
const API_FACTURAS_URL = 'http://localhost:3000/api/facturas';
const API_PEDIDOS_URL = 'http://localhost:3000/api/pedidos';

// Helper para traer data desde el backend
async function fetchData(url) {
    try {
        const response = await fetch(url);
        const result = await response.json();

        if (result && result.success) {
            return result.data || [];
        } else {
            console.error('Error al cargar data desde:', url, result);
            return [];
        }
    } catch (error) {
        console.error('Error de red al cargar data desde:', url, error);
        return [];
    }
}

// Cargar colecciones desde MySQL
async function loadFacturasFromDB() {
    return await fetchData(API_FACTURAS_URL);
}

async function loadPedidosFromDB() {
    return await fetchData(API_PEDIDOS_URL);
}

async function loadProductosFromDB() {
    return await fetchData(API_PRODUCTOS_URL);
}

// Calcular métricas
async function calculateMetrics() {
    try {
        const facturas = await loadFacturasFromDB();
        const pedidos = await loadPedidosFromDB();

        // Total de ventas
        const totalVentas = facturas.reduce((sum, f) => {
            const total = Number(f.total);
            return sum + (isNaN(total) ? 0 : total);
        }, 0);

        // Total de pedidos
        const totalPedidos = pedidos.length;

        // Total de productos vendidos
        let totalProductosVendidos = 0;
        pedidos.forEach(pedido => {
            (pedido.items || []).forEach(item => {
                totalProductosVendidos += item.cantidad;
            });
        });

        // Ticket promedio
        const ticketPromedio = facturas.length > 0
            ? (totalVentas / facturas.length)
            : 0;


        return {
            totalVentas,
            totalPedidos,
            totalProductosVendidos,
            ticketPromedio,
            totalFacturas: facturas.length
        };
    } catch (error) {
        console.error('Error al calcular métricas:', error);
        return {
            totalVentas: 0,
            totalPedidos: 0,
            totalProductosVendidos: 0,
            ticketPromedio: 0,
            totalFacturas: 0
        };
    }
}

// Obtener productos más vendidos
async function getTopProducts(limit = 5) {
    try {
        const pedidos = await loadPedidosFromDB();
        const productos = await loadProductosFromDB();
        const productStats = {};

        // Contar productos vendidos
        pedidos.forEach(pedido => {
            (pedido.items || []).forEach(item => {
                if (!productStats[item.nombre]) {
                    // Buscar categoría del producto
                    const producto = productos.find(p => p.nombre === item.nombre);
                    productStats[item.nombre] = {
                        nombre: item.nombre,
                        categoria: producto ? producto.categoria : '-',
                        cantidad: 0,
                        ingresos: 0
                    };
                }
                productStats[item.nombre].cantidad += item.cantidad;
                productStats[item.nombre].ingresos += item.subtotal;
            });
        });

        // Convertir a array y ordenar
        const topProducts = Object.values(productStats)
            .sort((a, b) => b.cantidad - a.cantidad)
            .slice(0, limit);

        return topProducts;
    } catch (error) {
        console.error('Error al obtener productos top:', error);
        return [];
    }
}

// Obtener ventas por categoría
async function getSalesByCategory() {
    try {
        const pedidos = await loadPedidosFromDB();
        const productos = await loadProductosFromDB();
        const categoryStats = {};

        // Inicializar categorías
        if (window.CONFIG?.CATEGORIAS) {
            window.CONFIG.CATEGORIAS.forEach(cat => {
                categoryStats[cat.id] = {
                    nombre: cat.nombre,
                    cantidad: 0,
                    ingresos: 0
                };
            });
        }

        // Contar ventas por categoría
        pedidos.forEach(pedido => {
            (pedido.items || []).forEach(item => {
                const producto = productos.find(p => p.nombre === item.nombre);
                if (producto && categoryStats[producto.categoria]) {
                    categoryStats[producto.categoria].cantidad += item.cantidad;
                    categoryStats[producto.categoria].ingresos += item.subtotal;
                }
            });
        });

        return Object.values(categoryStats).filter(c => c.cantidad > 0);
    } catch (error) {
        console.error('Error al obtener ventas por categoría:', error);
        return [];
    }
}

// Renderizar métricas
async function renderMetrics() {
    const metrics = await calculateMetrics();

    // Total ventas
    const metricTotalSales = document.getElementById('metricTotalSales');
    if (metricTotalSales) {
        metricTotalSales.textContent = formatCurrency(metrics.totalVentas);
    }

    // Total pedidos
    const metricTotalOrders = document.getElementById('metricTotalOrders');
    if (metricTotalOrders) {
        metricTotalOrders.textContent = metrics.totalPedidos;
    }

    // Productos vendidos
    const metricProductsSold = document.getElementById('metricProductsSold');
    if (metricProductsSold) {
        metricProductsSold.textContent = metrics.totalProductosVendidos;
    }

    // Ticket promedio
    const metricAverageTicket = document.getElementById('metricAverageTicket');
    if (metricAverageTicket) {
        metricAverageTicket.textContent = formatCurrency(metrics.ticketPromedio);
    }
}

// Renderizar productos más vendidos
async function renderTopProducts() {
    const topProductsBody = document.getElementById('topProductsBody');

    if (!topProductsBody) return;

    const topProducts = await getTopProducts(5);

    topProductsBody.innerHTML = '';

    if (topProducts.length === 0) {
        topProductsBody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center">No hay datos disponibles</td>
      </tr>
    `;
        return;
    }

    topProducts.forEach((product, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
      <td>${index + 1}</td>
      <td>${product.nombre}</td>
      <td>${product.categoria}</td>
      <td>${product.cantidad}</td>
      <td>${formatCurrency(product.ingresos)}</td>
    `;
        topProductsBody.appendChild(row);
    });
}

// Renderizar ventas por categoría
async function renderCategorySales() {
    const categorySalesChart = document.getElementById('categorySalesChart');

    if (!categorySalesChart) return;

    const categoryList = categorySalesChart.querySelector('.category-list');
    if (!categoryList) {
        const newList = document.createElement('div');
        newList.className = 'category-list';
        categorySalesChart.appendChild(newList);
    }

    const salesByCategory = await getSalesByCategory();
    const categoryListElement = categorySalesChart.querySelector('.category-list');

    categoryListElement.innerHTML = '';

    if (salesByCategory.length === 0) {
        categoryListElement.innerHTML = '<p class="text-center">No hay datos disponibles</p>';
        return;
    }

    salesByCategory.forEach(category => {
        const item = document.createElement('div');
        item.className = 'category-item';
        item.innerHTML = `
      <span class="category-name">${category.nombre}</span>
      <span class="category-value">${formatCurrency(category.ingresos)}</span>
    `;
        categoryListElement.appendChild(item);
    });
}

// Renderizar resumen de facturación
async function renderInvoiceSummary() {
    const facturas = await loadFacturasFromDB();

    const summaryInvoices = document.getElementById('summaryInvoices');
    const summaryWithTax = document.getElementById('summaryWithTax');
    const summaryTaxCollected = document.getElementById('summaryTaxCollected');

    if (summaryInvoices) {
        summaryInvoices.textContent = facturas.length;
    }

    const totalWithTax = facturas.reduce((sum, f) => sum + f.total, 0);
    const totalTax = facturas.reduce((sum, f) => sum + f.iva, 0);

    if (summaryWithTax) {
        summaryWithTax.textContent = formatCurrency(totalWithTax);
    }

    if (summaryTaxCollected) {
        summaryTaxCollected.textContent = formatCurrency(totalTax);
    }
}

// Exportar a CSV/Excel
async function exportToExcel() {
    try {
        const metrics = await calculateMetrics();
        const topProducts = await getTopProducts(10);
        const salesByCategory = await getSalesByCategory();
        const facturas = await loadFacturasFromDB();

        // Crear contenido CSV
        let csv = 'REPORTE DE VENTAS - TRATTORIA BELLA VITA\n\n';
        csv += `Fecha de generación: ${new Date().toLocaleString()}\n\n`;

        // Métricas generales
        csv += 'MÉTRICAS GENERALES\n';
        csv += `Total Ventas,${formatCurrency(metrics.totalVentas)}\n`;
        csv += `Total Pedidos,${metrics.totalPedidos}\n`;
        csv += `Productos Vendidos,${metrics.totalProductosVendidos}\n`;
        csv += `Ticket Promedio,${formatCurrency(metrics.ticketPromedio)}\n\n`;

        // Productos más vendidos
        csv += 'PRODUCTOS MÁS VENDIDOS\n';
        csv += 'Posición,Producto,Categoría,Cantidad,Ingresos\n';
        topProducts.forEach((product, index) => {
            csv += `${index + 1},${product.nombre},${product.categoria},${product.cantidad},${formatCurrency(product.ingresos)}\n`;
        });
        csv += '\n';

        // Ventas por categoría
        csv += 'VENTAS POR CATEGORÍA\n';
        csv += 'Categoría,Cantidad,Ingresos\n';
        salesByCategory.forEach(category => {
            csv += `${category.nombre},${category.cantidad},${formatCurrency(category.ingresos)}\n`;
        });
        csv += '\n';

        // Resumen de facturación
        csv += 'RESUMEN DE FACTURACIÓN\n';
        csv += `Facturas Emitidas,${facturas.length}\n`;
        csv += `Ingresos con IVA,${formatCurrency(facturas.reduce((sum, f) => sum + f.total, 0))}\n`;
        csv += `IVA Recaudado,${formatCurrency(facturas.reduce((sum, f) => sum + f.iva, 0))}\n`;

        // Crear blob y descargar
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        link.setAttribute('href', url);
        link.setAttribute('download', `reporte_ventas_${Date.now()}.csv`);
        link.style.visibility = 'hidden';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast('Reporte exportado a Excel/CSV', 'success');
    } catch (error) {
        console.error('Error al exportar:', error);
        toast('Error al exportar reporte', 'error');
    }
}

// Exportar a PDF (simulación con impresión)
function exportToPDF() {
    toast('Preparando PDF para descarga...', 'info');
    setTimeout(() => {
        window.print();
    }, 500);
}

// Configurar filtros de fecha
function setupDateFilters() {
    const btnGenerateReport = document.getElementById('btnGenerateReport');

    if (btnGenerateReport) {
        btnGenerateReport.addEventListener('click', () => {
            toast('Generando reporte...', 'info');
            renderAllReports();
        });
    }

    // Filtros rápidos
    const quickFilterButtons = document.querySelectorAll('.quick-filter-btn');
    quickFilterButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const period = e.target.dataset.period;
            toast(`Filtrando por: ${period}`, 'info');
            // Aquí se podría implementar el filtrado real
            renderAllReports();
        });
    });
}

// Configurar exportación
function setupExportButtons() {
    const btnExportPDF = document.getElementById('btnExportPDF');
    const btnExportExcel = document.getElementById('btnExportExcel');
    const btnPrintReport = document.getElementById('btnPrintReport');

    if (btnExportPDF) {
        btnExportPDF.addEventListener('click', exportToPDF);
    }

    if (btnExportExcel) {
        btnExportExcel.addEventListener('click', exportToExcel);
    }

    if (btnPrintReport) {
        btnPrintReport.addEventListener('click', () => {
            window.print();
        });
    }
}

// Renderizar todos los reportes
async function renderAllReports() {
    await renderMetrics();
    await renderTopProducts();
    await renderCategorySales();
    await renderInvoiceSummary();
}

// Inicializar si estamos en la página de reportes
if (document.body.dataset.page === 'reportes') {
    document.addEventListener('DOMContentLoaded', async () => {
        await renderAllReports();
        setupDateFilters();
        setupExportButtons();
        console.log('✅ Página de reportes inicializada (conectada a MySQL)');
    });
}
