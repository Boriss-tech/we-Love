-- CORRECCIÓN PARA EL ERROR #1215
-- Especificamos el CHARACTER SET y COLLATE para asegurar la compatibilidad de las claves foráneas.

-- 1. Crear la tabla de roles
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Crear la tabla de unión usuario_roles
CREATE TABLE usuario_roles (
    usuario_id VARCHAR(255) NOT NULL,
    rol_id INT NOT NULL,
    PRIMARY KEY (usuario_id, rol_id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (rol_id) REFERENCES roles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Poblar la tabla de roles con los perfiles existentes
INSERT INTO roles (nombre) VALUES ('recepcionista'), ('especialista'), ('laboratorista'), ('directivo');

-- 4. Renombrar 'directivo' a 'administrador' para mayor claridad
UPDATE roles SET nombre = 'administrador' WHERE nombre = 'directivo';

-- 5. Asegurarse de que los usuarios existentes tengan el rol 'administrador' en lugar de 'directivo'
-- (Este paso es crucial para que la migración funcione)
UPDATE usuarios SET rol = 'administrador' WHERE rol = 'directivo';

-- 6. Migrar los roles existentes de la tabla 'usuarios' a la nueva tabla 'usuario_roles'
INSERT INTO usuario_roles (usuario_id, rol_id)
SELECT u.id, r.id
FROM usuarios u
JOIN roles r ON u.rol = r.nombre;

-- 7. Eliminar la columna 'rol' de la tabla 'usuarios' ya que ha sido reemplazada
ALTER TABLE usuarios DROP COLUMN rol;

