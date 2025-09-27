class RecepcionistaController {
    constructor(view, apiService) {
        this.view = view;
        this.api = apiService;
        this.container = document.getElementById('page-content');
        this.currentClientData = null;
    }

    init() {
        this.container.innerHTML = this.view.render();
        this.cacheDOMElements();
        this.attachEventListeners();
        this.loadClients(); // Cargar clientes inicialmente
    }

    cacheDOMElements() {
        // Elementos de búsqueda
        this.clientSearchInput = document.getElementById('client-search-input');
        this.clientSearchBtn = document.getElementById('client-search-btn');
        this.addNewClientBtn = document.getElementById('add-new-client-btn');
        
        // Modal y formulario de cliente
        this.clientModal = new mdb.Modal(document.getElementById('client-modal'));
        this.clientForm = document.getElementById('client-form');
        
        // Contenedor de lista de clientes
        this.clientListContainer = document.getElementById('client-list-container');
    }

    attachEventListeners() {
        // Botón de búsqueda
        this.clientSearchBtn.addEventListener('click', () => this.handleSearch());
        
        // Botón de nuevo cliente
        this.addNewClientBtn.addEventListener('click', () => this.openClientModal());
        
        // Formulario de cliente
        this.clientForm.addEventListener('submit', this.handleFormSubmit.bind(this));
        
        // Búsqueda con Enter
        this.clientSearchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.handleSearch();
            }
        });
    }

    async loadClients(clients) {
        this.clientListContainer.innerHTML = 'Cargando...';
        try {
            const clientData = clients || await this.api.get('/api/clientes');
            this.allClients = clientData;
            this.clientListContainer.innerHTML = this.view.renderClientList(this.allClients);
            this.attachTableEventListeners();
        } catch (error) {
            this.clientListContainer.innerHTML = `<p class="text-danger">Error al cargar clientes: ${error.message}</p>`;
        }
    }

    attachTableEventListeners() {
        document.querySelectorAll('.edit-client-btn').forEach(btn => 
            btn.addEventListener('click', (e) => this.openClientModal(e.target.dataset.clientId))
        );
        document.querySelectorAll('.delete-client-btn').forEach(btn => 
            btn.addEventListener('click', (e) => this.handleDeleteClient(e.target.dataset.clientId))
        );
    }

    async handleSearch() {
        const searchTerm = this.clientSearchInput.value.trim();
        if (!searchTerm) {
            await this.loadClients();
            return;
        }
        
        this.clientListContainer.innerHTML = 'Buscando...';
        try {
            // Buscar por cédula primero (que es lo que el backend soporta actualmente)
            const client = await this.api.get(`/api/clientes/${searchTerm}`);
            this.allClients = client ? [client] : [];
            this.clientListContainer.innerHTML = this.view.renderClientList(this.allClients);
            this.attachTableEventListeners();
        } catch (error) {
            // Si no encuentra por cédula, mostrar todos los clientes
            await this.loadClients();
        }
    }

    openClientModal(clientId = null) {
        const form = document.getElementById('client-form');
        form.reset();
        document.getElementById('client-id').value = '';

        if (clientId) {
            const client = this.allClients.find(c => c.id === clientId);
            if (client) {
                document.getElementById('client-id').value = client.id;
                document.getElementById('client-nombre').value = client.nombre;
                document.getElementById('client-apellido').value = client.apellido;
                document.getElementById('client-cedula').value = client.cedula;
                document.getElementById('client-telefono').value = client.telefono;
                document.getElementById('client-email').value = client.email;
                document.getElementById('client-direccion').value = client.direccion;
            }
        }
        
        // Re-float labels for MDB
        setTimeout(() => {
            form.querySelectorAll('.form-outline').forEach(formOutline => {
                if (typeof mdb !== 'undefined' && mdb.Input) {
                    new mdb.Input(formOutline).update();
                }
            });
        }, 100);

        this.clientModal.show();
    }

    async handleFormSubmit(e) {
        e.preventDefault();
        const clientId = document.getElementById('client-id').value;
        const clientData = {
            nombre: document.getElementById('client-nombre').value,
            apellido: document.getElementById('client-apellido').value,
            cedula: document.getElementById('client-cedula').value,
            telefono: document.getElementById('client-telefono').value,
            email: document.getElementById('client-email').value,
            direccion: document.getElementById('client-direccion').value,
        };

        try {
            if (clientId) {
                await this.api.put(`/api/clientes/${clientId}`, clientData);
                alert('Cliente actualizado con éxito.');
            } else {
                await this.api.post('/api/clientes', clientData);
                alert('Cliente creado con éxito.');
            }
            this.clientModal.hide();
            await this.loadClients();
        } catch (error) {
            alert(`Error al guardar cliente: ${error.message}`);
        }
    }

    async handleDeleteClient(clientId) {
        if (confirm('¿Está seguro de que desea eliminar este cliente y todas sus mascotas? Esta acción no se puede deshacer.')) {
            try {
                await this.api.delete(`/api/clientes/${clientId}`);
                alert('Cliente eliminado con éxito.');
                await this.loadClients();
            } catch (error) {
                alert(`Error al eliminar cliente: ${error.message}`);
            }
        }
    }
}
