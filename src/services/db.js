
require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

// Configuración de la base de datos
// Validar variables de entorno
const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_DATABASE'];
for (const varName of requiredEnvVars) {
  if (!process.env[varName]) {
    console.error(`Error: La variable de entorno ${varName} no está definida.`);
    console.error('Por favor, asegúrese de que el archivo .env existe y contiene todas las variables necesarias.');
    process.exit(1); // Detener la aplicación
  }
}

const dbConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Crear pool de conexiones
const pool = mysql.createPool(dbConfig);

// Función para ejecutar queries
const executeQuery = async (query, params = []) => {
  try {
    const [rows] = await pool.execute(query, params);
    return rows;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

// Funciones específicas para cada tabla
const usuarios = {
  getAll: async () => {
    const query = `
      SELECT u.id, u.username, u.clinicaId, GROUP_CONCAT(r.nombre SEPARATOR ', ') as roles
      FROM usuarios u
      LEFT JOIN usuario_roles ur ON u.id = ur.usuario_id
      LEFT JOIN roles r ON ur.rol_id = r.id
      GROUP BY u.id
      ORDER BY u.username;
    `;
    return await executeQuery(query);
  },
  create: async (userData) => {
    const { id, username, nombre, apellido, password, rol, clinicaId } = userData; // 'rol' aquí es el nombre del rol
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Insertar usuario
    const userQuery = 'INSERT INTO usuarios (id, username, nombre, apellido, password, clinicaId) VALUES (?, ?, ?, ?, ?, ?)';
    await executeQuery(userQuery, [id, username, nombre, apellido, hashedPassword, clinicaId]);

    // Obtener el ID del rol
    const roleQuery = 'SELECT id FROM roles WHERE nombre = ?';
    const roleRows = await executeQuery(roleQuery, [rol]);
    if (roleRows.length === 0) {
        throw new Error(`El rol '${rol}' no es válido.`);
    }
    const rol_id = roleRows[0].id;

    // Asignar rol en la tabla de unión
    const assignRoleQuery = 'INSERT INTO usuario_roles (usuario_id, rol_id) VALUES (?, ?)';
    await executeQuery(assignRoleQuery, [id, rol_id]);

    const { password: _, ...user } = userData;
    return user;
  },
  findByUsername: async (username) => {
    const userQuery = 'SELECT * FROM usuarios WHERE username = ?';
    const userRows = await executeQuery(userQuery, [username]);
    const user = userRows[0];

    if (!user) {
        return null;
    }

    const rolesQuery = `
        SELECT r.nombre FROM roles r
        JOIN usuario_roles ur ON r.id = ur.rol_id
        WHERE ur.usuario_id = ?
    `;
    const rolesRows = await executeQuery(rolesQuery, [user.id]);
    user.roles = rolesRows.map(row => row.nombre);

    return user;
  },
  
  findById: async (id) => {
    const userQuery = 'SELECT * FROM usuarios WHERE id = ?';
    const userRows = await executeQuery(userQuery, [id]);
    const user = userRows[0];

    if (!user) {
        return null;
    }

    const rolesQuery = `
        SELECT r.nombre FROM roles r
        JOIN usuario_roles ur ON r.id = ur.rol_id
        WHERE ur.usuario_id = ?
    `;
    const rolesRows = await executeQuery(rolesQuery, [user.id]);
    user.roles = rolesRows.map(row => row.nombre);

    return user;
  },
  
  delete: async (id) => {
    const query = 'DELETE FROM usuarios WHERE id = ?';
    await executeQuery(query, [id]);
  },

  update: async (id, userData) => {
    const { username, roles } = userData;
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // 1. Actualizar el nombre de usuario si se proporciona
        if (username) {
            const updateUserQuery = 'UPDATE usuarios SET username = ? WHERE id = ?';
            await connection.execute(updateUserQuery, [username, id]);
        }

        // 2. Actualizar roles si se proporcionan
        if (roles && roles.length > 0) {
            // 2a. Eliminar roles antiguos
            const deleteRolesQuery = 'DELETE FROM usuario_roles WHERE usuario_id = ?';
            await connection.execute(deleteRolesQuery, [id]);

            // 2b. Insertar roles nuevos
            const getRoleIdsQuery = 'SELECT id, nombre FROM roles WHERE nombre IN (?)';
            const [roleRows] = await connection.query(getRoleIdsQuery, [roles]);
            
            if (roleRows.length !== roles.length) {
                throw new Error('Uno o más roles no son válidos.');
            }

            const insertRolesQuery = 'INSERT INTO usuario_roles (usuario_id, rol_id) VALUES ?';
            const roleValues = roleRows.map(role => [id, role.id]);
            await connection.query(insertRolesQuery, [roleValues]);
        }

        await connection.commit();
    } catch (error) {
        await connection.rollback();
        console.error('Error updating user transaction:', error);
        throw error;
    } finally {
        connection.release();
    }
  }
};

const clientes = {
  update: async (id, clienteData) => {
    const { nombre, apellido, telefono, email, direccion, cedula } = clienteData;
    const query = 'UPDATE clientes SET nombre = ?, apellido = ?, telefono = ?, email = ?, direccion = ?, cedula = ? WHERE id = ?';
    await executeQuery(query, [nombre, apellido, telefono, email, direccion, cedula, id]);
    return { id, ...clienteData };
  },

  delete: async (id) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        // Eliminar mascotas asociadas primero
        await connection.execute('DELETE FROM mascotas WHERE clienteId = ?', [id]);
        // Luego eliminar el cliente
        await connection.execute('DELETE FROM clientes WHERE id = ?', [id]);
        await connection.commit();
    } catch (error) {
        await connection.rollback();
        console.error('Error in delete client transaction:', error);
        throw error;
    } finally {
        connection.release();
    }
  },
  create: async (clienteData) => {
    const { id, nombre, apellido, telefono, email, direccion, cedula, clinicaId } = clienteData;
    const query = 'INSERT INTO clientes (id, nombre, apellido, telefono, email, direccion, cedula, clinicaId) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
    await executeQuery(query, [id, nombre, apellido, telefono, email, direccion, cedula, clinicaId]);
    return clienteData;
  },
  
  getAll: async () => {
    const query = 'SELECT * FROM clientes ORDER BY nombre, apellido';
    return await executeQuery(query);
  },
  
  findById: async (id) => {
    const query = 'SELECT * FROM clientes WHERE id = ?';
    const rows = await executeQuery(query, [id]);
    return rows[0] || null;
  },
  
  findByCedula: async (cedula) => {
    const query = 'SELECT * FROM clientes WHERE cedula = ?';
    const rows = await executeQuery(query, [cedula]);
    return rows[0] || null;
  },
  
  update: async (id, clienteData) => {
    const { nombre, apellido, telefono, email, direccion, cedula } = clienteData;
    const query = 'UPDATE clientes SET nombre = ?, apellido = ?, telefono = ?, email = ?, direccion = ?, cedula = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?';
    await executeQuery(query, [nombre, apellido, telefono, email, direccion, cedula, id]);
    return await executeQuery('SELECT * FROM clientes WHERE id = ?', [id]);
  },
  
  delete: async (id) => {
    // Primero eliminar las mascotas asociadas
    await executeQuery('DELETE FROM mascotas WHERE clienteId = ?', [id]);
    // Luego eliminar el cliente
    await executeQuery('DELETE FROM clientes WHERE id = ?', [id]);
  }
};

