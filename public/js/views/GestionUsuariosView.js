class GestionUsuariosView {
    render(roles = []) {
        const roleOptions = roles.map(rol => 
            `<option value="${rol.nombre}">${rol.nombre.charAt(0).toUpperCase() + rol.nombre.slice(1)}</option>`
        ).join('');

        return `
            <div class="container-fluid">
                <h2 class="mb-4">Gestión de Usuarios</h2>
                <div class="row">
                    <!-- Columna para Crear Usuario -->
                    <div class="col-lg-4">
                        <div class="card">
                            <div class="card-body">
                                <h5 class="card-title">Crear Nuevo Usuario</h5>
                                <form id="new-user-form">
                                    <div data-mdb-input-init class="form-outline mb-4">
                                        <input type="text" id="new-username" class="form-control" required />
                                        <label class="form-label" for="new-username">Nombre de usuario</label>
                                    </div>
                                    <div data-mdb-input-init class="form-outline mb-4">
                                        <input type="text" id="new-nombre" class="form-control" required />
                                        <label class="form-label" for="new-nombre">Nombre</label>
                                    </div>
                                    <div data-mdb-input-init class="form-outline mb-4">
                                        <input type="text" id="new-apellido" class="form-control" required />
                                        <label class="form-label" for="new-apellido">Apellido</label>
                                    </div>
                                    <div data-mdb-input-init class="form-outline mb-4">
                                        <input type="password" id="new-password" class="form-control" required />
                                        <label class="form-label" for="new-password">Contraseña</label>
                                    </div>
                                    <select id="new-user-role" class="form-select mb-4" required>
                                        <option value="" disabled selected>Seleccione un rol</option>
                                        ${roleOptions}
                                    </select>
                                    <button type="submit" data-mdb-button-init data-mdb-ripple-init class="btn btn-primary btn-block">Crear Usuario</button>
                                    <p id="create-user-error" class="text-danger mt-2"></p>
                                </form>
                            </div>
                        </div>
                    </div>

                    <!-- Columna para Lista de Usuarios -->
                    <div class="col-lg-8">
                        <div class="card">
                            <div class="card-body">
                                <h5 class="card-title">Usuarios Existentes</h5>
                                <div id="user-list-container"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Modal para Editar Usuario -->
            <div class="modal fade" id="edit-user-modal" tabindex="-1" aria-labelledby="editUserModalLabel" aria-hidden="true">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="editUserModalLabel">Editar Usuario</h5>
                            <button type="button" class="btn-close" data-mdb-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <form id="edit-user-form">
                                <input type="hidden" id="edit-user-id">
                                <div data-mdb-input-init class="form-outline mb-4">
                                    <input type="text" id="edit-username" class="form-control" required />
                                    <label class="form-label" for="edit-username">Nombre de Usuario</label>
                                </div>
                                <div data-mdb-input-init class="form-outline mb-4">
                                    <input type="text" id="edit-nombre" class="form-control" required />
                                    <label class="form-label" for="edit-nombre">Nombre</label>
                                </div>
                                <div data-mdb-input-init class="form-outline mb-4">
                                    <input type="text" id="edit-apellido" class="form-control" required />
                                    <label class="form-label" for="edit-apellido">Apellido</label>
                                </div>
                                <p class="mb-2">Roles:</p>
                                <div id="edit-user-roles-container" class="roles-checkbox-container"></div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-mdb-dismiss="modal">Cerrar</button>
                            <button type="submit" form="edit-user-form" class="btn btn-primary">Guardar Cambios</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    renderUserList(users = []) {
        if (users.length === 0) {
            return '<p>No hay usuarios para mostrar.</p>';
        }

        const userRows = users.map(user => `
            <tr>
                <td>${user.username}</td>
                <td>${user.nombre || ''} ${user.apellido || ''}</td>
                <td>${user.roles || 'Sin roles'}</td>
                <td>
                    <button data-mdb-button-init data-mdb-ripple-init class="btn btn-sm btn-warning edit-user-btn" data-user-id="${user.id}">Editar</button>
                    <button data-mdb-button-init data-mdb-ripple-init class="btn btn-sm btn-danger delete-user-btn" data-user-id="${user.id}">Eliminar</button>
                </td>
            </tr>
        `).join('');

        return `
            <div class="table-responsive">
                <table class="table align-middle mb-0 bg-white">
                    <thead class="bg-light">
                        <tr>
                            <th>Usuario</th>
                            <th>Nombre Completo</th>
                            <th>Roles</th>
                            <th>Acciones</th>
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
