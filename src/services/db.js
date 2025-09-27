
const mysql = require('mysql2/promise');

// Configuración de la base de datos
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'welove',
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
  findByUsername: async (username) => {
    const query = 'SELECT * FROM usuarios WHERE username = ?';
    const rows = await executeQuery(query, [username]);
    return rows[0] || null;
  },
  
  findById: async (id) => {
    const query = 'SELECT * FROM usuarios WHERE id = ?';
    const rows = await executeQuery(query, [id]);
    return rows[0] || null;
  }
};

const clientes = {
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
  }
};

const mascotas = {
  create: async (mascotaData) => {
    const { id, nombre, especie, raza, edad, peso, genero, color, clienteId, clinicaId } = mascotaData;
    const query = 'INSERT INTO mascotas (id, nombre, especie, raza, edad, peso, genero, color, clienteId, clinicaId) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
    await executeQuery(query, [id, nombre, especie, raza, edad, peso, genero, color, clienteId, clinicaId]);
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
  }
};

const ordenes_examen = {
  create: async (ordenData) => {
    const { id, mascotaId, tipoExamen, fecha_solicitud, estado, observaciones, veterinarioId, clinicaId } = ordenData;
    const query = 'INSERT INTO ordenes_examen (id, mascotaId, tipoExamen, fecha_solicitud, estado, observaciones, veterinarioId, clinicaId) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
    await executeQuery(query, [id, mascotaId, tipoExamen, fecha_solicitud, estado, observaciones, veterinarioId, clinicaId]);
    return ordenData;
  },
  
  getAll: async () => {
    const query = `
      SELECT oe.*, m.nombre as mascota_nombre, c.nombre as cliente_nombre, c.apellido as cliente_apellido
      FROM ordenes_examen oe
      LEFT JOIN mascotas m ON oe.mascotaId = m.id
      LEFT JOIN clientes c ON m.clienteId = c.id
      ORDER BY oe.fecha_solicitud DESC
    `;
    return await executeQuery(query);
  },
  
  updateResultados: async (id, resultados, laboratoristaId) => {
    const query = 'UPDATE ordenes_examen SET resultados = ?, fecha_realizacion = CURRENT_DATE, estado = "completado", laboratoristaId = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?';
    await executeQuery(query, [resultados, laboratoristaId, id]);
  },
  
  findById: async (id) => {
    const query = 'SELECT * FROM ordenes_examen WHERE id = ?';
    const rows = await executeQuery(query, [id]);
    return rows[0] || null;
  }
};

module.exports = {
  executeQuery,
  usuarios,
  clientes,
  mascotas,
  historias_clinicas,
  ordenes_examen,
  pool
};
