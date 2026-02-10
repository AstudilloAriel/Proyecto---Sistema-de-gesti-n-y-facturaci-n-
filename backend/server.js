// ============================================
// SERVIDOR PRINCIPAL - TRATTORIA BELLA VITA
// ============================================

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

// Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Importar rutas
const productosRoutes = require('./routes/productos');
const reservasRoutes = require('./routes/reservas');
const pedidosRoutes = require('./routes/pedidos');
const facturasRoutes = require('./routes/facturas');

// Usar rutas
app.use('/api/productos', productosRoutes);
app.use('/api/reservas', reservasRoutes);
app.use('/api/pedidos', pedidosRoutes);
app.use('/api/facturas', facturasRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
    res.json({
        message: 'API de Trattoria Bella Vita funcionando correctamente',
        version: '1.0.0'
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`\n🚀 Servidor corriendo en http://localhost:${PORT}`);
    console.log(`📡 API disponible en http://localhost:${PORT}/api`);
    console.log(`\n✅ Endpoints disponibles:`);
    console.log(`   - GET  /api/productos`);
    console.log(`   - POST /api/productos`);
    console.log(`   - GET  /api/reservas`);
    console.log(`   - POST /api/reservas`);
    console.log(`   - GET  /api/pedidos`);
    console.log(`   - POST /api/pedidos`);
    console.log(`   - GET  /api/facturas`);
    console.log(`   - POST /api/facturas\n`);
});