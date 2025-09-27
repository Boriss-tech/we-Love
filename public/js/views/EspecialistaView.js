class EspecialistaView {
    render() {
        return `
            <h2>Panel del Especialista</h2>
            <div class="especialista-container">
                <div class="column">
                    <h4>Buscar Mascota</h4>
                    <form id="pet-search-form">
                        <input type="text" id="pet-search-input" placeholder="Buscar por nombre o ID de mascota" required>
                        <button type="submit">Buscar</button>
                    </form>
                    <div id="pet-search-results"></div>
                    
                    <div id="pet-details" class="hidden">
                        <h4>Detalles de la Mascota</h4>
                        <div id="pet-info"></div>
                    </div>
                </div>
                <div class="column wide">
                    <h4>Historia Clínica</h4>
                    <div id="clinical-history-content"></div>
                    <div id="new-entry-forms" class="hidden">
                        <hr>
                        <!-- Formulario para Nueva Consulta -->
                        <h5>Nueva Consulta</h5>
                        <form id="new-consultation-form">
                            <textarea id="motivo_consulta" placeholder="Motivo de la consulta"></textarea>
                            <textarea id="diagnostico" placeholder="Diagnóstico"></textarea>
                            <textarea id="tratamiento" placeholder="Tratamiento"></textarea>
                            <textarea id="observaciones" placeholder="Observaciones"></textarea>
                            <button type="submit">Guardar Consulta</button>
                        </form>
                        <hr>
                        <!-- Formulario para Orden de Examen -->
                        <h5>Solicitar Examen</h5>
                        <form id="new-exam-form">
                            <input type="text" id="tipoExamen" placeholder="Tipo de examen" required>
                            <textarea id="exam-observaciones" placeholder="Observaciones del examen"></textarea>
                            <button type="submit">Solicitar Examen</button>
                        </form>
                    </div>
                </div>
            </div>
        `;
    }
}
