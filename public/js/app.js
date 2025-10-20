
class App {
    constructor() {
        console.log('Iniciando constructor de App...');
        
        // Inyección de dependencias
        console.log('Asignando authService...');
        this.authService = authService;
        
        console.log('Creando LoginView...');
        this.loginView = new LoginView();
        
        console.log('Creando LayoutView...');
        this.layoutView = new LayoutView();

        console.log('Creando AuthController...');
        // El método start se pasa como callback, por lo que necesita 'bind(this)'
        this.authController = new AuthController(this.authService, this.loginView, this.start.bind(this));
        
        console.log('Creando NavController...');
        this.navController = new NavController(this.authService, this.layoutView, this.start.bind(this));
        
        console.log('Constructor de App completado.');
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
    
    // Debug específico para las clases necesarias
    console.log('AuthController disponible:', typeof AuthController !== 'undefined');
    console.log('LoginView disponible:', typeof LoginView !== 'undefined');
    console.log('LayoutView disponible:', typeof LayoutView !== 'undefined');
    console.log('NavController disponible:', typeof NavController !== 'undefined');
    
    try {
        const app = new App();
        console.log('App creada exitosamente, iniciando...');
        app.start();
    } catch (error) {
        console.error('Error al crear o iniciar la aplicación:', error);
        console.error('Stack trace:', error.stack);
    }
});

