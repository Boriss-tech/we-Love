
class App {
    constructor() {
        // Inyección de dependencias
        this.authService = authService;
        this.loginView = new LoginView();
        this.layoutView = new LayoutView();

        // El método start se pasa como callback, por lo que necesita 'bind(this)'
        this.authController = new AuthController(this.authService, this.loginView, this.start.bind(this));
        this.navController = new NavController(this.authService, this.layoutView, this.start.bind(this));
    }

    start() {
        console.log('App.start() llamado');
        const isAuthenticated = this.authService.isAuthenticated();
        console.log('Usuario autenticado:', isAuthenticated);
        
        if (isAuthenticated) {
            // Si el usuario está autenticado, muestra el layout principal
            console.log('Inicializando navController...');
            this.navController.init();
        } else {
            // Si no, muestra la pantalla de login
            console.log('Inicializando authController...');
            this.authController.init();
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, iniciando aplicación...');
    console.log('authService disponible:', typeof authService !== 'undefined');
    console.log('notificationService disponible:', typeof notificationService !== 'undefined');
    
    const app = new App();
    console.log('App creada, iniciando...');
    app.start();
});

