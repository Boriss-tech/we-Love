class OrdenesExamenView {
    render() {
        return `
            <div class="container-fluid">
                <h2 class="mb-4">Gestión de Órdenes de Examen</h2>

                <!-- Barra de Búsqueda y Filtros -->
                <div class="card mb-4">
                    <div class="card-body">
                        <div class="row align-items-end">
                            <div class="col-md-3">
                                <div data-mdb-input-init class="form-outline">
                                    <input type="text" id="search-cedula" class="form-control" placeholder="Ej: 12345678-9" />
                                    <label class="form-label" for="search-cedula">Cédula del Dueño</label>
                                </div>
                            </div>
                            <div class="col-md-2">
                                <button data-mdb-button-init data-mdb-ripple-init type="button" class="btn btn-outline-primary" id="search-client-btn">
                                    <i class="fas fa-search me-2"></i>Buscar
                                </button>
                            </div>
                            <div class="col-md-3">
                                <select class="form-select" id="estado-filter">
                                    <option value="">Todos los estados</option>
                                    <option value="pendiente">Pendiente</option>
                                    <option value="en_proceso">En Proceso</option>
                                    <option value="completado">Completado</option>
                                    <option value="cancelado">Cancelado</option>
                                </select>
                            </div>
                            <div class="col-md-4">
                                <button data-mdb-button-init data-mdb-ripple-init type="button" class="btn btn-primary" id="add-orden-btn">
                                    <i class="fas fa-plus me-2"></i>Nueva Orden de Examen
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Información del Cliente Seleccionado -->
                <div class="card mb-4" id="client-info-card" style="display: none;">
                    <div class="card-body">
                        <h6 class="card-title">Cliente Seleccionado</h6>
                        <p class="card-text" id="client-info-text"></p>
                    </div>
                </div>

                <!-- Tabs para Órdenes y Historias Clínicas -->
                <div class="card">
                    <div class="card-body">
                        <!-- Nav tabs -->
                        <ul class="nav nav-tabs" id="ordenes-tabs" role="tablist">
                            <li class="nav-item" role="presentation">
                                <button class="nav-link active" id="todas-ordenes-tab" data-mdb-tab-init data-mdb-target="#todas-ordenes-content" type="button" role="tab">
                                    <i class="fas fa-vials me-2"></i>Todas las Órdenes
                                </button>
                            </li>
                            <li class="nav-item" role="presentation">
                                <button class="nav-link" id="historias-disponibles-tab" data-mdb-tab-init data-mdb-target="#historias-disponibles-content" type="button" role="tab" disabled>
                                    <i class="fas fa-file-medical-alt me-2"></i>Historias Disponibles
                                </button>
                            </li>
                        </ul>

                        <!-- Tab content -->
                        <div class="tab-content" id="ordenes-tab-content">
                            <div class="tab-pane fade show active" id="todas-ordenes-content" role="tabpanel">
                                <div class="mt-3">
                                    <div id="todas-ordenes-container" class="table-responsive"></div>
                                </div>
                            </div>
                            <div class="tab-pane fade" id="historias-disponibles-content" role="tabpanel">
                                <div class="mt-3">
                                    <div id="historias-disponibles-container" class="table-responsive"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Modal para Crear/Editar Orden de Examen -->
            <div class="modal fade" id="orden-modal" tabindex="-1" aria-labelledby="ordenModalLabel" aria-hidden="true">
                <div class="modal-dialog modal-xl">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="ordenModalLabel">Nueva Orden de Examen</h5>
                            <button type="button" class="btn-close" data-mdb-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <form id="orden-form">
                                <input type="hidden" id="orden-id">
                                <input type="hidden" id="orden-historia-id">
                                
                                <!-- Información de la historia clínica -->
                                <div class="alert alert-info mb-4">
                                    <h6><i class="fas fa-info-circle me-2"></i>Historia Clínica Asociada</h6>
                                    <div id="modal-historia-info"></div>
                                </div>

                                <!-- Campos principales -->
                                <div class="row">
                                    <div class="col-md-6 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <select id="orden-tipo-examen" class="form-select" required>
                                                <option value="" disabled selected>Seleccione tipo de examen</option>
                                                <option value="Hemograma Completo">Hemograma Completo</option>
                                                <option value="Química Sanguínea">Química Sanguínea</option>
                                                <option value="Análisis de Orina">Análisis de Orina</option>
                                                <option value="Coprocultivo">Coprocultivo</option>
                                                <option value="Radiografía">Radiografía</option>
                                                <option value="Ecografía">Ecografía</option>
                                                <option value="Electrocardiograma">Electrocardiograma</option>
                                                <option value="Biopsia">Biopsia</option>
                                                <option value="Cultivo Bacteriano">Cultivo Bacteriano</option>
                                                <option value="Test de Alergia">Test de Alergia</option>
                                            </select>
                                            <label class="form-label" for="orden-tipo-examen">Tipo de Examen</label>
                                        </div>
                                    </div>
                                    <div class="col-md-6 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <input type="date" id="orden-fecha-solicitud" class="form-control" required />
                                            <label class="form-label" for="orden-fecha-solicitud">Fecha de Solicitud</label>
                                        </div>
                                    </div>
                                </div>

                                <div class="row">
                                    <div class="col-md-6 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <select id="orden-estado" class="form-select" required>
                                                <option value="pendiente">Pendiente</option>
                                                <option value="en_proceso">En Proceso</option>
                                                <option value="completado">Completado</option>
                                                <option value="cancelado">Cancelado</option>
                                            </select>
                                            <label class="form-label" for="orden-estado">Estado</label>
                                        </div>
                                    </div>
                                    <div class="col-md-6 mb-4" id="fecha-realizacion-field" style="display: none;">
                                        <div data-mdb-input-init class="form-outline">
                                            <input type="date" id="orden-fecha-realizacion" class="form-control" />
                                            <label class="form-label" for="orden-fecha-realizacion">Fecha de Realización</label>
                                        </div>
                                    </div>
                                </div>

                                <div class="row">
                                    <div class="col-12 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <textarea id="orden-observaciones" class="form-control" rows="3"></textarea>
                                            <label class="form-label" for="orden-observaciones">Observaciones</label>
                                        </div>
                                    </div>
                                </div>

                                <div class="row" id="resultados-field" style="display: none;">
                                    <div class="col-12 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <textarea id="orden-resultados" class="form-control" rows="4"></textarea>
                                            <label class="form-label" for="orden-resultados">Resultados</label>
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-mdb-dismiss="modal">Cerrar</button>
                            <button type="submit" form="orden-form" class="btn btn-primary">Guardar Orden</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Modal para Seleccionar Historia Clínica -->
            <div class="modal fade" id="historia-select-modal" tabindex="-1" aria-labelledby="historiaSelectModalLabel" aria-hidden="true">
                <div class="modal-dialog modal-xl">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="historiaSelectModalLabel">Seleccionar Historia Clínica</h5>
                            <button type="button" class="btn-close" data-mdb-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <div id="historias-selection-container" class="table-responsive"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderOrdenesList(ordenes = []) {
        if (ordenes.length === 0) {
            return '<p class="text-center text-muted mt-3">No se encontraron órdenes de examen.</p>';
        }

        const ordenRows = ordenes.map(orden => `
            <tr>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="ms-3">
                            <p class="fw-bold mb-1">${new Date(orden.fecha_solicitud).toLocaleDateString()}</p>
                            <p class="text-muted mb-0">${orden.id}</p>
                        </div>
                    </div>
                </td>
                <td>
                    <p class="mb-1">${orden.mascota_nombre || 'N/A'}</p>
                    <small class="text-muted">${orden.cliente_nombre || ''} ${orden.cliente_apellido || ''}</small>
                </td>
                <td>
                    <span class="fw-bold">${orden.tipoExamen}</span>
                </td>
                <td>
                    <span class="badge ${this.getEstadoBadgeClass(orden.estado)} rounded-pill">
                        ${this.getEstadoText(orden.estado)}
                    </span>
                </td>
                <td>
                    ${orden.fecha_realizacion ? new Date(orden.fecha_realizacion).toLocaleDateString() : '-'}
                </td>
                <td>
                    <button class="btn btn-sm btn-outline-primary me-2 view-orden-btn" data-orden-id="${orden.id}">
                        <i class="fas fa-eye me-1"></i>Ver
                    </button>
                    <button class="btn btn-sm btn-outline-warning me-2 edit-orden-btn" data-orden-id="${orden.id}">
                        <i class="fas fa-edit me-1"></i>Editar
                    </button>
                    ${orden.estado === 'pendiente' ? `
                    <button class="btn btn-sm btn-outline-danger delete-orden-btn" data-orden-id="${orden.id}">
                        <i class="fas fa-trash me-1"></i>Eliminar
                    </button>` : ''}
                </td>
            </tr>
        `).join('');

        return `
            <div class="table-responsive">
                <table id="ordenesTable" class="table align-middle mb-0 bg-white table-striped table-hover">
                    <thead class="bg-light">
                        <tr>
                            <th>Fecha / ID</th>
                            <th>Paciente / Dueño</th>
                            <th>Tipo de Examen</th>
                            <th>Estado</th>
                            <th>Fecha Realización</th>
                            <th class="no-sort">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${ordenRows}
                    </tbody>
                </table>
            </div>
        `;
    }

    renderHistoriasDisponibles(historias = []) {
        if (historias.length === 0) {
            return '<p class="text-center text-muted mt-3">No se encontraron historias clínicas disponibles para este cliente.</p>';
        }

        const historiaRows = historias.map(historia => `
            <tr>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="ms-3">
                            <p class="fw-bold mb-1">${new Date(historia.fecha).toLocaleDateString()}</p>
                            <p class="text-muted mb-0">${historia.id}</p>
                        </div>
                    </div>
                </td>
                <td>
                    <p class="mb-1">${historia.mascota_nombre}</p>
                    <small class="text-muted">${historia.cliente_nombre} ${historia.cliente_apellido}</small>
                </td>
                <td>
                    <span class="text-truncate d-inline-block" style="max-width: 200px;" title="${historia.motivo_consulta}">
                        ${historia.motivo_consulta || 'Sin motivo registrado'}
                    </span>
                </td>
                <td>
                    <span class="text-truncate d-inline-block" style="max-width: 200px;" title="${historia.diagnostico}">
                        ${historia.diagnostico || 'Sin diagnóstico'}
                    </span>
                </td>
                <td>
                    <button class="btn btn-sm btn-primary select-historia-btn" data-historia-id="${historia.id}">
                        <i class="fas fa-check me-1"></i>Seleccionar
                    </button>
                </td>
            </tr>
        `).join('');

        return `
            <div class="table-responsive">
                <table class="table align-middle mb-0 bg-white table-striped table-hover">
                    <thead class="bg-light">
                        <tr>
                            <th>Fecha / ID</th>
                            <th>Paciente / Dueño</th>
                            <th>Motivo de Consulta</th>
                            <th>Diagnóstico</th>
                            <th class="no-sort">Acción</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${historiaRows}
                    </tbody>
                </table>
            </div>
        `;
    }

    getEstadoBadgeClass(estado) {
        switch (estado) {
            case 'pendiente': return 'bg-warning';
            case 'en_proceso': return 'bg-info';
            case 'completado': return 'bg-success';
            case 'cancelado': return 'bg-danger';
            default: return 'bg-secondary';
        }
    }

    getEstadoText(estado) {
        switch (estado) {
            case 'pendiente': return 'Pendiente';
            case 'en_proceso': return 'En Proceso';
            case 'completado': return 'Completado';
            case 'cancelado': return 'Cancelado';
            default: return estado;
        }
    }
}