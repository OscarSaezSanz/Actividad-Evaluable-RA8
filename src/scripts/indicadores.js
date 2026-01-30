// Variables globales
let indicadoresOriginales = [];
let indicadoresFiltrados = [];

// Cargar indicadores al iniciar la p�gina
document.addEventListener('DOMContentLoaded', async () => {
    await cargarIndicadores();
    await cargarEstadisticas();
    await poblarFiltros();
    
    // Establecer fecha actual en los formularios
    const hoy = new Date().toISOString().split('T')[0];
    document.getElementById('createFecha').value = hoy;
});

// Cargar todos los indicadores
window.cargarIndicadores = async function cargarIndicadores() {
    const spinner = document.getElementById('loadingSpinner');
    const tablaContainer = document.getElementById('tablaContainer');
    const emptyMessage = document.getElementById('emptyMessage');
    
    spinner.style.display = 'block';
    tablaContainer.style.display = 'none';
    emptyMessage.style.display = 'none';
    
    indicadoresOriginales = await obtenerIndicadores();
    indicadoresFiltrados = [...indicadoresOriginales];
    
    spinner.style.display = 'none';
    
    if (indicadoresFiltrados.length > 0) {
        mostrarIndicadores(indicadoresFiltrados);
        tablaContainer.style.display = 'block';
    } else {
        emptyMessage.style.display = 'block';
    }
}

