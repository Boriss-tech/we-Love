# Modelo Conceptual - Plataforma WeLove

## 📋 Visión General del Sistema

**WeLove** es una plataforma integral de gestión veterinaria que facilita la administración completa de clínicas veterinarias, desde la recepción de clientes hasta la realización de exámenes de laboratorio, proporcionando un flujo de trabajo eficiente y trazabilidad completa de la atención médica veterinaria.

## 🎯 Objetivo Principal

Digitalizar y optimizar todos los procesos operativos de una clínica veterinaria, proporcionando herramientas especializadas para cada rol profesional, manteniendo un historial médico completo y garantizando la calidad en la atención de las mascotas.

## 👥 Actores del Sistema

### 1. **Recepcionista**
- **Rol Principal**: Gestión de entrada y cliente
- **Responsabilidades**:
  - Registrar nuevos clientes
  - Gestionar información de mascotas
  - Agendar citas
  - Recibir y orientar a los clientes
  - Mantener actualizada la información de contacto

### 2. **Especialista/Veterinario**
- **Rol Principal**: Atención médica y diagnóstico
- **Responsabilidades**:
  - Realizar consultas médicas
  - Crear y actualizar historias clínicas
  - Establecer diagnósticos y tratamientos
  - Solicitar órdenes de examen
  - Revisar resultados de laboratorio
  - Proporcionar recomendaciones médicas

### 3. **Laboratorista**
- **Rol Principal**: Análisis y pruebas de laboratorio
- **Responsabilidades**:
  - Recibir órdenes de examen
  - Realizar pruebas y análisis
  - Registrar resultados
  - Mantener equipos de laboratorio
  - Generar reportes de resultados

### 4. **Administrador**
- **Rol Principal**: Gestión global del sistema
- **Responsabilidades**:
  - Gestionar usuarios y permisos
  - Configurar roles y accesos
  - Supervisar operaciones generales
  - Generar reportes administrativos
  - Mantener configuración del sistema

## 📊 Casos de Uso Principales

### **CU01: Gestión de Clientes**
```
Actor: Recepcionista
Flujo Principal:
1. Recepcionista busca cliente por cédula
2. Si no existe, crea nuevo cliente
3. Actualiza información de contacto
4. Registra o actualiza mascotas del cliente
5. Confirma información guardada
```

### **CU02: Atención Médica**
```
Actor: Especialista
Flujo Principal:
1. Especialista selecciona mascota para consulta
2. Crea nueva historia clínica
3. Registra motivo de consulta
4. Realiza examen físico
5. Establece diagnóstico
6. Define tratamiento
7. Si necesario, solicita órdenes de examen
8. Guarda historia clínica completa
```

### **CU03: Gestión de Órdenes de Examen**
```
Actor: Especialista → Laboratorista
Flujo Principal:
1. Especialista crea orden de examen asociada a historia clínica
2. Define tipo de examen requerido
3. Agrega observaciones específicas
4. Laboratorista recibe orden pendiente
5. Marca orden como "en proceso"
6. Realiza el examen solicitado
7. Registra resultados detallados
8. Marca orden como "completada"
9. Especialista revisa resultados
```

### **CU04: Gestión de Usuarios**
```
Actor: Administrador
Flujo Principal:
1. Administrador accede a gestión de usuarios
2. Crea nuevo usuario con datos básicos
3. Asigna uno o múltiples roles
4. Configura permisos específicos
5. Activa cuenta de usuario
6. Usuario puede acceder según sus roles asignados
```

## 🔄 Flujos de Trabajo

### **Flujo 1: Atención Completa de Mascota**

```mermaid
graph TD
    A[Cliente llega con mascota] --> B[Recepcionista registra/actualiza datos]
    B --> C[Especialista recibe mascota]
    C --> D[Crea historia clínica]
    D --> E{¿Requiere exámenes?}
    E -->|Sí| F[Crea orden de examen]
    E -->|No| G[Finaliza consulta]
    F --> H[Laboratorista recibe orden]
    H --> I[Realiza examen]
    I --> J[Registra resultados]
    J --> K[Especialista revisa resultados]
    K --> L[Completa diagnóstico/tratamiento]
    L --> G
    G --> M[Cliente recoge mascota]
```

### **Flujo 2: Procesamiento de Órdenes de Laboratorio**

