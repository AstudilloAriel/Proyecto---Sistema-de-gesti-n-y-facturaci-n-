// ============================================
// RUTAS DE PRODUCTOS
// ============================================

const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET - Obtener todos los productos
router.get('/', (req, res) => {
    const sql = 'SELECT * FROM productos WHERE activo = 1 ORDER BY categoria, nombre';

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({ success: true, data: results });
    });
});

// POST - Crear producto
router.post('/', (req, res) => {
    const { nombre, descripcion, categoria, precio, stock, imagen } = req.body;

    const sql = `INSERT INTO productos (nombre, descripcion, categoria, precio, stock, imagen, activo) 
                 VALUES (?, ?, ?, ?, ?, ?, 1)`;

    db.query(sql, [nombre, descripcion, categoria, precio, stock, imagen || ''], (err, result) => {
        if (err) {
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({
            success: true,
            message: 'Producto creado',
            id_producto: result.insertId
        });
    });
});

// PUT - Actualizar producto
router.put('/:id', (req, res) => {
    const { id } = req.params;
    const { nombre, descripcion, categoria, precio, stock, imagen, activo } = req.body;

    const sql = `UPDATE productos SET nombre=?, descripcion=?, categoria=?, precio=?, 
                 stock=?, imagen=?, activo=? WHERE id_producto=?`;

    db.query(sql, [nombre, descripcion, categoria, precio, stock, imagen, activo, id], (err) => {
        if (err) {
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({ success: true, message: 'Producto actualizado' });
    });
});

// DELETE - Eliminar producto (soft delete)
router.delete('/:id', (req, res) => {
    const { id } = req.params;

    const sql = 'UPDATE productos SET activo = 0 WHERE id_producto = ?';

    db.query(sql, [id], (err) => {
        if (err) {
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({ success: true, message: 'Producto eliminado' });
    });
});

module.exports = router;