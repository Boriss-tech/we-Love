class MascotasController {
    constructor(view, apiService) {
        this.view = view;
        this.apiService = apiService;
        this.contentContainer = document.getElementById('page-content');
        this.pets = [];
        this.clients = [];
        this.dataTable = null;
    }

    async init() {
        console.log('Inicializando MascotasController...');
        try {
            this.contentContainer.innerHTML = this.view.render();
            await this.loadData();
            this.attachEventListeners();
            this.initializeMDBComponents();
        } catch (error) {
            console.error('Error al inicializar MascotasController:', error);
            this.showError('Error al cargar la gestión de mascotas');
        }
    }

    async loadData() {
        try {
            // Cargar mascotas y clientes
            const [petsResponse, clientsResponse] = await Promise.all([
                this.apiService.request('/api/mascotas', 'GET'),
                this.apiService.request('/api/clientes', 'GET')
            ]);

            this.pets = petsResponse.data || [];
            this.clients = clientsResponse.data || [];
            
            console.log('Mascotas cargadas:', this.pets);
            console.log('Clientes cargados:', this.clients);
            
            this.renderPetList();
        } catch (error) {
            console.error('Error al cargar datos:', error);
            this.showError('Error al cargar los datos de mascotas y clientes');
        }
    }

    renderPetList() {
        const petListContainer = document.getElementById('pet-list-container');
        if (petListContainer) {
            petListContainer.innerHTML = this.view.renderPetList(this.pets, this.clients);
            this.initializeDataTable();
        }
    }

    initializeDataTable() {
        console.log('Iniciando inicialización de DataTable para mascotas...');
        
        // Destruir DataTable existente si existe
        if (this.dataTable) {
            try {
                this.dataTable.destroy();
                this.dataTable = null;
            } catch (error) {
                console.warn('Error al destruir DataTable anterior:', error);
            }
        }

        // Verificar que los elementos necesarios estén disponibles
        const tableElement = document.getElementById('petsTable');
        if (!tableElement) {
            console.warn('Elemento tabla no encontrado, reintentando...');
            setTimeout(() => this.initializeDataTable(), 500);
            return;
        }

        console.log('Elemento tabla encontrado');

        // Verificar que jQuery y DataTables estén disponibles
        if (typeof $ === 'undefined') {
            console.error('jQuery no está disponible');
            return;
        }

        if (typeof $.fn.dataTable === 'undefined') {
            console.error('DataTables no está disponible');
            return;
        }

        console.log('Inicializando DataTable con jQuery...');
        
        try {
            // Inicializar DataTables
            this.dataTable = $('#petsTable').DataTable({
                language: {
                    url: 'https://cdn.datatables.net/plug-ins/1.13.7/i18n/es-ES.json'
                },
                responsive: true,
                pageLength: 10,
                lengthMenu: [[10, 25, 50, -1], [10, 25, 50, "Todos"]],
                order: [[0, 'asc']], // Ordenar por nombre por defecto
                columnDefs: [
                    { 
                        targets: 'no-sort', 
                        orderable: false,
                        searchable: false
                    }
                ],
                dom: 'Bfrtip',
                buttons: []
            });

            console.log('DataTable inicializado exitosamente para mascotas');
        } catch (error) {
            console.error('Error al inicializar DataTable:', error);
            // Reintentar después de un tiempo
            setTimeout(() => this.initializeDataTable(), 1000);
        }
    }

    attachEventListeners() {
        // Botón añadir nueva mascota
        const addPetBtn = document.getElementById('add-new-pet-btn');
        if (addPetBtn) {
            addPetBtn.addEventListener('click', () => this.showPetModal());
        }

        // Event delegation para botones de la tabla
        const petListContainer = document.getElementById('pet-list-container');
        if (petListContainer) {
            petListContainer.addEventListener('click', (e) => {
                if (e.target.closest('.edit-pet-btn')) {
                    const petId = e.target.closest('.edit-pet-btn').dataset.petId;
                    this.editPet(petId);
                } else if (e.target.closest('.delete-pet-btn')) {
                    const petId = e.target.closest('.delete-pet-btn').dataset.petId;
                    this.deletePet(petId);
                }
            });
        }

        // Formulario de mascota
        const petForm = document.getElementById('pet-form');
        if (petForm) {
            petForm.addEventListener('submit', (e) => this.handlePetFormSubmit(e));
        }

        // Event listener seguro para el select de propietario
        const clientSelect = document.getElementById('pet-cliente-id');
        if (clientSelect) {
            clientSelect.addEventListener('change', (e) => {
                console.log('Propietario cambiado a:', e.target.value);
                console.log('Texto seleccionado:', e.target.selectedOptions[0]?.text);
            });
        }
    }

    initializeMDBComponents() {
        setTimeout(() => {
            // Inicializar inputs
            document.querySelectorAll('[data-mdb-input-init]').forEach(input => {
                if (typeof mdb !== 'undefined' && mdb.Input) {
                    new mdb.Input(input);
                }
            });

            // Inicializar botones
            document.querySelectorAll('[data-mdb-button-init]').forEach(button => {
                if (typeof mdb !== 'undefined' && mdb.Button) {
                    new mdb.Button(button);
                }
            });
        }, 200);
    }

    initializeMDBInputsInModal() {
        if (typeof mdb !== 'undefined' && mdb.Input) {
            // Inicializar/actualizar todos los form-outline dentro del modal
            const modal = document.getElementById('pet-modal');
            const formOutlines = modal.querySelectorAll('.form-outline');
            
            formOutlines.forEach(formOutline => {
                const input = formOutline.querySelector('input, select, textarea');
                if (input) {
                    try {
                        // Crear nueva instancia de MDB Input
                        const mdbInput = new mdb.Input(formOutline);
                        // Forzar la actualización del label
                        mdbInput.update();
                    } catch (error) {
                        console.warn('Error inicializando input MDB:', error);
                    }
                }
            });
        }
    }

    showPetModal(pet = null) {
        const modal = document.getElementById('pet-modal');
        const modalTitle = document.getElementById('petModalLabel');
        const form = document.getElementById('pet-form');
        
        // Cargar clientes en el select
        this.loadClientsInSelect();

        if (pet) {
            // Editar mascota existente
            modalTitle.textContent = 'Editar Mascota';
            this.populatePetForm(pet);
        } else {
            // Nueva mascota
            modalTitle.textContent = 'Nueva Mascota';
            form.reset();
            document.getElementById('pet-id').value = '';
        }

        // Mostrar modal
        if (typeof mdb !== 'undefined' && mdb.Modal) {
            const mdbModal = new mdb.Modal(modal);
            mdbModal.show();
        }
        
        // Inicializar componentes MDB después de mostrar el modal y cargar datos
        setTimeout(() => {
            this.initializeMDBInputsInModal();
        }, 300);
    }

    loadClientsInSelect() {
        const clientSelect = document.getElementById('pet-cliente-id');
        if (clientSelect) {
            clientSelect.innerHTML = '<option value="">Seleccione el propietario</option>';
            this.clients.forEach(client => {
                clientSelect.innerHTML += `<option value="${client.id}">${client.nombre} ${client.apellido} - ${client.cedula}</option>`;
            });
        }
    }

    populatePetForm(pet) {
        console.log('populatePetForm llamado con:', pet);
        
        // Llenar campos básicos
        document.getElementById('pet-id').value = pet.id;
        document.getElementById('pet-nombre').value = pet.nombre || '';
        document.getElementById('pet-raza').value = pet.raza || '';
        document.getElementById('pet-peso').value = pet.peso || '';
        document.getElementById('pet-observaciones').value = pet.observaciones || '';
        
        // Manejar fecha de nacimiento con formato correcto
        const fechaNacimiento = pet.fecha_nacimiento;
        console.log('Fecha de nacimiento recibida:', fechaNacimiento);
        if (fechaNacimiento) {
            // Convertir fecha a formato YYYY-MM-DD para input type="date"
            const fecha = new Date(fechaNacimiento);
            const fechaFormateada = fecha.toISOString().split('T')[0];
            document.getElementById('pet-fecha-nacimiento').value = fechaFormateada;
            console.log('Fecha formateada para input:', fechaFormateada);
        } else {
            document.getElementById('pet-fecha-nacimiento').value = '';
        }
        
        // Seleccionar especie
        const especieSelect = document.getElementById('pet-especie');
        if (pet.especie) {
            especieSelect.value = pet.especie;
            console.log('Especie seleccionada:', pet.especie);
        }
        
        // Seleccionar sexo/género
        const sexoSelect = document.getElementById('pet-sexo');
        if (pet.genero) {
            sexoSelect.value = pet.genero;
            console.log('Género seleccionado:', pet.genero);
        }
        
        console.log('Cliente ID de la mascota:', pet.clienteId);
        console.log('Clientes disponibles:', this.clients.map(c => ({ id: c.id, nombre: `${c.nombre} ${c.apellido}` })));
        
        // Seleccionar cliente con delay para asegurar que las opciones estén cargadas
        setTimeout(() => {
            const clientSelect = document.getElementById('pet-cliente-id');
            if (pet.clienteId) {
                // Establecer el valor directamente
                clientSelect.value = pet.clienteId;
                console.log('Cliente seleccionado:', clientSelect.value);
                console.log('Texto de opción seleccionada:', clientSelect.selectedOptions[0]?.text);
            }
        }, 200);
    }

    async handlePetFormSubmit(e) {
        e.preventDefault();

        const formData = this.getPetFormData();
        const petId = document.getElementById('pet-id').value;

        console.log('--- ENVIANDO DATOS AL SERVIDOR ---');
        console.log('Pet ID:', petId);
        console.log('Método:', petId ? 'PUT (actualizar)' : 'POST (crear)');
        console.log('URL:', petId ? `/api/mascotas/${petId}` : '/api/mascotas');

        try {
            let response;
            if (petId) {
                // Actualizar mascota existente
                response = await this.apiService.request(`/api/mascotas/${petId}`, 'PUT', formData);
            } else {
                // Crear nueva mascota
                response = await this.apiService.request('/api/mascotas', 'POST', formData);
            }

            console.log('--- RESPUESTA DEL SERVIDOR ---');
            console.log('Response completa:', response);

            if (response.success) {
                this.showSuccess(petId ? 'Mascota actualizada correctamente' : 'Mascota creada correctamente');
                this.hideModal();
                await this.loadData(); // Recargar datos
            } else {
                console.error('Error en respuesta del servidor:', response);
                this.showError(response.message || 'Error al guardar la mascota');
            }
        } catch (error) {
            console.error('Error al guardar mascota:', error);
            this.showError('Error al guardar la mascota');
        }
    }

    getPetFormData() {
        const formData = {
            nombre: document.getElementById('pet-nombre').value.trim(),
            especie: document.getElementById('pet-especie').value,
            raza: document.getElementById('pet-raza').value.trim(),
            edad: this.calculateAgeFromDate(document.getElementById('pet-fecha-nacimiento').value),
            fecha_nacimiento: document.getElementById('pet-fecha-nacimiento').value || null,
            genero: document.getElementById('pet-sexo').value, // El backend espera 'genero' no 'sexo'
            peso: document.getElementById('pet-peso').value ? parseFloat(document.getElementById('pet-peso').value) : null,
            clienteId: document.getElementById('pet-cliente-id').value, // El backend espera 'clienteId' no 'cliente_id'
            color: null, // Campo opcional que el backend espera
        };
        
        console.log('--- DATOS DE FORMULARIO RECOLECTADOS ---');
        console.log('clienteId desde select:', document.getElementById('pet-cliente-id').value);
        console.log('Datos completos a enviar:', formData);
        
        return formData;
    }

    calculateAgeFromDate(birthDate) {
        if (!birthDate) return null;
        const birth = new Date(birthDate);
        const today = new Date();
        const diffTime = Math.abs(today - birth);
        const diffYears = Math.floor(diffTime / (1000 * 60 * 60 * 24 * 365));
        return diffYears;
    }

    editPet(petId) {
        const pet = this.pets.find(p => p.id === petId);
        if (pet) {
            this.showPetModal(pet);
        } else {
            this.showError('No se pudo encontrar la mascota para editar');
        }
    }

    async deletePet(petId) {
        const pet = this.pets.find(p => p.id === petId);
        if (!pet) {
            this.showError('No se pudo encontrar la mascota para eliminar');
            return;
        }

        if (confirm(`¿Está seguro de que desea eliminar a ${pet.nombre}?`)) {
            try {
                const response = await this.apiService.request(`/api/mascotas/${petId}`, 'DELETE');
                
                if (response.success) {
                    this.showSuccess('Mascota eliminada correctamente');
                    await this.loadData(); // Recargar datos
                } else {
                    this.showError(response.message || 'Error al eliminar la mascota');
                }
            } catch (error) {
                console.error('Error al eliminar mascota:', error);
                this.showError('Error al eliminar la mascota');
            }
        }
    }

    hideModal() {
        const modal = document.getElementById('pet-modal');
        if (typeof mdb !== 'undefined' && mdb.Modal) {
            const mdbModal = mdb.Modal.getInstance(modal);
            if (mdbModal) {
                mdbModal.hide();
            }
        }
    }

    showSuccess(message) {
        console.log('Éxito:', message);
        notificationService.success(message);
    }

    showError(message) {
        console.error('Error:', message);
        notificationService.error(message);
    }
}