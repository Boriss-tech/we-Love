class HistoriasClinicasController {
    constructor(view, apiService) {
        this.view = view;
        this.api = apiService;
        this.container = document.getElementById('page-content');
        this.clienteSeleccionado = null;
        this.mascotaSeleccionada = null;
        this.ultimasHistorias = [];
        this.historiasActuales = [];
    }

    async init() {
        try {
            this.container.innerHTML = this.view.render();
            this.historiaModal = new mdb.Modal(document.getElementById('historia-modal'));
            this.attachEventListeners();
            this.initializeTabs();
            this.loadUltimasHistorias();
        } catch (error) {
            this.container.innerHTML = `<p class="error-message">Error al cargar el módulo: ${error.message}</p>`;
        }
    }

    attachEventListeners() {
        // Búsqueda de cliente
        document.getElementById('search-client-btn').addEventListener('click', this.handleSearchClient.bind(this));
        document.getElementById('search-cedula').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.handleSearchClient();
            }
        });

        // Selección de mascota
        document.getElementById('mascota-select').addEventListener('change', this.handleMascotaSelect.bind(this));

        // Botón nueva historia
        document.getElementById('add-historia-btn').addEventListener('click', this.openCreateModal.bind(this));

        // Formulario del modal
        document.getElementById('historia-form').addEventListener('submit', this.handleSubmitHistoria.bind(this));

        // Tabs
        document.getElementById('ultimas-tab').addEventListener('click', () => {
            this.loadUltimasHistorias();
        });
    }

    initializeTabs() {
        // Initialize MDB tabs
        const tabElements = document.querySelectorAll('[data-mdb-tab-init]');
        tabElements.forEach(element => {
            new mdb.Tab(element);
        });

        // Initialize MDB form elements
        document.querySelectorAll('[data-mdb-input-init]').forEach(element => {
            new mdb.Input(element).init();
        });
    }

    async handleSearchClient() {
        const cedula = document.getElementById('search-cedula').value.trim();
        if (!cedula) {
            toastr.warning('Por favor ingrese una cédula para buscar.');
            return;
        }

        try {
            const cliente = await this.api.get(`/api/clientes/${cedula}`);
            this.clienteSeleccionado = cliente;
            this.displayClientInfo(cliente);
            this.enableMascotaSelection(cliente.mascotas || []);
        } catch (error) {
            toastr.error(`Cliente no encontrado: ${error.message}`);
            this.resetClientSelection();
        }
    }

    displayClientInfo(cliente) {
        const clientInfoCard = document.getElementById('client-info-card');
        const clientInfoText = document.getElementById('client-info-text');
        
        clientInfoText.innerHTML = `
            <strong>${cliente.nombre} ${cliente.apellido}</strong><br>
            Cédula: ${cliente.cedula}<br>
            Teléfono: ${cliente.telefono || 'No registrado'}<br>
            Email: ${cliente.email || 'No registrado'}
        `;
        
        clientInfoCard.style.display = 'block';
    }

    enableMascotaSelection(mascotas) {
        const mascotaSelect = document.getElementById('mascota-select');
        mascotaSelect.innerHTML = this.view.renderMascotaSelect(mascotas);
        mascotaSelect.disabled = mascotas.length === 0;
        
        if (mascotas.length === 0) {
            toastr.warning('Este cliente no tiene mascotas registradas.');
            document.getElementById('add-historia-btn').disabled = true;
        }
    }

    handleMascotaSelect() {
        const mascotaId = document.getElementById('mascota-select').value;
        if (!mascotaId) {
            this.mascotaSeleccionada = null;
            document.getElementById('add-historia-btn').disabled = true;
            document.getElementById('mascota-tab').disabled = true;
            document.getElementById('mascota-info-text').innerHTML = '';
            return;
        }

        // Encontrar la mascota seleccionada
        this.mascotaSeleccionada = this.clienteSeleccionado.mascotas.find(m => m.id === mascotaId);
        
        if (this.mascotaSeleccionada) {
            document.getElementById('mascota-info-text').innerHTML = `
                <strong>${this.mascotaSeleccionada.nombre}</strong><br>
                Especie: ${this.mascotaSeleccionada.especie}<br>
                Raza: ${this.mascotaSeleccionada.raza || 'No especificada'}<br>
                Edad: ${this.mascotaSeleccionada.edad || 'No especificada'}
            `;
            
            document.getElementById('add-historia-btn').disabled = false;
            document.getElementById('mascota-tab').disabled = false;
            
            // Cargar historias de esta mascota
            this.loadMascotaHistorias(mascotaId);
        }
    }

    async loadUltimasHistorias() {
        const container = document.getElementById('ultimas-historias-container');
        try {
            container.innerHTML = 'Cargando últimas historias...';
            
            // Obtener todas las historias y tomar las últimas 10
            const todasLasHistorias = await this.getAllHistoriasWithDetails();
            this.ultimasHistorias = todasLasHistorias.slice(0, 10);
            
            container.innerHTML = this.view.renderHistoriasList(this.ultimasHistorias, true);
            this.attachTableEventListeners('ultimas-historias-container');
        } catch (error) {
            container.innerHTML = `<p class="error-message">Error al cargar historias: ${error.message}</p>`;
        }
    }

    async loadMascotaHistorias(mascotaId) {
        const container = document.getElementById('mascota-historias-container');
        try {
            container.innerHTML = 'Cargando historias de la mascota...';
            const historias = await this.api.get(`/api/historias-clinicas/mascota/${mascotaId}`);
            
            // Agregar información de mascota y cliente a cada historia
            const historiasConInfo = historias.map(h => ({
                ...h,
                mascota_nombre: this.mascotaSeleccionada.nombre,
                cliente_nombre: this.clienteSeleccionado.nombre,
                cliente_apellido: this.clienteSeleccionado.apellido
            }));
            
            this.historiasActuales = historiasConInfo;
            container.innerHTML = this.view.renderHistoriasList(historiasConInfo, false);
            this.attachTableEventListeners('mascota-historias-container');
        } catch (error) {
            container.innerHTML = `<p class="error-message">Error al cargar historias: ${error.message}</p>`;
        }
    }

    async getAllHistoriasWithDetails() {
        try {
            // Usar el endpoint optimizado que obtiene todas las historias con detalles
            const allHistorias = await this.api.get('/api/historias-clinicas');
            return allHistorias;
        } catch (error) {
            console.error('Error getting all historias:', error);
            return [];
        }
    }

    attachTableEventListeners(containerId) {
        const container = document.getElementById(containerId);
        
        container.querySelectorAll('.view-historia-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const historiaId = e.target.closest('button').dataset.historiaId;
                this.viewHistoria(historiaId);
            });
        });

        container.querySelectorAll('.edit-historia-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const historiaId = e.target.closest('button').dataset.historiaId;
                this.openEditModal(historiaId);
            });
        });
    }

    openCreateModal() {
        if (!this.mascotaSeleccionada) {
            toastr.warning('Por favor seleccione una mascota primero.');
            return;
        }

        // Limpiar formulario
        document.getElementById('historia-form').reset();
        document.getElementById('historia-id').value = '';
        document.getElementById('historia-mascota-id').value = this.mascotaSeleccionada.id;
        
        // Establecer fecha actual
        document.getElementById('historia-fecha').value = new Date().toISOString().split('T')[0];
        
        // Actualizar título y contenido del modal
        document.getElementById('historiaModalLabel').textContent = 'Nueva Historia Clínica';
        document.getElementById('modal-patient-info').innerHTML = `
            <strong>Mascota:</strong> ${this.mascotaSeleccionada.nombre} (${this.mascotaSeleccionada.especie})<br>
            <strong>Dueño:</strong> ${this.clienteSeleccionado.nombre} ${this.clienteSeleccionado.apellido}<br>
            <strong>Cédula:</strong> ${this.clienteSeleccionado.cedula}
        `;

        this.historiaModal.show();
        
        // Initialize MDB components
        setTimeout(() => {
            document.querySelectorAll('#historia-modal [data-mdb-input-init]').forEach(element => {
                new mdb.Input(element).init();
            });
        }, 100);
    }

    async openEditModal(historiaId) {
        try {
            // Buscar la historia en las listas actuales
            const historia = this.ultimasHistorias.find(h => h.id === historiaId) || 
                           this.historiasActuales.find(h => h.id === historiaId);
                           
            if (!historia) {
                toastr.error('Historia clínica no encontrada.');
                return;
            }

            // Llenar el formulario
            document.getElementById('historia-id').value = historia.id;
            document.getElementById('historia-mascota-id').value = historia.mascotaId;
            document.getElementById('historia-fecha').value = historia.fecha;
            document.getElementById('historia-motivo').value = historia.motivo_consulta || '';
            document.getElementById('historia-diagnostico').value = historia.diagnostico || '';
            document.getElementById('historia-tratamiento').value = historia.tratamiento || '';
            document.getElementById('historia-observaciones').value = historia.observaciones || '';

            // Actualizar título y contenido del modal
            document.getElementById('historiaModalLabel').textContent = 'Editar Historia Clínica';
            document.getElementById('modal-patient-info').innerHTML = `
                <strong>Mascota:</strong> ${historia.mascota_nombre}<br>
                <strong>Dueño:</strong> ${historia.cliente_nombre} ${historia.cliente_apellido}<br>
                <strong>Fecha Original:</strong> ${new Date(historia.fecha).toLocaleDateString()}
            `;

            this.historiaModal.show();
            
            // Initialize MDB components
            setTimeout(() => {
                document.querySelectorAll('#historia-modal [data-mdb-input-init]').forEach(element => {
                    new mdb.Input(element).init();
                });
            }, 100);
        } catch (error) {
            toastr.error(`Error al cargar historia: ${error.message}`);
        }
    }

    async viewHistoria(historiaId) {
        // Para simplificar, abrir en modo edición pero solo lectura
        // En una implementación más completa, sería un modal separado de solo lectura
        await this.openEditModal(historiaId);
        
        // Hacer campos de solo lectura
        const form = document.getElementById('historia-form');
        const inputs = form.querySelectorAll('input, textarea');
        inputs.forEach(input => input.readOnly = true);
        
        // Cambiar título
        document.getElementById('historiaModalLabel').textContent = 'Ver Historia Clínica';
        
        // Ocultar botón de guardar
        const saveBtn = document.querySelector('#historia-modal .btn-primary');
        saveBtn.style.display = 'none';
    }

    async handleSubmitHistoria(e) {
        e.preventDefault();
        
        const historiaId = document.getElementById('historia-id').value;
        const mascotaId = document.getElementById('historia-mascota-id').value;
        const fecha = document.getElementById('historia-fecha').value;
        const motivo_consulta = document.getElementById('historia-motivo').value;
        const diagnostico = document.getElementById('historia-diagnostico').value;
        const tratamiento = document.getElementById('historia-tratamiento').value;
        const observaciones = document.getElementById('historia-observaciones').value;

        const data = {
            mascotaId,
            motivo_consulta,
            diagnostico,
            tratamiento,
            observaciones
        };

        try {
            if (historiaId) {
                // Modo edición
                await this.api.put(`/api/historias-clinicas/${historiaId}`, data);
                toastr.success('Historia clínica actualizada con éxito.');
            } else {
                // Modo crear - agregar fecha
                data.fecha = fecha;
                await this.api.post('/api/historias-clinicas', data);
                toastr.success('Historia clínica creada con éxito.');
            }
            
            this.historiaModal.hide();
            this.loadUltimasHistorias();
            
            // Recargar historias de la mascota si hay una seleccionada
            if (this.mascotaSeleccionada && this.mascotaSeleccionada.id === mascotaId) {
                this.loadMascotaHistorias(mascotaId);
            }
        } catch (error) {
            toastr.error(`Error: ${error.message}`);
        }
    }

    resetClientSelection() {
        this.clienteSeleccionado = null;
        this.mascotaSeleccionada = null;
        
        document.getElementById('client-info-card').style.display = 'none';
        document.getElementById('mascota-select').innerHTML = '<option value="">Seleccione una mascota</option>';
        document.getElementById('mascota-select').disabled = true;
        document.getElementById('add-historia-btn').disabled = true;
        document.getElementById('mascota-tab').disabled = true;
        
        // Limpiar contenedor de historias de mascota
        document.getElementById('mascota-historias-container').innerHTML = 
            '<p class="text-center text-muted mt-3">Seleccione una mascota para ver sus historias clínicas.</p>';
    }
}