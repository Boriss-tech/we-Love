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
                const directivoView = new DirectivoView();
                const directivoController = new DirectivoController(directivoView);
                directivoController.init();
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
                this.contentContainer.innerHTML = '<h2>Dashboard</h2><p>Bienvenido al panel de control.</p>';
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
