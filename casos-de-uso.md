# Modelo de Casos de Uso - Plataforma WeLove

## 📋 Índice de Casos de Uso

### **Autenticación y Seguridad**
- CU001: Iniciar Sesión
- CU002: Cerrar Sesión
- CU003: Cambiar Contraseña

### **Gestión de Clientes**
- CU004: Registrar Cliente
- CU005: Buscar Cliente
- CU006: Actualizar Cliente
- CU007: Eliminar Cliente
- CU008: Listar Clientes

### **Gestión de Mascotas**
- CU009: Registrar Mascota
- CU010: Actualizar Mascota
- CU011: Eliminar Mascota
- CU012: Buscar Mascota
- CU013: Listar Mascotas por Cliente

### **Gestión de Historias Clínicas**
- CU014: Crear Historia Clínica
- CU015: Actualizar Historia Clínica
- CU016: Consultar Historia Clínica
- CU017: Listar Historias por Mascota
- CU018: Generar Reporte Médico

### **Gestión de Órdenes de Examen**
- CU019: Crear Orden de Examen
- CU020: Procesar Orden de Examen
- CU021: Registrar Resultados
- CU022: Consultar Órdenes
- CU023: Cancelar Orden
- CU024: Filtrar Órdenes por Estado

### **Administración del Sistema**
- CU025: Gestionar Usuarios
- CU026: Asignar Roles
- CU027: Configurar Permisos
- CU028: Generar Reportes
- CU029: Backup del Sistema

---

## 🔐 Casos de Uso - Autenticación y Seguridad

### **CU001: Iniciar Sesión**

**Actor Principal:** Todos los usuarios
**Alcance:** Sistema WeLove
**Nivel:** Objetivo del usuario

**Resumen:** El usuario se autentica en el sistema para acceder a las funcionalidades según sus roles asignados.

**Precondiciones:** 
- El usuario debe tener una cuenta activa
- El sistema debe estar disponible

**Flujo Principal:**
1. El usuario accede a la pantalla de login
2. El usuario ingresa nombre de usuario y contraseña
3. El usuario hace clic en "Ingresar"
4. El sistema valida las credenciales
5. El sistema carga los roles del usuario
6. El sistema redirige al dashboard apropiado según el rol principal
7. El sistema registra el inicio de sesión

**Flujos Alternativos:**

**4a. Credenciales inválidas:**
- 4a1. El sistema muestra mensaje "Credenciales inválidas"
- 4a2. El usuario puede reintentar desde el paso 2
- 4a3. Después de 3 intentos fallidos, el sistema bloquea temporalmente la cuenta

**4b. Usuario desactivado:**
- 4b1. El sistema muestra mensaje "Usuario desactivado"
- 4b2. El caso de uso termina

**Postcondiciones:**
- El usuario está autenticado y puede acceder a funcionalidades según sus permisos
- La sesión queda registrada en el sistema

---

### **CU002: Cerrar Sesión**

**Actor Principal:** Todos los usuarios autenticados
**Alcance:** Sistema WeLove
**Nivel:** Objetivo del usuario

**Resumen:** El usuario cierra su sesión activa en el sistema.

**Precondiciones:** El usuario debe estar autenticado

**Flujo Principal:**
1. El usuario hace clic en el botón "Cerrar Sesión"
2. El sistema invalida la sesión actual
3. El sistema limpia los datos de sesión local
4. El sistema registra el cierre de sesión
5. El sistema redirige a la pantalla de login

**Postcondiciones:** El usuario no tiene acceso a funcionalidades del sistema

---

## 👥 Casos de Uso - Gestión de Clientes

### **CU004: Registrar Cliente**

**Actor Principal:** Recepcionista
**Actores Secundarios:** Administrador
**Alcance:** Sistema WeLove
**Nivel:** Objetivo del usuario

**Resumen:** Se registra un nuevo cliente en el sistema con toda su información personal y de contacto.

