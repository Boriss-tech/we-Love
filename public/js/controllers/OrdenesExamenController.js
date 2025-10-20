class OrdenesExamenController {
    constructor(view, apiService) {
        this.view = view;
        this.api = apiService;
        this.container = document.getElementById('page-content');
        this.clienteSeleccionado = null;
        this.historiaSeleccionada = null;
        this.todasLasOrdenes = [];
        this.historiasDisponibles = [];
    }

    async init() {
        try {
            this.container.innerHTML = this.view.render();
            
            // Usar setTimeout para asegurar que el DOM se actualice
            setTimeout(() => {
                this.initializeModals();
                this.attachEventListeners();
                this.initializeTabs();
                this.loadTodasLasOrdenes();
            }, 100);
        } catch (error) {
            this.container.innerHTML = `<p class="error-message">Error al cargar el módulo: ${error.message}</p>`;
        }
    }

    initializeModals() {
        try {
            const ordenModalElement = document.getElementById('orden-modal');
            const historiaSelectModalElement = document.getElementById('historia-select-modal');
            
            if (ordenModalElement) {
                this.ordenModal = new mdb.Modal(ordenModalElement);
            } else {
                console.warn('Modal orden-modal no encontrado');
            }
            
            if (historiaSelectModalElement) {
                this.historiaSelectModal = new mdb.Modal(historiaSelectModalElement);
            } else {
                console.warn('Modal historia-select-modal no encontrado');
            }
        } catch (error) {
            console.error('Error inicializando modales:', error);
        }
    }

    attachEventListeners() {
        // Función helper para agregar listeners de forma segura
        const addListener = (id, event, handler) => {
            const element = document.getElementById(id);
            if (element) {
                element.addEventListener(event, handler);
            } else {
                console.warn(`Elemento ${id} no encontrado`);
            }
        };

        // Búsqueda de cliente
        addListener('search-client-btn', 'click', this.handleSearchClient.bind(this));
        addListener('search-cedula', 'keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.handleSearchClient();
            }
        });

        // Filtro de estado
        addListener('estado-filter', 'change', this.handleEstadoFilter.bind(this));

        // Botón nueva orden
        addListener('add-orden-btn', 'click', this.openCreateModal.bind(this));

        // Formulario del modal
        addListener('orden-form', 'submit', this.handleSubmitOrden.bind(this));

        // Estado change para mostrar/ocultar campos
        addListener('orden-estado', 'change', this.handleEstadoChange.bind(this));

        // Tabs
        addListener('todas-ordenes-tab', 'click', () => {
            this.loadTodasLasOrdenes();
        });

        addListener('historias-disponibles-tab', 'click', () => {
            if (this.clienteSeleccionado) {
                this.loadHistoriasDisponibles();
            }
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
            this.enableHistoriaTab();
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
            Email: ${cliente.email || 'No registrado'}<br>
            Mascotas: ${cliente.mascotas ? cliente.mascotas.length : 0}
        `;
        
        clientInfoCard.style.display = 'block';
    }

    enableHistoriaTab() {
        document.getElementById('historias-disponibles-tab').disabled = false;
    }

    handleEstadoFilter() {
        const estado = document.getElementById('estado-filter').value;
        const ordenesFiltradas = estado 
            ? this.todasLasOrdenes.filter(orden => orden.estado === estado)
            : this.todasLasOrdenes;
        
        document.getElementById('todas-ordenes-container').innerHTML = 
            this.view.renderOrdenesList(ordenesFiltradas);
        this.attachTableEventListeners('todas-ordenes-container');
    }

    handleEstadoChange() {
        const estado = document.getElementById('orden-estado').value;
        const fechaRealizacionField = document.getElementById('fecha-realizacion-field');
        const resultadosField = document.getElementById('resultados-field');

        if (estado === 'completado') {
            fechaRealizacionField.style.display = 'block';
            resultadosField.style.display = 'block';
            document.getElementById('orden-fecha-realizacion').value = new Date().toISOString().split('T')[0];
        } else {
            fechaRealizacionField.style.display = 'none';
            resultadosField.style.display = 'none';
            document.getElementById('orden-fecha-realizacion').value = '';
            document.getElementById('orden-resultados').value = '';
        }
    }

    async loadTodasLasOrdenes() {
        const container = document.getElementById('todas-ordenes-container');
        try {
            container.innerHTML = 'Cargando órdenes de examen...';
            const ordenes = await this.api.get('/api/ordenes-examen');
            this.todasLasOrdenes = ordenes;
            container.innerHTML = this.view.renderOrdenesList(ordenes);
            this.attachTableEventListeners('todas-ordenes-container');
        } catch (error) {
            container.innerHTML = `<p class="error-message">Error al cargar órdenes: ${error.message}</p>`;
        }
    }

    async loadHistoriasDisponibles() {
        const container = document.getElementById('historias-disponibles-container');
        try {
            container.innerHTML = 'Cargando historias clínicas...';
            
            // Obtener todas las historias del cliente
            const todasLasHistorias = [];
            if (this.clienteSeleccionado.mascotas) {
                for (const mascota of this.clienteSeleccionado.mascotas) {
                    try {
                        const historias = await this.api.get(`/api/historias-clinicas/mascota/${mascota.id}`);
                        const historiasConInfo = historias.map(h => ({
                            ...h,
                            mascota_nombre: mascota.nombre,
                            cliente_nombre: this.clienteSeleccionado.nombre,
                            cliente_apellido: this.clienteSeleccionado.apellido
                        }));
                        todasLasHistorias.push(...historiasConInfo);
                    } catch (error) {
                        console.warn(`No se pudieron cargar historias para mascota ${mascota.id}:`, error);
                    }
                }
            }

            // Ordenar por fecha descendente
            const historiasOrdenadas = todasLasHistorias.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
            this.historiasDisponibles = historiasOrdenadas;

            container.innerHTML = this.view.renderHistoriasDisponibles(historiasOrdenadas);
            this.attachHistoriaSelectionListeners();
        } catch (error) {
            container.innerHTML = `<p class="error-message">Error al cargar historias: ${error.message}</p>`;
        }
    }

    attachTableEventListeners(containerId) {
        const container = document.getElementById(containerId);
        
        container.querySelectorAll('.view-orden-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const ordenId = e.target.closest('button').dataset.ordenId;
                this.viewOrden(ordenId);
            });
        });

        container.querySelectorAll('.edit-orden-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const ordenId = e.target.closest('button').dataset.ordenId;
                this.openEditModal(ordenId);
            });
        });

        container.querySelectorAll('.delete-orden-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const ordenId = e.target.closest('button').dataset.ordenId;
                this.deleteOrden(ordenId);
            });
        });
    }

    attachHistoriaSelectionListeners() {
        const container = document.getElementById('historias-disponibles-container');
        
        container.querySelectorAll('.select-historia-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const historiaId = e.target.closest('button').dataset.historiaId;
                this.selectHistoria(historiaId);
            });
        });
    }

    selectHistoria(historiaId) {
        this.historiaSeleccionada = this.historiasDisponibles.find(h => h.id === historiaId);
        if (this.historiaSeleccionada) {
            this.openCreateModalWithHistoria();
        }
    }

    openCreateModal() {
        if (!this.clienteSeleccionado) {
            // Mostrar modal de selección de historia clínica
            this.loadAllHistoriasForSelection();
        } else {
            // Si hay cliente seleccionado, mostrar sus historias
            this.loadHistoriasDisponibles();
            // Cambiar al tab de historias disponibles
            document.getElementById('historias-disponibles-tab').click();
        }
    }

    async loadAllHistoriasForSelection() {
        try {
            const historias = await this.api.get('/api/historias-clinicas');
            
            document.getElementById('historias-selection-container').innerHTML = 
                this.view.renderHistoriasDisponibles(historias);
            
            // Attach listeners para selección
            document.getElementById('historias-selection-container').querySelectorAll('.select-historia-btn').forEach(button => {
                button.addEventListener('click', (e) => {
                    const historiaId = e.target.closest('button').dataset.historiaId;
                    const historia = historias.find(h => h.id === historiaId);
                    this.historiaSeleccionada = historia;
                    this.historiaSelectModal.hide();
                    this.openCreateModalWithHistoria();
                });
            });

            this.historiaSelectModal.show();
        } catch (error) {
            toastr.error(`Error al cargar historias: ${error.message}`);
        }
    }

    openCreateModalWithHistoria() {
        if (!this.historiaSeleccionada) {
            toastr.warning('Por favor seleccione una historia clínica primero.');
            return;
        }

        // Limpiar formulario
        document.getElementById('orden-form').reset();
        document.getElementById('orden-id').value = '';
        document.getElementById('orden-historia-id').value = this.historiaSeleccionada.id;
        
        // Establecer fecha actual
        document.getElementById('orden-fecha-solicitud').value = new Date().toISOString().split('T')[0];
        
        // Actualizar título y contenido del modal
        document.getElementById('ordenModalLabel').textContent = 'Nueva Orden de Examen';
        document.getElementById('modal-historia-info').innerHTML = `
            <strong>Fecha:</strong> ${new Date(this.historiaSeleccionada.fecha).toLocaleDateString()}<br>
            <strong>Mascota:</strong> ${this.historiaSeleccionada.mascota_nombre}<br>
            <strong>Dueño:</strong> ${this.historiaSeleccionada.cliente_nombre} ${this.historiaSeleccionada.cliente_apellido}<br>
            <strong>Motivo:</strong> ${this.historiaSeleccionada.motivo_consulta || 'No especificado'}<br>
            <strong>Diagnóstico:</strong> ${this.historiaSeleccionada.diagnostico || 'No especificado'}
        `;

        // Ocultar campos condicionales
        document.getElementById('fecha-realizacion-field').style.display = 'none';
        document.getElementById('resultados-field').style.display = 'none';

        this.ordenModal.show();
        
        // Initialize MDB components
        setTimeout(() => {
            document.querySelectorAll('#orden-modal [data-mdb-input-init]').forEach(element => {
                new mdb.Input(element).init();
            });
        }, 100);
    }

    async openEditModal(ordenId) {
        try {
            const orden = this.todasLasOrdenes.find(o => o.id === ordenId);
            if (!orden) {
                toastr.error('Orden de examen no encontrada.');
                return;
            }

            // Obtener detalles de la historia clínica asociada
            let historiaInfo = 'Información no disponible';
            if (orden.historiaClinicaId) {
                try {
                    const historia = await this.api.get(`/api/historias-clinicas/${orden.historiaClinicaId}`);
                    // Necesitaríamos un endpoint que devuelva la historia con detalles
                    historiaInfo = `
                        <strong>Historia ID:</strong> ${orden.historiaClinicaId}<br>
                        <strong>Mascota:</strong> ${orden.mascota_nombre}<br>
                        <strong>Dueño:</strong> ${orden.cliente_nombre} ${orden.cliente_apellido}
                    `;
                } catch (error) {
                    console.warn('No se pudo cargar información de la historia clínica');
                }
            } else {
                historiaInfo = `
                    <strong>Mascota:</strong> ${orden.mascota_nombre}<br>
                    <strong>Dueño:</strong> ${orden.cliente_nombre} ${orden.cliente_apellido}
                `;
            }

            // Llenar el formulario
            document.getElementById('orden-id').value = orden.id;
            document.getElementById('orden-historia-id').value = orden.historiaClinicaId || '';
            document.getElementById('orden-tipo-examen').value = orden.tipoExamen;
            document.getElementById('orden-fecha-solicitud').value = orden.fecha_solicitud;
            document.getElementById('orden-estado').value = orden.estado;
            document.getElementById('orden-fecha-realizacion').value = orden.fecha_realizacion || '';
            document.getElementById('orden-observaciones').value = orden.observaciones || '';
            document.getElementById('orden-resultados').value = orden.resultados || '';

            // Actualizar título y contenido del modal
            document.getElementById('ordenModalLabel').textContent = 'Editar Orden de Examen';
            document.getElementById('modal-historia-info').innerHTML = historiaInfo;

            // Mostrar/ocultar campos según estado
            if (orden.estado === 'completado') {
                document.getElementById('fecha-realizacion-field').style.display = 'block';
                document.getElementById('resultados-field').style.display = 'block';
            }

            this.ordenModal.show();
            
            // Initialize MDB components
            setTimeout(() => {
                document.querySelectorAll('#orden-modal [data-mdb-input-init]').forEach(element => {
                    new mdb.Input(element).init();
                });
            }, 100);
        } catch (error) {
            toastr.error(`Error al cargar orden: ${error.message}`);
        }
    }

    async viewOrden(ordenId) {
        await this.openEditModal(ordenId);
        
        // Hacer campos de solo lectura
        const form = document.getElementById('orden-form');
        const inputs = form.querySelectorAll('input, textarea, select');
        inputs.forEach(input => input.readOnly = true);
        
        // Cambiar título
        document.getElementById('ordenModalLabel').textContent = 'Ver Orden de Examen';
        
        // Ocultar botón de guardar
        const saveBtn = document.querySelector('#orden-modal .btn-primary');
        saveBtn.style.display = 'none';
    }

    async handleSubmitOrden(e) {
        e.preventDefault();
        
        const ordenId = document.getElementById('orden-id').value;
        const historiaClinicaId = document.getElementById('orden-historia-id').value;
        const tipoExamen = document.getElementById('orden-tipo-examen').value;
        const fecha_solicitud = document.getElementById('orden-fecha-solicitud').value;
        const estado = document.getElementById('orden-estado').value;
        const fecha_realizacion = document.getElementById('orden-fecha-realizacion').value;
        const observaciones = document.getElementById('orden-observaciones').value;
        const resultados = document.getElementById('orden-resultados').value;

        const data = {
            historiaClinicaId,
            tipoExamen,
            fecha_solicitud,
            estado,
            fecha_realizacion: fecha_realizacion || null,
            observaciones,
            resultados
        };

        try {
            if (ordenId) {
                // Modo edición
                await this.api.put(`/api/ordenes-examen/${ordenId}`, data);
                toastr.success('Orden de examen actualizada con éxito.');
            } else {
                // Modo crear
                await this.api.post('/api/ordenes-examen', data);
                toastr.success('Orden de examen creada con éxito.');
            }
            
            this.ordenModal.hide();
            this.loadTodasLasOrdenes();
            
            // Limpiar selección
            this.historiaSeleccionada = null;
        } catch (error) {
            toastr.error(`Error: ${error.message}`);
        }
    }

    async deleteOrden(ordenId) {
        if (!confirm('¿Está seguro de que desea eliminar esta orden de examen? Esta acción no se puede deshacer.')) {
            return;
        }

        try {
            await this.api.delete(`/api/ordenes-examen/${ordenId}`);
            toastr.success('Orden de examen eliminada con éxito.');
            this.loadTodasLasOrdenes();
        } catch (error) {
            toastr.error(`Error al eliminar orden: ${error.message}`);
        }
    }

    resetClientSelection() {
        this.clienteSeleccionado = null;
        this.historiaSeleccionada = null;
        
        document.getElementById('client-info-card').style.display = 'none';
        document.getElementById('historias-disponibles-tab').disabled = true;
        
        // Limpiar contenedor de historias disponibles
        document.getElementById('historias-disponibles-container').innerHTML = 
            '<p class="text-center text-muted mt-3">Busque un cliente para ver sus historias clínicas disponibles.</p>';
    }
}