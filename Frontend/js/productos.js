/* ============================================
   GESTIÓN DE PRODUCTOS (CRUD) - CONECTADO A MYSQL
   ============================================ */

// URL del backend
const API_PRODUCTOS_URL = 'http://localhost:3000/api/productos';

// Variable global para edición
let editingProductId = null;

// Cargar productos desde MySQL
async function loadProductsFromDB() {
    try {
        const response = await fetch(API_PRODUCTOS_URL);
        const result = await response.json();

        if (result.success) {
            return result.data;
        } else {
            console.error('Error al cargar productos');
            return [];
        }
    } catch (error) {
        console.error('Error al cargar productos:', error);
        return [];
    }
}

// Crear o actualizar producto
async function saveProduct(productData) {
    try {
        if (editingProductId) {
            // Actualizar producto existente
            const response = await fetch(`${API_PRODUCTOS_URL}/${editingProductId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    ...productData,
                    id_producto: editingProductId
                })
            });

            const result = await response.json();

            if (result.success) {
                toast('Producto actualizado', 'success');
                editingProductId = null;
                return true;
            } else {
                toast('Error al actualizar producto', 'error');
                return false;
            }
        } else {
            // Crear nuevo producto
            const response = await fetch(API_PRODUCTOS_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(productData)
            });

            const result = await response.json();

            if (result.success) {
                toast('Producto creado', 'success');
                return true;
            } else {
                toast('Error al crear producto', 'error');
                return false;
            }
        }
    } catch (error) {
        console.error('Error al guardar producto:', error);
        toast('Error al guardar producto', 'error');
        return false;
    }
}

// Eliminar producto
async function deleteProduct(id_producto) {
    try {
        console.log('Intentando eliminar producto ID:', id_producto);

        if (!confirm('¿Está seguro de eliminar este producto?')) {
            return false;
        }

        const response = await fetch(`${API_PRODUCTOS_URL}/${id_producto}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        console.log('Resultado de eliminación:', result);

        if (result.success) {
            toast('Producto eliminado', 'success');
            await renderProducts_CRUD();
            return true;
        } else {
            toast('Error al eliminar producto', 'error');
            return false;
        }
    } catch (error) {
        console.error('Error al eliminar producto:', error);
        toast('Error al eliminar producto: ' + error.message, 'error');
        return false;
    }
}

// Cargar producto para edición
async function editProduct(id_producto) {
    try {
        console.log('Editando producto ID:', id_producto);

        const productos = await loadProductsFromDB();
        const producto = productos.find(p => p.id_producto === id_producto);

        if (!producto) {
            toast('Producto no encontrado', 'error');
            return;
        }

        // Llenar formulario
        document.getElementById('productId').value = producto.id_producto;
        document.getElementById('productName').value = producto.nombre;
        document.getElementById('productDescription').value = producto.descripcion || '';
        document.getElementById('productCategory').value = producto.categoria;
        document.getElementById('productPrice').value = producto.precio;
        document.getElementById('productStock').value = producto.stock;
        document.getElementById('productStatus').value = producto.activo === 1 ? 'disponible' : 'inactivo';
        document.getElementById('productImage').value = producto.imagen || '';

        editingProductId = id_producto;

        // Cambiar texto del botón
        const btnSave = document.getElementById('btnSaveProduct');
        if (btnSave) btnSave.textContent = 'Actualizar Producto';

        // Scroll al formulario
        document.querySelector('.product-form-container').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error('Error al cargar producto:', error);
        toast('Error al cargar producto', 'error');
    }
}

// Renderizar tabla de productos
async function renderProducts_CRUD() {
    const productsTableBody = document.getElementById('productsTableBody');

    if (!productsTableBody) return;

    // Cargar desde MySQL
    const productos = await loadProductsFromDB();

    // Limpiar tabla
    productsTableBody.innerHTML = '';

    if (productos.length === 0) {
        productsTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center">No hay productos registrados</td>
            </tr>
        `;
        return;
    }

    // Renderizar productos
    productos.forEach(producto => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${producto.id_producto}</td>
            <td>${producto.nombre}</td>
            <td>${producto.categoria}</td>
            <td>${formatCurrency(producto.precio)}</td>
            <td>${producto.stock}</td>
            <td>
                <span class="badge status-${producto.activo === 1 ? 'disponible' : 'inactivo'}">
                    ${producto.activo === 1 ? 'Disponible' : 'Inactivo'}
                </span>
            </td>
            <td>
                <button class="btn btn-small btn-secondary btn-edit-product" data-id="${producto.id_producto}">
                    Editar
                </button>
                <button class="btn btn-small btn-danger btn-delete-product" data-id="${producto.id_producto}">
                    Eliminar
                </button>
            </td>
        `;
        productsTableBody.appendChild(row);
    });

    // Agregar event listeners después de renderizar
    attachProductEvents();
}

// Nueva función para agregar eventos a los botones
function attachProductEvents() {
    // Botones de editar
    const editButtons = document.querySelectorAll('.btn-edit-product');
    editButtons.forEach(btn => {
        btn.addEventListener('click', function () {
            const productId = parseInt(this.dataset.id);
            console.log('Click en editar, ID:', productId);
            editProduct(productId);
        });
    });

    // Botones de eliminar
    const deleteButtons = document.querySelectorAll('.btn-delete-product');
    deleteButtons.forEach(btn => {
        btn.addEventListener('click', function () {
            const productId = parseInt(this.dataset.id);
            console.log('Click en eliminar, ID:', productId);
            deleteProduct(productId);
        });
    });
}

// Configurar formulario de productos
function setupProductForm() {
    const productForm = document.getElementById('productForm');

    if (!productForm) return;

    productForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Obtener datos del formulario
        const nombre = document.getElementById('productName').value;
        const descripcion = document.getElementById('productDescription').value;
        const categoria = document.getElementById('productCategory').value;
        const precio = document.getElementById('productPrice').value;
        const stock = document.getElementById('productStock').value;
        const status = document.getElementById('productStatus').value;
        const imagen = document.getElementById('productImage').value;

        // Validar
        if (!required(nombre) || !required(categoria)) {
            toast('Complete los campos obligatorios', 'warning');
            return;
        }

        if (!isPositiveNumber(precio)) {
            toast('Precio inválido', 'error');
            return;
        }

        if (!isPositiveInteger(stock)) {
            toast('Stock inválido', 'error');
            return;
        }

        // Crear objeto producto
        const productData = {
            nombre: nombre,
            descripcion: descripcion,
            categoria: categoria,
            precio: parseFloat(precio),
            stock: parseInt(stock),
            activo: status === 'disponible' ? 1 : 0,
            imagen: imagen
        };

        // Guardar
        if (await saveProduct(productData)) {
            productForm.reset();
            await renderProducts_CRUD();

            // Restaurar botón
            const btnSave = document.getElementById('btnSaveProduct');
            if (btnSave) btnSave.textContent = 'Guardar Producto';
        }
    });

    // Botón cancelar
    const btnCancel = document.getElementById('btnCancelEdit');
    if (btnCancel) {
        btnCancel.addEventListener('click', () => {
            editingProductId = null;
            productForm.reset();
            const btnSave = document.getElementById('btnSaveProduct');
            if (btnSave) btnSave.textContent = 'Guardar Producto';
        });
    }
}