**Precondiciones:** 
- El usuario tiene permisos de crear clientes
- La cédula no debe existir en el sistema

**Flujo Principal:**
1. El usuario selecciona "Nuevo Cliente" en el dashboard
2. El sistema presenta el formulario de registro
3. El usuario ingresa datos obligatorios:
   - Nombre
   - Apellido
   - Cédula
4. El usuario puede ingresar datos opcionales:
   - Teléfono
   - Email
   - Dirección
5. El usuario hace clic en "Guardar Cliente"
6. El sistema valida los datos ingresados
7. El sistema verifica que la cédula no existe
8. El sistema genera un ID único para el cliente
9. El sistema guarda el cliente en la base de datos
10. El sistema muestra mensaje de confirmación
11. El sistema redirige a la lista de clientes

**Flujos Alternativos:**

**6a. Datos inválidos:**
- 6a1. El sistema muestra errores de validación específicos
- 6a2. El usuario corrige los datos y continúa desde el paso 5

**7a. Cédula ya existe:**
- 7a1. El sistema muestra mensaje "Ya existe un cliente con esta cédula"
- 7a2. El sistema ofrece opción de buscar el cliente existente
- 7a3. El usuario puede cancelar o buscar el cliente

**9a. Error en base de datos:**
- 9a1. El sistema muestra mensaje "Error al guardar cliente"
- 9a2. El usuario puede reintentar desde el paso 5

**Postcondiciones:** 
- El cliente está registrado en el sistema
- El cliente puede ser asociado a mascotas

**Validaciones:**
- Nombre: máximo 100 caracteres, solo letras y espacios
- Apellido: máximo 100 caracteres, solo letras y espacios
- Cédula: formato válido según país, único en el sistema
- Email: formato de email válido (si se proporciona)
- Teléfono: formato numérico (si se proporciona)

---

### **CU005: Buscar Cliente**

**Actor Principal:** Recepcionista, Especialista, Administrador
**Alcance:** Sistema WeLove
**Nivel:** Subfunción

**Resumen:** Se busca un cliente en el sistema utilizando diferentes criterios de búsqueda.

**Precondiciones:** 
- El usuario tiene permisos para ver clientes
- Deben existir clientes en el sistema

**Flujo Principal:**
1. El usuario accede a la función "Buscar Cliente"
2. El sistema presenta opciones de búsqueda:
   - Por cédula (búsqueda exacta)
   - Por nombre/apellido (búsqueda parcial)
3. El usuario ingresa el criterio de búsqueda
4. El usuario hace clic en "Buscar"
5. El sistema ejecuta la búsqueda
6. El sistema muestra los resultados encontrados
7. El usuario puede seleccionar un cliente específico
8. El sistema muestra los detalles del cliente seleccionado

**Flujos Alternativos:**

**5a. No se encuentran resultados:**
- 5a1. El sistema muestra mensaje "No se encontraron clientes"
- 5a2. El usuario puede modificar criterios o registrar nuevo cliente

**3a. Búsqueda por cédula:**
- 3a1. El usuario ingresa cédula completa
- 3a2. El sistema busca coincidencia exacta
- 3a3. Si encuentra, muestra directamente el cliente

**3b. Búsqueda por nombre:**
- 3b1. El usuario ingresa parte del nombre o apellido
- 3b2. El sistema busca coincidencias parciales
- 3b3. El sistema muestra lista de clientes que coinciden

**Postcondiciones:** El usuario tiene acceso a la información del cliente buscado

---

## 🐕 Casos de Uso - Gestión de Mascotas

### **CU009: Registrar Mascota**

**Actor Principal:** Recepcionista, Especialista
**Actores Secundarios:** Administrador
**Alcance:** Sistema WeLove
**Nivel:** Objetivo del usuario

**Resumen:** Se registra una nueva mascota asociada a un cliente existente.

**Precondiciones:** 
- El usuario tiene permisos para crear mascotas
- Debe existir un cliente válido en el sistema

