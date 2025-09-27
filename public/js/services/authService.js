class AuthService {
    constructor(api) {
        this.api = api;
        this.user = null;
        this.loadUserFromSession();
    }

    loadUserFromSession() {
        const userId = sessionStorage.getItem('userId');
        const userRolesString = sessionStorage.getItem('userRoles');
        const username = sessionStorage.getItem('username');
        const nombre = sessionStorage.getItem('userNombre') || '';
        const apellido = sessionStorage.getItem('userApellido') || '';
        
        if (userId && userRolesString && username) {
            try {
                this.user = { 
                    id: userId, 
                    roles: JSON.parse(userRolesString), 
                    username: username,
                    nombre: nombre,
                    apellido: apellido,
                    name: nombre && apellido ? `${nombre} ${apellido}` : username 
                };
            } catch (e) {
                console.error('Error parsing user roles from session storage:', e);
                this.logout(); // Limpiar sesión corrupta
            }
        }
    }

    async login(username, password) {
        console.log('AuthService.login llamado con:', { username, password: password ? '[OCULTA]' : 'vacía' });
        try {
            console.log('Haciendo request POST a /api/login...');
            const data = await this.api.post('/api/login', { username, password });
            console.log('Respuesta del servidor:', data);
            
            if (data && data.userId) {
            this.user = { 
                id: data.userId, 
                roles: data.roles, 
                username: username,
                nombre: data.nombre || '',
                apellido: data.apellido || '',
                name: data.nombre && data.apellido ? `${data.nombre} ${data.apellido}` : username
            };
            sessionStorage.setItem('userId', data.userId);
            sessionStorage.setItem('userRoles', JSON.stringify(data.roles));
            sessionStorage.setItem('username', username);
            sessionStorage.setItem('userNombre', data.nombre || '');
            sessionStorage.setItem('userApellido', data.apellido || '');
            console.log('Login exitoso, usuario guardado en sesión');
            return true;
        }
        console.log('Login fallido - datos de usuario no válidos:', data);
        return false;
    } catch (error) {
        console.error('Error en AuthService.login:', error);
        throw error;
    }
}

    logout() {
        this.user = null;
        sessionStorage.removeItem('userId');
        sessionStorage.removeItem('userRoles');
        sessionStorage.removeItem('username');
        sessionStorage.removeItem('userNombre');
        sessionStorage.removeItem('userApellido');
    }

    isAuthenticated() {
        return !!this.user;
    }

    getUser() {
        return this.user;
    }

    getUserRoles() {
        return this.user ? this.user.roles : [];
    }

    hasRole(role) {
        return this.user ? this.user.roles.includes(role) : false;
    }
}

// Exportar una única instancia, inyectando la dependencia de apiService
const authService = new AuthService(apiService);
