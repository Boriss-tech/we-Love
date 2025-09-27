class GestionRolesController {
    constructor(view, apiService) {
        this.view = view;
        this.api = apiService;
        this.container = document.getElementById('page-content');
    }

    async init() {
        await this.loadRoles();
    }

    async loadRoles() {
        try {
            const roles = await this.api.get('/api/roles');
            this.container.innerHTML = this.view.render(roles);
            this.attachEventListeners();
        } catch (error) {
            this.container.innerHTML = `<p class="error-message">Error al cargar roles: ${error.message}</p>`;
        }
    }

    attachEventListeners() {
        document.getElementById('new-role-form').addEventListener('submit', this.handleCreateRole.bind(this));

        document.querySelectorAll('.edit-role-btn').forEach(button => {
            button.addEventListener('click', e => {
                const roleId = e.target.dataset.roleId;
                const roleName = e.target.dataset.roleName;
                this.handleEditRole(roleId, roleName);
            });
        });

        document.querySelectorAll('.delete-role-btn').forEach(button => {
            button.addEventListener('click', e => {
                const roleId = e.target.dataset.roleId;
                this.handleDeleteRole(roleId);
            });
        });
    }

    async handleCreateRole(e) {
        e.preventDefault();
        const roleNameInput = document.getElementById('new-role-name');
        const errorElement = document.getElementById('create-role-error');
        const nombre = roleNameInput.value.trim();
        errorElement.textContent = '';

        if (!nombre) {
            errorElement.textContent = 'El nombre del rol no puede estar vacío.';
            return;
        }

        try {
            await this.api.post('/api/roles', { nombre });
            roleNameInput.value = '';
            await this.loadRoles();
        } catch (error) {
            errorElement.textContent = error.message;
        }
    }

    async handleEditRole(roleId, currentName) {
        const newName = prompt('Ingrese el nuevo nombre para el rol:', currentName);
        if (newName && newName.trim() !== '' && newName !== currentName) {
            try {
                await this.api.put(`/api/roles/${roleId}`, { nombre: newName.trim() });
                await this.loadRoles();
            } catch (error) {
                alert(`Error al actualizar el rol: ${error.message}`);
            }
        }
    }

    async handleDeleteRole(roleId) {
        if (confirm('¿Está seguro de que desea eliminar este rol? Esto podría afectar a los usuarios que lo tengan asignado.')) {
            try {
                await this.api.delete(`/api/roles/${roleId}`);
                await this.loadRoles();
            } catch (error) {
                alert(`Error al eliminar el rol: ${error.message}`);
            }
        }
    }
}
