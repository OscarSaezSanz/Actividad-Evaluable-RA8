// Configuraci�n de la API
const API_BASE_URL = window.CONFIG ? window.CONFIG.API_BASE_URL : 'https://localhost:7045/api/indicadores';

// Funci�n para mostrar alertas
window.mostrarAlerta = function mostrarAlerta(mensaje, tipo = 'success') {
    const alertContainer = document.getElementById('alertContainer');
    if (!alertContainer) {
        console.error('No se encontr� el contenedor de alertas');
        return;
    }
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${tipo} alert-dismissible fade show`;
    alert.innerHTML = `
        <i class="bi bi-${tipo === 'success' ? 'check-circle' : 'exclamation-triangle'}-fill"></i>
        ${mensaje}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    alertContainer.appendChild(alert);
    
    // Auto-cerrar despu�s de 5 segundos
    const timeout = window.CONFIG ? window.CONFIG.ALERT_TIMEOUT : 5000;
    setTimeout(() => {
        alert.remove();
    }, timeout);
}

// GET - Obtener todos los indicadores
window.obtenerIndicadores = async function obtenerIndicadores() {
    try {
        console.log('?? Obteniendo indicadores desde:', API_BASE_URL);
        const response = await fetch(API_BASE_URL);
        
        if (!response.ok) {
            console.error('? Error HTTP:', response.status, response.statusText);
            throw new Error(`Error ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('? Indicadores obtenidos:', data.length);
        return data;
    } catch (error) {
        console.error('? Error al obtener indicadores:', error);
        mostrarAlerta(`Error al cargar los indicadores: ${error.message}`, 'danger');
        return [];
    }
}

// GET - Obtener indicador por ID
window.obtenerIndicadorPorId = async function obtenerIndicadorPorId(id) {
    try {
        console.log('?? Obteniendo indicador ID:', id);
        const response = await fetch(`${API_BASE_URL}/${id}`);
        
        if (!response.ok) {
            throw new Error('Indicador no encontrado');
        }
        
        const data = await response.json();
        console.log('? Indicador obtenido:', data);
        return data;
    } catch (error) {
        console.error('? Error:', error);
        mostrarAlerta('Error al obtener el indicador', 'danger');
        return null;
    }
}

// GET - Obtener indicadores por tipo
window.obtenerIndicadoresPorTipo = async function obtenerIndicadoresPorTipo(tipo) {
    try {
        console.log('?? Filtrando por tipo:', tipo);
        const response = await fetch(`${API_BASE_URL}/tipo/${tipo}`);
        
        if (!response.ok) {
            throw new Error('Error al filtrar por tipo');
        }
        
        const data = await response.json();
        console.log('? Indicadores filtrados:', data.length);
        return data;
    } catch (error) {
        console.error('? Error:', error);
        mostrarAlerta('Error al filtrar indicadores', 'danger');
        return [];
    }
}

// GET - Obtener totales por tipo
window.obtenerTotalesPorTipo = async function obtenerTotalesPorTipo() {
    try {
        console.log('?? Obteniendo totales por tipo');
        const response = await fetch(`${API_BASE_URL}/total-por-tipo`);
        
        if (!response.ok) {
            throw new Error('Error al obtener totales');
        }
        
        const data = await response.json();
        console.log('? Totales obtenidos:', data);
        return data;
    } catch (error) {
        console.error('? Error:', error);
        return {};
    }
}

// POST - Crear nuevo indicador
window.crearIndicadorAPI = async function crearIndicadorAPI(indicador) {
    try {
        console.log('?? Creando indicador:', indicador);
        const response = await fetch(API_BASE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(indicador)
        });
        
        if (!response.ok) {
            const error = await response.json();
            console.error('? Error al crear:', error);
            throw new Error(JSON.stringify(error));
        }
        
        const data = await response.json();
        console.log('? Indicador creado:', data);
        return data;
    } catch (error) {
        console.error('? Error:', error);
        throw error;
    }
}

// PUT - Actualizar indicador
window.actualizarIndicadorAPI = async function actualizarIndicadorAPI(id, indicador) {
    try {
        console.log('?? Actualizando indicador ID:', id, indicador);
        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(indicador)
        });
        
        if (!response.ok) {
            const error = await response.text();
            console.error('? Error al actualizar:', error);
            throw new Error(error);
        }
        
        console.log('? Indicador actualizado');
        return true;
    } catch (error) {
        console.error('? Error:', error);
        throw error;
    }
}

// DELETE - Eliminar indicador
window.eliminarIndicadorAPI = async function eliminarIndicadorAPI(id) {
    try {
        console.log('?? Eliminando indicador ID:', id);
        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            throw new Error('Error al eliminar');
        }
        
        console.log('? Indicador eliminado');
        return true;
    } catch (error) {
        console.error('? Error:', error);
        throw error;
    }
}