```mermaid
graph TD
    A[Orden creada por especialista] --> B[Estado: PENDIENTE]
    B --> C[Laboratorista toma orden]
    C --> D[Estado: EN_PROCESO]
    D --> E[Realiza examen]
    E --> F[Registra resultados]
    F --> G[Estado: COMPLETADO]
    G --> H[Especialista notificado]
    H --> I[Revisa resultados]
    I --> J[Actualiza historia clínica]
```

## 🏗️ Arquitectura del Sistema

### **Capa de Presentación**
```
┌─────────────────────────────────────────┐
│           INTERFAZ DE USUARIO           │
├─────────────────────────────────────────┤
│ • Login/Autenticación                   │
│ • Dashboard por roles                   │
│ • Gestión de Clientes                  │
│ • Gestión de Mascotas                  │
│ • Historias Clínicas                   │
│ • Órdenes de Examen                    │
│ • Administración de Usuarios           │
│ • Reportes y Estadísticas             │
└─────────────────────────────────────────┘
```

### **Capa de Lógica de Negocio**
```
┌─────────────────────────────────────────┐
│         CONTROLADORES Y SERVICIOS       │
├─────────────────────────────────────────┤
│ • AuthController (autenticación)        │
│ • ClienteController (gestión clientes) │
│ • MascotaController (gestión mascotas) │
│ • HistoriaController (hist. clínicas)  │
│ • OrdenController (órdenes examen)     │
│ • UsuarioController (gestión usuarios) │
│ • ReporteController (informes)         │
└─────────────────────────────────────────┘
```

### **Capa de Datos**
```
┌─────────────────────────────────────────┐
│            BASE DE DATOS                │
├─────────────────────────────────────────┤
│ • clinicas                             │
│ • usuarios ←→ usuario_roles ←→ roles    │
│ • clientes                             │
│ • mascotas                             │
│ • historias_clinicas                   │
│ • ordenes_examen                       │
└─────────────────────────────────────────┘
```

## 📱 Interfaces de Usuario por Rol

### **Dashboard Recepcionista**
```
┌─────────────────────────────────────────┐
│  [🏠] Dashboard Recepcionista           │
├─────────────────────────────────────────┤
│                                         │
│  📋 ACCIONES RÁPIDAS                   │
│  ┌─────────────┐ ┌─────────────┐       │
│  │ 👤 Nuevo    │ │ 🔍 Buscar   │       │
│  │   Cliente   │ │   Cliente   │       │
│  └─────────────┘ └─────────────┘       │
│                                         │
│  🐕 GESTIÓN DE MASCOTAS                │
│  ┌─────────────┐ ┌─────────────┐       │
│  │ ➕ Nueva    │ │ ✏️ Editar   │       │
│  │   Mascota   │ │   Mascota   │       │
│  └─────────────┘ └─────────────┘       │
│                                         │
│  📊 RESUMEN DEL DÍA                    │
│  • Clientes atendidos: 12              │
│  • Nuevos registros: 3                 │
│  • Mascotas registradas: 5             │
└─────────────────────────────────────────┘
```

### **Dashboard Especialista**
```
┌─────────────────────────────────────────┐
│  [🏠] Dashboard Especialista            │
├─────────────────────────────────────────┤
│                                         │
│  🩺 CONSULTAS MÉDICAS                  │
│  ┌─────────────┐ ┌─────────────┐       │
│  │ 📝 Nueva    │ │ 📋 Ver      │       │
│  │   Historia  │ │   Historias │       │
│  └─────────────┘ └─────────────┘       │
│                                         │
│  🧪 ÓRDENES DE EXAMEN                  │
│  ┌─────────────┐ ┌─────────────┐       │
│  │ ➕ Nueva    │ │ 📊 Ver      │       │
│  │   Orden     │ │   Órdenes   │       │
│  └─────────────┘ └─────────────┘       │
│                                         │
│  📈 ACTIVIDAD RECIENTE                 │
│  • Historias creadas hoy: 8            │
│  • Órdenes solicitadas: 5              │
│  • Resultados pendientes: 2            │
└─────────────────────────────────────────┘
```

### **Dashboard Laboratorista**
```
┌─────────────────────────────────────────┐
│  [🏠] Dashboard Laboratorista           │
├─────────────────────────────────────────┤
│                                         │
│  🧪 ÓRDENES DE EXAMEN                  │
│  ┌─────────────┐ ┌─────────────┐       │
│  │ ⏳ Órdenes  │ │ 🔬 En       │       │
│  │   Pendientes│ │   Proceso   │       │
│  └─────────────┘ └─────────────┘       │
│                                         │
│  ✅ COMPLETAR EXÁMENES                 │
│  ┌─────────────┐ ┌─────────────┐       │
│  │ 📊 Registrar│ │ 📋 Órdenes  │       │
│  │   Resultados│ │   Completadas│      │
│  └─────────────┘ └─────────────┘       │
│                                         │
│  📊 ESTADÍSTICAS                       │
│  • Órdenes pendientes: 3               │
│  • Órdenes en proceso: 2               │
│  • Completadas hoy: 7                  │
└─────────────────────────────────────────┘
```

