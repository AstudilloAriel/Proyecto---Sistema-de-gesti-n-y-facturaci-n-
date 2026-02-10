// ============================================
// CONFIGURACIÓN DE BASE DE DATOS
// ============================================

const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'trattoria',           // Tu usuario de MySQL
    password: 'P@$$w0rd!!',           // Tu contraseña de MySQL (vacío en XAMPP por defecto)
    database: 'trattoria_bella_vita'
});

db.connect((err) => {
    if (err) {
        console.error('❌ Error conectando a la base de datos:', err);
        throw err;
    }
    console.log('✅ Conectado a MySQL exitosamente');
});

module.exports = db;