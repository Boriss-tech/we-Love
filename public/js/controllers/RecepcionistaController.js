class RecepcionistaController {
    constructor(view, apiService) {
        this.view = view;
        this.api = apiService;
        this.container = document.getElementById('page-content');
        this.allClients = [];
        this.dataTable = null;
    }

    init() {
        this.container.innerHTML = this.view.render();
        this.cacheDOMElements();
        this.attachEventListeners();
        this.loadClients(); // Cargar clientes inicialmente
    }

    cacheDOMElements() {
        // Elementos de búsqueda
        this.addNewClientBtn = document.getElementById('add-new-client-btn');
        
        // Modal y formulario de cliente
        const modalElement = document.getElementById('client-modal');
        if (modalElement && typeof mdb !== 'undefined' && mdb.Modal) {
            this.clientModal = new mdb.Modal(modalElement);
        } else {
            console.warn('MDB Modal no disponible, usando fallback');
            this.clientModal = null;
        }
        this.clientForm = document.getElementById('client-form');
        
        // Contenedor de lista de clientes
        this.clientListContainer = document.getElementById('client-list-container');
        
        // Inicializar componentes MDB en la vista
        this.initializeMDBComponents();
    }

    initializeMDBComponents() {
        setTimeout(() => {
            if (typeof mdb !== 'undefined') {
                // Inicializar inputs con data-mdb-input-init
                const inputs = document.querySelectorAll('[data-mdb-input-init]');
                inputs.forEach(input => {
                    new mdb.Input(input);
                });
                
                // Inicializar botones con data-mdb-button-init
                const buttons = document.querySelectorAll('[data-mdb-button-init]');
                buttons.forEach(button => {
                    new mdb.Button(button);
                });
            }
        }, 100);
    }

    initializeDataTable() {
        console.log('Iniciando inicialización de DataTable...');
        
        // Destruir DataTable existente si existe
        if (this.dataTable) {
            console.log('Destruyendo DataTable existente');
            if (typeof $ !== 'undefined' && this.dataTable.destroy) {
                this.dataTable.destroy();
            }
            this.dataTable = null;
        }

        setTimeout(() => {
            const tableElement = document.getElementById('clientsTable');
            console.log('Elemento tabla encontrado:', tableElement);
            console.log('DataTable disponible:', typeof DataTable !== 'undefined');
            console.log('jQuery disponible:', typeof $ !== 'undefined');
            
            if (tableElement && typeof $ !== 'undefined' && $.fn.DataTable) {
                console.log('Inicializando DataTable con jQuery...');
                try {
                    this.dataTable = $(tableElement).DataTable({
                        responsive: true,
                        language: {
                            lengthMenu: 'Mostrar _MENU_ registros por página',
                            zeroRecords: 'No se encontraron resultados',
                            info: 'Mostrando registros del _START_ al _END_ de _TOTAL_',
                            infoEmpty: 'Mostrando registros del 0 al 0 de 0',
                            infoFiltered: '(filtrado de _MAX_ registros totales)',
                            search: 'Buscar:',
                            paginate: {
                                first: 'Primero',
                                last: 'Último',
                                next: 'Siguiente',
                                previous: 'Anterior'
                            }
                        },
                        columnDefs: [
                            {
                                targets: -1, // Última columna (Acciones)
                                orderable: false,
                                searchable: false
                            }
                        ],
                        pageLength: 10,
                        lengthMenu: [[10, 25, 50, -1], [10, 25, 50, 'Todos']],
                        order: [[0, 'asc']], // Ordenar por nombre por defecto
                        drawCallback: function() {
                            // Re-attach event listeners after table redraw
                            setTimeout(() => {
                                document.querySelectorAll('.edit-client-btn').forEach(btn => 
                                    btn.addEventListener('click', (e) => this.openClientModal(e.target.dataset.clientId))
                                );
                                document.querySelectorAll('.delete-client-btn').forEach(btn => 
                                    btn.addEventListener('click', (e) => this.handleDeleteClient(e.target.dataset.clientId))
                                );
                            }, 100);
                        }.bind(this)
                    });
                    console.log('DataTable inicializada exitosamente:', this.dataTable);
                } catch (error) {
                    console.error('Error inicializando DataTable:', error);
                }
            } else if (!tableElement) {
                console.warn('Elemento tabla no encontrado para DataTable');
            } else {
                console.warn('DataTable no está disponible. jQuery:', typeof $ !== 'undefined', 'DataTable:', typeof $.fn !== 'undefined' && typeof $.fn.DataTable !== 'undefined');
                // Intentar de nuevo después de un tiempo
                setTimeout(() => {
                    if (typeof $ !== 'undefined' && $.fn && $.fn.DataTable) {
                        console.log('Reintentando inicialización de DataTable...');
                        this.initializeDataTable();
                    }
                }, 1000);
            }
        }, 500);
    }

    attachEventListeners() {
        // Botón de nuevo cliente
        if (this.addNewClientBtn) {
            this.addNewClientBtn.addEventListener('click', () => this.openClientModal());
        }
        
        // Formulario de cliente
        if (this.clientForm) {
            this.clientForm.addEventListener('submit', this.handleFormSubmit.bind(this));
        }
        
        // Cerrar modal con botón X y backdrop
        const modalElement = document.getElementById('client-modal');
        if (modalElement) {
            // Botón cerrar
            const closeBtn = modalElement.querySelector('[data-mdb-dismiss="modal"]');
            if (closeBtn) {
                closeBtn.addEventListener('click', () => this.closeModal());
            }
            
            // Cerrar al hacer clic en el backdrop
            modalElement.addEventListener('click', (e) => {
                if (e.target === modalElement) {
                    this.closeModal();
                }
            });
        }
    }

    async loadClients() {
        this.clientListContainer.innerHTML = 'Cargando...';
        try {
            const response = await this.api.request('/api/clientes', 'GET');
            this.allClients = response.data || [];
            this.clientListContainer.innerHTML = this.view.renderClientList(this.allClients);
            this.attachTableEventListeners();
            this.initializeDataTable();
        } catch (error) {
            console.error('Error al cargar clientes:', error);
            this.clientListContainer.innerHTML = `<p class="text-danger">Error al cargar clientes: ${error.message}</p>`;
        }
    }

    attachTableEventListeners() {
        // Botones de editar cliente
        document.querySelectorAll('.edit-client-btn').forEach(btn => 
            btn.addEventListener('click', (e) => this.openClientModal(e.target.dataset.clientId))
        );
        
        // Botones de eliminar cliente
        document.querySelectorAll('.delete-client-btn').forEach(btn => 
            btn.addEventListener('click', (e) => this.handleDeleteClient(e.target.dataset.clientId))
        );
    }

    openClientModal(clientId = null) {
        const modalElement = document.getElementById('client-modal');
        if (!modalElement) {
            console.error('Elemento modal no encontrado');
            return;
        }

        const form = document.getElementById('client-form');
        form.reset();
        document.getElementById('client-id').value = '';

        if (clientId) {
            const client = this.allClients.find(c => c.id === clientId);
            if (client) {
                document.getElementById('client-id').value = client.id;
                document.getElementById('client-nombre').value = client.nombre || '';
                document.getElementById('client-apellido').value = client.apellido || '';
                document.getElementById('client-cedula').value = client.cedula || '';
                document.getElementById('client-telefono').value = client.telefono || '';
                document.getElementById('client-email').value = client.email || '';
                document.getElementById('client-direccion').value = client.direccion || '';
            }
        }
        
        // Mostrar modal
        if (this.clientModal) {
            this.clientModal.show();
        } else {
            // Fallback para mostrar modal sin MDB
            modalElement.style.display = 'block';
            modalElement.classList.add('show');
            modalElement.style.zIndex = '1060';
            document.body.classList.add('modal-open');
            
            // Crear backdrop manualmente
            const backdrop = document.createElement('div');
            backdrop.className = 'modal-backdrop fade show';
            backdrop.style.zIndex = '1050';
            backdrop.id = 'manual-backdrop';
            document.body.appendChild(backdrop);
        }
        
        // Re-float labels for MDB después de mostrar el modal
        setTimeout(() => {
            if (typeof mdb !== 'undefined') {
                form.querySelectorAll('.form-outline').forEach(formOutline => {
                    new mdb.Input(formOutline).update();
                });
            }
        }, 300);
    }

    closeModal() {
        const modalElement = document.getElementById('client-modal');
        if (this.clientModal) {
            this.clientModal.hide();
        } else {
            // Fallback para cerrar modal sin MDB
            modalElement.style.display = 'none';
            modalElement.classList.remove('show');
            document.body.classList.remove('modal-open');
            
            // Eliminar backdrop manual
            const backdrop = document.getElementById('manual-backdrop');
            if (backdrop) {
                backdrop.remove();
            }
        }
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
            let response;
            if (clientId) {
                response = await this.api.request(`/api/clientes/${clientId}`, 'PUT', clientData);
            } else {
                response = await this.api.request('/api/clientes', 'POST', clientData);
            }
            
            if (response.success) {
                notificationService.success(clientId ? 'Cliente actualizado correctamente' : 'Cliente creado correctamente');
                this.closeModal();
                await this.loadClients();
            } else {
                notificationService.error(response.message);
            }
        } catch (error) {
            console.error('Error al guardar cliente:', error);
            notificationService.error(`Error al guardar cliente: ${error.message}`);
        }
    }

    async handleDeleteClient(clientId) {
        if (confirm('¿Está seguro de que desea eliminar este cliente? Esta acción no se puede deshacer.')) {
            try {
                const response = await this.api.request(`/api/clientes/${clientId}`, 'DELETE');
                if (response.success) {
                    notificationService.success('Cliente eliminado correctamente');
                    await this.loadClients();
                } else {
                    notificationService.error(response.message);
                }
            } catch (error) {
                console.error('Error al eliminar cliente:', error);
                notificationService.error(`Error al eliminar cliente: ${error.message}`);
            }
        }
    }
}