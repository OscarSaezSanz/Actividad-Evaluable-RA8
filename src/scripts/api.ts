// Tipos para los indicadores
interface Indicador {
    id?: number;
    tipo: string;
    categoria: string;
    nombre: string;
    descripcion: string | null;
    valor: number;
    unidad: string | null;
    fecha: string;
    ambito: string;
}

type AlertType = 'success' | 'danger' | 'warning' | 'info';

// Configuración de la API
const API_BASE_URL = window.CONFIG ? window.CONFIG.API_BASE_URL : 'https://localhost:7045/api/indicadores';

// Declarar funciones globales
declare global {
    interface Window {
        mostrarAlerta: (mensaje: string, tipo?: AlertType) => void;
        obtenerIndicadores: () => Promise<Indicador[]>;
        obtenerIndicadorPorId: (id: number) => Promise<Indicador | null>;
        obtenerIndicadoresPorTipo: (tipo: string) => Promise<Indicador[]>;
        obtenerTotalesPorTipo: () => Promise<Record<string, number>>;
        crearIndicadorAPI: (indicador: Indicador) => Promise<Indicador>;
        actualizarIndicadorAPI: (id: number, indicador: Indicador) => Promise<boolean>;
        eliminarIndicadorAPI: (id: number) => Promise<boolean>;
    }
}

// Función para mostrar alertas
window.mostrarAlerta = function mostrarAlerta(mensaje: string, tipo: AlertType = 'success'): void {
    const alertContainer = document.getElementById('alertContainer');
    if (!alertContainer) {
        console.error('No se encontró el contenedor de alertas');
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
    
    // Auto-cerrar después de 5 segundos
    const timeout = window.CONFIG ? window.CONFIG.ALERT_TIMEOUT : 5000;
    setTimeout(() => {
        alert.remove();
    }, timeout);
}

// GET - Obtener todos los indicadores
window.obtenerIndicadores = async function obtenerIndicadores(): Promise<Indicador[]> {
    try {
        console.log('📊 Obteniendo indicadores desde:', API_BASE_URL);
        const response = await fetch(API_BASE_URL);
        
        if (!response.ok) {
            console.error('❌ Error HTTP:', response.status, response.statusText);
            throw new Error(`Error ${response.status}: ${response.statusText}`);
        }
        
        const data: Indicador[] = await response.json();
        console.log('✅ Indicadores obtenidos:', data.length);
        return data;
    } catch (error) {
        console.error('❌ Error al obtener indicadores:', error);
        const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
        window.mostrarAlerta(`Error al cargar los indicadores: ${errorMessage}`, 'danger');
        return [];
    }
}

// GET - Obtener indicador por ID
window.obtenerIndicadorPorId = async function obtenerIndicadorPorId(id: number): Promise<Indicador | null> {
    try {
        console.log('🔍 Obteniendo indicador ID:', id);
        const response = await fetch(`${API_BASE_URL}/${id}`);
        
        if (!response.ok) {
            throw new Error('Indicador no encontrado');
        }
        
        const data: Indicador = await response.json();
        console.log('✅ Indicador obtenido:', data);
        return data;
    } catch (error) {
        console.error('❌ Error:', error);
        window.mostrarAlerta('Error al obtener el indicador', 'danger');
        return null;
    }
}

// GET - Obtener indicadores por tipo
window.obtenerIndicadoresPorTipo = async function obtenerIndicadoresPorTipo(tipo: string): Promise<Indicador[]> {
    try {
        console.log('🔎 Filtrando por tipo:', tipo);
        const response = await fetch(`${API_BASE_URL}/tipo/${tipo}`);
        
        if (!response.ok) {
            throw new Error('Error al filtrar por tipo');
        }
        
        const data: Indicador[] = await response.json();
        console.log('✅ Indicadores filtrados:', data.length);
        return data;
    } catch (error) {
        console.error('❌ Error:', error);
        window.mostrarAlerta('Error al filtrar indicadores', 'danger');
        return [];
    }
}

// GET - Obtener totales por tipo
window.obtenerTotalesPorTipo = async function obtenerTotalesPorTipo(): Promise<Record<string, number>> {
    try {
        console.log('📈 Obteniendo totales por tipo');
        const response = await fetch(`${API_BASE_URL}/total-por-tipo`);
        
        if (!response.ok) {
            throw new Error('Error al obtener totales');
        }
        
        const data: Record<string, number> = await response.json();
        console.log('✅ Totales obtenidos:', data);
        return data;
    } catch (error) {
        console.error('❌ Error:', error);
        return {};
    }
}

// POST - Crear nuevo indicador
window.crearIndicadorAPI = async function crearIndicadorAPI(indicador: Indicador): Promise<Indicador> {
    try {
        console.log('➕ Creando indicador:', indicador);
        
        // Formatear datos según lo que espera la API .NET
        const payload = {
            tipo: indicador.tipo,
            categoria: indicador.categoria,
            nombre: indicador.nombre,
            descripcion: indicador.descripcion || "",
            valor: indicador.valor.toString(), // Convertir a string
            unidad: indicador.unidad || "",
            fecha: indicador.fecha,
            ambito: indicador.ambito
        };
        
        console.log('📤 Payload enviado:', JSON.stringify(payload, null, 2));
        
        const response = await fetch(API_BASE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ Error al crear:', errorText);
            let errorMsg = errorText;
            try {
                const errorJson = JSON.parse(errorText);
                errorMsg = errorJson.title || errorJson.detail || errorText;
            } catch (e) {
                // Si no es JSON, usar el texto tal cual
            }
            throw new Error(errorMsg);
        }
        
        const data: Indicador = await response.json();
        console.log('✅ Indicador creado:', data);
        return data;
    } catch (error) {
        console.error('❌ Error:', error);
        throw error;
    }
}

// PUT - Actualizar indicador
window.actualizarIndicadorAPI = async function actualizarIndicadorAPI(id: number, indicador: Indicador): Promise<boolean> {
    try {
        console.log('📝 Actualizando indicador ID:', id, indicador);
        
        // Formatear datos según lo que espera la API .NET
        const payload = {
            tipo: indicador.tipo,
            categoria: indicador.categoria,
            nombre: indicador.nombre,
            descripcion: indicador.descripcion || "",
            valor: indicador.valor.toString(), // Convertir a string
            unidad: indicador.unidad || "",
            fecha: indicador.fecha,
            ambito: indicador.ambito
        };
        
        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        
        if (!response.ok) {
            const error = await response.text();
            console.error('❌ Error al actualizar:', error);
            throw new Error(error);
        }
        
        console.log('✅ Indicador actualizado');
        return true;
    } catch (error) {
        console.error('❌ Error:', error);
        throw error;
    }
}

// DELETE - Eliminar indicador
window.eliminarIndicadorAPI = async function eliminarIndicadorAPI(id: number): Promise<boolean> {
    try {
        console.log('🗑️ Eliminando indicador ID:', id);
        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            throw new Error('Error al eliminar');
        }
        
        console.log('✅ Indicador eliminado');
        return true;
    } catch (error) {
        console.error('❌ Error:', error);
        throw error;
    }
}

export type { Indicador, AlertType };