**Flujo Principal:**
1. El usuario busca y selecciona el cliente propietario
2. El usuario selecciona "Nueva Mascota" desde el perfil del cliente
3. El sistema presenta el formulario de registro de mascota
4. El usuario ingresa datos obligatorios:
   - Nombre de la mascota
   - Especie
   - Género (Macho/Hembra)
5. El usuario puede ingresar datos opcionales:
   - Raza
   - Edad
   - Fecha de nacimiento
   - Peso
   - Color
6. El usuario hace clic en "Guardar Mascota"
7. El sistema valida los datos ingresados
8. El sistema genera un ID único para la mascota
9. El sistema asocia la mascota al cliente seleccionado
10. El sistema guarda la mascota en la base de datos
11. El sistema muestra mensaje de confirmación
12. El sistema actualiza la lista de mascotas del cliente

**Flujos Alternativos:**

**1a. Cliente no seleccionado:**
- 1a1. El usuario debe buscar y seleccionar un cliente válido
- 1a2. Continúa desde el paso 2

**7a. Datos inválidos:**
- 7a1. El sistema muestra errores de validación específicos
- 7a2. El usuario corrige los datos y continúa desde el paso 6

**10a. Error en base de datos:**
- 10a1. El sistema muestra mensaje "Error al guardar mascota"
- 10a2. El usuario puede reintentar desde el paso 6

**Postcondiciones:** 
- La mascota está registrada y asociada al cliente
- La mascota puede tener historias clínicas

**Validaciones:**
- Nombre: máximo 100 caracteres, requerido
- Especie: máximo 50 caracteres, requerido
- Género: solo "macho" o "hembra"
- Edad: número positivo (si se proporciona)
- Peso: número decimal positivo (si se proporciona)
- Fecha nacimiento: fecha válida no futura (si se proporciona)

---

## 🩺 Casos de Uso - Gestión de Historias Clínicas

### **CU014: Crear Historia Clínica**

**Actor Principal:** Especialista (Veterinario)
**Actores Secundarios:** Administrador
**Alcance:** Sistema WeLove
**Nivel:** Objetivo del usuario

**Resumen:** El veterinario crea una nueva historia clínica para registrar una consulta médica de una mascota.

**Precondiciones:** 
- El usuario debe tener rol de especialista o administrador
- Debe existir una mascota válida en el sistema
- El veterinario debe estar autenticado

**Flujo Principal:**
1. El veterinario busca y selecciona la mascota
2. El veterinario accede a "Nueva Historia Clínica"
3. El sistema presenta el formulario de historia clínica
4. El sistema pre-llena fecha actual y datos del veterinario
5. El veterinario ingresa información de la consulta:
   - Motivo de consulta (obligatorio)
   - Diagnóstico
   - Tratamiento
   - Observaciones
6. El veterinario revisa la información ingresada
7. El veterinario hace clic en "Guardar Historia"
8. El sistema valida los datos
9. El sistema genera un ID único para la historia
10. El sistema asocia la historia a la mascota y veterinario
11. El sistema guarda la historia en la base de datos
12. El sistema muestra mensaje de confirmación
13. El sistema ofrece opciones adicionales:
    - Crear orden de examen
    - Ver historial completo de la mascota
    - Crear nueva historia

**Flujos Alternativos:**

**8a. Motivo de consulta vacío:**
- 8a1. El sistema muestra error "El motivo de consulta es obligatorio"
- 8a2. El veterinario debe ingresar el motivo
- 8a3. Continúa desde el paso 7

**11a. Error al guardar:**
- 11a1. El sistema muestra mensaje de error
- 11a2. El sistema mantiene los datos ingresados
- 11a3. El veterinario puede reintentar desde el paso 7

**13a. Crear orden de examen:**
- 13a1. El sistema inicia el caso de uso CU019
- 13a2. La orden se asocia automáticamente a esta historia

