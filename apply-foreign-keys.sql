-- ==============================================
-- APLICAR CLAVES FORÁNEAS - PASO A PASO
-- ==============================================
-- Ejecutar este script línea por línea en phpMyAdmin
-- para poder ver los errores específicos

-- Paso 1: Deshabilitar verificación de claves foráneas
SET FOREIGN_KEY_CHECKS = 0;

-- Paso 2: Crear clave foránea usuario_roles -> usuarios
ALTER TABLE usuario_roles 
ADD CONSTRAINT fk_usuario_roles_usuario 
FOREIGN KEY (usuario_id) REFERENCES usuarios(id) 
ON DELETE CASCADE ON UPDATE CASCADE;

-- Paso 3: Crear clave foránea usuario_roles -> roles
ALTER TABLE usuario_roles 
ADD CONSTRAINT fk_usuario_roles_rol 
FOREIGN KEY (rol_id) REFERENCES roles(id) 
ON DELETE CASCADE ON UPDATE CASCADE;

-- Paso 4: Crear clave foránea usuarios -> clinicas (si existe tabla clinicas)
-- ALTER TABLE usuarios 
-- ADD CONSTRAINT fk_usuarios_clinica 
-- FOREIGN KEY (clinicaId) REFERENCES clinicas(id) 
-- ON DELETE SET NULL ON UPDATE CASCADE;

-- Paso 5: Crear clave foránea clientes -> clinicas (si existe tabla clinicas)
-- ALTER TABLE clientes 
-- ADD CONSTRAINT fk_clientes_clinica 
-- FOREIGN KEY (clinicaId) REFERENCES clinicas(id) 
-- ON DELETE SET NULL ON UPDATE CASCADE;

-- Paso 6: Crear clave foránea mascotas -> clientes
ALTER TABLE mascotas 
ADD CONSTRAINT fk_mascotas_cliente 
FOREIGN KEY (clienteId) REFERENCES clientes(id) 
ON DELETE CASCADE ON UPDATE CASCADE;

-- Paso 7: Crear clave foránea mascotas -> clinicas (si existe tabla clinicas)
-- ALTER TABLE mascotas 
-- ADD CONSTRAINT fk_mascotas_clinica 
-- FOREIGN KEY (clinicaId) REFERENCES clinicas(id) 
-- ON DELETE SET NULL ON UPDATE CASCADE;

-- Paso 8: Crear clave foránea historias_clinicas -> mascotas
ALTER TABLE historias_clinicas 
ADD CONSTRAINT fk_historias_mascota 
FOREIGN KEY (mascotaId) REFERENCES mascotas(id) 
ON DELETE CASCADE ON UPDATE CASCADE;

-- Paso 9: Crear clave foránea historias_clinicas -> usuarios (veterinario)
ALTER TABLE historias_clinicas 
ADD CONSTRAINT fk_historias_veterinario 
FOREIGN KEY (veterinarioId) REFERENCES usuarios(id) 
ON DELETE SET NULL ON UPDATE CASCADE;

-- Paso 10: Crear clave foránea historias_clinicas -> clinicas (si existe tabla clinicas)
-- ALTER TABLE historias_clinicas 
-- ADD CONSTRAINT fk_historias_clinica 
-- FOREIGN KEY (clinicaId) REFERENCES clinicas(id) 
-- ON DELETE SET NULL ON UPDATE CASCADE;

-- Paso 11: Crear clave foránea ordenes_examen -> mascotas
ALTER TABLE ordenes_examen 
ADD CONSTRAINT fk_ordenes_mascota 
FOREIGN KEY (mascotaId) REFERENCES mascotas(id) 
ON DELETE CASCADE ON UPDATE CASCADE;

-- Paso 12: Crear clave foránea ordenes_examen -> historias_clinicas
ALTER TABLE ordenes_examen 
ADD CONSTRAINT fk_ordenes_historia 
FOREIGN KEY (historiaClinicaId) REFERENCES historias_clinicas(id) 
ON DELETE CASCADE ON UPDATE CASCADE;

-- Paso 13: Crear clave foránea ordenes_examen -> usuarios (veterinario)
ALTER TABLE ordenes_examen 
ADD CONSTRAINT fk_ordenes_veterinario 
FOREIGN KEY (veterinarioId) REFERENCES usuarios(id) 
ON DELETE SET NULL ON UPDATE CASCADE;

-- Paso 14: Crear clave foránea ordenes_examen -> usuarios (laboratorista)
ALTER TABLE ordenes_examen 
ADD CONSTRAINT fk_ordenes_laboratorista 
FOREIGN KEY (laboratoristaId) REFERENCES usuarios(id) 
ON DELETE SET NULL ON UPDATE CASCADE;

-- Paso 15: Crear clave foránea ordenes_examen -> clinicas (si existe tabla clinicas)
-- ALTER TABLE ordenes_examen 
-- ADD CONSTRAINT fk_ordenes_clinica 
-- FOREIGN KEY (clinicaId) REFERENCES clinicas(id) 
-- ON DELETE SET NULL ON UPDATE CASCADE;

-- Paso 16: Habilitar verificación de claves foráneas
SET FOREIGN_KEY_CHECKS = 1;

-- Paso 17: Verificar que las claves foráneas se crearon correctamente
SELECT 
    TABLE_NAME as Tabla,
    COLUMN_NAME as Columna,
    CONSTRAINT_NAME as Restriccion,
    REFERENCED_TABLE_NAME as Tabla_Referenciada,
    REFERENCED_COLUMN_NAME as Columna_Referenciada,
    DELETE_RULE as Regla_Eliminacion,
    UPDATE_RULE as Regla_Actualizacion
FROM 
    INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
WHERE 
    TABLE_SCHEMA = DATABASE() 
    AND REFERENCED_TABLE_NAME IS NOT NULL
ORDER BY 
    TABLE_NAME, COLUMN_NAME;