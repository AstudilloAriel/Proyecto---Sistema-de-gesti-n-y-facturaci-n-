// ============================================
// RUTAS DE PEDIDOS
// ============================================

const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET - Obtener todos los pedidos
router.get('/', (req, res) => {
    const sql = `SELECT p.*, 
                 (SELECT COUNT(*) FROM detalle_pedidos WHERE id_pedido = p.id_pedido) as num_items
                 FROM pedidos p ORDER BY p.fecha_pedido DESC`;

    db.query(sql, (err, pedidos) => {
        if (err) {
            return res.status(500).json({ success: false, error: err.message });
        }

        // Obtener detalles de cada pedido
        const promises = pedidos.map(pedido => {
            return new Promise((resolve, reject) => {
                const sqlDetalles = 'SELECT * FROM detalle_pedidos WHERE id_pedido = ?';
                db.query(sqlDetalles, [pedido.id_pedido], (err, items) => {
                    if (err) reject(err);
                    pedido.items = items;
                    resolve(pedido);
                });
            });
        });

        Promise.all(promises)
            .then(results => res.json({ success: true, data: results }))
            .catch(err => res.status(500).json({ success: false, error: err.message }));
    });
});

// POST - Crear pedido
router.post('/', (req, res) => {
    const { tipo_servicio, subtotal, iva, total, items } = req.body;

    // Generar código de pedido
    const codigo_pedido = 'PED-' + Date.now();

    const sqlPedido = `INSERT INTO pedidos (codigo_pedido, tipo_servicio, subtotal, iva, total, estado) 
                       VALUES (?, ?, ?, ?, ?, 'pendiente')`;

    db.query(sqlPedido, [codigo_pedido, tipo_servicio, subtotal, iva, total], (err, result) => {
        if (err) {
            return res.status(500).json({ success: false, error: err.message });
        }

        const id_pedido = result.insertId;

        // Insertar detalles
        const sqlDetalle = `INSERT INTO detalle_pedidos (id_pedido, id_producto, nombre_producto, 
                            cantidad, precio_unitario, subtotal) VALUES ?`;

        const values = items.map(item => [
            id_pedido,
            item.id_producto,
            item.nombre,
            item.cantidad,
            item.precio,
            item.subtotal
        ]);

        db.query(sqlDetalle, [values], (err) => {
            if (err) {
                return res.status(500).json({ success: false, error: err.message });
            }
            res.json({
                success: true,
                message: 'Pedido creado',
                id_pedido: id_pedido,
                codigo_pedido: codigo_pedido
            });
        });
    });
});

// PUT - Actualizar estado de pedido
router.put('/:id', (req, res) => {
    const { id } = req.params;
    const { estado } = req.body;

    const sql = 'UPDATE pedidos SET estado = ? WHERE id_pedido = ?';

    db.query(sql, [estado, id], (err) => {
        if (err) {
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({ success: true, message: 'Pedido actualizado' });
    });
});

module.exports = router;