### **Dashboard Administrador**
```
┌─────────────────────────────────────────┐
│  [🏠] Dashboard Administrador           │
├─────────────────────────────────────────┤
│                                         │
│  👥 GESTIÓN DE USUARIOS                │
│  ┌─────────────┐ ┌─────────────┐       │
│  │ ➕ Nuevo    │ │ ⚙️ Gestionar│       │
│  │   Usuario   │ │   Usuarios  │       │
│  └─────────────┘ └─────────────┘       │
│                                         │
│  🔐 ROLES Y PERMISOS                   │
│  ┌─────────────┐ ┌─────────────┐       │
│  │ 🏷️ Gestionar│ │ 📊 Reportes │       │
│  │   Roles     │ │   Sistema   │       │
│  └─────────────┘ └─────────────┘       │
│                                         │
│  📈 MÉTRICAS GENERALES                 │
│  • Usuarios activos: 15                │
│  • Clientes registrados: 245           │
│  • Mascotas en sistema: 389            │
│  • Órdenes del mes: 127                │
└─────────────────────────────────────────┘
```

## 🔐 Matriz de Permisos

| Funcionalidad | Recepcionista | Especialista | Laboratorista | Administrador |
|---------------|:-------------:|:------------:|:-------------:|:-------------:|
| **Clientes** |
| Ver clientes | ✅ | ✅ | ❌ | ✅ |
| Crear cliente | ✅ | ❌ | ❌ | ✅ |
| Editar cliente | ✅ | ❌ | ❌ | ✅ |
| Eliminar cliente | ✅ | ❌ | ❌ | ✅ |
| **Mascotas** |
| Ver mascotas | ✅ | ✅ | ❌ | ✅ |
| Crear mascota | ✅ | ✅ | ❌ | ✅ |
| Editar mascota | ✅ | ❌ | ❌ | ✅ |
| Eliminar mascota | ✅ | ❌ | ❌ | ✅ |
| **Historias Clínicas** |
| Ver historias | ❌ | ✅ | ❌ | ✅ |
| Crear historia | ❌ | ✅ | ❌ | ✅ |
| Editar historia | ❌ | ✅ | ❌ | ✅ |
| Eliminar historia | ❌ | ❌ | ❌ | ✅ |
| **Órdenes de Examen** |
| Ver órdenes | ❌ | ✅ | ✅ | ✅ |
| Crear orden | ❌ | ✅ | ❌ | ✅ |
| Procesar orden | ❌ | ❌ | ✅ | ✅ |
| Ver resultados | ❌ | ✅ | ✅ | ✅ |
| Eliminar orden | ❌ | ✅ | ❌ | ✅ |
| **Administración** |
| Gestionar usuarios | ❌ | ❌ | ❌ | ✅ |
| Gestionar roles | ❌ | ❌ | ❌ | ✅ |
| Ver reportes | ❌ | ❌ | ❌ | ✅ |

## 📊 Entidades y Relaciones Conceptuales

### **Entidad: CLINICA**
- **Propósito**: Contexto organizacional
- **Atributos Clave**: nombre, dirección, contacto
- **Relaciones**: Contiene usuarios, clientes, mascotas

### **Entidad: USUARIO**
- **Propósito**: Identidad y acceso al sistema
- **Atributos Clave**: credenciales, información personal
- **Relaciones**: Pertenece a clínica, tiene roles, crea historias/órdenes

### **Entidad: CLIENTE**
- **Propósito**: Propietario de mascotas
- **Atributos Clave**: datos personales, contacto, cédula única
- **Relaciones**: Pertenece a clínica, posee mascotas

### **Entidad: MASCOTA**
- **Propósito**: Paciente del sistema
- **Atributos Clave**: datos biológicos, identificación
- **Relaciones**: Pertenece a cliente, tiene historias clínicas

### **Entidad: HISTORIA_CLINICA**
- **Propósito**: Registro médico de consulta
- **Atributos Clave**: diagnóstico, tratamiento, fecha
- **Relaciones**: Pertenece a mascota, creada por veterinario, genera órdenes

