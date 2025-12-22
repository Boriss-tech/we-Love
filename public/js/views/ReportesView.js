const ReportesView = {
    render() {
        return `
            <div class="container-fluid py-4">
                <div class="row mb-4">
                    <div class="col-12">
                        <h2 class="mb-3">
                            <i class="fas fa-chart-line me-2"></i>Reportes y Estadísticas
                        </h2>
                    </div>
                </div>

                <!-- Tabs de Navegación -->
                <ul class="nav nav-tabs mb-4" id="reportesTabs" role="tablist">
                    <li class="nav-item" role="presentation">
                        <button class="nav-link active" id="dashboard-tab" data-bs-toggle="tab" 
                                data-bs-target="#dashboard" type="button" role="tab" 
                                aria-controls="dashboard" aria-selected="true">
                            <i class="fas fa-tachometer-alt me-2"></i>Dashboard Ejecutivo
                        </button>
                    </li>
                    <li class="nav-item" role="presentation">
                        <button class="nav-link" id="ordenes-tab" data-bs-toggle="tab" 
                                data-bs-target="#ordenes" type="button" role="tab"
                                aria-controls="ordenes" aria-selected="false">
                            <i class="fas fa-flask me-2"></i>Órdenes de Examen
                        </button>
                    </li>
                    <li class="nav-item" role="presentation">
                        <button class="nav-link" id="historial-tab" data-bs-toggle="tab" 
                                data-bs-target="#historial" type="button" role="tab"
                                aria-controls="historial" aria-selected="false">
                            <i class="fas fa-file-medical me-2"></i>Historial de Mascota
                        </button>
                    </li>
                </ul>

                <!-- Contenido de Tabs -->
                <div class="tab-content" id="reportesTabContent">
                    
                    <!-- TAB 1: Dashboard Ejecutivo -->
                    <div class="tab-pane fade show active" id="dashboard" role="tabpanel">
                        <!-- Filtros de Fecha -->
                        <div class="card mb-4">
                            <div class="card-body">
                                <div class="row align-items-end">
                                    <div class="col-md-4">
                                        <label class="form-label">Fecha Inicio</label>
                                        <input type="date" class="form-control" id="dashboard-fecha-inicio">
                                    </div>
                                    <div class="col-md-4">
                                        <label class="form-label">Fecha Fin</label>
                                        <input type="date" class="form-control" id="dashboard-fecha-fin">
                                    </div>
                                    <div class="col-md-4">
                                        <button class="btn btn-primary w-100" id="btn-cargar-dashboard">
                                            <i class="fas fa-sync me-2"></i>Actualizar Dashboard
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- KPIs -->
                        <div class="row mb-4" id="dashboard-kpis">
                            <div class="col-md-3">
                                <div class="card bg-primary text-white">
                                    <div class="card-body">
                                        <h6 class="card-title">Total Clientes</h6>
                                        <h2 class="mb-0" id="kpi-clientes">-</h2>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="card bg-success text-white">
                                    <div class="card-body">
                                        <h6 class="card-title">Total Mascotas</h6>
                                        <h2 class="mb-0" id="kpi-mascotas">-</h2>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="card bg-info text-white">
                                    <div class="card-body">
                                        <h6 class="card-title">Historias Clínicas</h6>
                                        <h2 class="mb-0" id="kpi-historias">-</h2>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="card bg-warning text-white">
                                    <div class="card-body">
                                        <h6 class="card-title">Usuarios Activos</h6>
                                        <h2 class="mb-0" id="kpi-usuarios">-</h2>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Gráficos -->
                        <div class="row mb-4">
                            <div class="col-md-6">
                                <div class="card">
                                    <div class="card-header">
                                        <h5 class="mb-0">Órdenes por Estado</h5>
                                    </div>
                                    <div class="card-body">
                                        <canvas id="chart-ordenes-estado" height="200"></canvas>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="card">
                                    <div class="card-header">
                                        <h5 class="mb-0">Mascotas por Especie</h5>
                                    </div>
                                    <div class="card-body">
                                        <canvas id="chart-mascotas-especie" height="200"></canvas>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="row mb-4">
                            <div class="col-md-8">
                                <div class="card">
                                    <div class="card-header">
                                        <h5 class="mb-0">Actividad Reciente (Últimos 30 días)</h5>
                                    </div>
                                    <div class="card-body">
                                        <canvas id="chart-actividad" height="100"></canvas>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="card">
                                    <div class="card-header">
                                        <h5 class="mb-0">Top Veterinarios</h5>
                                    </div>
                                    <div class="card-body">
                                        <div id="top-veterinarios-list"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 2: Reporte de Órdenes de Examen -->
                    <div class="tab-pane fade" id="ordenes" role="tabpanel">
                        <!-- Filtros -->
                        <div class="card mb-4">
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-3">
                                        <label class="form-label">Fecha Inicio</label>
                                        <input type="date" class="form-control" id="ordenes-fecha-inicio">
                                    </div>
                                    <div class="col-md-3">
                                        <label class="form-label">Fecha Fin</label>
                                        <input type="date" class="form-control" id="ordenes-fecha-fin">
                                    </div>
                                    <div class="col-md-2">
                                        <label class="form-label">Estado</label>
                                        <select class="form-select" id="ordenes-estado">
                                            <option value="">Todos</option>
                                            <option value="pendiente">Pendiente</option>
                                            <option value="en_proceso">En Proceso</option>
                                            <option value="completado">Completado</option>
                                            <option value="cancelado">Cancelado</option>
                                        </select>
                                    </div>
                                    <div class="col-md-2">
                                        <label class="form-label">Tipo Examen</label>
                                        <input type="text" class="form-control" id="ordenes-tipo" placeholder="Buscar...">
                                    </div>
                                    <div class="col-md-2">
                                        <label class="form-label">&nbsp;</label>
                                        <button class="btn btn-primary w-100" id="btn-cargar-ordenes">
                                            <i class="fas fa-search me-2"></i>Buscar
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Estadísticas -->
                        <div class="row mb-4" id="ordenes-estadisticas">
                            <div class="col-md-2">
                                <div class="card text-center">
                                    <div class="card-body">
                                        <h6>Total</h6>
                                        <h3 id="stat-total">0</h3>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-2">
                                <div class="card text-center border-warning">
                                    <div class="card-body">
                                        <h6>Pendientes</h6>
                                        <h3 id="stat-pendientes" class="text-warning">0</h3>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-2">
                                <div class="card text-center border-info">
                                    <div class="card-body">
                                        <h6>En Proceso</h6>
                                        <h3 id="stat-proceso" class="text-info">0</h3>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-2">
                                <div class="card text-center border-success">
                                    <div class="card-body">
                                        <h6>Completadas</h6>
                                        <h3 id="stat-completadas" class="text-success">0</h3>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-2">
                                <div class="card text-center border-danger">
                                    <div class="card-body">
                                        <h6>Canceladas</h6>
                                        <h3 id="stat-canceladas" class="text-danger">0</h3>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-2">
                                <div class="card text-center">
                                    <div class="card-body">
                                        <h6>Promedio Días</h6>
                                        <h3 id="stat-promedio">0</h3>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Gráfico de Órdenes por Tipo -->
                        <div class="row mb-4">
                            <div class="col-md-12">
                                <div class="card">
                                    <div class="card-header">
                                        <h5 class="mb-0">Órdenes por Tipo de Examen</h5>
                                    </div>
                                    <div class="card-body">
                                        <canvas id="chart-ordenes-tipo" height="80"></canvas>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Tabla de Órdenes -->
                        <div class="card">
                            <div class="card-header d-flex justify-content-between align-items-center">
                                <h5 class="mb-0">Listado de Órdenes</h5>
                                <button class="btn btn-success btn-sm" id="btn-exportar-ordenes">
                                    <i class="fas fa-file-excel me-2"></i>Exportar Excel
                                </button>
                            </div>
                            <div class="card-body">
                                <div class="table-responsive">
                                    <table class="table table-hover" id="tabla-ordenes">
                                        <thead>
                                            <tr>
                                                <th>Fecha Solicitud</th>
                                                <th>Tipo Examen</th>
                                                <th>Mascota</th>
                                                <th>Cliente</th>
                                                <th>Veterinario</th>
                                                <th>Estado</th>
                                                <th>Días Proc.</th>
                                                <th>Acciones</th>
                                            </tr>
                                        </thead>
                                        <tbody id="ordenes-tbody"></tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 3: Historial de Mascota -->
                    <div class="tab-pane fade" id="historial" role="tabpanel">
                        <!-- Búsqueda de Mascota -->
                        <div class="card mb-4">
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-8">
                                        <label class="form-label">Buscar Mascota</label>
                                        <input type="text" class="form-control" id="buscar-mascota" 
                                               placeholder="Buscar por nombre de mascota o cliente...">
                                    </div>
                                    <div class="col-md-4">
                                        <label class="form-label">&nbsp;</label>
                                        <button class="btn btn-primary w-100" id="btn-buscar-mascota">
                                            <i class="fas fa-search me-2"></i>Buscar
                                        </button>
                                    </div>
                                </div>
                                <div id="resultados-busqueda-mascota" class="mt-3"></div>
                            </div>
                        </div>

                        <!-- Contenedor del Historial -->
                        <div id="historial-container" style="display: none;">
                            <!-- Información de la Mascota -->
                            <div class="card mb-4">
                                <div class="card-header bg-primary text-white">
                                    <h5 class="mb-0">
                                        <i class="fas fa-paw me-2"></i>Información de la Mascota
                                    </h5>
                                </div>
                                <div class="card-body">
                                    <div class="row" id="mascota-info"></div>
                                </div>
                            </div>

                            <!-- Estadísticas del Historial -->
                            <div class="row mb-4" id="historial-stats">
                                <div class="col-md-3">
                                    <div class="card text-center">
                                        <div class="card-body">
                                            <h6>Total Consultas</h6>
                                            <h3 id="hist-consultas">0</h3>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-3">
                                    <div class="card text-center">
                                        <div class="card-body">
                                            <h6>Total Exámenes</h6>
                                            <h3 id="hist-examenes">0</h3>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-3">
                                    <div class="card text-center">
                                        <div class="card-body">
                                            <h6>Primera Consulta</h6>
                                            <h6 id="hist-primera">-</h6>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-3">
                                    <div class="card text-center">
                                        <div class="card-body">
                                            <h6>Última Consulta</h6>
                                            <h6 id="hist-ultima">-</h6>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Diagnósticos Frecuentes -->
                            <div class="card mb-4">
                                <div class="card-header">
                                    <h5 class="mb-0">Diagnósticos Más Frecuentes</h5>
                                </div>
                                <div class="card-body">
                                    <canvas id="chart-diagnosticos" height="80"></canvas>
                                </div>
                            </div>

                            <!-- Historias Clínicas -->
                            <div class="card mb-4">
                                <div class="card-header d-flex justify-content-between align-items-center">
                                    <h5 class="mb-0">Historias Clínicas</h5>
                                    <button class="btn btn-primary btn-sm" id="btn-exportar-historial">
                                        <i class="fas fa-file-pdf me-2"></i>Exportar PDF
                                    </button>
                                </div>
                                <div class="card-body">
                                    <div id="historias-timeline"></div>
                                </div>
                            </div>

                            <!-- Órdenes de Examen -->
                            <div class="card">
                                <div class="card-header">
                                    <h5 class="mb-0">Órdenes de Examen y Resultados</h5>
                                </div>
                                <div class="card-body">
                                    <div class="table-responsive">
                                        <table class="table table-hover">
                                            <thead>
                                                <tr>
                                                    <th>Fecha</th>
                                                    <th>Tipo Examen</th>
                                                    <th>Estado</th>
                                                    <th>Veterinario</th>
                                                    <th>Laboratorista</th>
                                                    <th>Acciones</th>
                                                </tr>
                                            </thead>
                                            <tbody id="historial-ordenes-tbody"></tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Modal para Ver Detalles de Orden -->
            <div class="modal fade" id="modalDetalleOrden" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Detalles de la Orden</h5>
                            <button type="button" class="btn-close" data-mdb-dismiss="modal"></button>
                        </div>
                        <div class="modal-body" id="modal-orden-content"></div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-mdb-dismiss="modal">Cerrar</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
};
