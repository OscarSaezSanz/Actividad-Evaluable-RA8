import type { Indicador } from './api';

// Variables globales
let indicadoresOriginales: Indicador[] = [];
let indicadoresFiltrados: Indicador[] = [];

// Declarar Bootstrap en window
declare const bootstrap: any;

// Declarar funciones globales
declare global {
    interface Window {
        cargarIndicadores: () => Promise<void>;
        mostrarIndicadores: (indicadores: Indicador[]) => void;
        cargarEstadisticas: () => Promise<void>;
        poblarFiltros: () => Promise<void>;
        aplicarFiltros: () => void;
        limpiarFiltros: () => void;
        crearIndicador: () => Promise<void>;
        abrirEditar: (id: number) => Promise<void>;
        actualizarIndicador: () => Promise<void>;
        verDetalles: (id: number) => Promise<void>;
        confirmarEliminar: (id: number, nombre: string) => void;
        eliminarIndicador: (id: number) => Promise<void>;
    }
}

// Cargar indicadores al iniciar la página
document.addEventListener('DOMContentLoaded', async () => {
    await window.cargarIndicadores();
    await window.cargarEstadisticas();
    await window.poblarFiltros();
    
    // Establecer fecha actual en los formularios
    const hoy = new Date().toISOString().split('T')[0];
    const createFecha = document.getElementById('createFecha') as HTMLInputElement;
    if (createFecha) createFecha.value = hoy;
});

// Cargar todos los indicadores
window.cargarIndicadores = async function cargarIndicadores(): Promise<void> {
    const spinner = document.getElementById('loadingSpinner') as HTMLElement;
    const tablaContainer = document.getElementById('tablaContainer') as HTMLElement;
    const emptyMessage = document.getElementById('emptyMessage') as HTMLElement;
    
    if (spinner) spinner.style.display = 'block';
    if (tablaContainer) tablaContainer.style.display = 'none';
    if (emptyMessage) emptyMessage.style.display = 'none';
    
    indicadoresOriginales = await window.obtenerIndicadores();
    indicadoresFiltrados = [...indicadoresOriginales];
    
    if (spinner) spinner.style.display = 'none';
    
    if (indicadoresFiltrados.length > 0) {
        window.mostrarIndicadores(indicadoresFiltrados);
        if (tablaContainer) tablaContainer.style.display = 'block';
    } else {
        if (emptyMessage) emptyMessage.style.display = 'block';
    }
}

// Mostrar indicadores en la tabla
window.mostrarIndicadores = function mostrarIndicadores(indicadores: Indicador[]): void {
    const tbody = document.getElementById('indicadoresTableBody') as HTMLElement;
    const totalElement = document.getElementById('totalIndicadores') as HTMLElement;
    
    if (!tbody || !totalElement) return;
    
    tbody.innerHTML = '';
    
    indicadores.forEach(ind => {
        const tr = document.createElement('tr');
        
        const tipoBadge = ind.tipo === 'Digitalización' 
            ? '<span class="badge bg-primary"><i class="bi bi-laptop"></i> Digitalización</span>'
            : '<span class="badge bg-success"><i class="bi bi-leaf"></i> Sostenibilidad</span>';
        
        const fecha = new Date(ind.fecha).toLocaleDateString('es-ES');
        
        tr.innerHTML = `
            <td>${ind.id}</td>
            <td>${tipoBadge}</td>
            <td>${ind.categoria}</td>
            <td>${ind.nombre}</td>
            <td><strong>${ind.valor}</strong> ${ind.unidad || ''}</td>
            <td>${fecha}</td>
            <td>${ind.ambito}</td>
            <td class="text-center">
                <div class="btn-group btn-group-sm">
                    <a href="/ver?id=${ind.id}" class="btn btn-info">Ver</a>
                    <a href="/editar?id=${ind.id}" class="btn btn-warning">Editar</a>
                    <a href="/eliminar?id=${ind.id}" class="btn btn-danger">Eliminar</a>
                </div>
            </td>
        `;
        
        tbody.appendChild(tr);
    });
    
    totalElement.innerHTML = `<i class="bi bi-info-circle"></i> Mostrando <strong>${indicadores.length}</strong> indicador(es)`;
}

