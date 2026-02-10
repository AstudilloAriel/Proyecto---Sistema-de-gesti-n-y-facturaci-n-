/* ============================================
   GESTIÓN DE RESERVAS - CONECTADO A MYSQL
   ============================================ */

// URL del backend
const API_URL = 'http://localhost:3000/api/reservas';

// Crear reserva en MySQL
async function createReservation(formData) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombre_cliente: formData.nombre,
                telefono: formData.telefono,
                email: formData.email,
                fecha_reserva: formData.fecha,
                hora_reserva: formData.hora,
                numero_personas: formData.personas,
                preferencia_mesa: formData.preferencia,
                solicitudes_especiales: formData.solicitudes
            })
        });

        const result = await response.json();

        if (result.success) {
            toast('Reserva creada exitosamente', 'success');
            return result;
        } else {
            toast('Error al crear reserva', 'error');
            return null;
        }
    } catch (error) {
        console.error('Error al crear reserva:', error);
        toast('Error de conexión con el servidor', 'error');
        return null;
    }
}

// Cargar reservas desde MySQL
async function loadReservationsFromDB() {
    try {
        const response = await fetch(API_URL);
        const result = await response.json();

        if (result.success) {
            return result.data;
        } else {
            console.error('Error al cargar reservas');
            return [];
        }
    } catch (error) {
        console.error('Error al cargar reservas:', error);
        return [];
    }
}

