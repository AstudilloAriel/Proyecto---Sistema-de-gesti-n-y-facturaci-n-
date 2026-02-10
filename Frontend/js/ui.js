/* ============================================
   FUNCIONES DE INTERFAZ DE USUARIO
   ============================================ */

// Marcar el enlace activo en la navegación
function setActiveLink() {
    try {
        const currentPage = document.body.dataset.page;
        if (!currentPage) return;

        const links = document.querySelectorAll('.navbar__menu a');
        links.forEach(link => {
            const href = link.getAttribute('href');
            if (href && href.includes(currentPage)) {
                link.style.color = 'var(--color-gold-primary)';
                link.style.fontWeight = 'var(--font-weight-bold)';
            }
        });
    } catch (error) {
        console.error('Error en setActiveLink:', error);
    }
}

// Mostrar mensaje toast
function toast(message, type = 'info') {
    try {
        // Eliminar toast anterior si existe
        const existingToast = document.getElementById('toast-message');
        if (existingToast) {
            existingToast.remove();
        }

        // Crear nuevo toast
        const toast = document.createElement('div');
        toast.id = 'toast-message';
        toast.textContent = message;

        // Estilos
        toast.style.position = 'fixed';
        toast.style.top = '20px';
        toast.style.right = '20px';
        toast.style.padding = '1rem 1.5rem';
        toast.style.borderRadius = '8px';
        toast.style.color = '#fff';
        toast.style.fontWeight = '500';
        toast.style.zIndex = '9999';
        toast.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
        toast.style.transition = 'opacity 0.3s ease';

        // Colores según tipo
        switch (type) {
            case 'success':
                toast.style.backgroundColor = '#4caf50';
                break;
            case 'error':
                toast.style.backgroundColor = '#f44336';
                break;
            case 'warning':
                toast.style.backgroundColor = '#ff9800';
                break;
            default:
                toast.style.backgroundColor = '#2196f3';
        }

        document.body.appendChild(toast);

        // Eliminar después de 3 segundos
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    } catch (error) {
        console.error('Error en toast:', error);
    }
}

// Formatear moneda
function formatCurrency(amount) {
    try {
        const symbol = window.CONFIG?.SIMBOLO_MONEDA || '$';
        return `${symbol}${parseFloat(amount).toFixed(2)}`;
    } catch (error) {
        return `$${amount}`;
    }
}

// Formatear fecha
function formatDate(dateString) {
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-EC', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    } catch (error) {
        return dateString;
    }
}

// Formatear fecha y hora
function formatDateTime(dateString) {
    try {
        const date = new Date(dateString);
        return date.toLocaleString('es-EC', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch (error) {
        return dateString;
    }
}

// Generar ID único con prefijo
function generateId(prefix = '') {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `${prefix}${timestamp}${random}`;
}

// Confirmar acción
function confirm(message) {
    return window.confirm(message);
}

// Inicializar al cargar
document.addEventListener('DOMContentLoaded', () => {
    setActiveLink();
});

console.log('✅ UI cargado');