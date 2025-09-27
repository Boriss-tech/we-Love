class LaboratoristaView {
    render() {
        return `
            <h2>Panel de Laboratorio</h2>
            <div class="lab-container">
                <div class="lab-controls">
                    <h4>Órdenes de Examen</h4>
                    <label><input type="checkbox" id="filter-pending-exams"> Mostrar solo pendientes</label>
                </div>
                <div id="exam-orders-list" class="exam-orders-list"></div>
            </div>

            <!-- Modal para subir resultados -->
            <div id="upload-results-modal" class="modal">
                <div class="modal-content">
                    <span class="close-button">&times;</span>
                    <h3>Cargar Resultados de Examen</h3>
                    <form id="upload-results-form">
                        <input type="hidden" id="exam-order-id">
                        <div id="exam-order-details"></div>
                        <textarea id="exam-results-textarea" placeholder="Ingrese los resultados del examen aquí..." required></textarea>
                        <button type="submit">Guardar Resultados</button>
                    </form>
                </div>
            </div>
        `;
    }
}
