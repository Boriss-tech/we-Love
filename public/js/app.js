
document.addEventListener('DOMContentLoaded', () => {
    const loginSection = document.getElementById('login-section');
    const dashboard = document.getElementById('dashboard');
    const loginForm = document.getElementById('login-form');

    const sections = {
        recepcionista: document.getElementById('recepcionista-section'),
        especialista: document.getElementById('especialista-section'),
        laboratorista: document.getElementById('laboratorista-section'),
        directivo: document.getElementById('directivo-section')
    };

    let currentUserId = null;
    let currentUserRole = null;

    // --- LOGIN ---
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = e.target.username.value;
        const password = e.target.password.value;

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (response.ok) {
                currentUserId = data.userId;
                currentUserRole = data.rol;
                loginSection.classList.add('hidden');
                dashboard.classList.remove('hidden');
                showSectionsByRole();
                loadDashboardData();
            } else {
                alert(data.message);
            }
        } catch (error) {
            console.error('Login failed:', error);
            alert('Login request failed.');
        }
    });

    function showSectionsByRole() {
        Object.values(sections).forEach(section => section.classList.add('hidden'));
        if (sections[currentUserRole]) {
            sections[currentUserRole].classList.remove('hidden');
        }
        // Directivos can see all sections
        if (currentUserRole === 'directivo') {
             Object.values(sections).forEach(section => section.classList.remove('hidden'));
        }
    }

    async function loadDashboardData() {
        if (currentUserRole === 'recepcionista' || currentUserRole === 'directivo') {
            await loadClients();
        }
        // Add more data loading based on roles as needed
    }

    async function getApi(url) {
        const response = await fetch(url, {
            headers: { 'x-user-id': currentUserId }
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message);
        }
        return response.json();
    }

    async function loadClients() {
        try {
            const clients = await getApi('/api/clientes');
            const clientList = document.getElementById('client-list');
            clientList.innerHTML = '';
            clients.forEach(client => {
                const li = document.createElement('li');
                li.textContent = `${client.nombre} ${client.apellidos} (${client.cedula})`;
                clientList.appendChild(li);
            });
        } catch (error) {
            console.error('Failed to load clients:', error);
            alert('Failed to load clients.');
        }
    }

    // Add more functions for other roles and actions (e.g., addPet, createHistory, etc.)
});
