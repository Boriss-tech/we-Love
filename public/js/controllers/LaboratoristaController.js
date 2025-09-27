class LaboratoristaController {
    constructor(view, apiService) {
        this.view = view;
        this.api = apiService;
        this.container = document.getElementById('page-content');
        this.allExams = [];
    }

    init() {
        this.container.innerHTML = this.view.render();
        this.cacheDOMElements();
        this.attachEventListeners();
        this.loadExamOrders();
    }

    cacheDOMElements() {
        this.examListContainer = document.getElementById('exam-orders-list');
        this.filterCheckbox = document.getElementById('filter-pending-exams');
        this.uploadModal = document.getElementById('upload-results-modal');
        this.uploadForm = document.getElementById('upload-results-form');
    }

    attachEventListeners() {
        this.filterCheckbox.addEventListener('change', () => this.renderExamList());
        this.uploadModal.querySelector('.close-button').addEventListener('click', () => this.toggleModal(false));
        this.uploadForm.addEventListener('submit', this.handleResultsSubmit.bind(this));
    }

    async loadExamOrders() {
        try {
            this.examListContainer.innerHTML = 'Cargando órdenes...';
            this.allExams = await this.api.get('/api/ordenes-examen');
            this.renderExamList();
        } catch (error) {
            this.examListContainer.innerHTML = `<p class="error-message">${error.message}</p>`;
        }
    }

    renderExamList() {
        const showPendingOnly = this.filterCheckbox.checked;
        const examsToRender = showPendingOnly ? this.allExams.filter(exam => exam.estado === 'pendiente') : this.allExams;

        if (examsToRender.length === 0) {
            this.examListContainer.innerHTML = '<p>No hay órdenes de examen para mostrar.</p>';
            return;
        }

        this.examListContainer.innerHTML = examsToRender.map(exam => `
            <div class="exam-item" data-status="${exam.estado}">
                <p><strong>Mascota:</strong> ${exam.mascota_nombre}</p>
                <p><strong>Examen:</strong> ${exam.tipoExamen}</p>
                <p><strong>Fecha:</strong> ${new Date(exam.fecha_solicitud).toLocaleDateDateString()}</p>
                <p><strong>Estado:</strong> ${exam.estado}</p>
                <button class="upload-btn" data-exam-id="${exam.id}" ${exam.estado === 'completado' ? 'disabled' : ''}>Cargar Resultados</button>
            </div>
        `).join('');

        this.examListContainer.querySelectorAll('.upload-btn').forEach(btn => {
            btn.addEventListener('click', () => this.openUploadModal(btn.dataset.examId));
        });
    }

    openUploadModal(examId) {
        const exam = this.allExams.find(e => e.id === examId);
        if (!exam) return;

        document.getElementById('exam-order-id').value = exam.id;
        document.getElementById('exam-order-details').innerHTML = 
            `<p><strong>Mascota:</strong> ${exam.mascota_nombre}</p>
             <p><strong>Examen:</strong> ${exam.tipoExamen}</p>`;
        document.getElementById('exam-results-textarea').value = '';
        this.toggleModal(true);
    }

    async handleResultsSubmit(e) {
        e.preventDefault();
        const examId = document.getElementById('exam-order-id').value;
        const results = document.getElementById('exam-results-textarea').value;

        try {
            // Asumo que la API para actualizar es PUT /api/ordenes-examen/:id/resultados
            await this.api.put(`/api/ordenes-examen/${examId}/resultados`, { resultados });
            alert('Resultados guardados con éxito.');
            this.toggleModal(false);
            this.loadExamOrders(); // Recargar la lista
        } catch (error) {
            alert(error.message);
        }
    }

    toggleModal(show) {
        this.uploadModal.classList.toggle('visible', show);
    }
}