// Cargar estadísticas
window.cargarEstadisticas = async function cargarEstadisticas(): Promise<void> {
    const estadisticasContainer = document.getElementById('estadisticas') as HTMLElement;
    if (!estadisticasContainer) return;
    
    const totales = await window.obtenerTotalesPorTipo();
    
    const totalGeneral = indicadoresOriginales.length;
    const digitalizacion = indicadoresOriginales.filter(i => i.tipo === 'Digitalización').length;
    const sostenibilidad = indicadoresOriginales.filter(i => i.tipo === 'Sostenibilidad').length;
    const categorias = new Set(indicadoresOriginales.map(i => i.categoria)).size;
    
    estadisticasContainer.innerHTML = `
        <div class="col-md-3">
            <div class="p-3">
                <h3 class="text-primary">${totalGeneral}</h3>
                <p class="text-muted mb-0">Total Indicadores</p>
            </div>
        </div>
        <div class="col-md-3">
            <div class="p-3">
                <h3 class="text-info">${digitalizacion}</h3>
                <p class="text-muted mb-0"><i class="bi bi-laptop"></i> Digitalización</p>
            </div>
        </div>
        <div class="col-md-3">
            <div class="p-3">
                <h3 class="text-success">${sostenibilidad}</h3>
                <p class="text-muted mb-0"><i class="bi bi-leaf"></i> Sostenibilidad</p>
            </div>
        </div>
        <div class="col-md-3">
            <div class="p-3">
                <h3 class="text-warning">${categorias}</h3>
                <p class="text-muted mb-0">Categorías únicas</p>
            </div>
        </div>
    `;
}

// Poblar filtros dinámicamente
window.poblarFiltros = async function poblarFiltros(): Promise<void> {
    const categorias = [...new Set(indicadoresOriginales.map(i => i.categoria))].sort();
    const ambitos = [...new Set(indicadoresOriginales.map(i => i.ambito))].sort();
    
    const selectCategoria = document.getElementById('filtroCategoria') as HTMLSelectElement;
    const selectAmbito = document.getElementById('filtroAmbito') as HTMLSelectElement;
    
    if (!selectCategoria || !selectAmbito) return;
    
    categorias.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        selectCategoria.appendChild(option);
    });
    
    ambitos.forEach(amb => {
        const option = document.createElement('option');
        option.value = amb;
        option.textContent = amb;
        selectAmbito.appendChild(option);
    });
}

// Aplicar filtros
window.aplicarFiltros = function aplicarFiltros(): void {
    const tipoEl = document.getElementById('filtroTipo') as HTMLSelectElement;
    const categoriaEl = document.getElementById('filtroCategoria') as HTMLSelectElement;
    const ambitoEl = document.getElementById('filtroAmbito') as HTMLSelectElement;
    
    const tipo = tipoEl?.value || '';
    const categoria = categoriaEl?.value || '';
    const ambito = ambitoEl?.value || '';
    
    indicadoresFiltrados = indicadoresOriginales.filter(ind => {
        return (!tipo || ind.tipo === tipo) &&
               (!categoria || ind.categoria === categoria) &&
               (!ambito || ind.ambito === ambito);
    });
    
    window.mostrarIndicadores(indicadoresFiltrados);
    
    const tablaContainer = document.getElementById('tablaContainer') as HTMLElement;
    const emptyMessage = document.getElementById('emptyMessage') as HTMLElement;
    
    if (indicadoresFiltrados.length === 0) {
        if (tablaContainer) tablaContainer.style.display = 'none';
        if (emptyMessage) emptyMessage.style.display = 'block';
    } else {
        if (tablaContainer) tablaContainer.style.display = 'block';
        if (emptyMessage) emptyMessage.style.display = 'none';
    }
}

