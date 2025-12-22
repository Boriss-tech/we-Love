-- ==============================================
-- SCRIPT PARA CREAR CLAVES FORÁNEAS FALTANTES
-- Base de Datos: WeLove
-- ==============================================

-- Deshabilitar verificación de claves foráneas temporalmente
SET FOREIGN_KEY_CHECKS = 0;

-- ==============================================
-- 1. TABLA: usuarios
-- ==============================================

-- Verificar si la clave foránea ya existe antes de crearla
-- FK: clinicaId -> clinicas(id)
SELECT 
    CONSTRAINT_NAME 
FROM 
    INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
WHERE 
    TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'usuarios' 
    AND COLUMN_NAME = 'clinicaId' 
    AND REFERENCED_TABLE_NAME IS NOT NULL;

-- Si no existe, crear la clave foránea
ALTER TABLE usuarios 
ADD CONSTRAINT fk_usuarios_clinica 
FOREIGN KEY (clinicaId) REFERENCES clinicas(id) 
ON DELETE SET NULL ON UPDATE CASCADE;

-- ==============================================
-- 2. TABLA: usuario_roles
-- ==============================================

-- FK: usuario_id -> usuarios(id)
ALTER TABLE usuario_roles 
ADD CONSTRAINT fk_usuario_roles_usuario 
FOREIGN KEY (usuario_id) REFERENCES usuarios(id) 
ON DELETE CASCADE ON UPDATE CASCADE;

-- FK: rol_id -> roles(id)
ALTER TABLE usuario_roles 
ADD CONSTRAINT fk_usuario_roles_rol 
FOREIGN KEY (rol_id) REFERENCES roles(id) 
ON DELETE CASCADE ON UPDATE CASCADE;

-- ==============================================
-- 3. TABLA: clientes
-- ==============================================

-- FK: clinicaId -> clinicas(id)
ALTER TABLE clientes 
ADD CONSTRAINT fk_clientes_clinica 
FOREIGN KEY (clinicaId) REFERENCES clinicas(id) 
ON DELETE SET NULL ON UPDATE CASCADE;

-- ==============================================
-- 4. TABLA: mascotas
-- ==============================================

-- FK: clienteId -> clientes(id)
ALTER TABLE mascotas 
ADD CONSTRAINT fk_mascotas_cliente 
FOREIGN KEY (clienteId) REFERENCES clientes(id) 
ON DELETE CASCADE ON UPDATE CASCADE;

-- FK: clinicaId -> clinicas(id)
ALTER TABLE mascotas 
ADD CONSTRAINT fk_mascotas_clinica 
FOREIGN KEY (clinicaId) REFERENCES clinicas(id) 
ON DELETE SET NULL ON UPDATE CASCADE;

-- ==============================================
-- 5. TABLA: historias_clinicas
-- ==============================================

-- FK: mascotaId -> mascotas(id)
ALTER TABLE historias_clinicas 
ADD CONSTRAINT fk_historias_mascota 
FOREIGN KEY (mascotaId) REFERENCES mascotas(id) 
ON DELETE CASCADE ON UPDATE CASCADE;

-- FK: veterinarioId -> usuarios(id)
ALTER TABLE historias_clinicas 
ADD CONSTRAINT fk_historias_veterinario 
FOREIGN KEY (veterinarioId) REFERENCES usuarios(id) 
ON DELETE SET NULL ON UPDATE CASCADE;

-- FK: clinicaId -> clinicas(id)
ALTER TABLE historias_clinicas 
ADD CONSTRAINT fk_historias_clinica 
FOREIGN KEY (clinicaId) REFERENCES clinicas(id) 
ON DELETE SET NULL ON UPDATE CASCADE;

-- ==============================================
-- 6. TABLA: ordenes_examen
-- ==============================================

-- FK: mascotaId -> mascotas(id)
ALTER TABLE ordenes_examen 
ADD CONSTRAINT fk_ordenes_mascota 
FOREIGN KEY (mascotaId) REFERENCES mascotas(id) 
ON DELETE CASCADE ON UPDATE CASCADE;

-- FK: historiaClinicaId -> historias_clinicas(id)
ALTER TABLE ordenes_examen 
ADD CONSTRAINT fk_ordenes_historia 
FOREIGN KEY (historiaClinicaId) REFERENCES historias_clinicas(id) 
ON DELETE CASCADE ON UPDATE CASCADE;

-- FK: veterinarioId -> usuarios(id) (quien solicita)
ALTER TABLE ordenes_examen 
ADD CONSTRAINT fk_ordenes_veterinario 
FOREIGN KEY (veterinarioId) REFERENCES usuarios(id) 
ON DELETE SET NULL ON UPDATE CASCADE;

-- FK: laboratoristaId -> usuarios(id) (quien realiza)
ALTER TABLE ordenes_examen 
ADD CONSTRAINT fk_ordenes_laboratorista 
FOREIGN KEY (laboratoristaId) REFERENCES usuarios(id) 
ON DELETE SET NULL ON UPDATE CASCADE;

