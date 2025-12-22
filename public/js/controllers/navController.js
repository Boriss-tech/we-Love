class NavController {
    constructor(authService, layoutView, onLogout) {
        this.authService = authService;
        this.layoutView = layoutView;
        this.onLogout = onLogout;
        this.appContainer = document.getElementById('app');
    }

    init() {
        // Primero, nos aseguramos de que el servicio tenga la última información de la sesión
        this.authService.loadUserFromSession();
        const user = this.authService.getUser();

        // Si por alguna razón no hay usuario, no continuamos.
        if (!user) {
            this.onLogout(); // Forzar logout si no hay datos de usuario
            return;
        }

        this.appContainer.innerHTML = this.layoutView.render(user);
        this.contentContainer = document.getElementById('page-content');
        this.navContainer = document.getElementById('main-nav');
        
        // Inicializar componentes MDB después de que el HTML esté en el DOM
        this.initializeMDBComponents();
        
        this.attachEventListeners(); // Mover aquí para asegurar que los elementos existen
        this.renderNavLinks();
        this.route('dashboard'); // Cargar vista por defecto

        // Inicializar todos los componentes de MDB después de renderizar el layout
        document.querySelectorAll('[data-mdb-init]').forEach((element) => {
            new mdb[element.dataset.mdbInit.charAt(0).toUpperCase() + element.dataset.mdbInit.slice(1)](element).init();
        });
    }

    initializeMDBComponents() {
        // Inicializar componentes MDB después de renderizar
        setTimeout(() => {
            if (typeof mdb !== 'undefined') {
                // Inicializar todos los componentes con data-mdb-*-init
                const dropdowns = document.querySelectorAll('[data-mdb-dropdown-init]');
                dropdowns.forEach(dropdown => {
                    new mdb.Dropdown(dropdown);
                });
                
                // Inicializar inputs si existen
                const inputs = document.querySelectorAll('[data-mdb-input-init]');
                inputs.forEach(input => {
                    new mdb.Input(input);
                });
                
                // Inicializar botones si existen
                const buttons = document.querySelectorAll('[data-mdb-button-init]');
                buttons.forEach(button => {
                    new mdb.Button(button);
                });
            }
        }, 200);
    }

    attachEventListeners() {
        // El botón de logout ahora existe con certeza
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.authService.logout();
                this.onLogout();
            });
        }

        // El contenedor de navegación también existe
        if (this.navContainer) {
            this.navContainer.addEventListener('click', (e) => {
                if (e.target.matches('a[data-view]')) {
                    e.preventDefault();
                    this.route(e.target.dataset.view);
                }
            });
        }
    }

    route(view) {
        this.updateActiveLink(view);
        switch (view) {
            case 'clientes':
                const recepcionistaView = new RecepcionistaView();
                const recepcionistaController = new RecepcionistaController(recepcionistaView, apiService);
                recepcionistaController.init();
                break;
            case 'mascotas':
                const mascotasView = new MascotasView();
                const mascotasController = new MascotasController(mascotasView, apiService);
                mascotasController.init();
                break;
            case 'historias':
                const historiasClinicasView = new HistoriasClinicasView();
                const historiasClinicasController = new HistoriasClinicasController(historiasClinicasView, apiService);
                historiasClinicasController.init();
                break;
            case 'examenes':
                const ordenesExamenView = new OrdenesExamenView();
                const ordenesExamenController = new OrdenesExamenController(ordenesExamenView, apiService);
                ordenesExamenController.init();
                break;
            case 'reportes':
                this.contentContainer.innerHTML = ReportesView.render();
                ReportesController.init();
                break;
            case 'usuarios':
                const gestionUsuariosView = new GestionUsuariosView();
                const gestionUsuariosController = new GestionUsuariosController(gestionUsuariosView, apiService);
                gestionUsuariosController.init();
                break;
            case 'perfiles':
                const gestionRolesView = new GestionRolesView();
                const gestionRolesController = new GestionRolesController(gestionRolesView, apiService);
                gestionRolesController.init();
                break;
            case 'dashboard':
                const user = this.authService.getUser();
                const roles = user.roles ? user.roles.join(', ') : 'Sin rol';
                this.contentContainer.innerHTML = `
                    <div class="container-fluid py-4">
                        <div class="row">
                            <div class="col-12">
                                <h2 class="mb-4">
                                    <i class="fas fa-home me-2"></i>Bienvenido al Sistema WeLove
                                </h2>
                                <div class="card">
                                    <div class="card-body">
                                        <h5 class="card-title">Hola, ${user.nombre} ${user.apellido}</h5>
                                        <p class="card-text">
                                            <strong>Roles:</strong> ${roles}<br>
                                            <strong>Usuario:</strong> ${user.username}
                                        </p>
                                        <hr>
                                        <h6>Accesos rápidos:</h6>
                                        <div class="row mt-3" id="dashboard-shortcuts">
                                            ${this.authService.hasRole('recepcionista') || this.authService.hasRole('administrador') ? `
                                            <div class="col-md-3 mb-3">
                                                <a href="#" data-view="clientes" class="text-decoration-none shortcut-link">
                                                    <div class="card text-center bg-primary text-white">
                                                        <div class="card-body">
                                                            <i class="fas fa-users fa-3x mb-2"></i>
                                                            <h6>Gestionar Clientes</h6>
                                                        </div>
                                                    </div>
                                                </a>
                                            </div>
                                            <div class="col-md-3 mb-3">
                                                <a href="#" data-view="mascotas" class="text-decoration-none shortcut-link">
                                                    <div class="card text-center bg-success text-white">
                                                        <div class="card-body">
                                                            <i class="fas fa-paw fa-3x mb-2"></i>
                                                            <h6>Gestionar Mascotas</h6>
                                                        </div>
                                                    </div>
                                                </a>
                                            </div>
                                            ` : ''}
                                            ${this.authService.hasRole('especialista') || this.authService.hasRole('administrador') ? `
                                            <div class="col-md-3 mb-3">
                                                <a href="#" data-view="historias" class="text-decoration-none shortcut-link">
                                                    <div class="card text-center bg-info text-white">
                                                        <div class="card-body">
                                                            <i class="fas fa-file-medical-alt fa-3x mb-2"></i>
                                                            <h6>Historias Clínicas</h6>
                                                        </div>
                                                    </div>
                                                </a>
                                            </div>
                                            ` : ''}
                                            ${this.authService.hasRole('laboratorista') || this.authService.hasRole('administrador') ? `
                                            <div class="col-md-3 mb-3">
                                                <a href="#" data-view="examenes" class="text-decoration-none shortcut-link">
                                                    <div class="card text-center bg-warning text-white">
                                                        <div class="card-body">
                                                            <i class="fas fa-vials fa-3x mb-2"></i>
                                                            <h6>Órdenes de Examen</h6>
                                                        </div>
                                                    </div>
                                                </a>
                                            </div>
                                            ` : ''}
                                            ${this.authService.hasRole('administrador') ? `
                                            <div class="col-md-3 mb-3">
                                                <a href="#" data-view="reportes" class="text-decoration-none shortcut-link">
                                                    <div class="card text-center bg-danger text-white">
                                                        <div class="card-body">
                                                            <i class="fas fa-chart-line fa-3x mb-2"></i>
                                                            <h6>Reportes</h6>
                                                        </div>
                                                    </div>
                                                </a>
                                            </div>
                                            ` : ''}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                
                // Agregar event listeners a los accesos rápidos
                setTimeout(() => {
                    const shortcuts = document.querySelectorAll('.shortcut-link');
                    shortcuts.forEach(link => {
                        link.addEventListener('click', (e) => {
                            e.preventDefault();
                            const view = link.getAttribute('data-view');
                            this.route(view);
                        });
                    });
                }, 100);
                break;
            default:
                this.contentContainer.innerHTML = '<h2>Página no encontrada</h2>';
        }
    }

    renderNavLinks() {
        const createLink = (view, icon, text) => 
            `<a href="#" class="list-group-item list-group-item-action py-2 ripple" data-view="${view}">
                <i class="fas ${icon} fa-fw me-3"></i><span>${text}</span>
            </a>`;

        let links = createLink('dashboard', 'fa-tachometer-alt', 'Dashboard');

        if (this.authService.hasRole('recepcionista') || this.authService.hasRole('administrador')) {
            links += createLink('clientes', 'fa-users', 'Gestionar Clientes');
            links += createLink('mascotas', 'fa-paw', 'Gestionar Mascotas');
        }
        if (this.authService.hasRole('especialista') || this.authService.hasRole('administrador')) {
            links += createLink('historias', 'fa-file-medical-alt', 'Historias Clínicas');
        }
        if (this.authService.hasRole('laboratorista') || this.authService.hasRole('administrador')) {
            links += createLink('examenes', 'fa-vials', 'Órdenes de Examen');
        }
        if (this.authService.hasRole('administrador')) {
            links += createLink('reportes', 'fa-chart-line', 'Reportes');
            links += createLink('usuarios', 'fa-user-cog', 'Gestionar Usuarios');
            links += createLink('perfiles', 'fa-id-card', 'Gestionar Perfiles');
        }

        this.navContainer.innerHTML = links;
    }

    updateActiveLink(view) {
        this.navContainer.querySelectorAll('a').forEach(a => a.classList.remove('active'));
        const activeLink = this.navContainer.querySelector(`a[data-view="${view}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }
    }
}
