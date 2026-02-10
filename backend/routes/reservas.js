// ============================================
// RUTAS DE RESERVAS
// ============================================

const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET - Obtener todas las reservas
router.get('/', (req, res) => {
    const sql = 'SELECT * FROM reservas ORDER BY fecha_reserva DESC, hora_reserva DESC';

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({ success: true, data: results });
    });
});

// POST - Crear reserva
router.post('/', (req, res) => {
    const { nombre_cliente, telefono, email, fecha_reserva, hora_reserva, numero_personas, preferencia_mesa, solicitudes_especiales } = req.body;

    // Generar código de reserva
    const codigo_reserva = 'RES-' + Date.now();

    const sql = `INSERT INTO reservas (codigo_reserva, nombre_cliente, telefono, email, 
                 fecha_reserva, hora_reserva, numero_personas, preferencia_mesa, 
                 solicitudes_especiales, estado) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pendiente')`;

    db.query(sql, [codigo_reserva, nombre_cliente, telefono, email, fecha_reserva,
        hora_reserva, numero_personas, preferencia_mesa || '',
        solicitudes_especiales || ''], (err, result) => {
            if (err) {
                return res.status(500).json({ success: false, error: err.message });
            }
            res.json({
                success: true,
                message: 'Reserva creada',
                id_reserva: result.insertId,
                codigo_reserva: codigo_reserva
            });
        });
});

// PUT - Actualizar estado de reserva
router.put('/:id', (req, res) => {
    const { id } = req.params;
    const { estado } = req.body;

    const sql = 'UPDATE reservas SET estado = ? WHERE id_reserva = ?';

    db.query(sql, [estado, id], (err) => {
        if (err) {
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({ success: true, message: 'Reserva actualizada' });
    });
});

module.exports = router;