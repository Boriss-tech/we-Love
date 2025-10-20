console.log('--- INICIANDO SERVIDOR CON CÓDIGO ACTUALIZADO (VERSIÓN COMBINADA) ---');

const express = require('express');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const { usuarios, clientes, mascotas, historias_clinicas, ordenes_examen, executeQuery } = require('./src/services/db');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuración CORS
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, x-user-id');
    
    if (req.method === 'OPTIONS') {
        res.sendStatus(200);
    } else {
        next();
    }
});

// Middleware para parsear JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// --- Middleware directly in app ---
const authMiddleware = async (req, res, next) => {
    const userId = req.headers['x-user-id'];
    if (!userId) {
        return res.status(401).json({ message: 'No autorizado: Se requiere ID de usuario.' });
    }
    try {
        const user = await usuarios.findById(userId);
        if (!user) {
            return res.status(401).json({ message: 'No autorizado: ID de usuario inválido.' });
        }
        req.user = user;
        next();
    } catch (error) {
        console.error('Auth middleware error:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
    }
};

const authorize = (roles) => {
    return (req, res, next) => {
        // Verificar si el usuario tiene al menos uno de los roles requeridos
        const userRoles = req.user.roles || [];
        const hasRequiredRole = roles.some(role => userRoles.includes(role));
        
        console.log('=== DEBUG AUTORIZACIÓN SERVER.JS ===');
        console.log('Roles requeridos:', roles);
        console.log('Usuario:', req.user.username);
        console.log('Roles del usuario:', userRoles);
        console.log('Tiene rol requerido:', hasRequiredRole);
        console.log('===================================');
        
        if (!hasRequiredRole) {
            return res.status(403).json({ message: 'Acceso denegado: No tienes el rol requerido.' });
        }
        next();
    };
};

const generateUniqueCode = () => crypto.randomBytes(4).toString('hex');

// --- API Routes directly in app ---




// --- Endpoints para gestión de usuarios ---
app.get('/api/usuarios', authMiddleware, authorize(['administrador']), async (req, res) => {
    try {
        const usersQuery = `
            SELECT u.id, u.username, u.nombre, u.apellido, u.clinicaId, u.createdAt, u.updatedAt,
                   GROUP_CONCAT(r.nombre SEPARATOR ', ') as roles
            FROM usuarios u
            LEFT JOIN usuario_roles ur ON u.id = ur.usuario_id
            LEFT JOIN roles r ON ur.rol_id = r.id
            GROUP BY u.id, u.username, u.nombre, u.apellido, u.clinicaId, u.createdAt, u.updatedAt
            ORDER BY u.apellido, u.nombre
        `;
        const users = await executeQuery(usersQuery);
        res.json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.post('/api/usuarios', authMiddleware, authorize(['administrador']), async (req, res) => {
    const { username, nombre, apellido, password, rol } = req.body;
    if (!username || !nombre || !apellido || !password || !rol) {
        return res.status(400).json({ message: 'Nombre de usuario, nombre, apellido, contraseña y rol son requeridos.' });
    }

    try {
        const userId = `user-${generateUniqueCode()}`;
        const userData = { 
            id: userId, 
            username,
            nombre,
            apellido, 
            password, 
            rol, 
            clinicaId: req.user.clinicaId // Asignar la clínica del directivo que lo crea
        };
        
        const newUser = await usuarios.create(userData);
        res.status(201).json(newUser);
    } catch (error) {
        console.error('Error creating user:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'El nombre de usuario ya existe.' });
        }
        res.status(500).json({ message: 'Error interno del servidor' });
    }
});

app.put('/api/usuarios/:id', authMiddleware, authorize(['administrador']), async (req, res) => {
    const { id } = req.params;
    const { username, nombre, apellido, roles } = req.body;

    if (!username && !nombre && !apellido && !roles) {
        return res.status(400).json({ message: 'Se requiere al menos un campo para actualizar (nombre de usuario, nombre, apellido, roles).' });
    }

    try {
        // Actualizar campos básicos si se proporcionan
        const updates = [];
        const values = [];
        
        if (username) {
            updates.push('username = ?');
            values.push(username);
        }
        if (nombre) {
            updates.push('nombre = ?');
            values.push(nombre);
        }
        if (apellido) {
            updates.push('apellido = ?');
            values.push(apellido);
        }
        
        if (updates.length > 0) {
            values.push(id);
            await executeQuery(`UPDATE usuarios SET ${updates.join(', ')} WHERE id = ?`, values);
        }

        // Actualizar roles si se proporcionan
        if (roles && Array.isArray(roles)) {
            // Eliminar roles existentes
            await executeQuery('DELETE FROM usuario_roles WHERE usuario_id = ?', [id]);
            
            // Agregar nuevos roles
            for (const roleName of roles) {
                const roleQuery = 'SELECT id FROM roles WHERE nombre = ?';
                const roleRows = await executeQuery(roleQuery, [roleName]);
                if (roleRows.length > 0) {
                    await executeQuery('INSERT INTO usuario_roles (usuario_id, rol_id) VALUES (?, ?)', [id, roleRows[0].id]);
                }
            }
        }

        res.json({ message: 'Usuario actualizado con éxito.' });
    } catch (error) {
        console.error('Error updating user:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'El nombre de usuario ya existe.' });
        }
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.delete('/api/usuarios/:id', authMiddleware, authorize(['administrador']), async (req, res) => {
    const { id } = req.params;
    try {
        // Verificar que el usuario existe
        const userExists = await executeQuery('SELECT id FROM usuarios WHERE id = ?', [id]);
        if (userExists.length === 0) {
            return res.status(404).json({ message: 'Usuario no encontrado.' });
        }

        // Eliminar relaciones usuario-roles primero (por restricción de clave foránea)
        await executeQuery('DELETE FROM usuario_roles WHERE usuario_id = ?', [id]);
        
        // Eliminar usuario
        await executeQuery('DELETE FROM usuarios WHERE id = ?', [id]);
        
        res.json({ message: 'Usuario eliminado con éxito.' });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await usuarios.findByUsername(username);
        if (user) {
            const match = await bcrypt.compare(password, user.password);
            if (match) {
                res.json({ 
                    message: 'Inicio de sesión exitoso', 
                    userId: user.id, 
                    roles: user.roles,
                    nombre: user.nombre,
                    apellido: user.apellido
                });
            } else {
                res.status(401).json({ message: 'Credenciales inválidas' });
            }
        } else {
            res.status(401).json({ message: 'Credenciales inválidas' });
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Error interno del servidor' });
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
        res.status(201).json({ success: true, data: nuevoCliente });
    } catch (error) {
        console.error('Error creating client:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ success: false, message: 'Ya existe un cliente con esta cédula.' });
        } else {
            res.status(500).json({ success: false, message: 'Error interno del servidor.' });
        }
    }
});

app.get('/api/clientes', authMiddleware, authorize(['recepcionista', 'especialista', 'administrador']), async (req, res) => {
    try {
        const listaClientes = await clientes.getAll();
        res.json({ success: true, data: listaClientes });
    } catch (error) {
        console.error('Error fetching clients:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

app.put('/api/clientes/:id', authMiddleware, authorize(['recepcionista', 'administrador']), async (req, res) => {
    const { id } = req.params;
    try {
        const updatedClient = await clientes.update(id, req.body);
        res.json({ success: true, data: updatedClient[0] });
    } catch (error) {
        console.error('Error updating client:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

app.delete('/api/clientes/:id', authMiddleware, authorize(['recepcionista', 'administrador']), async (req, res) => {
    const { id } = req.params;
    try {
        await clientes.delete(id);
        res.json({ success: true, message: 'Cliente eliminado correctamente' });
    } catch (error) {
        console.error('Error deleting client:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

app.get('/api/clientes/search/:term', authMiddleware, authorize(['recepcionista', 'especialista', 'administrador']), async (req, res) => {
    const { term } = req.params;
    try {
        const query = `
            SELECT * FROM clientes 
            WHERE nombre LIKE ? OR apellido LIKE ? OR cedula LIKE ? 
            ORDER BY apellido, nombre
        `;
        const searchTerm = `%${term}%`;
        const results = await executeQuery(query, [searchTerm, searchTerm, searchTerm]);
        res.json(results);
    } catch (error) {
        console.error('Error searching clients:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.get('/api/clientes/:cedula', authMiddleware, authorize(['recepcionista', 'especialista', 'administrador']), async (req, res) => {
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

app.post('/api/mascotas', authMiddleware, authorize(['recepcionista', 'administrador', 'especialista']), async (req, res) => {
    const { nombre, especie, raza, edad, fecha_nacimiento, peso, genero, color, clienteId } = req.body;
    if (!nombre || !especie || !genero || !clienteId) {
        return res.status(400).json({ success: false, message: 'Nombre, especie, género y ID del cliente son requeridos.' });
    }
    try {
        const cliente = await clientes.findById(clienteId);
        if (!cliente) {
            return res.status(400).json({ success: false, message: 'Cliente no encontrado.' });
        }
        const mascotaId = `mascota-${generateUniqueCode()}`;
        const mascotaData = { 
            id: mascotaId, 
            nombre, 
            especie, 
            raza: raza || null, 
            edad: edad || null, 
            fecha_nacimiento: fecha_nacimiento || null,
            peso: peso || null, 
            genero, 
            color: color || null, 
            clienteId, 
            clinicaId: req.user.clinicaId 
        };
        const nuevaMascota = await mascotas.create(mascotaData);
        res.status(201).json({ success: true, data: nuevaMascota });
    } catch (error) {
        console.error('Error creating pet:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

app.get('/api/mascotas', authMiddleware, authorize(['recepcionista', 'especialista', 'administrador']), async (req, res) => {
    try {
        const listaMascotas = await mascotas.getAll();
        res.json({ success: true, data: listaMascotas });
    } catch (error) {
        console.error('Error fetching pets:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

app.put('/api/mascotas/:id', authMiddleware, authorize(['recepcionista', 'administrador']), async (req, res) => {
    const { id } = req.params;
    
    console.log('--- BACKEND: PUT /api/mascotas/' + id + ' ---');
    console.log('Datos recibidos en req.body:', req.body);
    console.log('clienteId recibido:', req.body.clienteId);
    
    try {
        const updatedPet = await mascotas.update(id, req.body);
        console.log('Resultado de mascotas.update:', updatedPet);
        res.json({ success: true, data: updatedPet[0] });
    } catch (error) {
        console.error('Error updating pet:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

app.delete('/api/mascotas/:id', authMiddleware, authorize(['recepcionista', 'administrador']), async (req, res) => {
    const { id } = req.params;
    try {
        await mascotas.delete(id);
        res.json({ success: true, message: 'Mascota eliminada correctamente' });
    } catch (error) {
        console.error('Error deleting pet:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
});

app.post('/api/historias-clinicas', authMiddleware, authorize(['especialista', 'administrador']), async (req, res) => {
    const { mascotaId, fecha, motivo_consulta, diagnostico, tratamiento, observaciones } = req.body;
    if (!mascotaId) {
        return res.status(400).json({ message: 'ID de mascota es requerido.' });
    }
    try {
        const mascota = await mascotas.findById(mascotaId);
        if (!mascota) {
            return res.status(400).json({ message: 'Mascota no encontrada.' });
        }
        const historiaId = `hc-${generateUniqueCode()}`;
        const historiaData = { id: historiaId, mascotaId, fecha: fecha || new Date().toISOString().split('T')[0], motivo_consulta: motivo_consulta || null, diagnostico: diagnostico || null, tratamiento: tratamiento || null, observaciones: observaciones || null, veterinarioId: req.user.id, clinicaId: req.user.clinicaId };
        const nuevaHistoria = await historias_clinicas.create(historiaData);
        res.status(201).json(nuevaHistoria);
    } catch (error) {
        console.error('Error creating clinical history:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.put('/api/historias-clinicas/:hc_id', authMiddleware, authorize(['especialista', 'administrador']), async (req, res) => {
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

app.get('/api/historias-clinicas/mascota/:mascotaId', authMiddleware, authorize(['especialista', 'administrador']), async (req, res) => {
    const { mascotaId } = req.params;
    try {
        const historias = await historias_clinicas.findByMascotaId(mascotaId);
        res.json(historias);
    } catch (error) {
        console.error('Error fetching clinical histories:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.get('/api/historias-clinicas', authMiddleware, authorize(['especialista', 'administrador']), async (req, res) => {
    try {
        const historias = await historias_clinicas.getAllWithDetails();
        res.json(historias);
    } catch (error) {
        console.error('Error fetching all clinical histories:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.get('/api/historias-clinicas/:id', authMiddleware, authorize(['especialista', 'administrador']), async (req, res) => {
    const { id } = req.params;
    try {
        const historia = await historias_clinicas.findById(id);
        if (!historia) {
            return res.status(404).json({ message: 'Historia clínica no encontrada.' });
        }
        res.json(historia);
    } catch (error) {
        console.error('Error fetching clinical history:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.post('/api/ordenes-examen', authMiddleware, authorize(['especialista', 'administrador', 'laboratorista']), async (req, res) => {
    const { historiaClinicaId, tipoExamen, fecha_solicitud, estado, observaciones, resultados, fecha_realizacion } = req.body;
    if (!historiaClinicaId || !tipoExamen) {
        return res.status(400).json({ message: 'ID de historia clínica y tipo de examen son requeridos.' });
    }
    try {
        // Obtener información de la historia clínica
        const historia = await historias_clinicas.findById(historiaClinicaId);
        if (!historia) {
            return res.status(400).json({ message: 'Historia clínica no encontrada.' });
        }
        
        const ordenId = `oe-${generateUniqueCode()}`;
        const ordenData = { 
            id: ordenId, 
            mascotaId: historia.mascotaId,
            historiaClinicaId,
            tipoExamen, 
            fecha_solicitud: fecha_solicitud || new Date().toISOString().split('T')[0], 
            estado: estado || 'pendiente', 
            observaciones: observaciones || null,
            resultados: resultados || null,
            veterinarioId: req.user.id, 
            clinicaId: req.user.clinicaId 
        };
        
        const nuevaOrden = await ordenes_examen.create(ordenData);
        res.status(201).json(nuevaOrden);
    } catch (error) {
        console.error('Error creating exam order:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.get('/api/ordenes-examen', authMiddleware, authorize(['laboratorista', 'especialista', 'administrador']), async (req, res) => {
    try {
        const listaOrdenes = await ordenes_examen.getAll();
        res.json(listaOrdenes);
    } catch (error) {
        console.error('Error fetching exam orders:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.get('/api/ordenes-examen/:id', authMiddleware, authorize(['laboratorista', 'especialista', 'administrador']), async (req, res) => {
    const { id } = req.params;
    try {
        const orden = await ordenes_examen.findById(id);
        if (!orden) {
            return res.status(404).json({ message: 'Orden de examen no encontrada.' });
        }
        res.json(orden);
    } catch (error) {
        console.error('Error fetching exam order:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.put('/api/ordenes-examen/:id', authMiddleware, authorize(['laboratorista', 'especialista', 'administrador']), async (req, res) => {
    const { id } = req.params;
    const { tipoExamen, fecha_solicitud, estado, fecha_realizacion, observaciones, resultados } = req.body;
    
    try {
        const orden = await ordenes_examen.findById(id);
        if (!orden) {
            return res.status(404).json({ message: 'Orden de examen no encontrada.' });
        }
        
        const laboratoristaId = (estado === 'completado' && req.user.roles.includes('laboratorista')) ? req.user.id : orden.laboratoristaId;
        
        const updateData = {
            tipoExamen: tipoExamen || orden.tipoExamen,
            fecha_solicitud: fecha_solicitud || orden.fecha_solicitud,
            estado: estado || orden.estado,
            fecha_realizacion: (estado === 'completado') ? (fecha_realizacion || new Date().toISOString().split('T')[0]) : fecha_realizacion,
            observaciones,
            resultados,
            laboratoristaId
        };
        
        await ordenes_examen.update(id, updateData);
        const ordenActualizada = await ordenes_examen.findById(id);
        res.json(ordenActualizada);
    } catch (error) {
        console.error('Error updating exam order:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.delete('/api/ordenes-examen/:id', authMiddleware, authorize(['especialista', 'administrador']), async (req, res) => {
    const { id } = req.params;
    try {
        const orden = await ordenes_examen.findById(id);
        if (!orden) {
            return res.status(404).json({ message: 'Orden de examen no encontrada.' });
        }
        
        // Solo permitir eliminar órdenes pendientes
        if (orden.estado !== 'pendiente') {
            return res.status(400).json({ message: 'Solo se pueden eliminar órdenes pendientes.' });
        }
        
        await ordenes_examen.delete(id);
        res.json({ message: 'Orden de examen eliminada con éxito.' });
    } catch (error) {
        console.error('Error deleting exam order:', error);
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

// --- Endpoints para gestión de roles ---
app.get('/api/roles', authMiddleware, authorize(['administrador']), async (req, res) => {
    try {
        const roles = await executeQuery('SELECT * FROM roles ORDER BY nombre');
        res.json(roles);
    } catch (error) {
        console.error('Error fetching roles:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.post('/api/roles', authMiddleware, authorize(['administrador']), async (req, res) => {
    const { nombre } = req.body;
    if (!nombre) {
        return res.status(400).json({ message: 'El nombre del rol es requerido.' });
    }
    try {
        await executeQuery('INSERT INTO roles (nombre) VALUES (?)', [nombre]);
        const newRole = await executeQuery('SELECT * FROM roles WHERE nombre = ?', [nombre]);
        res.status(201).json(newRole[0]);
    } catch (error) {
        console.error('Error creating role:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Ya existe un rol con ese nombre.' });
        }
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.put('/api/roles/:id', authMiddleware, authorize(['administrador']), async (req, res) => {
    const { id } = req.params;
    const { nombre } = req.body;
    if (!nombre) {
        return res.status(400).json({ message: 'El nombre del rol es requerido.' });
    }
    try {
        await executeQuery('UPDATE roles SET nombre = ? WHERE id = ?', [nombre, id]);
        const updatedRole = await executeQuery('SELECT * FROM roles WHERE id = ?', [id]);
        if (updatedRole.length === 0) {
            return res.status(404).json({ message: 'Rol no encontrado.' });
        }
        res.json(updatedRole[0]);
    } catch (error) {
        console.error('Error updating role:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Ya existe un rol con ese nombre.' });
        }
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

app.delete('/api/roles/:id', authMiddleware, authorize(['administrador']), async (req, res) => {
    const { id } = req.params;
    try {
        const role = await executeQuery('SELECT * FROM roles WHERE id = ?', [id]);
        if (role.length === 0) {
            return res.status(404).json({ message: 'Rol no encontrado.' });
        }
        await executeQuery('DELETE FROM roles WHERE id = ?', [id]);
        res.json({ message: 'Rol eliminado correctamente.' });
    } catch (error) {
        console.error('Error deleting role:', error);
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
    res.status(500).send('¡Algo se rompió!');
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
