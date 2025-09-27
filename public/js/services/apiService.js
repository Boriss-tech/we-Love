class ApiService {
    constructor(baseUrl = 'http://localhost:3000') {
        this.baseUrl = baseUrl;
    }

    // Método privado para construir las cabeceras
    _getHeaders() {
        const headers = {
            'Content-Type': 'application/json',
        };
        const userId = sessionStorage.getItem('userId');
        if (userId) {
            headers['x-user-id'] = userId;
        }
        return headers;
    }

    // Método privado para manejar la respuesta
    async _handleResponse(response) {
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ message: 'Error de red o respuesta no válida' }));
            throw new Error(errorData.message);
        }
        const responseData = await response.text();
        return responseData ? JSON.parse(responseData) : {};
    }

    async get(endpoint) {
        const response = await fetch(`${this.baseUrl}${endpoint}`, {
            headers: this._getHeaders()
        });
        return this._handleResponse(response);
    }

    async post(endpoint, data) {
        const response = await fetch(`${this.baseUrl}${endpoint}`, {
            method: 'POST',
            headers: this._getHeaders(),
            body: JSON.stringify(data)
        });
        return this._handleResponse(response);
    }

    async put(endpoint, data) {
        const response = await fetch(`${this.baseUrl}${endpoint}`, {
            method: 'PUT',
            headers: this._getHeaders(),
            body: JSON.stringify(data)
        });
        return this._handleResponse(response);
    }

    async delete(endpoint) {
        const response = await fetch(`${this.baseUrl}${endpoint}`, {
            method: 'DELETE',
            headers: this._getHeaders()
        });
        return this._handleResponse(response);
    }

    // Método unificado request
    async request(endpoint, method = 'GET', data = null) {
        const config = {
            method: method.toUpperCase(),
            headers: this._getHeaders()
        };

        if (data && ['POST', 'PUT', 'PATCH'].includes(config.method)) {
            config.body = JSON.stringify(data);
        }

        const response = await fetch(`${this.baseUrl}${endpoint}`, config);
        return this._handleResponse(response);
    }
}

// Exportar una única instancia
const apiService = new ApiService();