**Postcondiciones:** 
- La historia clínica está registrada en el sistema
- Queda trazabilidad de la consulta médica
- Se puede asociar órdenes de examen a esta historia

**Reglas de Negocio:**
- Solo veterinarios pueden crear historias clínicas
- Cada historia debe tener al menos motivo de consulta
- La fecha se registra automáticamente
- El veterinario queda identificado como creador

---

### **CU015: Actualizar Historia Clínica**

**Actor Principal:** Especialista (Veterinario)
**Actores Secundarios:** Administrador
**Alcance:** Sistema WeLove
**Nivel:** Objetivo del usuario

**Resumen:** El veterinario actualiza información de una historia clínica existente.

**Precondiciones:** 
- Debe existir una historia clínica en el sistema
- El usuario debe tener permisos de edición
- Solo el veterinario creador o administrador puede editar

**Flujo Principal:**
1. El veterinario busca la historia clínica a actualizar
2. El veterinario selecciona "Editar Historia"
3. El sistema verifica permisos de edición
4. El sistema presenta el formulario con datos actuales
5. El veterinario modifica los campos deseados
6. El veterinario hace clic en "Actualizar Historia"
7. El sistema valida los cambios
8. El sistema registra la modificación con timestamp
9. El sistema guarda los cambios
10. El sistema muestra confirmación de actualización

**Flujos Alternativos:**

**3a. Sin permisos de edición:**
- 3a1. El sistema muestra mensaje "Sin permisos para editar"
- 3a2. El caso de uso termina

**7a. Datos inválidos:**
- 7a1. El sistema muestra errores específicos
- 7a2. El veterinario corrige y continúa desde paso 6

**Postcondiciones:** 
- La historia clínica está actualizada
- Se mantiene trazabilidad de modificaciones

---

## 🧪 Casos de Uso - Gestión de Órdenes de Examen

### **CU019: Crear Orden de Examen**

**Actor Principal:** Especialista (Veterinario)
**Actores Secundarios:** Administrador
**Alcance:** Sistema WeLove
**Nivel:** Objetivo del usuario

**Resumen:** El veterinario crea una orden de examen asociada a una historia clínica específica.

**Precondiciones:** 
- El usuario debe tener rol de especialista o administrador
- Debe existir una historia clínica válida
- El veterinario debe estar autenticado

**Flujo Principal:**
1. El veterinario accede desde una historia clínica específica
2. El veterinario selecciona "Nueva Orden de Examen"
3. El sistema presenta el formulario de orden
4. El sistema pre-llena:
   - Historia clínica asociada
   - Fecha de solicitud actual
   - Veterinario solicitante
   - Estado inicial "PENDIENTE"
5. El veterinario ingresa información requerida:
   - Tipo de examen (obligatorio)
   - Observaciones específicas
6. El veterinario revisa la información
7. El veterinario hace clic en "Crear Orden"
8. El sistema valida los datos
9. El sistema genera ID único para la orden
10. El sistema asocia la orden a historia clínica y mascota
11. El sistema guarda la orden con estado PENDIENTE
12. El sistema muestra confirmación
13. El sistema notifica a laboratoristas (opcional)

**Flujos Alternativos:**

**8a. Tipo de examen no especificado:**
- 8a1. El sistema muestra error "Debe especificar tipo de examen"
- 8a2. El veterinario ingresa el tipo de examen
- 8a3. Continúa desde el paso 7

**11a. Error al guardar orden:**
- 11a1. El sistema muestra mensaje de error
- 11a2. El sistema mantiene los datos ingresados
- 11a3. El veterinario puede reintentar

**1a. Acceso directo (sin historia clínica):**
- 1a1. El veterinario debe seleccionar historia clínica
- 1a2. El sistema valida la historia seleccionada
- 1a3. Continúa desde el paso 3

**Postcondiciones:** 
- La orden está creada y disponible para laboratoristas
- Queda trazabilidad de la solicitud médica
- El laboratorista puede procesar la orden

