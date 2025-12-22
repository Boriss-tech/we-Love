const ReportesController = {
    charts: {},
    currentMascotaId: null,

    async init() {
        console.log('Inicializando ReportesController');
        this.initializeTabs();
        this.attachEventListeners();
        await this.cargarDashboard();
    },

    initializeTabs() {
        // Inicializar tabs manualmente
        const tabButtons = document.querySelectorAll('[data-bs-toggle="tab"]');
        tabButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                
                // Desactivar todos los tabs
                tabButtons.forEach(btn => {
                    btn.classList.remove('active');
                    btn.setAttribute('aria-selected', 'false');
                });
                
                // Ocultar todos los contenidos
                document.querySelectorAll('.tab-pane').forEach(pane => {
                    pane.classList.remove('show', 'active');
                });
                
                // Activar el tab clickeado
                button.classList.add('active');
                button.setAttribute('aria-selected', 'true');
                
                // Mostrar el contenido correspondiente
                const targetId = button.getAttribute('data-bs-target');
                const targetPane = document.querySelector(targetId);
                if (targetPane) {
                    targetPane.classList.add('show', 'active');
                }
                
                // Cargar datos según el tab
                if (targetId === '#ordenes') {
                    console.log('Cargando reporte de órdenes...');
                    this.cargarReporteOrdenes();
                }
            });
        });
    },

    attachEventListeners() {
        // Dashboard Ejecutivo
        document.getElementById('btn-cargar-dashboard')?.addEventListener('click', () => {
            this.cargarDashboard();
        });

        // Reporte de Órdenes
        document.getElementById('btn-cargar-ordenes')?.addEventListener('click', () => {
            this.cargarReporteOrdenes();
        });

        document.getElementById('btn-exportar-ordenes')?.addEventListener('click', () => {
            this.exportarOrdenesExcel();
        });

        // Historial de Mascota
        document.getElementById('btn-buscar-mascota')?.addEventListener('click', () => {
            this.buscarMascota();
        });

        document.getElementById('buscar-mascota')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.buscarMascota();
            }
        });

        document.getElementById('btn-exportar-historial')?.addEventListener('click', () => {
            this.exportarHistorialPDF();
        });
    },

    // ============================================
    // DASHBOARD EJECUTIVO
    // ============================================
    async cargarDashboard() {
        try {
            const fechaInicio = document.getElementById('dashboard-fecha-inicio').value;
            const fechaFin = document.getElementById('dashboard-fecha-fin').value;

            let url = '/api/reportes/dashboard-ejecutivo';
            const params = new URLSearchParams();
            if (fechaInicio) params.append('fechaInicio', fechaInicio);
            if (fechaFin) params.append('fechaFin', fechaFin);
            if (params.toString()) url += '?' + params.toString();

            console.log('Cargando dashboard desde:', url);
            const response = await apiService.get(url);
            console.log('Respuesta del dashboard:', response);

            // Actualizar KPIs
            document.getElementById('kpi-clientes').textContent = response.kpis.totalClientes || 0;
            document.getElementById('kpi-mascotas').textContent = response.kpis.totalMascotas || 0;
            document.getElementById('kpi-historias').textContent = response.kpis.historiasClinicas || 0;
            document.getElementById('kpi-usuarios').textContent = response.kpis.totalUsuarios || 0;

            // Renderizar gráficos
            this.renderChartOrdenesEstado(response.ordenesPorEstado || []);
            this.renderChartMascotasEspecie(response.mascotasPorEspecie || []);
            this.renderChartActividad(response.actividadReciente || []);
            this.renderTopVeterinarios(response.veterinariosActivos || []);

            notificationService.success('Dashboard actualizado correctamente');
        } catch (error) {
            console.error('Error completo cargando dashboard:', error);
            console.error('Detalles del error:', error.message);
            console.error('Stack:', error.stack);
            notificationService.error('Error al cargar el dashboard: ' + (error.message || 'Error desconocido'));
        }
    },

    renderChartOrdenesEstado(data) {
        const ctx = document.getElementById('chart-ordenes-estado');
        if (!ctx) return;

        if (this.charts.ordenesEstado) {
            this.charts.ordenesEstado.destroy();
        }

        if (!data || data.length === 0) {
            ctx.parentElement.innerHTML = '<p class="text-muted text-center">No hay órdenes registradas</p>';
            return;
        }

        const labels = data.map(d => this.formatEstado(d.estado));
        const valores = data.map(d => d.total);
        const colores = data.map(d => this.getColorEstado(d.estado));

        this.charts.ordenesEstado = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: valores,
                    backgroundColor: colores,
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    },

    renderChartMascotasEspecie(data) {
        const ctx = document.getElementById('chart-mascotas-especie');
        if (!ctx) return;

        if (this.charts.mascotasEspecie) {
            this.charts.mascotasEspecie.destroy();
        }

        if (!data || data.length === 0) {
            ctx.parentElement.innerHTML = '<p class="text-muted text-center">No hay mascotas registradas</p>';
            return;
        }

        const labels = data.map(d => d.especie);
        const valores = data.map(d => d.total);

        this.charts.mascotasEspecie = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: labels,
                datasets: [{
                    data: valores,
                    backgroundColor: [
                        '#4285F4', '#EA4335', '#FBBC04', '#34A853', 
                        '#FF6D00', '#46BDC6', '#7B1FA2', '#F06292'
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    },

    renderChartActividad(data) {
        const ctx = document.getElementById('chart-actividad');
        if (!ctx) return;

        if (this.charts.actividad) {
            this.charts.actividad.destroy();
        }

        if (!data || data.length === 0) {
            ctx.parentElement.innerHTML = '<p class="text-muted text-center">No hay actividad reciente</p>';
            return;
        }

        const labels = data.map(d => this.formatFecha(d.fecha)).reverse();
        const valores = data.map(d => d.total).reverse();

        this.charts.actividad = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Historias Clínicas',
                    data: valores,
                    borderColor: '#4285F4',
                    backgroundColor: 'rgba(66, 133, 244, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    },

    renderTopVeterinarios(data) {
        const container = document.getElementById('top-veterinarios-list');
        if (!container) return;

        if (data.length === 0) {
            container.innerHTML = '<p class="text-muted">No hay datos disponibles</p>';
            return;
        }

        let html = '<div class="list-group">';
        data.forEach((vet, index) => {
            const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '';
            html += `
                <div class="list-group-item d-flex justify-content-between align-items-center">
                    <span>${medal} ${vet.nombre} ${vet.apellido}</span>
                    <span class="badge bg-primary rounded-pill">${vet.total_historias}</span>
                </div>
            `;
        });
        html += '</div>';
        container.innerHTML = html;
    },

    // ============================================
    // REPORTE DE ÓRDENES DE EXAMEN
    // ============================================
    async cargarReporteOrdenes() {
        try {
            console.log('Iniciando carga de reporte de órdenes...');
            const fechaInicio = document.getElementById('ordenes-fecha-inicio')?.value;
            const fechaFin = document.getElementById('ordenes-fecha-fin')?.value;
            const estado = document.getElementById('ordenes-estado')?.value;
            const tipoExamen = document.getElementById('ordenes-tipo')?.value;

            let url = '/api/reportes/ordenes-examen';
            const params = new URLSearchParams();
            if (fechaInicio) params.append('fechaInicio', fechaInicio);
            if (fechaFin) params.append('fechaFin', fechaFin);
            if (estado) params.append('estado', estado);
            if (tipoExamen) params.append('tipoExamen', tipoExamen);
            if (params.toString()) url += '?' + params.toString();

            console.log('Cargando órdenes desde:', url);
            const response = await apiService.get(url);
            console.log('Respuesta de órdenes:', response);

            // Actualizar estadísticas
            const stats = response.estadisticas || {};
            console.log('Actualizando estadísticas:', stats);
            
            const statTotal = document.getElementById('stat-total');
            const statPendientes = document.getElementById('stat-pendientes');
            const statProceso = document.getElementById('stat-proceso');
            const statCompletadas = document.getElementById('stat-completadas');
            const statCanceladas = document.getElementById('stat-canceladas');
            const statPromedio = document.getElementById('stat-promedio');
            
            console.log('Elementos encontrados:', {
                statTotal: !!statTotal,
                statPendientes: !!statPendientes,
                statProceso: !!statProceso,
                statCompletadas: !!statCompletadas,
                statCanceladas: !!statCanceladas,
                statPromedio: !!statPromedio
            });
            
            if (statTotal) statTotal.textContent = stats.total || 0;
            if (statPendientes) statPendientes.textContent = stats.pendientes || 0;
            if (statProceso) statProceso.textContent = stats.en_proceso || 0;
            if (statCompletadas) statCompletadas.textContent = stats.completadas || 0;
            if (statCanceladas) statCanceladas.textContent = stats.canceladas || 0;
            if (statPromedio) statPromedio.textContent = stats.promedio_dias_procesamiento ? Math.round(stats.promedio_dias_procesamiento) : 0;

            // Renderizar gráfico de órdenes por tipo
            console.log('Renderizando gráfico con:', response.ordenesPorTipo);
            this.renderChartOrdenesTipo(response.ordenesPorTipo || []);

            // Renderizar tabla
            console.log('Renderizando tabla con:', response.ordenes);
            this.renderTablaOrdenes(response.ordenes || []);

            notificationService.success('Reporte cargado correctamente');
        } catch (error) {
            console.error('Error completo cargando reporte de órdenes:', error);
            console.error('Mensaje:', error.message);
            notificationService.error('Error al cargar el reporte: ' + (error.message || 'Error desconocido'));
        }
    },

    renderChartOrdenesTipo(data) {
        const ctx = document.getElementById('chart-ordenes-tipo');
        if (!ctx) return;

        if (this.charts.ordenesTipo) {
            this.charts.ordenesTipo.destroy();
        }

        const labels = data.map(d => d.tipoExamen);
        const valores = data.map(d => d.total);

        this.charts.ordenesTipo = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Cantidad de Órdenes',
                    data: valores,
                    backgroundColor: '#4285F4',
                    borderColor: '#1967D2',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    },

    renderTablaOrdenes(ordenes) {
        const tbody = document.getElementById('ordenes-tbody');
        if (!tbody) return;

        if (ordenes.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center">No se encontraron órdenes</td></tr>';
            return;
        }

        tbody.innerHTML = ordenes.map(orden => `
            <tr>
                <td>${this.formatFecha(orden.fecha_solicitud)}</td>
                <td>${orden.tipoExamen}</td>
                <td>${orden.mascota_nombre} (${orden.mascota_especie})</td>
                <td>${orden.cliente_nombre} ${orden.cliente_apellido}</td>
                <td>${orden.veterinario_nombre} ${orden.veterinario_apellido}</td>
                <td><span class="badge ${this.getBadgeEstado(orden.estado)}">${this.formatEstado(orden.estado)}</span></td>
                <td>${orden.dias_procesamiento || '-'}</td>
                <td>
                    <button class="btn btn-sm btn-info" onclick="ReportesController.verDetalleOrden('${orden.id}', ${JSON.stringify(orden).replace(/"/g, '&quot;')})">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    },

    verDetalleOrden(ordenId, orden) {
        const modalContent = document.getElementById('modal-orden-content');
        if (!modalContent) return;

        modalContent.innerHTML = `
            <div class="row">
                <div class="col-md-6">
                    <h6>Información General</h6>
                    <p><strong>Tipo de Examen:</strong> ${orden.tipoExamen}</p>
                    <p><strong>Estado:</strong> <span class="badge ${this.getBadgeEstado(orden.estado)}">${this.formatEstado(orden.estado)}</span></p>
                    <p><strong>Fecha Solicitud:</strong> ${this.formatFecha(orden.fecha_solicitud)}</p>
                    <p><strong>Fecha Realización:</strong> ${orden.fecha_realizacion ? this.formatFecha(orden.fecha_realizacion) : 'Pendiente'}</p>
                </div>
                <div class="col-md-6">
                    <h6>Participantes</h6>
                    <p><strong>Mascota:</strong> ${orden.mascota_nombre} (${orden.mascota_especie})</p>
                    <p><strong>Cliente:</strong> ${orden.cliente_nombre} ${orden.cliente_apellido}</p>
                    <p><strong>Veterinario:</strong> ${orden.veterinario_nombre} ${orden.veterinario_apellido}</p>
                    <p><strong>Laboratorista:</strong> ${orden.laboratorista_nombre ? orden.laboratorista_nombre + ' ' + orden.laboratorista_apellido : 'No asignado'}</p>
                </div>
            </div>
            <hr>
            <div class="row">
                <div class="col-12">
                    <h6>Observaciones</h6>
                    <p>${orden.observaciones || 'Sin observaciones'}</p>
                </div>
            </div>
            ${orden.resultados ? `
            <hr>
            <div class="row">
                <div class="col-12">
                    <h6>Resultados</h6>
                    <div class="alert alert-info">
                        ${orden.resultados}
                    </div>
                </div>
            </div>
            ` : ''}
        `;

        const modal = new mdb.Modal(document.getElementById('modalDetalleOrden'));
        modal.show();
    },

    // ============================================
    // HISTORIAL DE MASCOTA
    // ============================================
    async buscarMascota() {
        const termino = document.getElementById('buscar-mascota').value.trim();
        if (!termino) {
            notificationService.warning('Ingrese un término de búsqueda');
            return;
        }

        try {
            const response = await apiService.get(`/api/mascotas`);
            const mascotas = response.data.filter(m => 
                m.nombre.toLowerCase().includes(termino.toLowerCase()) ||
                (m.cliente_nombre && m.cliente_nombre.toLowerCase().includes(termino.toLowerCase())) ||
                (m.cliente_apellido && m.cliente_apellido.toLowerCase().includes(termino.toLowerCase()))
            );

            this.mostrarResultadosBusqueda(mascotas);
        } catch (error) {
            console.error('Error buscando mascota:', error);
            notificationService.error('Error al buscar mascota');
        }
    },

    mostrarResultadosBusqueda(mascotas) {
        const container = document.getElementById('resultados-busqueda-mascota');
        if (!container) return;

        if (mascotas.length === 0) {
            container.innerHTML = '<div class="alert alert-warning">No se encontraron mascotas</div>';
            return;
        }

        let html = '<div class="list-group">';
        mascotas.forEach(mascota => {
            html += `
                <a href="#" class="list-group-item list-group-item-action" 
                   onclick="ReportesController.cargarHistorialMascota('${mascota.id}'); return false;">
                    <div class="d-flex w-100 justify-content-between">
                        <h6 class="mb-1">${mascota.nombre}</h6>
                        <small>${mascota.especie}</small>
                    </div>
                    <p class="mb-1">Propietario: ${mascota.cliente_nombre || ''} ${mascota.cliente_apellido || ''}</p>
                    <small>Raza: ${mascota.raza || 'No especificada'}</small>
                </a>
            `;
        });
        html += '</div>';
        container.innerHTML = html;
    },

    async cargarHistorialMascota(mascotaId) {
        this.currentMascotaId = mascotaId;
        
        try {
            const response = await apiService.get(`/api/reportes/historial-mascota/${mascotaId}`);

            // Mostrar contenedor
            document.getElementById('historial-container').style.display = 'block';
            document.getElementById('resultados-busqueda-mascota').innerHTML = '';

            // Renderizar información de la mascota
            this.renderMascotaInfo(response.mascota);

            // Actualizar estadísticas
            const stats = response.estadisticas;
            document.getElementById('hist-consultas').textContent = stats.total_consultas || 0;
            document.getElementById('hist-examenes').textContent = stats.total_examenes || 0;
            document.getElementById('hist-primera').textContent = stats.primera_consulta ? this.formatFecha(stats.primera_consulta) : '-';
            document.getElementById('hist-ultima').textContent = stats.ultima_consulta ? this.formatFecha(stats.ultima_consulta) : '-';

            // Renderizar gráfico de diagnósticos
            this.renderChartDiagnosticos(response.diagnosticosFrecuentes);

            // Renderizar historias clínicas
            this.renderHistoriasTimeline(response.historias);

            // Renderizar órdenes de examen
            this.renderOrdenesHistorial(response.ordenes);

            notificationService.success('Historial cargado correctamente');
        } catch (error) {
            console.error('Error cargando historial:', error);
            notificationService.error('Error al cargar el historial');
        }
    },

    renderMascotaInfo(mascota) {
        const container = document.getElementById('mascota-info');
        if (!container) return;

        container.innerHTML = `
            <div class="col-md-6">
                <h6>Datos de la Mascota</h6>
                <p><strong>Nombre:</strong> ${mascota.nombre}</p>
                <p><strong>Especie:</strong> ${mascota.especie}</p>
                <p><strong>Raza:</strong> ${mascota.raza || 'No especificada'}</p>
                <p><strong>Género:</strong> ${mascota.genero}</p>
                <p><strong>Edad:</strong> ${mascota.edad || 'No especificada'}</p>
                <p><strong>Peso:</strong> ${mascota.peso ? mascota.peso + ' kg' : 'No especificado'}</p>
                <p><strong>Color:</strong> ${mascota.color || 'No especificado'}</p>
            </div>
            <div class="col-md-6">
                <h6>Datos del Propietario</h6>
                <p><strong>Nombre:</strong> ${mascota.cliente_nombre} ${mascota.cliente_apellido}</p>
                <p><strong>Cédula:</strong> ${mascota.cliente_cedula}</p>
                <p><strong>Teléfono:</strong> ${mascota.cliente_telefono || 'No especificado'}</p>
                <p><strong>Email:</strong> ${mascota.cliente_email || 'No especificado'}</p>
                <p><strong>Dirección:</strong> ${mascota.cliente_direccion || 'No especificada'}</p>
            </div>
        `;
    },

    renderChartDiagnosticos(data) {
        const ctx = document.getElementById('chart-diagnosticos');
        if (!ctx) return;

        if (this.charts.diagnosticos) {
            this.charts.diagnosticos.destroy();
        }

        if (data.length === 0) {
            ctx.parentElement.innerHTML = '<p class="text-muted text-center">No hay diagnósticos registrados</p>';
            return;
        }

        const labels = data.map(d => d.diagnostico);
        const valores = data.map(d => d.frecuencia);

        this.charts.diagnosticos = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Frecuencia',
                    data: valores,
                    backgroundColor: '#EA4335',
                    borderColor: '#C5221F',
                    borderWidth: 1
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    },

    renderHistoriasTimeline(historias) {
        const container = document.getElementById('historias-timeline');
        if (!container) return;

        if (historias.length === 0) {
            container.innerHTML = '<p class="text-muted">No hay historias clínicas registradas</p>';
            return;
        }

        let html = '<div class="timeline">';
        historias.forEach((historia, index) => {
            html += `
                <div class="card mb-3 ${index === 0 ? 'border-primary' : ''}">
                    <div class="card-header ${index === 0 ? 'bg-primary text-white' : ''}">
                        <div class="d-flex justify-content-between">
                            <strong>${this.formatFecha(historia.fecha)}</strong>
                            <span>Dr. ${historia.veterinario_nombre} ${historia.veterinario_apellido}</span>
                        </div>
                    </div>
                    <div class="card-body">
                        <h6>Motivo de Consulta</h6>
                        <p>${historia.motivo_consulta || 'No especificado'}</p>
                        
                        ${historia.diagnostico ? `
                        <h6>Diagnóstico</h6>
                        <p>${historia.diagnostico}</p>
                        ` : ''}
                        
                        ${historia.tratamiento ? `
                        <h6>Tratamiento</h6>
                        <p>${historia.tratamiento}</p>
                        ` : ''}
                        
                        ${historia.observaciones ? `
                        <h6>Observaciones</h6>
                        <p>${historia.observaciones}</p>
                        ` : ''}
                    </div>
                </div>
            `;
        });
        html += '</div>';
        container.innerHTML = html;
    },

    renderOrdenesHistorial(ordenes) {
        const tbody = document.getElementById('historial-ordenes-tbody');
        if (!tbody) return;

        if (ordenes.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">No hay órdenes de examen registradas</td></tr>';
            return;
        }

        tbody.innerHTML = ordenes.map(orden => `
            <tr>
                <td>${this.formatFecha(orden.fecha_solicitud)}</td>
                <td>${orden.tipoExamen}</td>
                <td><span class="badge ${this.getBadgeEstado(orden.estado)}">${this.formatEstado(orden.estado)}</span></td>
                <td>${orden.veterinario_nombre} ${orden.veterinario_apellido}</td>
                <td>${orden.laboratorista_nombre ? orden.laboratorista_nombre + ' ' + orden.laboratorista_apellido : '-'}</td>
                <td>
                    <button class="btn btn-sm btn-info" onclick="ReportesController.verDetalleOrden('${orden.id}', ${JSON.stringify(orden).replace(/"/g, '&quot;')})">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    },

    // ============================================
    // EXPORTACIÓN
    // ============================================
    exportarOrdenesExcel() {
        notificationService.info('Función de exportación a Excel en desarrollo');
    },

    exportarHistorialPDF() {
        notificationService.info('Función de exportación a PDF en desarrollo');
    },

    // ============================================
    // UTILIDADES
    // ============================================
    formatFecha(fecha) {
        if (!fecha) return '-';
        const date = new Date(fecha);
        return date.toLocaleDateString('es-ES', { year: 'numeric', month: '2-digit', day: '2-digit' });
    },

    formatEstado(estado) {
        const estados = {
            'pendiente': 'Pendiente',
            'en_proceso': 'En Proceso',
            'completado': 'Completado',
            'cancelado': 'Cancelado'
        };
        return estados[estado] || estado;
    },

    getBadgeEstado(estado) {
        const badges = {
            'pendiente': 'bg-warning',
            'en_proceso': 'bg-info',
            'completado': 'bg-success',
            'cancelado': 'bg-danger'
        };
        return badges[estado] || 'bg-secondary';
    },

    getColorEstado(estado) {
        const colores = {
            'pendiente': '#FFA726',
            'en_proceso': '#29B6F6',
            'completado': '#66BB6A',
            'cancelado': '#EF5350'
        };
        return colores[estado] || '#9E9E9E';
    }
};
