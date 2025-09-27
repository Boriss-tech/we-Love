class MascotasView {
    render() {
        return `
            <div class="container-fluid">
                <h2 class="mb-4">Gestión de Mascotas</h2>

                <!-- Barra de Herramientas -->
                <div class="card mb-4">
                    <div class="card-body d-flex justify-content-end">
                        <button data-mdb-button-init data-mdb-ripple-init type="button" class="btn btn-primary" id="add-new-pet-btn">
                            <i class="fas fa-plus me-2"></i>Añadir Nueva Mascota
                        </button>
                    </div>
                </div>

                <!-- Tabla de Mascotas -->
                <div class="card">
                    <div class="card-body">
                        <div id="pet-list-container" class="table-responsive"></div>
                    </div>
                </div>
            </div>

            <!-- Modal para Crear/Editar Mascota -->
            <div class="modal fade" id="pet-modal" tabindex="-1" aria-labelledby="petModalLabel" aria-hidden="true">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="petModalLabel">Datos de la Mascota</h5>
                            <button type="button" class="btn-close" data-mdb-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <form id="pet-form">
                                <input type="hidden" id="pet-id">
                                <div class="row">
                                    <div class="col-md-6 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <input type="text" id="pet-nombre" class="form-control" required />
                                            <label class="form-label" for="pet-nombre">Nombre</label>
                                        </div>
                                    </div>
                                    <div class="col-md-6 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <select id="pet-especie" class="form-control" required>
                                                <option value="">Seleccione una especie</option>
                                                <option value="perro">Perro</option>
                                                <option value="gato">Gato</option>
                                                <option value="ave">Ave</option>
                                                <option value="conejo">Conejo</option>
                                                <option value="hamster">Hamster</option>
                                                <option value="otro">Otro</option>
                                            </select>
                                            <label class="form-label" for="pet-especie">Especie</label>
                                        </div>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="col-md-6 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <input type="text" id="pet-raza" class="form-control" />
                                            <label class="form-label" for="pet-raza">Raza</label>
                                        </div>
                                    </div>
                                    <div class="col-md-6 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <input type="date" id="pet-fecha-nacimiento" class="form-control" />
                                            <label class="form-label" for="pet-fecha-nacimiento">Fecha de Nacimiento</label>
                                        </div>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="col-md-6 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <select id="pet-sexo" class="form-control">
                                                <option value="">Seleccione el sexo</option>
                                                <option value="macho">Macho</option>
                                                <option value="hembra">Hembra</option>
                                            </select>
                                            <label class="form-label" for="pet-sexo">Sexo</label>
                                        </div>
                                    </div>
                                    <div class="col-md-6 mb-4">
                                        <div data-mdb-input-init class="form-outline">
                                            <input type="number" step="0.1" id="pet-peso" class="form-control" />
                                            <label class="form-label" for="pet-peso">Peso (kg)</label>
                                        </div>
                                    </div>
                                </div>
                                <div class="mb-4">
                                    <div data-mdb-input-init class="form-outline">
                                        <select id="pet-cliente-id" class="form-control" required>
                                            <option value="">Seleccione el propietario</option>
                                        </select>
                                        <label class="form-label" for="pet-cliente-id">Propietario</label>
                                    </div>
                                </div>
                                <div data-mdb-input-init class="form-outline mb-4">
                                    <textarea id="pet-observaciones" class="form-control" rows="3"></textarea>
                                    <label class="form-label" for="pet-observaciones">Observaciones</label>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-mdb-dismiss="modal">Cerrar</button>
                            <button type="submit" form="pet-form" class="btn btn-primary">Guardar</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderPetList(pets = [], clients = []) {
        if (pets.length === 0) {
            return '<p class="text-center text-muted mt-3">No se encontraron mascotas registradas.</p>';
        }

        // Crear un mapa de clientes para búsqueda rápida
        const clientMap = {};
        clients.forEach(client => {
            clientMap[client.id] = `${client.nombre} ${client.apellido}`;
        });

        const petRows = pets.map(pet => {
            const edad = pet.edad || 'N/A';
            const propietario = pet.cliente_nombre && pet.cliente_apellido ? `${pet.cliente_nombre} ${pet.cliente_apellido}` : clientMap[pet.clienteId] || 'Sin propietario';
            
            return `
                <tr>
                    <td>
                        <div class="d-flex align-items-center">
                            <div class="ms-3">
                                <p class="fw-bold mb-1">${pet.nombre}</p>
                                <p class="text-muted mb-0">${pet.especie} - ${pet.raza || 'Sin raza'}</p>
                            </div>
                        </div>
                    </td>
                    <td>${propietario}</td>
                    <td>${edad}</td>
                    <td>${pet.genero || 'N/A'}</td>
                    <td>${pet.peso ? pet.peso + ' kg' : 'N/A'}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary me-2 edit-pet-btn" data-pet-id='${pet.id}'>
                            <i class="fas fa-edit me-1"></i>Editar
                        </button>
                        <button class="btn btn-sm btn-outline-danger delete-pet-btn" data-pet-id='${pet.id}'>
                            <i class="fas fa-trash me-1"></i>Eliminar
                        </button>
                    </td>
                </tr>
            `;
        }).join('');

        return `
            <div class="table-responsive">
                <table id="petsTable" class="table align-middle mb-0 bg-white table-striped table-hover">
                    <thead class="bg-light">
                        <tr>
                            <th>Nombre / Especie</th>
                            <th>Propietario</th>
                            <th>Edad</th>
                            <th>Sexo</th>
                            <th>Peso</th>
                            <th class="no-sort">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${petRows}
                    </tbody>
                </table>
            </div>
        `;
    }

    calculateAge(birthDate) {
        const birth = new Date(birthDate);
        const today = new Date();
        const diffTime = Math.abs(today - birth);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays < 30) {
            return `${diffDays} días`;
        } else if (diffDays < 365) {
            const months = Math.floor(diffDays / 30);
            return `${months} ${months === 1 ? 'mes' : 'meses'}`;
        } else {
            const years = Math.floor(diffDays / 365);
            const remainingMonths = Math.floor((diffDays % 365) / 30);
            return `${years} ${years === 1 ? 'año' : 'años'}${remainingMonths > 0 ? ` y ${remainingMonths} ${remainingMonths === 1 ? 'mes' : 'meses'}` : ''}`;
        }
    }
}