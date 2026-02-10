/* ============================================
   CONFIGURACIÓN GLOBAL
   ============================================ */

// Exportar configuración global
window.CONFIG = {
    // Impuestos y moneda
    IVA: 0.12,
    MONEDA: 'USD',
    SIMBOLO_MONEDA: '$',

    // Prefijos para IDs
    PREFIJO_FACTURA: 'FAC-',
    PREFIJO_PEDIDO: 'PED-',
    PREFIJO_RESERVA: 'RES-',

    // Categorías de productos
    CATEGORIAS: [
        { id: 'entradas', nombre: 'Entradas' },
        { id: 'pastas', nombre: 'Pastas' },
        { id: 'pizzas', nombre: 'Pizzas' },
        { id: 'carnes', nombre: 'Carnes' },
        { id: 'postres', nombre: 'Postres' },
        { id: 'bebidas', nombre: 'Bebidas' }
    ],

    // Estados
    ESTADOS_PEDIDO: ['pendiente', 'preparando', 'listo', 'entregado', 'cancelado'],
    ESTADOS_RESERVA: ['pendiente', 'confirmada', 'cancelada'],
    ESTADOS_PRODUCTO: ['disponible', 'agotado', 'inactivo'],

    // Métodos de pago
    METODOS_PAGO: ['Efectivo', 'Tarjeta', 'Transferencia'],

    // Tipos de servicio
    TIPOS_SERVICIO: ['local', 'llevar', 'domicilio']
};

console.log('✅ CONFIG cargado');