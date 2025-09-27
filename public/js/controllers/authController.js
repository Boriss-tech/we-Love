class AuthController {
    constructor(authService, loginView, onLoginSuccess) {
        this.authService = authService;
        this.loginView = loginView;
        this.onLoginSuccess = onLoginSuccess; // Callback para ejecutar después del login
        this.appContainer = document.getElementById('app');
    }

    init() {
        console.log('AuthController.init() llamado');
        this.appContainer.innerHTML = this.loginView.render();
        
        // Agregar event listeners inmediatamente usando delegation
        this.attachEventListeners();
        
        // Inicializar MDB después
        this.initializeMDBComponents();
    }

    attachEventListeners() {
        console.log('AuthController.attachEventListeners() llamado');
        
        // Verificar que el formulario existe
        setTimeout(() => {
            const form = document.getElementById('login-form');
            console.log('Formulario encontrado:', !!form);
            if (form) {
                console.log('Formulario ID:', form.id);
                console.log('Formulario tag:', form.tagName);
            }
        }, 100);
        
        // Event delegation: escucha submit en el documento
        document.addEventListener('submit', async (e) => {
            const form = e.target;
            if (!form || form.id !== 'login-form') return;
            
            e.preventDefault();
            console.log('Formulario de login enviado (via delegation)');
            await this.performLogin();
        });
        
        // Event delegation adicional: escucha click en botones de submit
        document.addEventListener('click', async (e) => {
            const button = e.target;
            if (!button || button.tagName !== 'BUTTON' || button.type !== 'submit') return;
            
            const form = button.closest('#login-form');
            if (!form) return;
            
            e.preventDefault();
            console.log('Botón de login clickeado (via delegation)');
            await this.performLogin();
        });
        
        // Método de emergency: agregar onclick directo al botón después de un delay
        setTimeout(() => {
            const form = document.getElementById('login-form');
            const button = form?.querySelector('button[type="submit"]');
            if (button && !button.onclick) {
                console.log('Agregando onclick directo al botón como backup...');
                button.onclick = () => {
                    console.log('Login ejecutado via onclick directo');
                    this.performLogin();
                    return false;
                };
            }
        }, 500);
        
        console.log('Event listeners agregados exitosamente (delegation method)');
    }

    initializeMDBComponents() {
        setTimeout(() => {
            if (typeof mdb !== 'undefined') {
                console.log('Inicializando componentes MDB en login...');
                
                // Inicializar inputs
                document.querySelectorAll('[data-mdb-input-init]').forEach(inputContainer => {
                    try {
                        const mdbInput = new mdb.Input(inputContainer);
                        
                        // Agregar event listeners para actualizar el label
                        const input = inputContainer.querySelector('input');
                        if (input) {
                            input.addEventListener('input', () => mdbInput.update());
                            input.addEventListener('focus', () => mdbInput.update());
                            input.addEventListener('blur', () => mdbInput.update());
                        }
                    } catch (error) {
                        console.warn('Error inicializando input MDB:', error);
                    }
                });
                
                // Inicializar botones
                document.querySelectorAll('[data-mdb-button-init]').forEach(button => {
                    try {
                        new mdb.Button(button);
                    } catch (error) {
                        console.warn('Error inicializando button MDB:', error);
                    }
                });
            } else {
                console.warn('MDB no está disponible para el login');
            }
        }, 200);
    }

    async performLogin() {
        console.log('performLogin() ejecutado');
        
        const form = document.getElementById('login-form');
        if (!form) {
            console.error('Formulario no encontrado');
            return;
        }
        
        const submitButton = form.querySelector('button[type="submit"]');
        if (submitButton?.disabled) {
            console.log('Login ya en proceso, ignorando...');
            return;
        }
        
        // Deshabilitar botón durante el proceso
        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = 'Ingresando...';
        }
        
        const username = document.getElementById('username')?.value.trim() || '';
        const password = document.getElementById('password')?.value.trim() || '';
        const errorElement = document.getElementById('login-error');
        
        console.log('Intentando login con:', { username, password: password ? '[OCULTA]' : 'vacía' });
        
        if (errorElement) {
            errorElement.textContent = ''; // Limpiar errores previos
        }
        
        if (!username || !password) {
            const message = 'Por favor, ingrese usuario y contraseña';
            if (errorElement) errorElement.textContent = message;
            notificationService.error(message);
            // Rehabilitar botón
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = 'Ingresar';
            }
            return;
        }

        try {
            console.log('Llamando al servicio de autenticación...');
            const success = await this.authService.login(username, password);
            console.log('Resultado del login:', success);
            
            if (success) {
                console.log('Login exitoso, redirigiendo...');
                notificationService.success('Inicio de sesión exitoso');
                this.onLoginSuccess(); // Llamar al callback de éxito
            } else {
                console.log('Login fallido - credenciales inválidas');
                if (errorElement) errorElement.textContent = 'Credenciales inválidas.';
                notificationService.error('Credenciales inválidas');
                // Rehabilitar botón
                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = 'Ingresar';
                }
            }
        } catch (error) {
            console.error('Error durante el login:', error);
            const errorMessage = error.message || 'Error en el servidor. Intente de nuevo.';
            if (errorElement) errorElement.textContent = errorMessage;
            notificationService.error(errorMessage);
            // Rehabilitar botón
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = 'Ingresar';
            }
        }
    }
}
