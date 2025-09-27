class GestionRolesView {
    render(roles = []) {
        const roleRows = roles.map(rol => `
            <tr>
                <td>${rol.nombre}</td>
                <td class="actions">
                    <button class="edit-role-btn" data-role-id="${rol.id}" data-role-name="${rol.nombre}">Editar</button>
                    <button class="delete-role-btn" data-role-id="${rol.id}">Eliminar</button>
                </td>
            </tr>
        `).join('');

        return `
            <h2>Gestión de Perfiles (Roles)</h2>
            <div class="user-management-container">
                <div class="column">
                    <h4>Crear Nuevo Rol</h4>
                    <form id="new-role-form">
                        <input type="text" id="new-role-name" placeholder="Nombre del nuevo rol" required>
                        <button type="submit">Crear Rol</button>
                        <p id="create-role-error" class="error-message"></p>
                    </form>
                </div>
                <div class="column wide">
                    <h4>Roles Existentes</h4>
                    <div id="role-list-container">
                        <table class="user-list-table">
                            <thead>
                                <tr>
                                    <th>Nombre del Rol</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${roleRows}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    }
}