// Actualizar estado de reserva en MySQL
async function updateReservationStatus(id_reserva, nuevoEstado) {
    try {
        const response = await fetch(`${API_URL}/${id_reserva}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ estado: nuevoEstado })
        });

        const result = await response.json();

        if (result.success) {
            toast('Estado de reserva actualizado', 'success');
            if (document.body.dataset.page === 'reservas') {
                renderReservations();
            }
            return true;
        } else {
            toast('Error al actualizar reserva', 'error');
            return false;
        }
    } catch (error) {
        console.error('Error al actualizar reserva:', error);
        toast('Error de conexión', 'error');
        return false;
    }
}

// Validar día de la semana (Lunes a Sábado)
function isValidDayOfWeek(dateString) {
    const date = new Date(dateString);
    const dayOfWeek = date.getDay();

    if (dayOfWeek === 0) {
        return {
            valid: false,
            message: 'No abrimos los domingos. Por favor seleccione de lunes a sábado.'
        };
    }

    return { valid: true, message: '' };
}

// Validar hora (9:00 AM a 10:00 PM)
function isValidTime(timeString) {
    const [hours, minutes] = timeString.split(':').map(Number);
    const timeInMinutes = hours * 60 + minutes;

    const openingTime = 9 * 60;
    const closingTime = 22 * 60;

    if (timeInMinutes < openingTime) {
        return {
            valid: false,
            message: 'Abrimos a partir de las 9:00 AM'
        };
    }

    if (timeInMinutes > closingTime) {
        return {
            valid: false,
            message: 'Cerramos a las 10:00 PM. Última reserva: 10:00 PM'
        };
    }

    return { valid: true, message: '' };
}

// Validar que la fecha no sea en el pasado
function isValidFutureDate(dateString) {
    const selectedDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
        return {
            valid: false,
            message: 'No puede reservar en fechas pasadas'
        };
    }

    return { valid: true, message: '' };
}

// Renderizar lista de reservas
async function renderReservations() {
    const reservationsList = document.getElementById('reservationsList');
    const emptyReservations = document.getElementById('emptyReservations');

    if (!reservationsList) return;

    // Cargar desde MySQL
    const reservas = await loadReservationsFromDB();

    // Ordenar por fecha de reserva
    reservas.sort((a, b) => {
        const dateA = new Date(a.fecha_reserva + ' ' + a.hora_reserva);
        const dateB = new Date(b.fecha_reserva + ' ' + b.hora_reserva);
        return dateA - dateB;
    });

    // Limpiar lista
    reservationsList.innerHTML = '';

    if (reservas.length === 0) {
        if (emptyReservations) emptyReservations.style.display = 'block';
        return;
    }

    if (emptyReservations) emptyReservations.style.display = 'none';

    // Renderizar cada reserva
    reservas.forEach(reserva => {
        const item = document.createElement('div');
        item.className = 'reservation-item';

        let borderColor = 'var(--color-gold-primary)';
        if (reserva.estado === 'confirmada') borderColor = 'var(--color-success)';
        if (reserva.estado === 'cancelada') borderColor = 'var(--color-danger)';

        item.style.borderLeftColor = borderColor;

        item.innerHTML = `
      <div class="reservation-header">
        <h3 class="reservation-title">${reserva.nombre_cliente}</h3>
        <span class="badge status-${reserva.estado}">${reserva.estado}</span>
      </div>
      <div class="reservation-details">
        <div class="reservation-detail">
          <span class="detail-label">Código:</span>
          <span class="detail-value">${reserva.codigo_reserva}</span>
        </div>
        <div class="reservation-detail">
          <span class="detail-label">Fecha:</span>
          <span class="detail-value">${formatDate(reserva.fecha_reserva)}</span>
        </div>
        <div class="reservation-detail">
          <span class="detail-label">Hora:</span>
          <span class="detail-value">${reserva.hora_reserva}</span>
        </div>
        <div class="reservation-detail">
          <span class="detail-label">Personas:</span>
          <span class="detail-value">${reserva.numero_personas}</span>
        </div>
        <div class="reservation-detail">
          <span class="detail-label">Teléfono:</span>
          <span class="detail-value">${reserva.telefono}</span>
        </div>
        ${reserva.email ? `
        <div class="reservation-detail">
          <span class="detail-label">Email:</span>
          <span class="detail-value">${reserva.email}</span>
        </div>
        ` : ''}
      </div>
      ${reserva.preferencia_mesa ? `
        <p style="margin-top: 1rem; color: var(--color-text-secondary);">
          <strong>Preferencia:</strong> ${reserva.preferencia_mesa}
        </p>
      ` : ''}
      ${reserva.solicitudes_especiales ? `
        <p style="margin-top: 0.5rem; color: var(--color-text-secondary);">
          <strong>Solicitudes:</strong> ${reserva.solicitudes_especiales}
        </p>
      ` : ''}
      <div class="reservation-actions">
        ${reserva.estado === 'pendiente' ? `
          <button class="btn btn-small btn-primary" 
                  onclick="updateReservationStatus(${reserva.id_reserva}, 'confirmada')">
            Confirmar
          </button>
          <button class="btn btn-small btn-danger" 
                  onclick="updateReservationStatus(${reserva.id_reserva}, 'cancelada')">
            Cancelar
          </button>
        ` : ''}
        ${reserva.estado === 'confirmada' ? `
          <button class="btn btn-small btn-danger" 
                  onclick="updateReservationStatus(${reserva.id_reserva}, 'cancelada')">
            Cancelar Reserva
          </button>
        ` : ''}
      </div>
    `;

        reservationsList.appendChild(item);
    });
}

// Configurar validaciones en tiempo real
function setupRealtimeValidations() {
    const emailInput = document.getElementById('customerEmail');
    const dateInput = document.getElementById('reservationDate');
    const timeInput = document.getElementById('reservationTime');

    if (emailInput) {
        emailInput.addEventListener('blur', function () {
            const email = this.value.trim();

            if (email && !isEmailValid(email)) {
                this.style.borderColor = 'var(--color-danger)';
                toast('Email inválido. Debe contener @', 'error');
            } else {
                this.style.borderColor = 'var(--color-border)';
            }
        });

        emailInput.addEventListener('focus', function () {
            this.style.borderColor = 'var(--color-gold-primary)';
        });
    }

    if (dateInput) {
        const today = new Date();
        const minDate = today.toISOString().split('T')[0];
        dateInput.setAttribute('min', minDate);

        dateInput.addEventListener('change', function () {
            const selectedDate = this.value;

            const futureValidation = isValidFutureDate(selectedDate);
            if (!futureValidation.valid) {
                this.style.borderColor = 'var(--color-danger)';
                toast(futureValidation.message, 'error');
                this.value = '';
                return;
            }

            const dayValidation = isValidDayOfWeek(selectedDate);
            if (!dayValidation.valid) {
                this.style.borderColor = 'var(--color-danger)';
                toast(dayValidation.message, 'error');
                this.value = '';
                return;
            }

            this.style.borderColor = 'var(--color-success)';
        });
    }

    if (timeInput) {
        timeInput.addEventListener('change', function () {
            const selectedTime = this.value;

            const timeValidation = isValidTime(selectedTime);
            if (!timeValidation.valid) {
                this.style.borderColor = 'var(--color-danger)';
                toast(timeValidation.message, 'error');
                this.value = '';
                return;
            }

            this.style.borderColor = 'var(--color-success)';
        });
    }
}

// Configurar formulario de reservas
function setupReservationForm() {
    const reservationForm = document.getElementById('reservationForm');

    if (!reservationForm) return;

    reservationForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const nombre = document.getElementById('customerName').value.trim();
        const telefono = document.getElementById('customerPhone').value.trim();
        const email = document.getElementById('customerEmail').value.trim();
        const fecha = document.getElementById('reservationDate').value;
        const hora = document.getElementById('reservationTime').value;
        const personas = document.getElementById('numberOfPeople').value;
        const preferencia = document.getElementById('tablePreference').value;
        const solicitudes = document.getElementById('specialRequests').value.trim();

        // Validaciones
        if (!required(nombre)) {
            toast('Ingrese el nombre del cliente', 'warning');
            return;
        }

        if (!required(telefono) || !isPhoneValid(telefono)) {
            toast('Teléfono inválido (debe tener 10 dígitos)', 'error');
            return;
        }

        if (!required(email) || !isEmailValid(email)) {
            toast('Email inválido. Debe contener @ y un dominio válido', 'error');
            return;
        }

        if (!required(fecha) || !required(hora) || !required(personas)) {
            toast('Complete todos los campos obligatorios', 'warning');
            return;
        }

        const futureValidation = isValidFutureDate(fecha);
        if (!futureValidation.valid) {
            toast(futureValidation.message, 'error');
            return;
        }

        const dayValidation = isValidDayOfWeek(fecha);
        if (!dayValidation.valid) {
            toast(dayValidation.message, 'error');
            return;
        }

        const timeValidation = isValidTime(hora);
        if (!timeValidation.valid) {
            toast(timeValidation.message, 'error');
            return;
        }

        if (!isPositiveInteger(personas)) {
            toast('Número de personas inválido', 'error');
            return;
        }

        // Crear reserva
        const formData = {
            nombre,
            telefono,
            email,
            fecha,
            hora,
            personas: parseInt(personas),
            preferencia,
            solicitudes
        };

        const reserva = await createReservation(formData);

        if (reserva) {
            reservationForm.reset();
            renderReservations();

            const reservationsList = document.getElementById('reservationsList');
            if (reservationsList) {
                reservationsList.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    });
}

// Inicializar
if (document.body.dataset.page === 'reservas') {
    document.addEventListener('DOMContentLoaded', () => {
        renderReservations();
        setupReservationForm();
        setupRealtimeValidations();
        console.log('✅ Página de reservas inicializada (conectada a MySQL)');
    });
}