**Tipos de Examen Comunes:**
- Hemograma completo
- Perfil bioquímico
- Uroanálisis
- Coprológico
- Radiografía
- Ecografía
- Biopsia
- Cultivo bacteriano

---

### **CU020: Procesar Orden de Examen**

**Actor Principal:** Laboratorista
**Actores Secundarios:** Administrador
**Alcance:** Sistema WeLove
**Nivel:** Objetivo del usuario

**Resumen:** El laboratorista toma una orden pendiente y la marca como en proceso para realizar el examen.

**Precondiciones:** 
- El usuario debe tener rol de laboratorista o administrador
- Debe existir al menos una orden con estado PENDIENTE

**Flujo Principal:**
1. El laboratorista accede a "Órdenes Pendientes"
2. El sistema muestra lista de órdenes con estado PENDIENTE
3. El laboratorista selecciona una orden específica
4. El laboratorista revisa detalles de la orden:
   - Tipo de examen solicitado
   - Mascota y cliente
   - Observaciones del veterinario
   - Fecha de solicitud
5. El laboratorista hace clic en "Iniciar Proceso"
6. El sistema cambia estado a EN_PROCESO
7. El sistema registra laboratorista asignado
8. El sistema registra timestamp de inicio
9. El sistema muestra confirmación
10. El laboratorista procede a realizar el examen físico

**Flujos Alternativos:**

**2a. No hay órdenes pendientes:**
- 2a1. El sistema muestra "No hay órdenes pendientes"
- 2a2. El caso de uso termina

**5a. Orden ya tomada por otro laboratorista:**
- 5a1. El sistema muestra "Esta orden ya está siendo procesada"
- 5a2. El laboratorista selecciona otra orden
- 5a3. Continúa desde el paso 3

**6a. Error al cambiar estado:**
- 6a1. El sistema muestra mensaje de error
- 6a2. El laboratorista puede reintentar
- 6a3. Si persiste, contactar administrador

**Postcondiciones:** 
- La orden está en estado EN_PROCESO
- El laboratorista está asignado como responsable
- Otros laboratoristas no pueden tomar la misma orden

---

### **CU021: Registrar Resultados**

**Actor Principal:** Laboratorista
**Actores Secundarios:** Administrador
**Alcance:** Sistema WeLove
**Nivel:** Objetivo del usuario

**Resumen:** El laboratorista registra los resultados de un examen completado y finaliza la orden.

**Precondiciones:** 
- La orden debe estar en estado EN_PROCESO
- El laboratorista debe ser el asignado a la orden
- Los exámenes físicos deben estar completados

**Flujo Principal:**
1. El laboratorista accede a "Mis Órdenes en Proceso"
2. El sistema muestra órdenes asignadas al laboratorista
3. El laboratorista selecciona la orden a finalizar
4. El laboratorista hace clic en "Registrar Resultados"
5. El sistema presenta formulario de resultados
6. El laboratorista ingresa:
   - Resultados detallados (obligatorio)
   - Observaciones adicionales
   - Fecha de realización (por defecto hoy)
7. El laboratorista revisa la información
8. El laboratorista hace clic en "Finalizar Orden"
9. El sistema valida que hay resultados
10. El sistema cambia estado a COMPLETADO
11. El sistema registra fecha de completado
12. El sistema guarda todos los datos
13. El sistema muestra confirmación
14. El sistema notifica al veterinario solicitante (opcional)

**Flujos Alternativos:**

**9a. Resultados vacíos:**
- 9a1. El sistema muestra error "Debe ingresar los resultados"
- 9a2. El laboratorista ingresa resultados
- 9a3. Continúa desde el paso 8

**12a. Error al guardar:**
- 12a1. El sistema muestra mensaje de error
- 12a2. Los datos se mantienen en el formulario
- 12a3. El laboratorista puede reintentar

**3a. Orden no encontrada o no asignada:**
- 3a1. El sistema muestra error de permisos
- 3a2. El caso de uso termina