-- FK: clinicaId -> clinicas(id)
ALTER TABLE ordenes_examen 
ADD CONSTRAINT fk_ordenes_clinica 
FOREIGN KEY (clinicaId) REFERENCES clinicas(id) 
ON DELETE SET NULL ON UPDATE CASCADE;

-- ==============================================
-- HABILITAR VERIFICACIÓN DE CLAVES FORÁNEAS
-- ==============================================
SET FOREIGN_KEY_CHECKS = 1;

-- ==============================================
-- VERIFICAR QUE LAS CLAVES FORÁNEAS SE CREARON
-- ==============================================

-- Consulta para ver todas las claves foráneas creadas
SELECT 
    TABLE_NAME,
    COLUMN_NAME,
    CONSTRAINT_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME,
    DELETE_RULE,
    UPDATE_RULE
FROM 
    INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
WHERE 
    TABLE_SCHEMA = DATABASE() 
    AND REFERENCED_TABLE_NAME IS NOT NULL
ORDER BY 
    TABLE_NAME, COLUMN_NAME;

-- ==============================================
-- CONSULTA PARA VERIFICAR INTEGRIDAD
-- ==============================================

-- Verificar que no hay datos huérfanos antes de crear las FKs
-- (ejecutar estas consultas ANTES de crear las claves foráneas)

-- Usuarios sin clínica válida
SELECT COUNT(*) as usuarios_sin_clinica_valida
FROM usuarios u 
LEFT JOIN clinicas c ON u.clinicaId = c.id 
WHERE u.clinicaId IS NOT NULL AND c.id IS NULL;

-- Usuario_roles sin usuario válido
SELECT COUNT(*) as roles_sin_usuario_valido
FROM usuario_roles ur 
LEFT JOIN usuarios u ON ur.usuario_id = u.id 
WHERE u.id IS NULL;

-- Usuario_roles sin rol válido
SELECT COUNT(*) as roles_sin_rol_valido
FROM usuario_roles ur 
LEFT JOIN roles r ON ur.rol_id = r.id 
WHERE r.id IS NULL;

-- Clientes sin clínica válida
SELECT COUNT(*) as clientes_sin_clinica_valida
FROM clientes cl 
LEFT JOIN clinicas c ON cl.clinicaId = c.id 
WHERE cl.clinicaId IS NOT NULL AND c.id IS NULL;

-- Mascotas sin cliente válido
SELECT COUNT(*) as mascotas_sin_cliente_valido
FROM mascotas m 
LEFT JOIN clientes c ON m.clienteId = c.id 
WHERE c.id IS NULL;

-- Historias sin mascota válida
SELECT COUNT(*) as historias_sin_mascota_valida
FROM historias_clinicas hc 
LEFT JOIN mascotas m ON hc.mascotaId = m.id 
WHERE m.id IS NULL;

-- Historias sin veterinario válido
SELECT COUNT(*) as historias_sin_veterinario_valido
FROM historias_clinicas hc 
LEFT JOIN usuarios u ON hc.veterinarioId = u.id 
WHERE hc.veterinarioId IS NOT NULL AND u.id IS NULL;

-- Órdenes sin historia clínica válida
SELECT COUNT(*) as ordenes_sin_historia_valida
FROM ordenes_examen oe 
LEFT JOIN historias_clinicas hc ON oe.historiaClinicaId = hc.id 
WHERE hc.id IS NULL;

-- Órdenes sin mascota válida
SELECT COUNT(*) as ordenes_sin_mascota_valida
FROM ordenes_examen oe 
LEFT JOIN mascotas m ON oe.mascotaId = m.id 
WHERE m.id IS NULL;

-- ==============================================
-- SCRIPT DE LIMPIEZA (SOLO SI HAY DATOS HUÉRFANOS)
-- ==============================================

-- ¡CUIDADO! Solo ejecutar si las consultas anteriores muestran datos huérfanos
-- y después de hacer backup de la base de datos

-- Limpiar usuario_roles huérfanos
-- DELETE ur FROM usuario_roles ur 
-- LEFT JOIN usuarios u ON ur.usuario_id = u.id 
-- WHERE u.id IS NULL;

-- DELETE ur FROM usuario_roles ur 
-- LEFT JOIN roles r ON ur.rol_id = r.id 
-- WHERE r.id IS NULL;

-- Limpiar mascotas huérfanas
-- DELETE m FROM mascotas m 
-- LEFT JOIN clientes c ON m.clienteId = c.id 
-- WHERE c.id IS NULL;

-- Limpiar historias huérfanas
-- DELETE hc FROM historias_clinicas hc 
-- LEFT JOIN mascotas m ON hc.mascotaId = m.id 
-- WHERE m.id IS NULL;

-- Limpiar órdenes huérfanas
-- DELETE oe FROM ordenes_examen oe 
-- LEFT JOIN historias_clinicas hc ON oe.historiaClinicaId = hc.id 
-- WHERE hc.id IS NULL;