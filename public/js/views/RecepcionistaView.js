class RecepcionistaView {
    render() {
        return `
            <div class="container-fluid">
                <h2 class="mb-4">Gestión de Clientes</h2>

                <!-- Barra de Herramientas -->
                <div class="card mb-4">
                    <div class="card-body d-flex justify-content-end">
                        <button data-mdb-button-init data-mdb-ripple-init type="button" class="btn btn-primary" id="add-new-client-btn">
                            <i class="fas fa-plus me-2"></i>Añadir Nuevo Cliente
                        </button>
                    </div>
                </div>

                <!-- Tabla de Clientes -->
                <div class="card">
                    <div class="card-body">
                        <div id="client-list-container" class="table-responsive"></div>
                    </div>
                </div>
            </div>

            <!-- Modal para Crear/Editar Cliente -->
            <div class="modal fade" id="client-modal" tabindex="-1" aria-labelledby="clientModalLabel" aria-hidden="true">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="clientModalLabel">Datos del Cliente</h5>
                            <button type="button" class="btn-close" data-mdb-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <form id="client-form">
                                <input type="hidden" id="client-id">
                                <div class="row">
                                    <div class="col-md-6 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <input type="text" id="client-nombre" class="form-control" required />
                                            <label class="form-label" for="client-nombre">Nombre</label>
                                        </div>
                                    </div>
                                    <div class="col-md-6 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <input type="text" id="client-apellido" class="form-control" required />
                                            <label class="form-label" for="client-apellido">Apellido</label>
                                        </div>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="col-md-6 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <input type="text" id="client-cedula" class="form-control" required />
                                            <label class="form-label" for="client-cedula">Cédula / RUT</label>
                                        </div>
                                    </div>
                                    <div class="col-md-6 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <input type="tel" id="client-telefono" class="form-control" />
                                            <label class="form-label" for="client-telefono">Teléfono</label>
                                        </div>
                                    </div>
                                </div>
                                <div data-mdb-input-init class="form-outline mb-4">
                                    <input type="email" id="client-email" class="form-control" />
                                    <label class="form-label" for="client-email">Email</label>
                                </div>
                                <div data-mdb-input-init class="form-outline mb-4">
                                    <input type="text" id="client-direccion" class="form-control" />
                                    <label class="form-label" for="client-direccion">Dirección</label>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-mdb-dismiss="modal">Cerrar</button>
                            <button type="submit" form="client-form" class="btn btn-primary">Guardar</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderClientList(clients = []) {
        if (clients.length === 0) {
            return '<p class="text-center text-muted mt-3">No se encontraron clientes. Utilice la búsqueda o añada uno nuevo.</p>';
        }

        const clientRows = clients.map(client => `
            <tr>
                 <td>
                    <div class="d-flex align-items-center">
                        <div class="ms-3">
                            <p class="fw-bold mb-1">${client.nombre} ${client.apellido}</p>
                            <p class="text-muted mb-0">${client.cedula}</p>
                        </div>
                    </div>
                </td>
                <td>${client.email || '-' }</td>
                <td>${client.telefono || '-' }</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary me-2 edit-client-btn" data-client-id='${client.id}'>
                        <i class="fas fa-edit me-1"></i>Editar
                    </button>
                    <button class="btn btn-sm btn-outline-danger delete-client-btn" data-client-id='${client.id}'>
                        <i class="fas fa-trash me-1"></i>Eliminar
                    </button>
                </td>
            </tr>
        `).join('');

        return `
            <div class="table-responsive">
                <table id="clientsTable" class="table align-middle mb-0 bg-white table-striped table-hover">
                    <thead class="bg-light">
                        <tr>
                            <th>Nombre / Cédula</th>
                            <th>Email</th>
                            <th>Teléfono</th>
                            <th class="no-sort">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${clientRows}
                    </tbody>
                </table>
            </div>
        `;
    }
}
