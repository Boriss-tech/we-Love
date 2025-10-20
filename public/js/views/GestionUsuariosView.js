class GestionUsuariosView {
    render(roles = []) {
        const roleOptions = roles.map(rol => 
            `<option value="${rol.nombre}">${rol.nombre.charAt(0).toUpperCase() + rol.nombre.slice(1)}</option>`
        ).join('');

        return `
            <div class="container-fluid">
                <h2 class="mb-4">Gestión de Usuarios</h2>

                <!-- Barra de Herramientas -->
                <div class="card mb-4">
                    <div class="card-body d-flex justify-content-end">
                        <button data-mdb-button-init data-mdb-ripple-init type="button" class="btn btn-primary" id="add-new-user-btn">
                            <i class="fas fa-user-plus me-2"></i>Añadir Nuevo Usuario
                        </button>
                    </div>
                </div>

                <!-- Tabla de Usuarios -->
                <div class="card">
                    <div class="card-body">
                        <div id="user-list-container" class="table-responsive"></div>
                    </div>
                </div>
            </div>

            <!-- Modal para Crear/Editar Usuario -->
            <div class="modal fade" id="user-modal" tabindex="-1" aria-labelledby="userModalLabel" aria-hidden="true">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="userModalLabel">Datos del Usuario</h5>
                            <button type="button" class="btn-close" data-mdb-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <form id="user-form">
                                <input type="hidden" id="user-id">
                                <div class="row">
                                    <div class="col-md-6 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <input type="text" id="user-username" class="form-control" required />
                                            <label class="form-label" for="user-username">Nombre de Usuario</label>
                                        </div>
                                    </div>
                                    <div class="col-md-6 mb-4" id="password-field">
                                        <div data-mdb-input-init class="form-outline">
                                            <input type="password" id="user-password" class="form-control" required />
                                            <label class="form-label" for="user-password">Contraseña</label>
                                        </div>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="col-md-6 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <input type="text" id="user-nombre" class="form-control" required />
                                            <label class="form-label" for="user-nombre">Nombre</label>
                                        </div>
                                    </div>
                                    <div class="col-md-6 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <input type="text" id="user-apellido" class="form-control" required />
                                            <label class="form-label" for="user-apellido">Apellido</label>
                                        </div>
                                    </div>
                                </div>
                                <div class="mb-4" id="role-select-field">
                                    <select id="user-role" class="form-select" required>
                                        <option value="" disabled selected>Seleccione un rol</option>
                                        ${roleOptions}
                                    </select>
                                </div>
                                <div id="user-roles-container" class="roles-checkbox-container" style="display: none;">
                                    <p class="mb-2">Roles:</p>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-mdb-dismiss="modal">Cerrar</button>
                            <button type="submit" form="user-form" class="btn btn-primary">Guardar</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    renderUserList(users = []) {
        if (users.length === 0) {
            return '<p class="text-center text-muted mt-3">No se encontraron usuarios. Utilice el botón de arriba para añadir uno nuevo.</p>';
        }

        const userRows = users.map(user => `
            <tr>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="ms-3">
                            <p class="fw-bold mb-1">${user.nombre || ''} ${user.apellido || ''}</p>
                            <p class="text-muted mb-0">@${user.username}</p>
                        </div>
                    </div>
                </td>
                <td>${user.roles || 'Sin roles'}</td>
                <td>
                    ${new Date(user.createdAt).toLocaleDateString() || '-'}
                </td>
                <td>
                    <button class="btn btn-sm btn-outline-primary me-2 edit-user-btn" data-user-id="${user.id}">
                        <i class="fas fa-edit me-1"></i>Editar
                    </button>
                    <button class="btn btn-sm btn-outline-danger delete-user-btn" data-user-id="${user.id}">
                        <i class="fas fa-trash me-1"></i>Eliminar
                    </button>
                </td>
            </tr>
        `).join('');

        return `
            <div class="table-responsive">
                <table id="usersTable" class="table align-middle mb-0 bg-white table-striped table-hover">
                    <thead class="bg-light">
                        <tr>
                            <th>Usuario / Username</th>
                            <th>Roles</th>
                            <th>Fecha Creación</th>
                            <th class="no-sort">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${userRows}
                    </tbody>
                </table>
            </div>
        `;
    }
}
