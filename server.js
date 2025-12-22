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

// ==============================================
// ENDPOINTS DE REPORTES
// ==============================================

// --- Dashboard Ejecutivo ---
app.get('/api/reportes/dashboard-ejecutivo', authMiddleware, authorize(['administrador']), async (req, res) => {
    try {
        const { fechaInicio, fechaFin } = req.query;
        const clinicaId = req.user.clinicaId;
        
        // KPIs principales
        const totalClientes = await executeQuery(
            'SELECT COUNT(*) as total FROM clientes WHERE clinicaId = ?',
            [clinicaId]
        );
        
        const totalMascotas = await executeQuery(
            'SELECT COUNT(*) as total FROM mascotas WHERE clinicaId = ?',
            [clinicaId]
        );
        
        const totalUsuarios = await executeQuery(
            'SELECT COUNT(*) as total FROM usuarios WHERE clinicaId = ?',
            [clinicaId]
        );
        
        // Historias clínicas del período
        let historiasQuery = 'SELECT COUNT(*) as total FROM historias_clinicas WHERE clinicaId = ?';
        let historiasParams = [clinicaId];
        if (fechaInicio && fechaFin) {
            historiasQuery += ' AND fecha BETWEEN ? AND ?';
            historiasParams.push(fechaInicio, fechaFin);
        }
        const historiasClinicas = await executeQuery(historiasQuery, historiasParams);
        
        // Órdenes de examen del período
        let ordenesQuery = 'SELECT COUNT(*) as total, estado FROM ordenes_examen WHERE clinicaId = ?';
        let ordenesParams = [clinicaId];
        if (fechaInicio && fechaFin) {
            ordenesQuery += ' AND fecha_solicitud BETWEEN ? AND ?';
            ordenesParams.push(fechaInicio, fechaFin);
        }
        ordenesQuery += ' GROUP BY estado';
        const ordenesPorEstado = await executeQuery(ordenesQuery, ordenesParams);
        
        // Distribución de mascotas por especie
        const mascotasPorEspecie = await executeQuery(
            'SELECT especie, COUNT(*) as total FROM mascotas WHERE clinicaId = ? GROUP BY especie ORDER BY total DESC',
            [clinicaId]
        );
        
        // Actividad reciente (últimos 30 días)
        const actividadReciente = await executeQuery(`
            SELECT DATE(fecha) as fecha, COUNT(*) as total 
            FROM historias_clinicas 
            WHERE clinicaId = ? AND fecha >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
            GROUP BY DATE(fecha)
            ORDER BY fecha DESC
        `, [clinicaId]);
        
        // Top 5 veterinarios más activos
        const veterinariosActivos = await executeQuery(`
            SELECT u.nombre, u.apellido, COUNT(hc.id) as total_historias
            FROM usuarios u
            INNER JOIN historias_clinicas hc ON u.id = hc.veterinarioId
            WHERE u.clinicaId = ?
            GROUP BY u.id, u.nombre, u.apellido
            ORDER BY total_historias DESC
            LIMIT 5
        `, [clinicaId]);
        
        res.json({
            kpis: {
                totalClientes: totalClientes[0].total,
                totalMascotas: totalMascotas[0].total,
                totalUsuarios: totalUsuarios[0].total,
                historiasClinicas: historiasClinicas[0].total
            },
            ordenesPorEstado: ordenesPorEstado,
            mascotasPorEspecie: mascotasPorEspecie,
            actividadReciente: actividadReciente,
            veterinariosActivos: veterinariosActivos
        });
    } catch (error) {
        console.error('Error fetching dashboard ejecutivo:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

// --- Reporte de Órdenes de Examen ---
app.get('/api/reportes/ordenes-examen', authMiddleware, authorize(['especialista', 'laboratorista', 'administrador']), async (req, res) => {
    try {
        const { fechaInicio, fechaFin, estado, tipoExamen, veterinarioId } = req.query;
        const clinicaId = req.user.clinicaId;
        
        let query = `
            SELECT 
                oe.id,
                oe.tipoExamen,
                oe.fecha_solicitud,
                oe.fecha_realizacion,
                oe.estado,
                oe.observaciones,
                oe.resultados,
                m.nombre as mascota_nombre,
                m.especie as mascota_especie,
                c.nombre as cliente_nombre,
                c.apellido as cliente_apellido,
                uv.nombre as veterinario_nombre,
                uv.apellido as veterinario_apellido,
                ul.nombre as laboratorista_nombre,
                ul.apellido as laboratorista_apellido,
                DATEDIFF(oe.fecha_realizacion, oe.fecha_solicitud) as dias_procesamiento
            FROM ordenes_examen oe
            LEFT JOIN mascotas m ON oe.mascotaId = m.id
            LEFT JOIN clientes c ON m.clienteId = c.id
            LEFT JOIN usuarios uv ON oe.veterinarioId = uv.id
            LEFT JOIN usuarios ul ON oe.laboratoristaId = ul.id
            WHERE oe.clinicaId = ?
        `;
        
        const params = [clinicaId];
        
        if (fechaInicio && fechaFin) {
            query += ' AND oe.fecha_solicitud BETWEEN ? AND ?';
            params.push(fechaInicio, fechaFin);
        }
        
        if (estado) {
            query += ' AND oe.estado = ?';
            params.push(estado);
        }
        
        if (tipoExamen) {
            query += ' AND oe.tipoExamen LIKE ?';
            params.push(`%${tipoExamen}%`);
        }
        
        if (veterinarioId) {
            query += ' AND oe.veterinarioId = ?';
            params.push(veterinarioId);
        }
        
        query += ' ORDER BY oe.fecha_solicitud DESC';
        
        const ordenes = await executeQuery(query, params);
        
        // Estadísticas adicionales
        const estadisticas = await executeQuery(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN estado = 'pendiente' THEN 1 ELSE 0 END) as pendientes,
                SUM(CASE WHEN estado = 'en_proceso' THEN 1 ELSE 0 END) as en_proceso,
                SUM(CASE WHEN estado = 'completado' THEN 1 ELSE 0 END) as completadas,
                SUM(CASE WHEN estado = 'cancelado' THEN 1 ELSE 0 END) as canceladas,
                AVG(CASE WHEN fecha_realizacion IS NOT NULL 
                    THEN DATEDIFF(fecha_realizacion, fecha_solicitud) 
                    ELSE NULL END) as promedio_dias_procesamiento
            FROM ordenes_examen
            WHERE clinicaId = ?
            ${fechaInicio && fechaFin ? 'AND fecha_solicitud BETWEEN ? AND ?' : ''}
        `, fechaInicio && fechaFin ? [clinicaId, fechaInicio, fechaFin] : [clinicaId]);
        
        // Órdenes por tipo de examen
        const ordenesPorTipo = await executeQuery(`
            SELECT tipoExamen, COUNT(*) as total
            FROM ordenes_examen
            WHERE clinicaId = ?
            ${fechaInicio && fechaFin ? 'AND fecha_solicitud BETWEEN ? AND ?' : ''}
            GROUP BY tipoExamen
            ORDER BY total DESC
        `, fechaInicio && fechaFin ? [clinicaId, fechaInicio, fechaFin] : [clinicaId]);
        
        res.json({
            ordenes: ordenes,
            estadisticas: estadisticas[0],
            ordenesPorTipo: ordenesPorTipo
        });
    } catch (error) {
        console.error('Error fetching reporte ordenes examen:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

// --- Historial Médico Completo de Mascota ---
app.get('/api/reportes/historial-mascota/:mascotaId', authMiddleware, authorize(['especialista', 'administrador']), async (req, res) => {
    try {
        const { mascotaId } = req.params;
        
        // Información de la mascota
        const mascota = await executeQuery(`
            SELECT 
                m.*,
                c.nombre as cliente_nombre,
                c.apellido as cliente_apellido,
                c.cedula as cliente_cedula,
                c.telefono as cliente_telefono,
                c.email as cliente_email,
                c.direccion as cliente_direccion
            FROM mascotas m
            LEFT JOIN clientes c ON m.clienteId = c.id
            WHERE m.id = ?
        `, [mascotaId]);
        
        if (mascota.length === 0) {
            return res.status(404).json({ message: 'Mascota no encontrada.' });
        }
        
        // Historias clínicas completas
        const historias = await executeQuery(`
            SELECT 
                hc.*,
                u.nombre as veterinario_nombre,
                u.apellido as veterinario_apellido
            FROM historias_clinicas hc
            LEFT JOIN usuarios u ON hc.veterinarioId = u.id
            WHERE hc.mascotaId = ?
            ORDER BY hc.fecha DESC
        `, [mascotaId]);
        
        // Órdenes de examen con resultados
        const ordenes = await executeQuery(`
            SELECT 
                oe.*,
                hc.fecha as historia_fecha,
                hc.motivo_consulta,
                uv.nombre as veterinario_nombre,
                uv.apellido as veterinario_apellido,
                ul.nombre as laboratorista_nombre,
                ul.apellido as laboratorista_apellido
            FROM ordenes_examen oe
            LEFT JOIN historias_clinicas hc ON oe.historiaClinicaId = hc.id
            LEFT JOIN usuarios uv ON oe.veterinarioId = uv.id
            LEFT JOIN usuarios ul ON oe.laboratoristaId = ul.id
            WHERE oe.mascotaId = ?
            ORDER BY oe.fecha_solicitud DESC
        `, [mascotaId]);
        
        // Estadísticas del historial
        const estadisticas = await executeQuery(`
            SELECT 
                COUNT(DISTINCT hc.id) as total_consultas,
                COUNT(DISTINCT oe.id) as total_examenes,
                MIN(hc.fecha) as primera_consulta,
                MAX(hc.fecha) as ultima_consulta
            FROM historias_clinicas hc
            LEFT JOIN ordenes_examen oe ON hc.mascotaId = oe.mascotaId
            WHERE hc.mascotaId = ?
        `, [mascotaId]);
        
        // Diagnósticos más frecuentes
        const diagnosticosFrecuentes = await executeQuery(`
            SELECT diagnostico, COUNT(*) as frecuencia
            FROM historias_clinicas
            WHERE mascotaId = ? AND diagnostico IS NOT NULL AND diagnostico != ''
            GROUP BY diagnostico
            ORDER BY frecuencia DESC
            LIMIT 5
        `, [mascotaId]);
        
        res.json({
            mascota: mascota[0],
            historias: historias,
            ordenes: ordenes,
            estadisticas: estadisticas[0],
            diagnosticosFrecuentes: diagnosticosFrecuentes
        });
    } catch (error) {
        console.error('Error fetching historial mascota:', error);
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
