/* ============================================
   PÁGINA DE MENÚ
   ============================================ */

// Solo ejecutar en la página de menú
if (document.body.dataset.page === 'menu') {

    // Inicializar productos seed si no existen
    function initProductsSeed() {
        let productos = load('tbv_productos', []);

        // ✅ Control de versión para actualizar seed aunque ya exista localStorage
        const SEED_VERSION = 2;
        const currentVersion = load('tbv_productos_seed_version', 0);

        if (productos.length === 0 || currentVersion !== SEED_VERSION) {
            productos = [
                // ENTRADAS
                {
                    id_producto: 1,
                    nombre: 'Bruschetta Classica',
                    categoria: 'entradas',
                    descripcion: 'Pan tostado con tomate fresco, albahaca y aceite de oliva extra virgen',
                    precio: 8.50,
                    stock: 50,
                    activo: 1,
                    imagen: 'img/Brussheta_Classic.jpg'
                },
                {
                    id_producto: 2,
                    nombre: 'Carpaccio di Manzo',
                    categoria: 'entradas',
                    descripcion: 'Finas láminas de carne de res con rúcula, parmesano y limón',
                    precio: 12.00,
                    stock: 30,
                    activo: 1,
                    imagen: 'img/Carpaccio_di_Manzo.jpg'
                },
                {
                    id_producto: 3,
                    nombre: 'Antipasto Misto',
                    categoria: 'entradas',
                    descripcion: 'Selección de embutidos italianos, quesos y aceitunas',
                    precio: 15.00,
                    stock: 25,
                    activo: 1,
                    imagen: 'img/Antipasto_Misto.jpg'
                },

                // PASTAS
                {
                    id_producto: 4,
                    nombre: 'Spaghetti Carbonara',
                    categoria: 'pastas',
                    descripcion: 'Pasta con salsa cremosa de huevo, queso pecorino y pancetta crujiente',
                    precio: 14.90,
                    stock: 40,
                    activo: 1,
                    imagen: 'img/Spaghetti_Carbonara.jpg'
                },
                {
                    id_producto: 5,
                    nombre: 'Fettuccine Alfredo',
                    categoria: 'pastas',
                    descripcion: 'Pasta en salsa cremosa de mantequilla, parmesano y crema de leche',
                    precio: 13.50,
                    stock: 40,
                    activo: 1,
                    imagen: 'img/Fettuccine_Alfredo.jpg'
                },
                {
                    id_producto: 6,
                    nombre: 'Lasagna Bolognese',
                    categoria: 'pastas',
                    descripcion: 'Capas de pasta con ragú de carne, bechamel y queso gratinado',
                    precio: 16.00,
                    stock: 25,
                    activo: 1,
                    imagen: 'img/lasagna_bolognese.jpg'
                },
                {
                    id_producto: 7,
                    nombre: 'Ravioli ai Funghi',
                    categoria: 'pastas',
                    descripcion: 'Ravioles rellenos de hongos en salsa de mantequilla y salvia',
                    precio: 15.50,
                    stock: 30,
                    activo: 1,
                    imagen: 'img/Ravioli_ai_Funghi.jpg'
                },

                // PIZZAS
                {
                    id_producto: 8,
                    nombre: 'Pizza Margherita',
                    categoria: 'pizzas',
                    descripcion: 'Salsa de tomate, mozzarella fresca, albahaca y aceite de oliva',
                    precio: 12.50,
                    stock: 30,
                    activo: 1,
                    imagen: 'img/Pizza_Margherita.jpg'
                },
                {
                    id_producto: 9,
                    nombre: 'Pizza Quattro Formaggi',
                    categoria: 'pizzas',
                    descripcion: 'Cuatro quesos: mozzarella, gorgonzola, parmesano y fontina',
                    precio: 15.00,
                    stock: 30,
                    activo: 1,
                    imagen: 'img/Pizza_Quattro_Formaggi.jpg'
                },
                {
                    id_producto: 10,
                    nombre: 'Pizza Diavola',
                    categoria: 'pizzas',
                    descripcion: 'Salami picante, mozzarella, salsa de tomate y aceite de chile',
                    precio: 14.50,
                    stock: 30,
                    activo: 1,
                    imagen: 'img/Pizza_Diavola.jpg'
                },

                // CARNES
                {
                    id_producto: 11,
                    nombre: 'Osso Buco',
                    categoria: 'carnes',
                    descripcion: 'Jarrete de ternera braseado lentamente con vegetales y vino blanco',
                    precio: 22.00,
                    stock: 15,
                    activo: 1,
                    imagen: 'img/Osso_Buco.jpg'
                },
                {
                    id_producto: 12,
                    nombre: 'Bistecca alla Fiorentina',
                    categoria: 'carnes',
                    descripcion: 'T-bone de res de 500g a la parrilla con hierbas aromáticas',
                    precio: 28.00,
                    stock: 10,
                    activo: 1,
                    imagen: 'img/Bistecca_alla_Fiorentina.jpg'
                },
                {
                    id_producto: 13,
                    nombre: 'Pollo alla Parmigiana',
                    categoria: 'carnes',
                    descripcion: 'Pechuga de pollo empanizada con salsa de tomate y queso',
                    precio: 16.50,
                    stock: 20,
                    activo: 1,
                    imagen: 'img/Pollo_alla_Parmigiana.jpg'
                },

                // POSTRES
                {
                    id_producto: 14,
                    nombre: 'Tiramisú',
                    categoria: 'postres',
                    descripcion: 'Postre tradicional con café, mascarpone, cacao y bizcochos',
                    precio: 7.50,
                    stock: 40,
                    activo: 1,
                    imagen: 'img/Tiramisú.jpg'
                },
                {
                    id_producto: 15,
                    nombre: 'Panna Cotta',
                    categoria: 'postres',
                    descripcion: 'Crema dulce italiana con salsa de frutos rojos',
                    precio: 6.50,
                    stock: 35,
                    activo: 1,
                    imagen: 'img/Panna_Cotta.jpg'
                },
                {
                    id_producto: 16,
                    nombre: 'Cannoli Siciliani',
                    categoria: 'postres',
                    descripcion: 'Masa crujiente rellena de ricotta dulce con chips de chocolate',
                    precio: 8.00,
                    stock: 30,
                    activo: 1,
                    imagen: 'img/Cannoli_Siciliani.jpg'
                },

                // BEBIDAS
                {
                    id_producto: 17,
                    nombre: 'Vino Chianti',
                    categoria: 'bebidas',
                    descripcion: 'Vino tinto italiano de la Toscana - Botella 750ml',
                    precio: 18.00,
                    stock: 20,
                    activo: 1,
                    imagen: 'img/Vino_Chianti.jpg'
                },
                {
                    id_producto: 18,
                    nombre: 'Acqua Minerale',
                    categoria: 'bebidas',
                    descripcion: 'Agua mineral natural gasificada - 500ml',
                    precio: 2.50,
                    stock: 100,
                    activo: 1,
                    imagen: 'img/Acqua_Minerale.jpg'
                }
            ];

            save('tbv_productos', productos);
            save('tbv_productos_seed_version', SEED_VERSION);
            console.log('✅ Productos seed creados/actualizados');
        }

        return productos;
    }

    // Renderizar productos
    function renderProducts(categoria = 'todos') {
        const productos = load('tbv_productos', []);
        const menuGrid = document.getElementById('menuGrid');
        const emptyMenu = document.getElementById('emptyMenu');

        if (!menuGrid) return;

        // Filtrar productos
        let productosFiltrados = productos.filter(p => p.activo === 1);
        if (categoria !== 'todos') {
            productosFiltrados = productosFiltrados.filter(p => p.categoria === categoria);
        }

        // Limpiar grid
        menuGrid.innerHTML = '';

        // Mostrar mensaje vacío si no hay productos
        if (productosFiltrados.length === 0) {
            if (emptyMenu) {
                emptyMenu.style.display = 'block';
            }
            return;
        }

        if (emptyMenu) {
            emptyMenu.style.display = 'none';
        }

        // Renderizar cada producto
        productosFiltrados.forEach(producto => {
            const card = document.createElement('article');
            card.className = 'product-card';

            card.innerHTML = `
        <div class="product-card__image">
          <img src="${producto.imagen || 'img/sin-imagen.jpg'}"
     alt="${producto.nombre}">

        </div>
        <div class="product-card__content">
          <h3 class="product-card__name">${producto.nombre}</h3>
          <p class="product-card__description">${producto.descripcion || 'Sin descripción'}</p>
          <div class="product-card__footer">
            <span class="product-card__price">${formatCurrency(producto.precio)}</span>
            <button class="btn btn-small btn-add-cart" data-id="${producto.id_producto}">
              Agregar
            </button>
          </div>
        </div>
      `;

            menuGrid.appendChild(card);
        });

        // Agregar eventos a botones
        attachAddToCartEvents();
    }

    // Agregar eventos a botones de "Agregar"
    function attachAddToCartEvents() {
        const buttons = document.querySelectorAll('.btn-add-cart');
        buttons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = parseInt(e.target.dataset.id);
                const productos = load('tbv_productos', []);
                const producto = productos.find(p => p.id_producto === productId);

                if (producto && typeof addToCart === 'function') {
                    addToCart(producto, 1);
                    toast('Producto agregado al carrito', 'success');
                }
            });
        });
    }

    // Filtros de categoría
    function setupCategoryFilters() {
        const categoryButtons = document.querySelectorAll('.category-btn');

        categoryButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Remover active de todos
                categoryButtons.forEach(b => b.classList.remove('active'));

                // Agregar active al clickeado
                e.target.classList.add('active');

                // Obtener categoría
                const categoria = e.target.dataset.category;

                // Renderizar productos filtrados
                renderProducts(categoria);
            });
        });
    }

    // Inicializar
    document.addEventListener('DOMContentLoaded', () => {
        initProductsSeed();
        renderProducts('todos');
        setupCategoryFilters();
        console.log('✅ Página de menú inicializada');
    });
}
