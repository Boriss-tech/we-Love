-- ==============================================
-- ESQUEMA COMPLETO DE BASE DE DATOS - WeLove
-- Sistema de Gestión Veterinaria
-- ==============================================

-- Configuración de la base de datos
SET FOREIGN_KEY_CHECKS = 0;
DROP DATABASE IF EXISTS welove_db;
CREATE DATABASE welove_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE welove_db;

-- ==============================================
-- TABLA: clinicas
-- ==============================================
CREATE TABLE clinicas (
    id VARCHAR(255) PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    direccion VARCHAR(255),
    telefono VARCHAR(20),
    email VARCHAR(255),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================
-- TABLA: roles
-- ==============================================
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================
-- TABLA: usuarios
-- ==============================================
CREATE TABLE usuarios (
    id VARCHAR(255) PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    password VARCHAR(255) NOT NULL,
    clinicaId VARCHAR(255),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (clinicaId) REFERENCES clinicas(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================
-- TABLA: usuario_roles (tabla de unión)
-- ==============================================
CREATE TABLE usuario_roles (
    usuario_id VARCHAR(255) NOT NULL,
    rol_id INT NOT NULL,
    PRIMARY KEY (usuario_id, rol_id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (rol_id) REFERENCES roles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================
-- TABLA: clientes
-- ==============================================
CREATE TABLE clientes (
    id VARCHAR(255) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    telefono VARCHAR(20),
    email VARCHAR(255),
    direccion TEXT,
    cedula VARCHAR(20) NOT NULL UNIQUE,
    clinicaId VARCHAR(255),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (clinicaId) REFERENCES clinicas(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================
-- TABLA: mascotas
-- ==============================================
CREATE TABLE mascotas (
    id VARCHAR(255) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    especie VARCHAR(50) NOT NULL,
    raza VARCHAR(100),
    edad INT,
    fecha_nacimiento DATE,
    peso DECIMAL(5,2),
    genero ENUM('macho', 'hembra') NOT NULL,
    color VARCHAR(50),
    clienteId VARCHAR(255) NOT NULL,
    clinicaId VARCHAR(255),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (clienteId) REFERENCES clientes(id) ON DELETE CASCADE,
    FOREIGN KEY (clinicaId) REFERENCES clinicas(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================
-- TABLA: historias_clinicas
-- ==============================================
CREATE TABLE historias_clinicas (
    id VARCHAR(255) PRIMARY KEY,
    mascotaId VARCHAR(255) NOT NULL,
    fecha DATE NOT NULL,
    motivo_consulta TEXT,
    diagnostico TEXT,
    tratamiento TEXT,
    observaciones TEXT,
    veterinarioId VARCHAR(255),
    clinicaId VARCHAR(255),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (mascotaId) REFERENCES mascotas(id) ON DELETE CASCADE,
    FOREIGN KEY (veterinarioId) REFERENCES usuarios(id) ON DELETE SET NULL,
    FOREIGN KEY (clinicaId) REFERENCES clinicas(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================
-- TABLA: ordenes_examen
-- ==============================================
CREATE TABLE ordenes_examen (
    id VARCHAR(255) PRIMARY KEY,
    mascotaId VARCHAR(255) NOT NULL,
    historiaClinicaId VARCHAR(255) NOT NULL,
    tipoExamen VARCHAR(100) NOT NULL,
    fecha_solicitud DATE NOT NULL,
    fecha_realizacion DATE,
    estado ENUM('pendiente', 'en_proceso', 'completado', 'cancelado') DEFAULT 'pendiente',
    observaciones TEXT,
    resultados TEXT,
    veterinarioId VARCHAR(255), -- Quien solicita el examen
    laboratoristaId VARCHAR(255), -- Quien realiza el examen
    clinicaId VARCHAR(255),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (mascotaId) REFERENCES mascotas(id) ON DELETE CASCADE,
    FOREIGN KEY (historiaClinicaId) REFERENCES historias_clinicas(id) ON DELETE CASCADE,
    FOREIGN KEY (veterinarioId) REFERENCES usuarios(id) ON DELETE SET NULL,
    FOREIGN KEY (laboratoristaId) REFERENCES usuarios(id) ON DELETE SET NULL,
    FOREIGN KEY (clinicaId) REFERENCES clinicas(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- ==============================================

-- Índices para usuarios
CREATE INDEX idx_usuarios_clinica ON usuarios(clinicaId);
CREATE INDEX idx_usuarios_username ON usuarios(username);

-- Índices para clientes
CREATE INDEX idx_clientes_cedula ON clientes(cedula);
CREATE INDEX idx_clientes_clinica ON clientes(clinicaId);
CREATE INDEX idx_clientes_nombre ON clientes(nombre, apellido);

-- Índices para mascotas
CREATE INDEX idx_mascotas_cliente ON mascotas(clienteId);
CREATE INDEX idx_mascotas_clinica ON mascotas(clinicaId);
CREATE INDEX idx_mascotas_especie ON mascotas(especie);

-- Índices para historias clínicas
CREATE INDEX idx_historias_mascota ON historias_clinicas(mascotaId);
CREATE INDEX idx_historias_veterinario ON historias_clinicas(veterinarioId);
CREATE INDEX idx_historias_fecha ON historias_clinicas(fecha);
CREATE INDEX idx_historias_clinica ON historias_clinicas(clinicaId);

-- Índices para órdenes de examen
CREATE INDEX idx_ordenes_mascota ON ordenes_examen(mascotaId);
CREATE INDEX idx_ordenes_historia ON ordenes_examen(historiaClinicaId);
CREATE INDEX idx_ordenes_veterinario ON ordenes_examen(veterinarioId);
CREATE INDEX idx_ordenes_laboratorista ON ordenes_examen(laboratoristaId);
CREATE INDEX idx_ordenes_estado ON ordenes_examen(estado);
CREATE INDEX idx_ordenes_fecha_solicitud ON ordenes_examen(fecha_solicitud);
CREATE INDEX idx_ordenes_clinica ON ordenes_examen(clinicaId);

-- ==============================================
-- DATOS INICIALES
-- ==============================================

-- Insertar roles
INSERT INTO roles (nombre) VALUES 
    ('recepcionista'),
    ('especialista'), 
    ('laboratorista'),
    ('administrador');

-- Insertar clínica de ejemplo
INSERT INTO clinicas (id, nombre, direccion, telefono, email) VALUES 
    ('clinica-001', 'Clínica Veterinaria WeLove', 'Av. Principal 123', '+56987654321', 'info@welove.cl');

-- Insertar usuario administrador por defecto
-- Contraseña: admin123 (hasheada con bcrypt)
INSERT INTO usuarios (id, username, nombre, apellido, password, clinicaId) VALUES 
    ('user-admin', 'admin', 'Administrador', 'Sistema', '$2b$10$8K9wY.kVg0vGQxmwUa5eNeYBwJqr.hvEJ6xZ3R1r6yK5cL.7hgwVu', 'clinica-001');

-- Asignar rol de administrador al usuario por defecto
INSERT INTO usuario_roles (usuario_id, rol_id) VALUES 
    ('user-admin', (SELECT id FROM roles WHERE nombre = 'administrador'));

SET FOREIGN_KEY_CHECKS = 1;

-- ==============================================
-- VIEWS ÚTILES PARA CONSULTAS
-- ==============================================

-- Vista de usuarios con sus roles
CREATE VIEW vista_usuarios_roles AS
SELECT 
    u.id,
    u.username,
    u.nombre,
    u.apellido,
    u.clinicaId,
    c.nombre as clinica_nombre,
    GROUP_CONCAT(r.nombre SEPARATOR ', ') as roles
FROM usuarios u
LEFT JOIN usuario_roles ur ON u.id = ur.usuario_id
LEFT JOIN roles r ON ur.rol_id = r.id
LEFT JOIN clinicas c ON u.clinicaId = c.id
GROUP BY u.id, u.username, u.nombre, u.apellido, u.clinicaId, c.nombre;

-- Vista de mascotas con información del cliente
CREATE VIEW vista_mascotas_completa AS
SELECT 
    m.*,
    c.nombre as cliente_nombre,
    c.apellido as cliente_apellido,
    c.cedula as cliente_cedula,
    c.telefono as cliente_telefono,
    cli.nombre as clinica_nombre
FROM mascotas m
LEFT JOIN clientes c ON m.clienteId = c.id
LEFT JOIN clinicas cli ON m.clinicaId = cli.id;

-- Vista de historias clínicas con detalles
CREATE VIEW vista_historias_completa AS
SELECT 
    hc.*,
    m.nombre as mascota_nombre,
    m.especie,
    m.raza,
    c.nombre as cliente_nombre,
    c.apellido as cliente_apellido,
    c.cedula as cliente_cedula,
    u.nombre as veterinario_nombre,
    u.apellido as veterinario_apellido,
    cli.nombre as clinica_nombre
FROM historias_clinicas hc
LEFT JOIN mascotas m ON hc.mascotaId = m.id
LEFT JOIN clientes c ON m.clienteId = c.id
LEFT JOIN usuarios u ON hc.veterinarioId = u.id
LEFT JOIN clinicas cli ON hc.clinicaId = cli.id;

-- Vista de órdenes de examen con detalles completos
CREATE VIEW vista_ordenes_completa AS
SELECT 
    oe.*,
    m.nombre as mascota_nombre,
    m.especie as mascota_especie,
    c.nombre as cliente_nombre,
    c.apellido as cliente_apellido,
    c.cedula as cliente_cedula,
    hc.fecha as historia_fecha,
    hc.motivo_consulta,
    hc.diagnostico,
    uv.nombre as veterinario_nombre,
    uv.apellido as veterinario_apellido,
    ul.nombre as laboratorista_nombre,
    ul.apellido as laboratorista_apellido,
    cli.nombre as clinica_nombre
FROM ordenes_examen oe
LEFT JOIN mascotas m ON oe.mascotaId = m.id
LEFT JOIN clientes c ON m.clienteId = c.id
LEFT JOIN historias_clinicas hc ON oe.historiaClinicaId = hc.id
LEFT JOIN usuarios uv ON oe.veterinarioId = uv.id
LEFT JOIN usuarios ul ON oe.laboratoristaId = ul.id
LEFT JOIN clinicas cli ON oe.clinicaId = cli.id;

-- ==============================================
-- COMENTARIOS SOBRE LAS RELACIONES
-- ==============================================

/*
RELACIONES EN EL MODELO:

1. CLINICAS -> USUARIOS (1:N)
   - Una clínica puede tener muchos usuarios
   - Un usuario pertenece a una clínica

2. USUARIOS <-> ROLES (N:M)
   - Un usuario puede tener múltiples roles
   - Un rol puede ser asignado a múltiples usuarios
   - Tabla intermedia: usuario_roles

3. CLINICAS -> CLIENTES (1:N)
   - Una clínica puede tener muchos clientes
   - Un cliente pertenece a una clínica

4. CLIENTES -> MASCOTAS (1:N)
   - Un cliente puede tener muchas mascotas
   - Una mascota pertenece a un cliente

5. MASCOTAS -> HISTORIAS_CLINICAS (1:N)
   - Una mascota puede tener muchas historias clínicas
   - Una historia clínica pertenece a una mascota

6. USUARIOS -> HISTORIAS_CLINICAS (1:N)
   - Un veterinario puede crear muchas historias clínicas
   - Una historia clínica es creada por un veterinario

7. HISTORIAS_CLINICAS -> ORDENES_EXAMEN (1:N)
   - Una historia clínica puede generar muchas órdenes de examen
   - Una orden de examen está asociada a una historia clínica

8. MASCOTAS -> ORDENES_EXAMEN (1:N)
   - Una mascota puede tener muchas órdenes de examen
   - Una orden de examen pertenece a una mascota

9. USUARIOS -> ORDENES_EXAMEN (veterinario - 1:N)
   - Un veterinario puede solicitar muchas órdenes de examen
   - Una orden de examen es solicitada por un veterinario

10. USUARIOS -> ORDENES_EXAMEN (laboratorista - 1:N)
    - Un laboratorista puede realizar muchas órdenes de examen
    - Una orden de examen puede ser realizada por un laboratorista
*/