### **Entidad: ORDEN_EXAMEN**
- **Propósito**: Solicitud y resultado de análisis
- **Atributos Clave**: tipo examen, estado, resultados
- **Relaciones**: Asociada a historia clínica, procesada por laboratorista

## 🚀 Casos de Uso Extendidos

### **CU05: Seguimiento de Órdenes**
```
Actor: Especialista
Precondición: Orden de examen creada
Flujo Principal:
1. Especialista consulta órdenes pendientes
2. Sistema muestra estado actual de cada orden
3. Para órdenes completadas, puede ver resultados
4. Puede filtrar por estado, fecha, tipo de examen
5. Puede exportar reporte de órdenes
Postcondición: Especialista tiene visibilidad completa del proceso
```

### **CU06: Historial de Mascota**
```
Actor: Especialista
Flujo Principal:
1. Especialista selecciona mascota
2. Sistema muestra historial completo ordenado por fecha
3. Puede ver todas las consultas previas
4. Puede acceder a órdenes de examen asociadas
5. Puede ver resultados de laboratorio
6. Puede generar reporte médico completo
```

### **CU07: Dashboard Personalizado**
```
Actor: Todos los roles
Flujo Principal:
1. Usuario inicia sesión
2. Sistema identifica rol(es) del usuario
3. Presenta dashboard personalizado según permisos
4. Muestra métricas relevantes para su rol
5. Proporciona accesos rápidos a funciones principales
6. Actualiza información en tiempo real
```

## 🔄 Estados y Transiciones

### **Estados de Orden de Examen**
```mermaid
stateDiagram-v2
    [*] --> PENDIENTE : Orden creada
    PENDIENTE --> EN_PROCESO : Laboratorista inicia
    EN_PROCESO --> COMPLETADO : Resultados registrados
    PENDIENTE --> CANCELADO : Orden cancelada
    EN_PROCESO --> CANCELADO : Proceso interrumpido
    COMPLETADO --> [*]
    CANCELADO --> [*]
```

### **Flujo de Datos de Historia Clínica**
```mermaid
flowchart TD
    A[Cliente + Mascota] --> B[Consulta Médica]
    B --> C[Historia Clínica]
    C --> D{¿Requiere Examen?}
    D -->|Sí| E[Orden de Examen]
    D -->|No| F[Historia Completada]
    E --> G[Laboratorio]
    G --> H[Resultados]
    H --> I[Historia Actualizada]
    I --> F
```

## 📋 Reglas de Negocio

### **RN01: Unicidad de Clientes**
- Cada cliente se identifica únicamente por su cédula
- No pueden existir dos clientes con la misma cédula

### **RN02: Asociación Mascota-Cliente**
- Toda mascota debe tener un cliente propietario
- Una mascota no puede cambiar de propietario (integridad histórica)

### **RN03: Historia Clínica Completa**
- Toda historia clínica debe tener al menos motivo de consulta
- Solo veterinarios pueden crear historias clínicas
- Las historias no se pueden eliminar, solo actualizar

### **RN04: Órdenes de Examen**
- Solo se pueden crear órdenes asociadas a una historia clínica existente
- Solo laboratoristas pueden completar órdenes con resultados
- Las órdenes completadas no se pueden modificar

### **RN05: Control de Acceso**
- Cada usuario debe tener al menos un rol asignado
- Los permisos se determinan por la suma de todos los roles
- Solo administradores pueden gestionar usuarios y roles

### **RN06: Trazabilidad**
- Todas las acciones críticas deben quedar registradas con usuario y timestamp
- Los cambios en historias clínicas deben mantener auditoría
- Los resultados de laboratorio deben identificar al laboratorista responsable

## 🎯 Objetivos de Calidad

### **Usabilidad**
- Interfaz intuitiva adaptada a cada rol
- Flujos de trabajo optimizados
- Accesos rápidos a funciones frecuentes

### **Seguridad**
- Autenticación robusta
- Control de acceso granular
- Protección de datos médicos sensibles

### **Confiabilidad**
- Sistema disponible 99.5% del tiempo
- Respaldo automático de datos
- Recuperación ante fallos

### **Performance**
- Tiempo de respuesta < 2 segundos para consultas básicas
- Soporte para múltiples usuarios concurrent
- Optimización de consultas a base de datos

### **Escalabilidad**
- Arquitectura modular para crecimiento
- Soporte multi-clínica
- Capacidad de integración con sistemas externos