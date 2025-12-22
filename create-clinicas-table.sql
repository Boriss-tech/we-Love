-- ==============================================
-- SCRIPT PARA CREAR TABLA CLINICAS
-- (Ejecutar ANTES de create-foreign-keys.sql)
-- ==============================================

-- Verificar si la tabla clinicas existe
SELECT COUNT(*) as tabla_clinicas_existe
FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_SCHEMA = DATABASE() 
AND TABLE_NAME = 'clinicas';

-- Crear tabla clinicas si no existe
CREATE TABLE IF NOT EXISTS clinicas (
    id VARCHAR(255) PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    direccion VARCHAR(255),
    telefono VARCHAR(20),
    email VARCHAR(255),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insertar una clínica por defecto si no hay ninguna
INSERT IGNORE INTO clinicas (id, nombre, direccion, telefono, email) 
VALUES ('clinica-001', 'Clínica Veterinaria WeLove', 'Av. Principal 123', '+56987654321', 'info@welove.cl');

-- Verificar que la clínica se insertó
SELECT * FROM clinicas;