class EspecialistaController {
    constructor(view, apiService) {
        this.view = view;
        this.api = apiService;
        this.container = document.getElementById('page-content');
        this.selectedPet = null;
    }

    init() {
        this.container.innerHTML = this.view.render();
        this.cacheDOMElements();
        this.attachEventListeners();
    }

    cacheDOMElements() {
        this.petSearchForm = document.getElementById('pet-search-form');
        this.petSearchResults = document.getElementById('pet-search-results');
        this.petDetails = document.getElementById('pet-details');
        this.petInfo = document.getElementById('pet-info');
        this.clinicalHistoryContent = document.getElementById('clinical-history-content');
        this.newEntryForms = document.getElementById('new-entry-forms');
        this.newConsultationForm = document.getElementById('new-consultation-form');
        this.newExamForm = document.getElementById('new-exam-form');
    }

    attachEventListeners() {
        this.petSearchForm.addEventListener('submit', this.handlePetSearch.bind(this));
        this.newConsultationForm.addEventListener('submit', this.handleNewConsultation.bind(this));
        this.newExamForm.addEventListener('submit', this.handleNewExam.bind(this));
    }

    async handlePetSearch(e) {
        e.preventDefault();
        const searchTerm = document.getElementById('pet-search-input').value.toLowerCase();
        this.petSearchResults.innerHTML = 'Buscando...';

        try {
            const allPets = await this.api.get('/api/mascotas');
            const filteredPets = allPets.filter(pet => 
                pet.nombre.toLowerCase().includes(searchTerm) || 
                pet.id.toLowerCase().includes(searchTerm)
            );

            this.renderPetSearchResults(filteredPets);
        } catch (error) {
            this.petSearchResults.innerHTML = `<p class="error-message">${error.message}</p>`;
        }
    }

    renderPetSearchResults(pets) {
        if (pets.length === 0) {
            this.petSearchResults.innerHTML = '<p>No se encontraron mascotas.</p>';
            return;
        }
        this.petSearchResults.innerHTML = pets.map(pet => 
            `<div class="result-item" data-pet-id="${pet.id}">
                <strong>${pet.nombre}</strong> (Dueño: ${pet.cliente_nombre} ${pet.cliente_apellido})
            </div>`
        ).join('');

        this.petSearchResults.querySelectorAll('.result-item').forEach(item => {
            item.addEventListener('click', () => this.selectPet(item.dataset.petId));
        });
    }

    async selectPet(petId) {
        try {
            this.selectedPet = await this.api.get(`/api/mascotas/${petId}`); // Asumo que este endpoint existe
            this.petInfo.innerHTML = `<p><strong>Nombre:</strong> ${this.selectedPet.nombre}</p><p><strong>Especie:</strong> ${this.selectedPet.especie}</p><p><strong>Raza:</strong> ${this.selectedPet.raza}</p>`;
            this.petDetails.classList.remove('hidden');
            this.newEntryForms.classList.remove('hidden');
            this.loadClinicalHistory(petId);
        } catch (error) {
            alert('No se pudo cargar la información de la mascota.');
        }
    }

    async loadClinicalHistory(petId) {
        this.clinicalHistoryContent.innerHTML = 'Cargando historial...';
        try {
            const history = await this.api.get(`/api/historias-clinicas/mascota/${petId}`);
            if (history.length === 0) {
                this.clinicalHistoryContent.innerHTML = '<p>No hay entradas en la historia clínica.</p>';
                return;
            }
            this.clinicalHistoryContent.innerHTML = history.map(entry => 
                `<div class="history-item">
                    <p><strong>Fecha:</strong> ${new Date(entry.fecha).toLocaleDateString()}</p>
                    <p><strong>Motivo:</strong> ${entry.motivo_consulta || 'N/A'}</p>
                    <p><strong>Diagnóstico:</strong> ${entry.diagnostico || 'N/A'}</p>
                    <p><strong>Tratamiento:</strong> ${entry.tratamiento || 'N/A'}</p>
                </div>`
            ).join('');
        } catch (error) {
            this.clinicalHistoryContent.innerHTML = `<p class="error-message">${error.message}</p>`;
        }
    }

    async handleNewConsultation(e) {
        e.preventDefault();
        if (!this.selectedPet) { alert('Seleccione una mascota primero.'); return; }

        const data = {
            mascotaId: this.selectedPet.id,
            motivo_consulta: document.getElementById('motivo_consulta').value,
            diagnostico: document.getElementById('diagnostico').value,
            tratamiento: document.getElementById('tratamiento').value,
            observaciones: document.getElementById('observaciones').value,
        };

        try {
            await this.api.post('/api/historias-clinicas', data);
            alert('Consulta guardada con éxito.');
            this.newConsultationForm.reset();
            this.loadClinicalHistory(this.selectedPet.id);
        } catch (error) {
            alert(error.message);
        }
    }

    async handleNewExam(e) {
        e.preventDefault();
        if (!this.selectedPet) { alert('Seleccione una mascota primero.'); return; }

        const data = {
            mascotaId: this.selectedPet.id,
            tipoExamen: document.getElementById('tipoExamen').value,
            observaciones: document.getElementById('exam-observaciones').value,
        };

        try {
            await this.api.post('/api/ordenes-examen', data);
            alert('Orden de examen solicitada con éxito.');
            this.newExamForm.reset();
            this.loadClinicalHistory(this.selectedPet.id); // Recarga para ver la entrada automática
        } catch (error) {
            alert(error.message);
        }
    }
}