// Configurar búsqueda y filtros
function setupProductSearch() {
    const searchInput = document.getElementById('searchProduct');
    const filterCategory = document.getElementById('filterCategory');

    if (searchInput) {
        searchInput.addEventListener('input', filterProductsTable);
    }

    if (filterCategory) {
        filterCategory.addEventListener('change', filterProductsTable);
    }
}

// Filtrar tabla de productos
async function filterProductsTable() {
    const searchTerm = document.getElementById('searchProduct')?.value.toLowerCase() || '';
    const category = document.getElementById('filterCategory')?.value || '';

    // Cargar desde MySQL
    const productos = await loadProductsFromDB();
    let filtered = productos;

    // Filtrar por búsqueda
    if (searchTerm) {
        filtered = filtered.filter(p =>
            p.nombre.toLowerCase().includes(searchTerm) ||
            p.descripcion?.toLowerCase().includes(searchTerm)
        );
    }

    // Filtrar por categoría
    if (category) {
        filtered = filtered.filter(p => p.categoria === category);
    }

    // Renderizar filtrados
    const productsTableBody = document.getElementById('productsTableBody');
    if (!productsTableBody) return;

    productsTableBody.innerHTML = '';

    if (filtered.length === 0) {
        productsTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center">No se encontraron productos</td>
            </tr>
        `;
        return;
    }

    filtered.forEach(producto => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${producto.id_producto}</td>
            <td>${producto.nombre}</td>
            <td>${producto.categoria}</td>
            <td>${formatCurrency(producto.precio)}</td>
            <td>${producto.stock}</td>
            <td>
                <span class="badge status-${producto.activo === 1 ? 'disponible' : 'inactivo'}">
                    ${producto.activo === 1 ? 'Disponible' : 'Inactivo'}
                </span>
            </td>
            <td>
                <button class="btn btn-small btn-secondary btn-edit-product" data-id="${producto.id_producto}">
                    Editar
                </button>
                <button class="btn btn-small btn-danger btn-delete-product" data-id="${producto.id_producto}">
                    Eliminar
                </button>
            </td>
        `;
        productsTableBody.appendChild(row);
    });

    // Agregar event listeners después de renderizar
    attachProductEvents();
}

// Inicializar si estamos en la página de productos
if (document.body.dataset.page === 'productos') {
    document.addEventListener('DOMContentLoaded', async () => {
        await renderProducts_CRUD();
        setupProductForm();
        setupProductSearch();
        console.log('✅ Página de productos inicializada (conectada a MySQL)');
    });
}