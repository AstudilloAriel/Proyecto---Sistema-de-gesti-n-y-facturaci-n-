/* ============================================
   GESTIÓN DE ALMACENAMIENTO LOCAL
   ============================================ */

// Guardar datos en localStorage
function save(key, value) {
    try {
        const jsonValue = JSON.stringify(value);
        localStorage.setItem(key, jsonValue);
        return true;
    } catch (error) {
        console.error(`Error al guardar ${key}:`, error);
        return false;
    }
}

// Cargar datos desde localStorage
function load(key, defaultValue = null) {
    try {
        const item = localStorage.getItem(key);
        if (item === null) {
            return defaultValue;
        }
        return JSON.parse(item);
    } catch (error) {
        console.error(`Error al cargar ${key}:`, error);
        return defaultValue;
    }
}

// Eliminar una clave
function removeKey(key) {
    try {
        localStorage.removeItem(key);
        return true;
    } catch (error) {
        console.error(`Error al eliminar ${key}:`, error);
        return false;
    }
}

// Agregar un item a una lista (útil para arrays)
function pushToList(key, item) {
    try {
        const list = load(key, []);
        list.push(item);
        return save(key, list);
    } catch (error) {
        console.error(`Error al agregar item a ${key}:`, error);
        return false;
    }
}

// Actualizar un item en una lista por ID
function updateInList(key, itemId, updatedItem, idField = 'id') {
    try {
        const list = load(key, []);
        const index = list.findIndex(item => item[idField] === itemId);
        if (index !== -1) {
            list[index] = { ...list[index], ...updatedItem };
            return save(key, list);
        }
        return false;
    } catch (error) {
        console.error(`Error al actualizar item en ${key}:`, error);
        return false;
    }
}

// Eliminar un item de una lista por ID
function removeFromList(key, itemId, idField = 'id') {
    try {
        const list = load(key, []);
        const filtered = list.filter(item => item[idField] !== itemId);
        return save(key, filtered);
    } catch (error) {
        console.error(`Error al eliminar item de ${key}:`, error);
        return false;
    }
}

/* ============================================
   FUNCIONES DEL CARRITO (GLOBALES)
   ============================================ */

// Agregar producto al carrito
function addToCart(producto, cantidad = 1) {
    try {
        const carrito = load('tbv_carrito', []);

        // Buscar si el producto ya existe en el carrito
        const existingIndex = carrito.findIndex(item => item.id_producto === producto.id_producto);

        if (existingIndex !== -1) {
            // Incrementar cantidad
            carrito[existingIndex].cantidad += cantidad;
            carrito[existingIndex].subtotal = carrito[existingIndex].cantidad * carrito[existingIndex].precio;
        } else {
            // Agregar nuevo item
            carrito.push({
                id_producto: producto.id_producto,
                nombre: producto.nombre,
                precio: producto.precio,
                cantidad: cantidad,
                subtotal: producto.precio * cantidad
            });
        }

        save('tbv_carrito', carrito);

        return true;
    } catch (error) {
        console.error('Error al agregar al carrito:', error);
        return false;
    }
}

// Eliminar producto del carrito
function removeFromCart(id_producto) {
    try {
        const carrito = load('tbv_carrito', []);
        const filtered = carrito.filter(item => item.id_producto !== id_producto);
        save('tbv_carrito', filtered);

        return true;
    } catch (error) {
        console.error('Error al eliminar del carrito:', error);
        return false;
    }
}

// Actualizar cantidad
function updateQty(id_producto, cantidad) {
    try {
        const carrito = load('tbv_carrito', []);
        const item = carrito.find(i => i.id_producto === id_producto);

        if (item) {
            if (cantidad <= 0) {
                removeFromCart(id_producto);
            } else {
                item.cantidad = cantidad;
                item.subtotal = item.precio * cantidad;
                save('tbv_carrito', carrito);
            }
        }

        return true;
    } catch (error) {
        console.error('Error al actualizar cantidad:', error);
        return false;
    }
}

// Obtener carrito
function getCart() {
    return load('tbv_carrito', []);
}

// Calcular totales
function getTotals() {
    try {
        const carrito = getCart();
        const subtotal = carrito.reduce((sum, item) => sum + item.subtotal, 0);
        const iva = subtotal * (window.CONFIG?.IVA || 0.12);
        const total = subtotal + iva;

        return {
            subtotal: subtotal,
            iva: iva,
            total: total,
            items: carrito.length
        };
    } catch (error) {
        console.error('Error al calcular totales:', error);
        return { subtotal: 0, iva: 0, total: 0, items: 0 };
    }
}

// Limpiar carrito
function clearCart() {
    try {
        save('tbv_carrito', []);
        return true;
    } catch (error) {
        console.error('Error al limpiar carrito:', error);
        return false;
    }
}

console.log('✅ STORAGE cargado');