// Mostrar indicadores en la tabla
window.mostrarIndicadores = function mostrarIndicadores(indicadores) {
    const tbody = document.getElementById('indicadoresTableBody');
    const totalElement = document.getElementById('totalIndicadores');
    
    tbody.innerHTML = '';
    
    indicadores.forEach(ind => {
        const tr = document.createElement('tr');
        
        const tipoBadge = ind.tipo === 'Digitalizaci�n' 
            ? '<span class="badge bg-primary"><i class="bi bi-laptop"></i> Digitalizaci�n</span>'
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
                    <button class="btn btn-info" onclick="verDetalles(${ind.id})" title="Ver detalles">
                        <i class="bi bi-eye"></i>
                    </button>
                    <button class="btn btn-warning" onclick="abrirEditar(${ind.id})" title="Editar">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-danger" onclick="confirmarEliminar(${ind.id}, '${ind.nombre}')" title="Eliminar">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </td>
        `;
        
        tbody.appendChild(tr);
    });
    
    totalElement.innerHTML = `<i class="bi bi-info-circle"></i> Mostrando <strong>${indicadores.length}</strong> indicador(es)`;
}

// Cargar estad�sticas
window.cargarEstadisticas = async function cargarEstadisticas() {
    const estadisticasContainer = document.getElementById('estadisticas');
    const totales = await obtenerTotalesPorTipo();
    
    const totalGeneral = indicadoresOriginales.length;
    const digitalizacion = indicadoresOriginales.filter(i => i.tipo === 'Digitalizaci�n').length;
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
                <p class="text-muted mb-0"><i class="bi bi-laptop"></i> Digitalizaci�n</p>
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
                <p class="text-muted mb-0">Categor�as �nicas</p>
            </div>
        </div>
    `;
}

// Poblar filtros din�micamente
window.poblarFiltros = async function poblarFiltros() {
    const categorias = [...new Set(indicadoresOriginales.map(i => i.categoria))].sort();
    const ambitos = [...new Set(indicadoresOriginales.map(i => i.ambito))].sort();
    
    const selectCategoria = document.getElementById('filtroCategoria');
    const selectAmbito = document.getElementById('filtroAmbito');
    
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
window.aplicarFiltros = function aplicarFiltros() {
    const tipo = document.getElementById('filtroTipo').value;
    const categoria = document.getElementById('filtroCategoria').value;
    const ambito = document.getElementById('filtroAmbito').value;
    
    indicadoresFiltrados = indicadoresOriginales.filter(ind => {
        return (!tipo || ind.tipo === tipo) &&
               (!categoria || ind.categoria === categoria) &&
               (!ambito || ind.ambito === ambito);
    });
    
    mostrarIndicadores(indicadoresFiltrados);
    
    if (indicadoresFiltrados.length === 0) {
        document.getElementById('tablaContainer').style.display = 'none';
        document.getElementById('emptyMessage').style.display = 'block';
    } else {
        document.getElementById('tablaContainer').style.display = 'block';
        document.getElementById('emptyMessage').style.display = 'none';
    }
}

// Limpiar filtros
window.limpiarFiltros = function limpiarFiltros() {
    document.getElementById('filtroTipo').value = '';
    document.getElementById('filtroCategoria').value = '';
    document.getElementById('filtroAmbito').value = '';
    indicadoresFiltrados = [...indicadoresOriginales];
    mostrarIndicadores(indicadoresFiltrados);
    document.getElementById('tablaContainer').style.display = 'block';
    document.getElementById('emptyMessage').style.display = 'none';
}

// Crear nuevo indicador
window.crearIndicador = async function crearIndicador() {
    const form = document.getElementById('createForm');
    
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const indicador = {
        tipo: document.getElementById('createTipo').value,
        categoria: document.getElementById('createCategoria').value,
        nombre: document.getElementById('createNombre').value,
        descripcion: document.getElementById('createDescripcion').value || null,
        valor: parseFloat(document.getElementById('createValor').value),
        unidad: document.getElementById('createUnidad').value || null,
        fecha: document.getElementById('createFecha').value,
        ambito: document.getElementById('createAmbito').value
    };
    
    try {
        await crearIndicadorAPI(indicador);
        
        // Cerrar modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('createModal'));
        modal.hide();
        
        // Limpiar formulario
        form.reset();
        const hoy = new Date().toISOString().split('T')[0];
        document.getElementById('createFecha').value = hoy;
        
        // Recargar indicadores
        await cargarIndicadores();
        await cargarEstadisticas();
        await poblarFiltros();
        
        mostrarAlerta('Indicador creado correctamente', 'success');
    } catch (error) {
        mostrarAlerta('Error al crear el indicador. Verifica los datos.', 'danger');
    }
}

// Abrir modal para editar
window.abrirEditar = async function abrirEditar(id) {
    const indicador = await obtenerIndicadorPorId(id);
    
    if (!indicador) return;
    
    document.getElementById('editId').value = indicador.id;
    document.getElementById('editTipo').value = indicador.tipo;
    document.getElementById('editCategoria').value = indicador.categoria;
    document.getElementById('editNombre').value = indicador.nombre;
    document.getElementById('editDescripcion').value = indicador.descripcion || '';
    document.getElementById('editValor').value = indicador.valor;
    document.getElementById('editUnidad').value = indicador.unidad || '';
    document.getElementById('editFecha').value = indicador.fecha.split('T')[0];
    document.getElementById('editAmbito').value = indicador.ambito;
    
    const modal = new bootstrap.Modal(document.getElementById('editModal'));
    modal.show();
}

// Actualizar indicador
window.actualizarIndicador = async function actualizarIndicador() {
    const form = document.getElementById('editForm');
    
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const id = document.getElementById('editId').value;
    const indicador = {
        tipo: document.getElementById('editTipo').value,
        categoria: document.getElementById('editCategoria').value,
        nombre: document.getElementById('editNombre').value,
        descripcion: document.getElementById('editDescripcion').value || null,
        valor: parseFloat(document.getElementById('editValor').value),
        unidad: document.getElementById('editUnidad').value || null,
        fecha: document.getElementById('editFecha').value,
        ambito: document.getElementById('editAmbito').value
    };
    
    try {
        await actualizarIndicadorAPI(id, indicador);
        
        // Cerrar modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('editModal'));
        modal.hide();
        
        // Recargar indicadores
        await cargarIndicadores();
        await cargarEstadisticas();
        
        mostrarAlerta('Indicador actualizado correctamente', 'success');
    } catch (error) {
        mostrarAlerta('Error al actualizar el indicador', 'danger');
    }
}

// Ver detalles (modal)
window.verDetalles = async function verDetalles(id) {
    const indicador = await obtenerIndicadorPorId(id);
    
    if (!indicador) return;
    
    const tipoBadge = indicador.tipo === 'Digitalizaci�n' 
        ? '<span class="badge bg-primary fs-5"><i class="bi bi-laptop"></i> Digitalizaci�n</span>'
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
                <p><strong>Categor�a:</strong> ${indicador.categoria}</p>
                <p><strong>�mbito:</strong> ${indicador.ambito}</p>
            </div>
            <div class="col-md-6">
                <p><strong>Valor:</strong> <span class="fs-4 text-primary">${indicador.valor}</span> ${indicador.unidad || ''}</p>
                <p><strong>Fecha:</strong> ${fecha}</p>
            </div>
            <div class="col-12 mt-3">
                <p><strong>Descripci�n:</strong></p>
                <p class="text-muted">${indicador.descripcion || 'Sin descripci�n'}</p>
            </div>
        </div>
    `;
    
    document.getElementById('detailsContent').innerHTML = content;
    
    const modal = new bootstrap.Modal(document.getElementById('detailsModal'));
    modal.show();
}

// Confirmar eliminaci�n
window.confirmarEliminar = function confirmarEliminar(id, nombre) {
    if (confirm(`�Est�s seguro de que deseas eliminar el indicador "${nombre}"?\n\nEsta acci�n no se puede deshacer.`)) {
        eliminarIndicador(id);
    }
}

// Eliminar indicador
window.eliminarIndicador = async function eliminarIndicador(id) {
    try {
        await eliminarIndicadorAPI(id);
        
        // Recargar indicadores
        await cargarIndicadores();
        await cargarEstadisticas();
        
        mostrarAlerta('Indicador eliminado correctamente', 'success');
    } catch (error) {
        mostrarAlerta('Error al eliminar el indicador', 'danger');
    }
}