const mascotas = {
  create: async (mascotaData) => {
    const { id, nombre, especie, raza, edad, fecha_nacimiento, peso, genero, color, clienteId, clinicaId } = mascotaData;
    const query = 'INSERT INTO mascotas (id, nombre, especie, raza, edad, fecha_nacimiento, peso, genero, color, clienteId, clinicaId) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
    await executeQuery(query, [id, nombre, especie, raza, edad, fecha_nacimiento, peso, genero, color, clienteId, clinicaId]);
    return mascotaData;
  },
  
  getAll: async () => {
    const query = `
      SELECT m.*, c.nombre as cliente_nombre, c.apellido as cliente_apellido 
      FROM mascotas m 
      LEFT JOIN clientes c ON m.clienteId = c.id 
      ORDER BY m.nombre
    `;
    return await executeQuery(query);
  },
  
  findById: async (id) => {
    const query = 'SELECT * FROM mascotas WHERE id = ?';
    const rows = await executeQuery(query, [id]);
    return rows[0] || null;
  },

  findByClienteId: async (clienteId) => {
    const query = 'SELECT * FROM mascotas WHERE clienteId = ? ORDER BY nombre';
    return await executeQuery(query, [clienteId]);
  },
  
  update: async (id, mascotaData) => {
    const { nombre, especie, raza, edad, fecha_nacimiento, peso, genero, color, clienteId } = mascotaData;
    console.log('--- DB SERVICE: update mascota ---');
    console.log('ID:', id);
    console.log('clienteId recibido:', clienteId);
    console.log('Todos los datos:', mascotaData);
    
    const query = 'UPDATE mascotas SET nombre = ?, especie = ?, raza = ?, edad = ?, fecha_nacimiento = ?, peso = ?, genero = ?, color = ?, clienteId = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?';
    await executeQuery(query, [nombre, especie, raza, edad, fecha_nacimiento, peso, genero, color, clienteId, id]);
    console.log('Update ejecutado correctamente');
    
    const result = await executeQuery('SELECT * FROM mascotas WHERE id = ?', [id]);
    console.log('Mascota actualizada:', result[0]);
    return result;
  },
  
  delete: async (id) => {
    // Primero eliminar historias clínicas asociadas
    await executeQuery('DELETE FROM historias_clinicas WHERE mascotaId = ?', [id]);
    // Eliminar órdenes de examen asociadas
    await executeQuery('DELETE FROM ordenes_examen WHERE mascotaId = ?', [id]);
    // Luego eliminar la mascota
    await executeQuery('DELETE FROM mascotas WHERE id = ?', [id]);
  }
};

