class GestionUsuariosController {
    constructor(view, apiService) {
        this.view = view;
        this.api = apiService;
        this.container = document.getElementById('page-content');
        this.allUsers = [];
        this.allRoles = [];
    }

    async init() {
        try {
            this.allRoles = await this.api.get('/api/roles');
            this.container.innerHTML = this.view.render(this.allRoles);
            this.userModal = new mdb.Modal(document.getElementById('user-modal'));
            this.attachEventListeners();
            this.loadUsers();
        } catch (error) {
            this.container.innerHTML = `<p class="error-message">Error al cargar el módulo: ${error.message}</p>`;
        }
    }

    attachEventListeners() {
        // Botón para añadir nuevo usuario
        document.getElementById('add-new-user-btn').addEventListener('click', this.openCreateModal.bind(this));
        
        // Formulario del modal
        document.getElementById('user-form').addEventListener('submit', this.handleSubmitUser.bind(this));
    }

    openCreateModal() {
        // Limpiar el modal
        document.getElementById('user-form').reset();
        document.getElementById('user-id').value = '';
        document.getElementById('userModalLabel').textContent = 'Nuevo Usuario';
        
        // Mostrar campos para crear
        document.getElementById('password-field').style.display = 'block';
        document.getElementById('role-select-field').style.display = 'block';
        document.getElementById('user-roles-container').style.display = 'none';
        document.getElementById('user-password').required = true;
        
        this.userModal.show();
        
        // Initialize MDB form elements
        setTimeout(() => {
            document.querySelectorAll('#user-modal [data-mdb-input-init]').forEach(element => {
                new mdb.Input(element).init();
            });
        }, 100);
    }

    async loadUsers() {
        const userListContainer = document.getElementById('user-list-container');
        try {
            userListContainer.innerHTML = 'Cargando usuarios...';
            const users = await this.api.get('/api/usuarios');
            this.allUsers = users;
            userListContainer.innerHTML = this.view.renderUserList(this.allUsers);
            this.attachTableEventListeners();
            // Re-initialize MDB components for the new elements in the list
            userListContainer.querySelectorAll('[data-mdb-init]').forEach(element => {
                new mdb[element.dataset.mdbInit.charAt(0).toUpperCase() + element.dataset.mdbInit.slice(1)](element).init();
            });
        } catch (error) {
            userListContainer.innerHTML = `<p class="error-message">Error al cargar usuarios: ${error.message}</p>`;
        }
    }

    attachTableEventListeners() {
        const userListContainer = document.getElementById('user-list-container');
        userListContainer.querySelectorAll('.delete-user-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const userId = e.target.closest('button').dataset.userId;
                this.handleDeleteUser(userId);
            });
        });

        userListContainer.querySelectorAll('.edit-user-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const userId = e.target.closest('button').dataset.userId;
                this.openEditModal(userId);
            });
        });
    }

    openEditModal(userId) {
        const user = this.allUsers.find(u => u.id === userId);
        if (!user) return;

        // Configurar el modal para edición
        document.getElementById('user-id').value = user.id;
        document.getElementById('user-username').value = user.username;
        document.getElementById('user-nombre').value = user.nombre || '';
        document.getElementById('user-apellido').value = user.apellido || '';
        document.getElementById('userModalLabel').textContent = 'Editar Usuario';
        
        // Ocultar campos no necesarios para edición
        document.getElementById('password-field').style.display = 'none';
        document.getElementById('role-select-field').style.display = 'none';
        document.getElementById('user-roles-container').style.display = 'block';
        document.getElementById('user-password').required = false;

        const rolesContainer = document.getElementById('user-roles-container');
        const userRoles = user.roles ? user.roles.split(', ') : [];
        rolesContainer.innerHTML = '<p class="mb-2">Roles:</p>' + this.allRoles.map(role => `
            <div class="form-check">
                <input class="form-check-input" type="checkbox" name="roles" value="${role.nombre}" id="role_${role.id}" ${userRoles.includes(role.nombre) ? 'checked' : ''}>
                <label class="form-check-label" for="role_${role.id}">
                    ${role.nombre.charAt(0).toUpperCase() + role.nombre.slice(1)}
                </label>
            </div>
        `).join('');

        this.userModal.show();

        // Initialize new MDB form elements inside the modal
        setTimeout(() => {
            document.querySelectorAll('#user-modal [data-mdb-input-init]').forEach(element => {
                new mdb.Input(element).init();
            });
        }, 100);
    }

    async handleSubmitUser(e) {
        e.preventDefault();
        const userId = document.getElementById('user-id').value;
        const username = document.getElementById('user-username').value;
        const nombre = document.getElementById('user-nombre').value;
        const apellido = document.getElementById('user-apellido').value;
        const password = document.getElementById('user-password').value;
        const rol = document.getElementById('user-role').value;

        try {
            if (userId) {
                // Modo edición
                const selectedRoles = Array.from(document.querySelectorAll('#user-roles-container input:checked'))
                                           .map(input => input.value);

                if (selectedRoles.length === 0) {
                    alert('Un usuario debe tener al menos un rol.');
                    return;
                }

                await this.api.put(`/api/usuarios/${userId}`, { username, nombre, apellido, roles: selectedRoles });
                toastr.success('Usuario actualizado con éxito.');
            } else {
                // Modo crear
                if (!rol) {
                    alert('Por favor, seleccione un rol.');
                    return;
                }
                
                await this.api.post('/api/usuarios', { username, nombre, apellido, password, rol });
                toastr.success('Usuario creado con éxito.');
            }
            
            this.userModal.hide();
            this.loadUsers();
        } catch (error) {
            toastr.error(`Error: ${error.message}`);
        }
    }

    async handleDeleteUser(userId) {
        if (confirm('¿Está seguro de que desea eliminar este usuario? Esta acción no se puede deshacer.')) {
            try {
                await this.api.delete(`/api/usuarios/${userId}`);
                alert('Usuario eliminado con éxito.');
                this.loadUsers(); // Recargar la lista
            } catch (error) {
                alert(`Error al eliminar el usuario: ${error.message}`);
            }
        }
    }
}
