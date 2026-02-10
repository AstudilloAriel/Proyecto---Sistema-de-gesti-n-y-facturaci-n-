// ============================================
// RUTAS DE FACTURAS
// ============================================

const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET - Obtener todas las facturas
router.get('/', (req, res) => {
    const sql = `SELECT f.*, p.codigo_pedido, p.tipo_servicio
                 FROM facturas f
                 INNER JOIN pedidos p ON f.id_pedido = p.id_pedido
                 ORDER BY f.fecha_emision DESC`;

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({ success: true, data: results });
    });
});

// POST - Crear factura
router.post('/', (req, res) => {
    const { id_pedido, tipo_cliente, identificacion, nombres, direccion, telefono, email, metodo_pago } = req.body;

    // Obtener datos del pedido
    const sqlPedido = 'SELECT * FROM pedidos WHERE id_pedido = ?';

    db.query(sqlPedido, [id_pedido], (err, pedidos) => {
        if (err) {
            return res.status(500).json({ success: false, error: err.message });
        }

        if (pedidos.length === 0) {
            return res.status(404).json({ success: false, error: 'Pedido no encontrado' });
        }

        const pedido = pedidos[0];
        const codigo_factura = 'FAC-' + Date.now();

        const sqlFactura = `INSERT INTO facturas (codigo_factura, id_pedido, tipo_cliente, 
                            identificacion, nombres, direccion, telefono, email, subtotal, iva, 
                            total, metodo_pago) 
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        db.query(sqlFactura, [codigo_factura, id_pedido, tipo_cliente, identificacion, nombres,
            direccion || '', telefono || '', email || '', pedido.subtotal,
            pedido.iva, pedido.total, metodo_pago || 'Efectivo'], (err, result) => {
                if (err) {
                    return res.status(500).json({ success: false, error: err.message });
                }

                // Actualizar estado del pedido
                db.query('UPDATE pedidos SET estado = "entregado" WHERE id_pedido = ?', [id_pedido]);

                res.json({
                    success: true,
                    message: 'Factura creada',
                    id_factura: result.insertId,
                    codigo_factura: codigo_factura
                });
            });
    });
});

module.exports = router;