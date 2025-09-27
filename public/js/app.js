
document.addEventListener('DOMContentLoaded', () => {
    // --- Elementos del DOM --- 
    const loginSection = document.getElementById('login-section');
    const dashboard = document.getElementById('dashboard');
    const loginForm = document.getElementById('login-form');

    const sections = {
        recepcionista: document.getElementById('recepcionista-section'),
        especialista: document.getElementById('especialista-section'),
        laboratorista: document.getElementById('laboratorista-section'),
        directivo: document.getElementById('directivo-section')
    };

    // --- Elementos de Recepcionista ---
    const recepcionistaNav = {
        clientes: document.getElementById('nav-clientes'),
        mascotas: document.getElementById('nav-mascotas'),
        nuevoCliente: document.getElementById('nav-nuevo-cliente')
    };

    const recepcionistaViews = {
        clientes: document.getElementById('clientes-view'),
        mascotas: document.getElementById('mascotas-view')
    };
    
    const nuevoClientePanel = document.getElementById('nuevo-cliente-panel');
    const newClientForm = document.getElementById('new-client-form');
    const clientSearchForm = document.getElementById('client-search-form');
    const clientSearchResult = document.getElementById('client-search-result');
    
    // Modales
    const clientDetailsModal = document.getElementById('client-details-modal');
    const modalClientInfo = document.getElementById('modal-client-info');
    const newPetModal = document.getElementById('new-pet-modal');
    const newPetForm = document.getElementById('new-pet-form');

    // --- Estado de la Aplicación ---
    let currentUserId = null;
    let currentUserRole = null;
    let currentClientData = null;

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
        if (currentUserRole === 'directivo') {
             Object.values(sections).forEach(section => section.classList.remove('hidden'));
        }
    }

    async function loadDashboardData() {
        if (currentUserRole === 'recepcionista') {
            setupRecepcionistaNav();
            showRecepcionistaView('clientes');
        }
    }

    // --- Lógica del Panel de Recepcionista ---
    function setupRecepcionistaNav() {
        // Manejar vistas principales
        ['clientes', 'mascotas'].forEach(key => {
            recepcionistaNav[key].addEventListener('click', (e) => {
                e.preventDefault();
                showRecepcionistaView(key);
                nuevoClientePanel.classList.add('hidden');
                recepcionistaNav.nuevoCliente.classList.remove('active');
            });
        });

        // Manejar panel de nuevo cliente
        recepcionistaNav.nuevoCliente.addEventListener('click', (e) => {
            e.preventDefault();
            nuevoClientePanel.classList.toggle('hidden');
            recepcionistaNav.nuevoCliente.classList.toggle('active');
        });

        clientSearchForm.addEventListener('submit', handleClientSearch);
        newClientForm.addEventListener('submit', handleNewClientSubmit);
        newPetForm.addEventListener('submit', handleNewPetSubmit);

        // Cerrar modales
        document.querySelectorAll('.modal .close-button').forEach(button => {
            button.addEventListener('click', (e) => {
                e.target.closest('.modal').classList.add('hidden');
            });
        });
        window.addEventListener('click', (event) => {
            if (event.target.classList.contains('modal')) {
                event.target.classList.add('hidden');
            }
        });
    }

    function showRecepcionistaView(viewKey) {
        Object.keys(recepcionistaViews).forEach(key => {
            recepcionistaViews[key].classList.add('hidden');
            recepcionistaNav[key].classList.remove('active');
        });
        recepcionistaViews[viewKey].classList.remove('hidden');
        recepcionistaNav[viewKey].classList.add('active');
    }

    async function handleClientSearch(e) {
        e.preventDefault();
        const rawCedula = document.getElementById('client-cedula-search').value.trim();
        const cedula = parseInt(rawCedula, 10);
        clientSearchResult.classList.add('hidden');

        if (!cedula) {
            alert("Por favor, ingrese un número de cédula válido.");
            return;
        }

        try {
            const client = await getApi(`/api/clientes/${cedula}`);
            currentClientData = client;
            
            clientSearchResult.innerHTML = `
                <span>${client.nombre} ${client.apellidos}</span>
                <span class="client-id-link">C.C. ${client.cedula}</span>
            `;
            
            clientSearchResult.querySelector('.client-id-link').addEventListener('click', showClientDetailsModal);
            clientSearchResult.classList.remove('hidden');

        } catch (error) {
            console.error('Failed to find client:', error);
            alert(error.message || 'Cliente no encontrado.');
        }
    }

    async function handleNewClientSubmit(e) {
        e.preventDefault();
        const clientData = {
            nombre: document.getElementById('new-client-nombre').value.trim(),
            apellido: document.getElementById('new-client-apellido').value.trim(),
            telefono: document.getElementById('new-client-telefono').value.trim(),
            email: document.getElementById('new-client-email').value.trim(),
            direccion: document.getElementById('new-client-direccion').value.trim(),
            cedula: document.getElementById('new-client-cedula').value.trim()
        };

        try {
            const newClient = await postApi('/api/clientes', clientData);
            
            // Éxito - Limpiar y abrir modal de mascota
            newClientForm.reset();
            nuevoClientePanel.classList.add('hidden');
            recepcionistaNav.nuevoCliente.classList.remove('active');
            
            document.getElementById('new-pet-cliente-id').value = newClient.id;
            newPetModal.classList.remove('hidden');

        } catch (error) {
            if (error.message.includes('Ya existe un cliente')) {
                alert('Usuario ya se encuentra registrado');
            } else {
                alert(error.message || 'Ocurrió un error.');
            }
        }
    }

    async function handleNewPetSubmit(e) {
        e.preventDefault();
        const petData = {
            clienteId: document.getElementById('new-pet-cliente-id').value,
            nombre: document.getElementById('new-pet-nombre').value.trim(),
            especie: document.getElementById('new-pet-especie').value.trim(),
            raza: document.getElementById('new-pet-raza').value.trim(),
            edad: document.getElementById('new-pet-edad').value,
            peso: document.getElementById('new-pet-peso').value,
            genero: document.getElementById('new-pet-genero').value,
            color: document.getElementById('new-pet-color').value.trim()
        };

        if (!petData.genero) {
            alert('Por favor, seleccione el género de la mascota.');
            return;
        }

        try {
            await postApi('/api/mascotas', petData);
            alert('¡Mascota guardada con éxito!');
            newPetForm.reset();
            newPetModal.classList.add('hidden');
        } catch (error) {
            console.error('Error creating pet:', error);
            alert(error.message || 'Error al guardar la mascota.');
        }
    }

    function showClientDetailsModal() {
        if (!currentClientData) return;

        const petsHtml = currentClientData.mascotas.map(pet => pet.nombre).join(', ') || 'Ninguna registrada';

        modalClientInfo.innerHTML = `
            <p><strong>Nombres:</strong> ${currentClientData.nombre}</p>
            <p><strong>Apellidos:</strong> ${currentClientData.apellidos}</p>
            <p><strong>Cédula:</strong> ${currentClientData.cedula}</p>
            <p><strong>Dirección:</strong> ${currentClientData.direccion || 'N/A'}</p>
            <p><strong>Email:</strong> ${currentClientData.email || 'N/A'}</p>
            <p><strong>Mascotas:</strong> ${petsHtml}</p>
        `;
        clientDetailsModal.classList.remove('hidden');
    }

    // --- Funciones Genéricas de API ---
    async function getApi(url) {
        const response = await fetch(url, {
            headers: { 'x-user-id': currentUserId }
        });
        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.message);
        }
        return result;
    }

    async function postApi(url, data) {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-user-id': currentUserId
            },
            body: JSON.stringify(data)
        });
        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.message);
        }
        return result;
    }
});
