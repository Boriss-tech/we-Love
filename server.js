console.log('--- INICIANDO SERVIDOR CON CÓDIGO ACTUALIZADO (VERSIÓN COMBINADA) ---');

const express = require('express');
const path = require('path');
const crypto = require('crypto');
const { usuarios, clientes, mascotas, historias_clinicas, ordenes_examen } = require('./src/services/db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// --- Middleware directly in app ---
const authMiddleware = async (req, res, next) => {
    const userId = req.headers['x-user-id'];
    if (!userId) {
        return res.status(401).json({ message: 'Unauthorized: User ID is required.' });
    }
    try {
        const user = await usuarios.findById(userId);
        if (!user) {
            return res.status(401).json({ message: 'Unauthorized: Invalid User ID.' });
        }
        req.user = user;
        next();
    } catch (error) {
        console.error('Auth middleware error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

const authorize = (roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.rol)) {
            return res.status(403).json({ message: 'Forbidden: You do not have the required role.' });
        }
        next();
    };
};

const generateUniqueCode = () => crypto.randomBytes(4).toString('hex');

// --- API Routes directly in app ---

app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await usuarios.findByUsername(username);
        if (user && user.password === password) {
            res.json({ message: 'Login successful', userId: user.id, rol: user.rol });
        } else {
            res.status(401).json({ message: 'Invalid credentials' });
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.post('/api/clientes', authMiddleware, authorize(['recepcionista']), async (req, res) => {
    const { nombre, apellido, telefono, email, direccion, cedula } = req.body;
    if (!nombre || !apellido || !cedula) {
        return res.status(400).json({ message: 'Nombre, apellido y cédula son requeridos.' });
    }
    try {
        const clienteId = `cliente-${generateUniqueCode()}`;
        const clienteData = { id: clienteId, nombre, apellido, telefono: telefono || null, email: email || null, direccion: direccion || null, cedula, clinicaId: req.user.clinicaId };
        const nuevoCliente = await clientes.create(clienteData);
        res.status(201).json(nuevoCliente);
    } catch (error) {
        console.error('Error creating client:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ message: 'Ya existe un cliente con esta cédula.' });
        } else {
            res.status(500).json({ message: 'Error interno del servidor.' });
        }
    }
});

app.get('/api/clientes', authMiddleware, authorize(['recepcionista', 'especialista', 'directivo']), async (req, res) => {
    try {
        const listaClientes = await clientes.getAll();
        res.json(listaClientes);
    } catch (error) {
        console.error('Error fetching clients:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.get('/api/clientes/:cedula', authMiddleware, authorize(['recepcionista', 'especialista', 'directivo']), async (req, res) => {
    const { cedula } = req.params;
    console.log(`Buscando cliente con cédula: '${cedula}'`);
    try {
        const cliente = await clientes.findByCedula(cedula);
        if (!cliente) {
            return res.status(404).json({ message: 'Cliente no encontrado con esa cédula.' });
        }
        const listaMascotas = await mascotas.findByClienteId(cliente.id);
        cliente.mascotas = listaMascotas;
        res.json(cliente);
    } catch (error) {
        console.error('Error fetching client by cedula:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.post('/api/mascotas', authMiddleware, authorize(['recepcionista']), async (req, res) => {
    const { nombre, especie, raza, edad, peso, genero, color, clienteId } = req.body;
    if (!nombre || !especie || !genero || !clienteId) {
        return res.status(400).json({ message: 'Nombre, especie, género y ID del cliente son requeridos.' });
    }
    try {
        const cliente = await clientes.findById(clienteId);
        if (!cliente) {
            return res.status(400).json({ message: 'Cliente no encontrado.' });
        }
        const mascotaId = `mascota-${generateUniqueCode()}`;
        const mascotaData = { id: mascotaId, nombre, especie, raza: raza || null, edad: edad || null, peso: peso || null, genero, color: color || null, clienteId, clinicaId: req.user.clinicaId };
        const nuevaMascota = await mascotas.create(mascotaData);
        res.status(201).json(nuevaMascota);
    } catch (error) {
        console.error('Error creating pet:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.get('/api/mascotas', authMiddleware, authorize(['recepcionista', 'especialista', 'directivo']), async (req, res) => {
    try {
        const listaMascotas = await mascotas.getAll();
        res.json(listaMascotas);
    } catch (error) {
        console.error('Error fetching pets:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.post('/api/historias-clinicas', authMiddleware, authorize(['especialista']), async (req, res) => {
    const { mascotaId, motivo_consulta, diagnostico, tratamiento, observaciones } = req.body;
    if (!mascotaId) {
        return res.status(400).json({ message: 'ID de mascota es requerido.' });
    }
    try {
        const mascota = await mascotas.findById(mascotaId);
        if (!mascota) {
            return res.status(400).json({ message: 'Mascota no encontrada.' });
        }
        const historiaId = `hc-${generateUniqueCode()}`;
        const historiaData = { id: historiaId, mascotaId, fecha: new Date().toISOString().split('T')[0], motivo_consulta: motivo_consulta || null, diagnostico: diagnostico || null, tratamiento: tratamiento || null, observaciones: observaciones || null, veterinarioId: req.user.id, clinicaId: req.user.clinicaId };
        const nuevaHistoria = await historias_clinicas.create(historiaData);
        res.status(201).json(nuevaHistoria);
    } catch (error) {
        console.error('Error creating clinical history:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.put('/api/historias-clinicas/:hc_id', authMiddleware, authorize(['especialista']), async (req, res) => {
    const { hc_id } = req.params;
    const { motivo_consulta, diagnostico, tratamiento, observaciones } = req.body;
    try {
        const historia = await historias_clinicas.findById(hc_id);
        if (!historia) {
            return res.status(404).json({ message: 'Historia clínica no encontrada.' });
        }
        const updateData = { motivo_consulta: motivo_consulta || historia.motivo_consulta, diagnostico: diagnostico || historia.diagnostico, tratamiento: tratamiento || historia.tratamiento, observaciones: observaciones || historia.observaciones };
        await historias_clinicas.update(hc_id, updateData);
        const historiaActualizada = await historias_clinicas.findById(hc_id);
        res.json(historiaActualizada);
    } catch (error) {
        console.error('Error updating clinical history:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.get('/api/historias-clinicas/mascota/:mascotaId', authMiddleware, authorize(['especialista', 'directivo']), async (req, res) => {
    const { mascotaId } = req.params;
    try {
        const historias = await historias_clinicas.findByMascotaId(mascotaId);
        res.json(historias);
    } catch (error) {
        console.error('Error fetching clinical histories:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.post('/api/ordenes-examen', authMiddleware, authorize(['especialista']), async (req, res) => {
    const { mascotaId, tipoExamen, observaciones } = req.body;
    if (!mascotaId || !tipoExamen) {
        return res.status(400).json({ message: 'ID de mascota y tipo de examen son requeridos.' });
    }
    try {
        const mascota = await mascotas.findById(mascotaId);
        if (!mascota) {
            return res.status(400).json({ message: 'Mascota no encontrada.' });
        }
        const ordenId = `oe-${generateUniqueCode()}`;
        const ordenData = { id: ordenId, mascotaId, tipoExamen, fecha_solicitud: new Date().toISOString().split('T')[0], estado: 'pendiente', observaciones: observaciones || null, veterinarioId: req.user.id, clinicaId: req.user.clinicaId };
        const nuevaOrden = await ordenes_examen.create(ordenData);
        const historiaId = `hc-${generateUniqueCode()}`;
        const historiaData = { id: historiaId, mascotaId, fecha: new Date().toISOString().split('T')[0], motivo_consulta: 'Solicitud de examen', diagnostico: `Se ordena examen: ${tipoExamen}`, tratamiento: 'Pendiente de resultados', observaciones: `Orden de examen ID: ${ordenId}`, veterinarioId: req.user.id, clinicaId: req.user.clinicaId };
        await historias_clinicas.create(historiaData);
        res.status(201).json(nuevaOrden);
    } catch (error) {
        console.error('Error creating exam order:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.get('/api/ordenes-examen', authMiddleware, authorize(['laboratorista', 'especialista', 'directivo']), async (req, res) => {
    try {
        const listaOrdenes = await ordenes_examen.getAll();
        res.json(listaOrdenes);
    } catch (error) {
        console.error('Error fetching exam orders:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.put('/api/ordenes-examen/:orden_id/resultados', authMiddleware, authorize(['laboratorista']), async (req, res) => {
    const { orden_id } = req.params;
    const { resultados } = req.body;
    try {
        const orden = await ordenes_examen.findById(orden_id);
        if (!orden) {
            return res.status(404).json({ message: 'Orden de examen no encontrada.' });
        }
        await ordenes_examen.updateResultados(orden_id, resultados, req.user.id);
        const ordenActualizada = await ordenes_examen.findById(orden_id);
        res.json(ordenActualizada);
    } catch (error) {
        console.error('Error updating exam results:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

// Catch-all for the root URL to serve the index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Basic error handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something broke!');
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
