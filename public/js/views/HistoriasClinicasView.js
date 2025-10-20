class HistoriasClinicasView {
    render() {
        return `
            <div class="container-fluid">
                <h2 class="mb-4">Gestión de Historias Clínicas</h2>

                <!-- Barra de Búsqueda -->
                <div class="card mb-4">
                    <div class="card-body">
                        <div class="row align-items-end">
                            <div class="col-md-3">
                                <div data-mdb-input-init class="form-outline">
                                    <input type="text" id="search-cedula" class="form-control" placeholder="Ej: 12345678-9" />
                                    <label class="form-label" for="search-cedula">Cédula del Dueño</label>
                                </div>
                            </div>
                            <div class="col-md-3">
                                <button data-mdb-button-init data-mdb-ripple-init type="button" class="btn btn-outline-primary" id="search-client-btn">
                                    <i class="fas fa-search me-2"></i>Buscar Cliente
                                </button>
                            </div>
                            <div class="col-md-3">
                                <select class="form-select" id="mascota-select" disabled>
                                    <option value="" selected>Seleccione una mascota</option>
                                </select>
                            </div>
                            <div class="col-md-3">
                                <button data-mdb-button-init data-mdb-ripple-init type="button" class="btn btn-primary" id="add-historia-btn" disabled>
                                    <i class="fas fa-plus me-2"></i>Nueva Historia
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Información del Cliente y Mascota -->
                <div class="card mb-4" id="client-info-card" style="display: none;">
                    <div class="card-body">
                        <div class="row">
                            <div class="col-md-6">
                                <h6 class="card-title">Cliente</h6>
                                <p class="card-text" id="client-info-text"></p>
                            </div>
                            <div class="col-md-6">
                                <h6 class="card-title">Mascota Seleccionada</h6>
                                <p class="card-text" id="mascota-info-text"></p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Tabs para Últimas Historias y Historias de la Mascota -->
                <div class="card">
                    <div class="card-body">
                        <!-- Nav tabs -->
                        <ul class="nav nav-tabs" id="historias-tabs" role="tablist">
                            <li class="nav-item" role="presentation">
                                <button class="nav-link active" id="ultimas-tab" data-mdb-tab-init data-mdb-target="#ultimas-content" type="button" role="tab">
                                    <i class="fas fa-clock me-2"></i>Últimas 10 Historias
                                </button>
                            </li>
                            <li class="nav-item" role="presentation">
                                <button class="nav-link" id="mascota-tab" data-mdb-tab-init data-mdb-target="#mascota-content" type="button" role="tab" disabled>
                                    <i class="fas fa-paw me-2"></i>Historias de la Mascota
                                </button>
                            </li>
                        </ul>

                        <!-- Tab content -->
                        <div class="tab-content" id="historias-tab-content">
                            <div class="tab-pane fade show active" id="ultimas-content" role="tabpanel">
                                <div class="mt-3">
                                    <div id="ultimas-historias-container" class="table-responsive"></div>
                                </div>
                            </div>
                            <div class="tab-pane fade" id="mascota-content" role="tabpanel">
                                <div class="mt-3">
                                    <div id="mascota-historias-container" class="table-responsive"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Modal para Crear/Editar Historia Clínica -->
            <div class="modal fade" id="historia-modal" tabindex="-1" aria-labelledby="historiaModalLabel" aria-hidden="true">
                <div class="modal-dialog modal-xl">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="historiaModalLabel">Nueva Historia Clínica</h5>
                            <button type="button" class="btn-close" data-mdb-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <form id="historia-form">
                                <input type="hidden" id="historia-id">
                                <input type="hidden" id="historia-mascota-id">
                                
                                <!-- Información básica -->
                                <div class="row mb-4">
                                    <div class="col-md-6">
                                        <div class="alert alert-info">
                                            <h6><i class="fas fa-info-circle me-2"></i>Información del Paciente</h6>
                                            <div id="modal-patient-info"></div>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div data-mdb-input-init class="form-outline">
                                            <input type="date" id="historia-fecha" class="form-control" required />
                                            <label class="form-label" for="historia-fecha">Fecha de Atención</label>
                                        </div>
                                    </div>
                                </div>

                                <!-- Campos principales -->
                                <div class="row">
                                    <div class="col-12 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <textarea id="historia-motivo" class="form-control" rows="3" required></textarea>
                                            <label class="form-label" for="historia-motivo">Motivo de la Consulta</label>
                                        </div>
                                    </div>
                                </div>

                                <div class="row">
                                    <div class="col-md-6 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <textarea id="historia-diagnostico" class="form-control" rows="4" required></textarea>
                                            <label class="form-label" for="historia-diagnostico">Diagnóstico</label>
                                        </div>
                                    </div>
                                    <div class="col-md-6 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <textarea id="historia-tratamiento" class="form-control" rows="4" required></textarea>
                                            <label class="form-label" for="historia-tratamiento">Tratamiento</label>
                                        </div>
                                    </div>
                                </div>

                                <div class="row">
                                    <div class="col-12 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <textarea id="historia-observaciones" class="form-control" rows="3"></textarea>
                                            <label class="form-label" for="historia-observaciones">Observaciones Adicionales</label>
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-mdb-dismiss="modal">Cerrar</button>
                            <button type="submit" form="historia-form" class="btn btn-primary">Guardar Historia</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderHistoriasList(historias = [], showMascotaInfo = true) {
        if (historias.length === 0) {
            return '<p class="text-center text-muted mt-3">No se encontraron historias clínicas.</p>';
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
                ${showMascotaInfo ? `
                <td>
                    <p class="mb-1">${historia.mascota_nombre || 'N/A'}</p>
                    <small class="text-muted">${historia.cliente_nombre || ''} ${historia.cliente_apellido || ''}</small>
                </td>` : ''}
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
                    <button class="btn btn-sm btn-outline-primary me-2 view-historia-btn" data-historia-id="${historia.id}">
                        <i class="fas fa-eye me-1"></i>Ver
                    </button>
                    <button class="btn btn-sm btn-outline-warning me-2 edit-historia-btn" data-historia-id="${historia.id}">
                        <i class="fas fa-edit me-1"></i>Editar
                    </button>
                </td>
            </tr>
        `).join('');

        return `
            <div class="table-responsive">
                <table id="historiasTable" class="table align-middle mb-0 bg-white table-striped table-hover">
                    <thead class="bg-light">
                        <tr>
                            <th>Fecha / ID</th>
                            ${showMascotaInfo ? '<th>Paciente / Dueño</th>' : ''}
                            <th>Motivo de Consulta</th>
                            <th>Diagnóstico</th>
                            <th class="no-sort">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${historiaRows}
                    </tbody>
                </table>
            </div>
        `;
    }

    renderMascotaSelect(mascotas = []) {
        if (mascotas.length === 0) {
            return '<option value="">No hay mascotas registradas</option>';
        }

        return '<option value="">Seleccione una mascota</option>' + 
               mascotas.map(mascota => 
                   `<option value="${mascota.id}">${mascota.nombre} (${mascota.especie})</option>`
               ).join('');
    }
}