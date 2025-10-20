# Diagrama de Relaciones - Base de Datos WeLove

## Estructura de Tablas y Relaciones

### 1. CLINICAS
```
clinicas
├── id (PK)
├── nombre
├── direccion
├── telefono
├── email
├── createdAt
└── updatedAt
```
**Relaciones:**
- 1:N con `usuarios` (clinicaId)
- 1:N con `clientes` (clinicaId)
- 1:N con `mascotas` (clinicaId)
- 1:N con `historias_clinicas` (clinicaId)
- 1:N con `ordenes_examen` (clinicaId)

### 2. ROLES
```
roles
├── id (PK)
└── nombre (UNIQUE)
```
**Relaciones:**
- N:M con `usuarios` través de `usuario_roles`

### 3. USUARIOS
```
usuarios
├── id (PK)
├── username (UNIQUE)
├── nombre
├── apellido
├── password
├── clinicaId (FK)
├── createdAt
└── updatedAt
```
**Relaciones:**
- N:1 con `clinicas` (clinicaId)
- N:M con `roles` través de `usuario_roles`
- 1:N con `historias_clinicas` (veterinarioId)
- 1:N con `ordenes_examen` (veterinarioId)
- 1:N con `ordenes_examen` (laboratoristaId)

### 4. USUARIO_ROLES (Tabla de unión)
```
usuario_roles
├── usuario_id (PK, FK)
└── rol_id (PK, FK)
```
**Relaciones:**
- N:1 con `usuarios` (usuario_id)
- N:1 con `roles` (rol_id)

### 5. CLIENTES
```
clientes
├── id (PK)
├── nombre
├── apellido
├── telefono
├── email
├── direccion
├── cedula (UNIQUE)
├── clinicaId (FK)
├── createdAt
└── updatedAt
```
**Relaciones:**
- N:1 con `clinicas` (clinicaId)
- 1:N con `mascotas` (clienteId)

### 6. MASCOTAS
```
mascotas
├── id (PK)
├── nombre
├── especie
├── raza
├── edad
├── fecha_nacimiento
├── peso
├── genero
├── color
├── clienteId (FK)
├── clinicaId (FK)
├── createdAt
└── updatedAt
```
**Relaciones:**
- N:1 con `clientes` (clienteId)
- N:1 con `clinicas` (clinicaId)
- 1:N con `historias_clinicas` (mascotaId)
- 1:N con `ordenes_examen` (mascotaId)

### 7. HISTORIAS_CLINICAS
```
historias_clinicas
├── id (PK)
├── mascotaId (FK)
├── fecha
├── motivo_consulta
├── diagnostico
├── tratamiento
├── observaciones
├── veterinarioId (FK)
├── clinicaId (FK)
├── createdAt
└── updatedAt
```
**Relaciones:**
- N:1 con `mascotas` (mascotaId)
- N:1 con `usuarios` (veterinarioId)
- N:1 con `clinicas` (clinicaId)
- 1:N con `ordenes_examen` (historiaClinicaId)

### 8. ORDENES_EXAMEN
```
ordenes_examen
├── id (PK)
├── mascotaId (FK)
├── historiaClinicaId (FK)
├── tipoExamen
├── fecha_solicitud
├── fecha_realizacion
├── estado
├── observaciones
├── resultados
├── veterinarioId (FK)
├── laboratoristaId (FK)
├── clinicaId (FK)
├── createdAt
└── updatedAt
```
**Relaciones:**
- N:1 con `mascotas` (mascotaId)
- N:1 con `historias_clinicas` (historiaClinicaId)
- N:1 con `usuarios` (veterinarioId) - quien solicita
- N:1 con `usuarios` (laboratoristaId) - quien realiza
- N:1 con `clinicas` (clinicaId)

## Diagrama Visual de Relaciones