**Postcondiciones:** 
- La orden está completada con resultados
- Los resultados están disponibles para el veterinario
- La orden no aparece más en pendientes

**Formato de Resultados:**
- Texto libre con formato estructurado
- Valores numéricos cuando aplique
- Interpretación del laboratorista
- Recomendaciones adicionales si las hay

---

## 👤 Casos de Uso - Administración del Sistema

### **CU025: Gestionar Usuarios**

**Actor Principal:** Administrador
**Alcance:** Sistema WeLove
**Nivel:** Objetivo del usuario

**Resumen:** El administrador crea, modifica y gestiona usuarios del sistema.

**Precondiciones:** 
- El usuario debe tener rol de administrador
- El administrador debe estar autenticado

**Flujo Principal:**
1. El administrador accede a "Gestión de Usuarios"
2. El sistema muestra lista de usuarios existentes
3. El administrador selecciona una acción:
   - Crear nuevo usuario
   - Editar usuario existente
   - Desactivar usuario
   - Ver detalles de usuario
4. **Para crear usuario:**
   - 4a. Ingresa datos básicos (username, nombre, apellido)
   - 4b. Asigna contraseña temporal
   - 4c. Selecciona roles a asignar
   - 4d. El sistema valida y crea el usuario
5. **Para editar usuario:**
   - 5a. Modifica información personal
   - 5b. Cambia asignación de roles
   - 5c. El sistema valida y actualiza
6. El sistema confirma la operación realizada

**Flujos Alternativos:**

**4a. Username ya existe:**
- El sistema solicita un username diferente

**4d. Error de validación:**
- El sistema muestra errores específicos
- El administrador corrige y reintenta

**Postcondiciones:** 
- Los usuarios están gestionados según la acción realizada
- Los cambios se reflejan inmediatamente en el sistema

---

### **CU026: Asignar Roles**

**Actor Principal:** Administrador
**Alcance:** Sistema WeLove
**Nivel:** Subfunción

**Resumen:** El administrador asigna o modifica los roles de un usuario específico.

**Precondiciones:** 
- Debe existir el usuario en el sistema
- Deben existir roles configurados

**Flujo Principal:**
1. El administrador selecciona un usuario
2. El administrador accede a "Gestionar Roles"
3. El sistema muestra roles actuales del usuario
4. El sistema muestra roles disponibles
5. El administrador selecciona/deselecciona roles
6. El administrador confirma los cambios
7. El sistema actualiza las asignaciones
8. El sistema invalida sesiones activas del usuario (si aplica)

**Postcondiciones:** El usuario tiene los nuevos roles asignados

---

## 📊 Diagramas de Casos de Uso

### **Diagrama General del Sistema**

```mermaid
graph TD
    subgraph "Actores"
        R[Recepcionista]
        E[Especialista]
        L[Laboratorista]
        A[Administrador]
    end
    
    subgraph "Autenticación"
        CU001[Login]
        CU002[Logout]
        CU003[Cambiar Password]
    end
    
    subgraph "Gestión Clientes"
        CU004[Registrar Cliente]
        CU005[Buscar Cliente]
        CU006[Actualizar Cliente]
        CU007[Eliminar Cliente]
    end
    
    subgraph "Gestión Mascotas"
        CU009[Registrar Mascota]
        CU010[Actualizar Mascota]
        CU011[Eliminar Mascota]
        CU012[Buscar Mascota]
    end
    
    subgraph "Historias Clínicas"
        CU014[Crear Historia]
        CU015[Actualizar Historia]
        CU016[Consultar Historia]
        CU017[Listar Historias]
    end
    
    subgraph "Órdenes Examen"
        CU019[Crear Orden]
        CU020[Procesar Orden]
        CU021[Registrar Resultados]
        CU022[Consultar Órdenes]
    end
    
    subgraph "Administración"
        CU025[Gestionar Usuarios]
        CU026[Asignar Roles]
        CU027[Configurar Permisos]
        CU028[Reportes]
    end
    
    %% Relaciones de Actores
    R --> CU001
    R --> CU004
    R --> CU005
    R --> CU009
    R --> CU010
    
    E --> CU001
    E --> CU005
    E --> CU012
    E --> CU014
    E --> CU015
    E --> CU019
    E --> CU022
    
    L --> CU001
    L --> CU020
    L --> CU021
    L --> CU022
    
    A --> CU001
    A --> CU025
    A --> CU026
    A --> CU027
    A --> CU028
```

