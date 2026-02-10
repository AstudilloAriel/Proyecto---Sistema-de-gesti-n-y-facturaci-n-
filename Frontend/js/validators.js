/* ============================================
   FUNCIONES DE VALIDACIÓN
   ============================================ */

// Validar campo requerido
function required(value) {
    if (value === null || value === undefined) {
        return false;
    }
    if (typeof value === 'string') {
        return value.trim().length > 0;
    }
    return true;
}

// Validar email
function isEmailValid(email) {
    if (!required(email)) {
        return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Validar teléfono (simple: 10 dígitos)
function isPhoneValid(phone) {
    if (!required(phone)) {
        return false;
    }
    const phoneStr = phone.toString().replace(/\D/g, '');
    return phoneStr.length === 10;
}

// Validar cédula ecuatoriana (simple: 10 dígitos)
function isCedulaValid(cedula) {
    if (!required(cedula)) {
        return false;
    }
    const cedulaStr = cedula.toString().replace(/\D/g, '');
    return cedulaStr.length === 10;
}

// Validar número positivo
function isPositiveNumber(value) {
    const num = parseFloat(value);
    return !isNaN(num) && num > 0;
}

// Validar número entero positivo
function isPositiveInteger(value) {
    const num = parseInt(value);
    return !isNaN(num) && num > 0 && Number.isInteger(num);
}

// Validar fecha (no vacía y formato válido)
function isDateValid(dateString) {
    if (!required(dateString)) {
        return false;
    }
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
}

console.log('✅ VALIDATORS cargado');