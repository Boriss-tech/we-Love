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
            this.editModal = new mdb.Modal(document.getElementById('edit-user-modal'));
            this.attachEventListeners();
            this.loadUsers();
        } catch (error) {
            this.container.innerHTML = `<p class="error-message">Error al cargar el módulo: ${error.message}</p>`;
        }
    }

    attachEventListeners() {
        document.getElementById('new-user-form').addEventListener('submit', this.handleCreateUser.bind(this));
        
        document.getElementById('edit-user-form').addEventListener('submit', this.handleUpdateUser.bind(this));
    }

    async handleCreateUser(e) {
        e.preventDefault();
        const username = document.getElementById('new-username').value;
        const nombre = document.getElementById('new-nombre').value;
        const apellido = document.getElementById('new-apellido').value;
        const password = document.getElementById('new-password').value;
        const rol = document.getElementById('new-user-role').value;
        const errorElement = document.getElementById('create-user-error');
        errorElement.textContent = '';

        if (!rol) {
            errorElement.textContent = 'Por favor, seleccione un rol.';
            return;
        }

        try {
            await this.api.post('/api/usuarios', { username, nombre, apellido, password, rol });
            alert('Usuario creado con éxito.');
            e.target.reset();
            this.loadUsers(); // Recargar la lista de usuarios
        } catch (error) {
            errorElement.textContent = error.message || 'Error al crear el usuario.';
        }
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
                const userId = e.target.dataset.userId;
                this.handleDeleteUser(userId);
            });
        });

        userListContainer.querySelectorAll('.edit-user-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const userId = e.target.dataset.userId;
                this.openEditModal(userId);
            });
        });
    }

    
    openEditModal(userId) {
        const user = this.allUsers.find(u => u.id === userId);
        if (!user) return;

        document.getElementById('edit-user-id').value = user.id;
        document.getElementById('edit-username').value = user.username;
        document.getElementById('edit-nombre').value = user.nombre || '';
        document.getElementById('edit-apellido').value = user.apellido || '';

        const rolesContainer = document.getElementById('edit-user-roles-container');
        const userRoles = user.roles ? user.roles.split(', ') : [];
        rolesContainer.innerHTML = this.allRoles.map(role => `
            <label>
                <input type="checkbox" name="roles" value="${role.nombre}" ${userRoles.includes(role.nombre) ? 'checked' : ''}>
                ${role.nombre.charAt(0).toUpperCase() + role.nombre.slice(1)}
            </label>
        `).join('');

        this.editModal.show();

        // Initialize new MDB form elements inside the modal
        document.querySelectorAll('#edit-user-modal [data-mdb-input-init]').forEach(element => {
            new mdb.Input(element).init();
        });
    }

    async handleUpdateUser(e) {
        e.preventDefault();
        const userId = document.getElementById('edit-user-id').value;
        const username = document.getElementById('edit-username').value;
        const nombre = document.getElementById('edit-nombre').value;
        const apellido = document.getElementById('edit-apellido').value;
        
        const selectedRoles = Array.from(document.querySelectorAll('#edit-user-roles-container input:checked'))
                                   .map(input => input.value);

        if (selectedRoles.length === 0) {
            alert('Un usuario debe tener al menos un rol.');
            return;
        }

        try {
            await this.api.put(`/api/usuarios/${userId}`, { username, nombre, apellido, roles: selectedRoles });
            alert('Usuario actualizado con éxito.');
            this.editModal.hide();
            this.loadUsers();
        } catch (error) {
            alert(`Error al actualizar el usuario: ${error.message}`);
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