const historias_clinicas = {
  create: async (historiaData) => {
    const { id, mascotaId, fecha, motivo_consulta, diagnostico, tratamiento, observaciones, veterinarioId, clinicaId } = historiaData;
    const query = 'INSERT INTO historias_clinicas (id, mascotaId, fecha, motivo_consulta, diagnostico, tratamiento, observaciones, veterinarioId, clinicaId) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
    await executeQuery(query, [id, mascotaId, fecha, motivo_consulta, diagnostico, tratamiento, observaciones, veterinarioId, clinicaId]);
    return historiaData;
  },
  
  update: async (id, updateData) => {
    const { motivo_consulta, diagnostico, tratamiento, observaciones } = updateData;
    const query = 'UPDATE historias_clinicas SET motivo_consulta = ?, diagnostico = ?, tratamiento = ?, observaciones = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?';
    await executeQuery(query, [motivo_consulta, diagnostico, tratamiento, observaciones, id]);
  },
  
  findByMascotaId: async (mascotaId) => {
    const query = 'SELECT * FROM historias_clinicas WHERE mascotaId = ? ORDER BY fecha DESC';
    return await executeQuery(query, [mascotaId]);
  },
  
  findById: async (id) => {
    const query = 'SELECT * FROM historias_clinicas WHERE id = ?';
    const rows = await executeQuery(query, [id]);
    return rows[0] || null;
  },
  
  getAllWithDetails: async () => {
    const query = `
      SELECT hc.*, m.nombre as mascota_nombre, m.especie, m.raza, 
             c.nombre as cliente_nombre, c.apellido as cliente_apellido, c.cedula,
             u.nombre as veterinario_nombre, u.apellido as veterinario_apellido
      FROM historias_clinicas hc
      LEFT JOIN mascotas m ON hc.mascotaId = m.id
      LEFT JOIN clientes c ON m.clienteId = c.id
      LEFT JOIN usuarios u ON hc.veterinarioId = u.id
      ORDER BY hc.fecha DESC, hc.createdAt DESC
    `;
    return await executeQuery(query);
  }
};