### **Diagrama de Flujo de Órdenes de Examen**

```mermaid
sequenceDiagram
    participant V as Veterinario
    participant S as Sistema
    participant L as Laboratorista
    
    Note over V,L: Flujo Completo de Orden de Examen
    
    V->>S: Crear orden (CU019)
    S->>S: Estado = PENDIENTE
    S-->>V: Confirmación
    
    L->>S: Ver órdenes pendientes
    S-->>L: Lista de órdenes
    L->>S: Procesar orden (CU020)
    S->>S: Estado = EN_PROCESO
    S-->>L: Orden asignada
    
    Note over L: Realiza examen físico
    
    L->>S: Registrar resultados (CU021)
    S->>S: Estado = COMPLETADO
    S-->>L: Confirmación
    S-->>V: Notificación (opcional)
    
    V->>S: Consultar resultados (CU022)
    S-->>V: Resultados completos
```

## 🔍 Matriz de Trazabilidad

| Caso de Uso | Requerimientos Funcionales | Requerimientos No Funcionales |
|-------------|---------------------------|--------------------------------|
| CU001 | RF001: Autenticación de usuarios | RNF001: Seguridad de credenciales |
| CU004 | RF002: Registro de clientes | RNF002: Validación de datos |
| CU009 | RF003: Registro de mascotas | RNF003: Integridad referencial |
| CU014 | RF004: Historias clínicas | RNF004: Trazabilidad médica |
| CU019 | RF005: Órdenes de examen | RNF005: Flujo de trabajo |
| CU020 | RF006: Procesamiento lab | RNF006: Control de estados |
| CU021 | RF007: Resultados de lab | RNF007: Completitud de datos |
| CU025 | RF008: Gestión de usuarios | RNF008: Control de acceso |

## 📋 Validaciones Globales

### **Validaciones de Entrada**
- Todos los campos de texto: sanitización contra XSS
- Campos numéricos: validación de rango y formato
- Fechas: formato válido y rangos lógicos
- Emails: formato RFC válido

### **Validaciones de Negocio**
- Unicidad de cédulas de clientes
- Asociación válida mascota-cliente
- Solo veterinarios crean historias clínicas
- Solo laboratoristas completan órdenes
- Estados válidos en transiciones

### **Validaciones de Seguridad**
- Verificación de permisos en cada operación
- Validación de sesión activa
- Logs de auditoría para acciones críticas
- Protección contra ataques de inyección

## 🎯 Criterios de Aceptación Generales

### **Para todos los casos de uso:**
1. El sistema debe validar permisos antes de ejecutar acciones
2. Todas las operaciones deben tener retroalimentación visual
3. Los errores deben ser descriptivos y orientar la solución
4. Las operaciones críticas deben quedar registradas en logs
5. El tiempo de respuesta no debe exceder 3 segundos
6. La interfaz debe ser responsive y accesible

### **Para casos de uso de datos:**
1. Los datos obligatorios deben estar claramente marcados
2. Las validaciones deben ejecutarse en tiempo real
3. Los datos deben persistir correctamente en la base de datos
4. Debe existir confirmación visual de operaciones exitosas

### **Para casos de uso de workflow:**
1. Los cambios de estado deben ser atómicos
2. Las notificaciones deben enviarse a actores relevantes
3. El historial de cambios debe quedar registrado
4. Las operaciones deben ser reversibles cuando sea apropiado