```
                    ┌─────────────┐
                    │   CLINICAS  │
                    │    (1:N)    │
                    └──────┬──────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        v                  v                  v
   ┌─────────┐       ┌──────────┐       ┌──────────┐
   │USUARIOS │       │ CLIENTES │       │ MASCOTAS │
   │  (N:M)  │       │   (1:N)  │       │   (1:N)  │
   └────┬────┘       └─────┬────┘       └─────┬────┘
        │                  │                  │
        │                  └─────────┐        │
        │                           │        │
        v                           v        v
   ┌─────────┐              ┌─────────────────────┐
   │  ROLES  │              │     MASCOTAS        │
   │         │              │       (1:N)         │
   └─────────┘              └─────────┬───────────┘
        │                             │
        │                             v
        │                    ┌─────────────────┐
        │                    │ HISTORIAS_      │
        │                    │ CLINICAS (1:N)  │
        │                    └─────────┬───────┘
        │                             │
        │                             v
        │                    ┌─────────────────┐
        └─── (veterinario) ──│ ORDENES_EXAMEN  │
                             │                 │
         ── (laboratorista) ─└─────────────────┘
```

## Cardinalidades Detalladas

### Relación Clinicas → Usuarios (1:N)
- Una clínica puede tener muchos usuarios
- Un usuario pertenece a una sola clínica

### Relación Usuarios ↔ Roles (N:M)
- Un usuario puede tener múltiples roles
- Un rol puede ser asignado a múltiples usuarios

### Relación Clinicas → Clientes (1:N)
- Una clínica puede atender muchos clientes
- Un cliente es atendido por una sola clínica

### Relación Clientes → Mascotas (1:N)
- Un cliente puede tener muchas mascotas
- Una mascota pertenece a un solo cliente

### Relación Mascotas → Historias Clínicas (1:N)
- Una mascota puede tener muchas historias clínicas
- Una historia clínica pertenece a una sola mascota

### Relación Historias Clínicas → Órdenes de Examen (1:N)
- Una historia clínica puede generar muchas órdenes de examen
- Una orden de examen está asociada a una historia clínica

### Relación Usuarios → Historias Clínicas (1:N)
- Un veterinario puede crear muchas historias clínicas
- Una historia clínica es creada por un veterinario

### Relación Usuarios → Órdenes de Examen (1:N) - Doble
- **Como Veterinario**: Un veterinario puede solicitar muchas órdenes
- **Como Laboratorista**: Un laboratorista puede realizar muchas órdenes

## Integridad Referencial

### Cascada (ON DELETE CASCADE)
- `usuario_roles` → `usuarios`
- `usuario_roles` → `roles`
- `mascotas` → `clientes`
- `historias_clinicas` → `mascotas`
- `ordenes_examen` → `mascotas`
- `ordenes_examen` → `historias_clinicas`

### Set Null (ON DELETE SET NULL)
- `usuarios` → `clinicas`
- `clientes` → `clinicas`
- `mascotas` → `clinicas`
- `historias_clinicas` → `usuarios` (veterinario)
- `historias_clinicas` → `clinicas`
- `ordenes_examen` → `usuarios` (veterinario/laboratorista)
- `ordenes_examen` → `clinicas`

## Índices Principales

### Para Optimización de Consultas
- `idx_usuarios_clinica` en usuarios(clinicaId)
- `idx_clientes_cedula` en clientes(cedula)
- `idx_mascotas_cliente` en mascotas(clienteId)
- `idx_historias_mascota` en historias_clinicas(mascotaId)
- `idx_ordenes_historia` en ordenes_examen(historiaClinicaId)
- `idx_ordenes_estado` en ordenes_examen(estado)

### Para Búsquedas Frecuentes
- `idx_clientes_nombre` en clientes(nombre, apellido)
- `idx_historias_fecha` en historias_clinicas(fecha)
- `idx_ordenes_fecha_solicitud` en ordenes_examen(fecha_solicitud)

## Reglas de Negocio Implementadas

1. **Usuarios**: Deben pertenecer a una clínica y tener al menos un rol
2. **Clientes**: Cédula única por sistema
3. **Mascotas**: Deben pertenecer a un cliente válido
4. **Historias Clínicas**: Requieren mascota válida y veterinario asignado
5. **Órdenes de Examen**: Requieren historia clínica y mascota válidas
6. **Órdenes de Examen**: Solo pueden ser completadas por laboratoristas
7. **Estados de Órdenes**: pendiente → en_proceso → completado