const ordenes_examen = {
  create: async (ordenData) => {
    const { id, mascotaId, historiaClinicaId, tipoExamen, fecha_solicitud, estado, observaciones, veterinarioId, clinicaId } = ordenData;
    const query = 'INSERT INTO ordenes_examen (id, mascotaId, historiaClinicaId, tipoExamen, fecha_solicitud, estado, observaciones, veterinarioId, clinicaId) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
    await executeQuery(query, [id, mascotaId, historiaClinicaId, tipoExamen, fecha_solicitud, estado, observaciones, veterinarioId, clinicaId]);
    return ordenData;
  },
  
  getAll: async () => {
    const query = `
      SELECT oe.*, m.nombre as mascota_nombre, c.nombre as cliente_nombre, c.apellido as cliente_apellido,
             hc.fecha as historia_fecha, hc.motivo_consulta, hc.diagnostico
      FROM ordenes_examen oe
      LEFT JOIN mascotas m ON oe.mascotaId = m.id
      LEFT JOIN clientes c ON m.clienteId = c.id
      LEFT JOIN historias_clinicas hc ON oe.historiaClinicaId = hc.id
      ORDER BY oe.fecha_solicitud DESC
    `;
    return await executeQuery(query);
  },
  
  update: async (id, ordenData) => {
    const { tipoExamen, fecha_solicitud, estado, fecha_realizacion, observaciones, resultados, laboratoristaId } = ordenData;
    const query = 'UPDATE ordenes_examen SET tipoExamen = ?, fecha_solicitud = ?, estado = ?, fecha_realizacion = ?, observaciones = ?, resultados = ?, laboratoristaId = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?';
    await executeQuery(query, [tipoExamen, fecha_solicitud, estado, fecha_realizacion, observaciones, resultados, laboratoristaId, id]);
  },
  
  updateResultados: async (id, resultados, laboratoristaId) => {
    const query = 'UPDATE ordenes_examen SET resultados = ?, fecha_realizacion = CURRENT_DATE, estado = "completado", laboratoristaId = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?';
    await executeQuery(query, [resultados, laboratoristaId, id]);
  },
  
  findById: async (id) => {
    const query = `
      SELECT oe.*, m.nombre as mascota_nombre, c.nombre as cliente_nombre, c.apellido as cliente_apellido,
             hc.fecha as historia_fecha, hc.motivo_consulta, hc.diagnostico
      FROM ordenes_examen oe
      LEFT JOIN mascotas m ON oe.mascotaId = m.id
      LEFT JOIN clientes c ON m.clienteId = c.id
      LEFT JOIN historias_clinicas hc ON oe.historiaClinicaId = hc.id
      WHERE oe.id = ?
    `;
    const rows = await executeQuery(query, [id]);
    return rows[0] || null;
  },
  
  delete: async (id) => {
    const query = 'DELETE FROM ordenes_examen WHERE id = ?';
    await executeQuery(query, [id]);
  }
};

const roles = {
  getAll: async () => {
    const query = 'SELECT * FROM roles ORDER BY nombre';
    return await executeQuery(query);
  },
  create: async (nombre) => {
    const query = 'INSERT INTO roles (nombre) VALUES (?)';
    await executeQuery(query, [nombre]);
  },
  update: async (id, nombre) => {
    const query = 'UPDATE roles SET nombre = ? WHERE id = ?';
    await executeQuery(query, [nombre, id]);
  },
  delete: async (id) => {
    const query = 'DELETE FROM roles WHERE id = ?';
    await executeQuery(query, [id]);
  }
};

module.exports = {
  executeQuery,
  usuarios,
  clientes,
  mascotas,
  historias_clinicas,
  ordenes_examen,
  roles,
  pool
};