// Limpiar filtros
window.limpiarFiltros = function limpiarFiltros(): void {
    const tipoEl = document.getElementById('filtroTipo') as HTMLSelectElement;
    const categoriaEl = document.getElementById('filtroCategoria') as HTMLSelectElement;
    const ambitoEl = document.getElementById('filtroAmbito') as HTMLSelectElement;
    
    if (tipoEl) tipoEl.value = '';
    if (categoriaEl) categoriaEl.value = '';
    if (ambitoEl) ambitoEl.value = '';
    
    indicadoresFiltrados = [...indicadoresOriginales];
    window.mostrarIndicadores(indicadoresFiltrados);
    
    const tablaContainer = document.getElementById('tablaContainer') as HTMLElement;
    const emptyMessage = document.getElementById('emptyMessage') as HTMLElement;
    
    if (tablaContainer) tablaContainer.style.display = 'block';
    if (emptyMessage) emptyMessage.style.display = 'none';
}

// Crear nuevo indicador
window.crearIndicador = async function crearIndicador(): Promise<void> {
    const form = document.getElementById('createForm') as HTMLFormElement;
    
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    // Obtener valor y convertir coma a punto para decimales
    let valorInput = (document.getElementById('createValor') as HTMLInputElement).value;
    valorInput = valorInput.replace(',', '.');
    const valorNumerico = parseFloat(valorInput);
    
    if (isNaN(valorNumerico)) {
        window.mostrarAlerta('El valor debe ser un número válido', 'danger');
        return;
    }
    
    const indicador: Indicador = {
        tipo: (document.getElementById('createTipo') as HTMLSelectElement).value,
        categoria: (document.getElementById('createCategoria') as HTMLInputElement).value,
        nombre: (document.getElementById('createNombre') as HTMLInputElement).value,
        descripcion: (document.getElementById('createDescripcion') as HTMLTextAreaElement).value || null,
        valor: valorNumerico,
        unidad: (document.getElementById('createUnidad') as HTMLInputElement).value || null,
        fecha: (document.getElementById('createFecha') as HTMLInputElement).value,
        ambito: (document.getElementById('createAmbito') as HTMLInputElement).value
    };
    
    try {
        await window.crearIndicadorAPI(indicador);
        
        // Cerrar modal
        const modalEl = document.getElementById('createModal') as HTMLElement;
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal.hide();
        
        // Limpiar formulario
        form.reset();
        const hoy = new Date().toISOString().split('T')[0];
        (document.getElementById('createFecha') as HTMLInputElement).value = hoy;
        
        // Recargar indicadores
        await window.cargarIndicadores();
        await window.cargarEstadisticas();
        await window.poblarFiltros();
        
        window.mostrarAlerta('Indicador creado correctamente', 'success');
    } catch (error) {
        console.error('Error completo:', error);
        const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
        window.mostrarAlerta(`Error al crear el indicador: ${errorMessage}`, 'danger');
    }
}

// Abrir modal para editar
window.abrirEditar = async function abrirEditar(id: number): Promise<void> {
    const indicador = await window.obtenerIndicadorPorId(id);
    
    if (!indicador) return;
    
    (document.getElementById('editId') as HTMLInputElement).value = indicador.id?.toString() || '';
    (document.getElementById('editTipo') as HTMLSelectElement).value = indicador.tipo;
    (document.getElementById('editCategoria') as HTMLInputElement).value = indicador.categoria;
    (document.getElementById('editNombre') as HTMLInputElement).value = indicador.nombre;
    (document.getElementById('editDescripcion') as HTMLTextAreaElement).value = indicador.descripcion || '';
    (document.getElementById('editValor') as HTMLInputElement).value = indicador.valor.toString();
    (document.getElementById('editUnidad') as HTMLInputElement).value = indicador.unidad || '';
    (document.getElementById('editFecha') as HTMLInputElement).value = indicador.fecha.split('T')[0];
    (document.getElementById('editAmbito') as HTMLInputElement).value = indicador.ambito;
    
    const modalEl = document.getElementById('editModal') as HTMLElement;
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
}

// Actualizar indicador
window.actualizarIndicador = async function actualizarIndicador(): Promise<void> {
    const form = document.getElementById('editForm') as HTMLFormElement;
    
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    // Obtener valor y convertir coma a punto para decimales
    let valorInput = (document.getElementById('editValor') as HTMLInputElement).value;
    valorInput = valorInput.replace(',', '.');
    const valorNumerico = parseFloat(valorInput);
    
    if (isNaN(valorNumerico)) {
        window.mostrarAlerta('El valor debe ser un número válido', 'danger');
        return;
    }
    
    const id = parseInt((document.getElementById('editId') as HTMLInputElement).value);
    const indicador: Indicador = {
        tipo: (document.getElementById('editTipo') as HTMLSelectElement).value,
        categoria: (document.getElementById('editCategoria') as HTMLInputElement).value,
        nombre: (document.getElementById('editNombre') as HTMLInputElement).value,
        descripcion: (document.getElementById('editDescripcion') as HTMLTextAreaElement).value || null,
        valor: valorNumerico,
        unidad: (document.getElementById('editUnidad') as HTMLInputElement).value || null,
        fecha: (document.getElementById('editFecha') as HTMLInputElement).value,
        ambito: (document.getElementById('editAmbito') as HTMLInputElement).value
    };
    
    try {
        await window.actualizarIndicadorAPI(id, indicador);
        
        // Cerrar modal
        const modalEl = document.getElementById('editModal') as HTMLElement;
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal.hide();
        
        // Recargar indicadores
        await window.cargarIndicadores();
        await window.cargarEstadisticas();
        
        window.mostrarAlerta('Indicador actualizado correctamente', 'success');
    } catch (error) {
        window.mostrarAlerta('Error al actualizar el indicador', 'danger');
    }
}

// Ver detalles (modal)
window.verDetalles = async function verDetalles(id: number): Promise<void> {
    const indicador = await window.obtenerIndicadorPorId(id);
    
    if (!indicador) return;
    
    const tipoBadge = indicador.tipo === 'Digitalización' 
        ? '<span class="badge bg-primary fs-5"><i class="bi bi-laptop"></i> Digitalización</span>'
        : '<span class="badge bg-success fs-5"><i class="bi bi-leaf"></i> Sostenibilidad</span>';
    
    const fecha = new Date(indicador.fecha).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    const content = `
        <div class="row">
            <div class="col-12 mb-3">
                ${tipoBadge}
            </div>
            <div class="col-md-6">
                <p><strong>ID:</strong> ${indicador.id}</p>
                <p><strong>Nombre:</strong> ${indicador.nombre}</p>
                <p><strong>Categoría:</strong> ${indicador.categoria}</p>
                <p><strong>Ámbito:</strong> ${indicador.ambito}</p>
            </div>
            <div class="col-md-6">
                <p><strong>Valor:</strong> <span class="fs-4 text-primary">${indicador.valor}</span> ${indicador.unidad || ''}</p>
                <p><strong>Fecha:</strong> ${fecha}</p>
            </div>
            <div class="col-12 mt-3">
                <p><strong>Descripción:</strong></p>
                <p class="text-muted">${indicador.descripcion || 'Sin descripción'}</p>
            </div>
        </div>
    `;
    
    const detailsContent = document.getElementById('detailsContent') as HTMLElement;
    if (detailsContent) detailsContent.innerHTML = content;
    
    const modalEl = document.getElementById('detailsModal') as HTMLElement;
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
}

// Confirmar eliminación
window.confirmarEliminar = function confirmarEliminar(id: number, nombre: string): void {
    if (confirm(`¿Estás seguro de que deseas eliminar el indicador "${nombre}"?\n\nEsta acción no se puede deshacer.`)) {
        window.eliminarIndicador(id);
    }
}

// Eliminar indicador
window.eliminarIndicador = async function eliminarIndicador(id: number): Promise<void> {
    try {
        await window.eliminarIndicadorAPI(id);
        
        // Recargar indicadores
        await window.cargarIndicadores();
        await window.cargarEstadisticas();
        
        window.mostrarAlerta('Indicador eliminado correctamente', 'success');
    } catch (error) {
        window.mostrarAlerta('Error al eliminar el indicador', 'danger');
    }
}
