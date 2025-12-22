# Diagramas de Secuencias - Sistema WeLove

## 📋 Índice de Diagramas

### **Autenticación y Sesiones**
1. [Iniciar Sesión](#1-iniciar-sesión)
2. [Cerrar Sesión](#2-cerrar-sesión)

### **Gestión de Clientes y Mascotas**
3. [Registrar Cliente](#3-registrar-cliente)
4. [Buscar Cliente](#4-buscar-cliente)
5. [Registrar Mascota](#5-registrar-mascota)

### **Flujo Médico Completo**
6. [Crear Historia Clínica](#6-crear-historia-clínica)
7. [Crear Orden de Examen](#7-crear-orden-de-examen)
8. [Procesar Orden de Examen](#8-procesar-orden-de-examen)
9. [Registrar Resultados](#9-registrar-resultados)
10. [Flujo Completo de Atención](#10-flujo-completo-de-atención)

### **Administración del Sistema**
11. [Gestionar Usuarios](#11-gestionar-usuarios)
12. [Asignar Roles](#12-asignar-roles)

---

## 1. Iniciar Sesión

```mermaid
sequenceDiagram
    participant U as Usuario
    participant LV as LoginView
    participant AC as AuthController
    participant AS as AuthService
    participant API as ApiService
    participant DB as Base de Datos
    participant App as App
    
    Note over U,DB: Proceso de Autenticación
    
    U->>LV: Ingresa credenciales
    U->>LV: Hace clic en "Ingresar"
    LV->>AC: Evento submit del formulario
    AC->>AC: performLogin()
    
    AC->>LV: Deshabilita botón submit
    AC->>LV: Cambia texto a "Ingresando..."
    
    AC->>AS: login(username, password)
    AS->>API: post('/api/login', credentials)
    API->>DB: SELECT usuario con credenciales
    
    alt Credenciales válidas
        DB-->>API: Datos del usuario y roles
        API-->>AS: { userId, roles, nombre, apellido }
        AS->>AS: Guarda datos en sessionStorage
        AS-->>AC: success: true
        
        AC->>LV: Muestra notificación de éxito
        AC->>App: onLoginSuccess() callback
        App->>App: start() - carga dashboard según roles
        
    else Credenciales inválidas
        DB-->>API: No encuentra usuario
        API-->>AS: Error 401
        AS-->>AC: success: false
        
        AC->>LV: Muestra mensaje de error
        AC->>LV: Rehabilita botón submit
        AC->>LV: Restaura texto "Ingresar"
        
    else Error del servidor
        DB-->>API: Error de conexión
        API-->>AS: Error 500
        AS-->>AC: throw Error
        
        AC->>LV: Muestra error de servidor
        AC->>LV: Rehabilita botón submit
    end
```

---

## 2. Cerrar Sesión

```mermaid
sequenceDiagram
    participant U as Usuario
    participant LV as LayoutView
    participant NC as NavController
    participant AS as AuthService
    participant App as App
    
    Note over U,App: Proceso de Cierre de Sesión
    
    U->>LV: Hace clic en "Cerrar Sesión"
    LV->>NC: Evento click del botón logout
    NC->>AS: logout()
    
    AS->>AS: Limpia sessionStorage
    AS->>AS: user = null
    
    NC->>App: onLogout() callback
    App->>App: start() - detecta usuario no autenticado
    App->>LV: Limpia contenido actual
    App->>AuthController: init() - muestra login
    AuthController->>LoginView: render() - pantalla de login
```

---

## 3. Registrar Cliente

```mermaid
sequenceDiagram
    participant R as Recepcionista
    participant CV as ClientesView
    participant CC as ClientesController
    participant API as ApiService
    participant DB as Base de Datos
    participant NS as NotificationService
    
    Note over R,NS: Registro de Nuevo Cliente
    
    R->>CV: Hace clic en "Nuevo Cliente"
    CV->>CC: Evento nuevo cliente
    CC->>CV: render() formulario de cliente
    
    R->>CV: Completa datos del formulario
    R->>CV: Hace clic en "Guardar Cliente"
    
    CV->>CC: Evento submit del formulario
    CC->>CC: validateClientData()
    
    alt Datos válidos
        CC->>API: post('/api/clientes', clientData)
        API->>DB: INSERT INTO clientes
        
        alt Cliente creado exitosamente
            DB-->>API: Cliente insertado con ID
            API-->>CC: { success: true, data: cliente }
            CC->>NS: success("Cliente registrado exitosamente")
            CC->>CV: redirect a lista de clientes
            CC->>CV: updateClientesList()
            
        else Cédula duplicada
            DB-->>API: Error ER_DUP_ENTRY
            API-->>CC: { success: false, message: "Cédula ya existe" }
            CC->>NS: error("Ya existe un cliente con esta cédula")
            CC->>CV: highlightField('cedula')
            
        else Error de base de datos
            DB-->>API: Error de conexión
            API-->>CC: { success: false, message: "Error interno" }
            CC->>NS: error("Error al guardar cliente")
        end
        
    else Datos inválidos
        CC->>CV: showValidationErrors(errors)
        CC->>NS: warning("Por favor corrija los errores")
    end
```

---

## 4. Buscar Cliente

```mermaid
sequenceDiagram
    participant U as Usuario
    participant CV as ClientesView
    participant CC as ClientesController
    participant API as ApiService
    participant DB as Base de Datos
    
    Note over U,DB: Búsqueda de Cliente
    
    U->>CV: Ingresa criterio de búsqueda
    U->>CV: Hace clic en "Buscar"
    
    CV->>CC: Evento búsqueda
    CC->>CC: validateSearchCriteria()
    
    alt Búsqueda por cédula
        CC->>API: get('/api/clientes/' + cedula)
        API->>DB: SELECT * FROM clientes WHERE cedula = ?
        
        alt Cliente encontrado
            DB-->>API: Datos del cliente
            API-->>CC: Cliente con mascotas
            CC->>CV: displayClientDetails(cliente)
            CC->>CV: showMascotasList(cliente.mascotas)
            
        else Cliente no encontrado
            DB-->>API: Resultado vacío
            API-->>CC: Error 404
            CC->>CV: showMessage("Cliente no encontrado")
            CC->>CV: clearResults()
        end
        
    else Búsqueda por nombre
        CC->>API: get('/api/clientes/search/' + termino)
        API->>DB: SELECT * FROM clientes WHERE nombre LIKE ? OR apellido LIKE ?
        
        alt Clientes encontrados
            DB-->>API: Lista de clientes
            API-->>CC: Array de clientes
            CC->>CV: displayClientsList(clientes)
            
        else Sin resultados
            DB-->>API: Array vacío
            API-->>CC: []
            CC->>CV: showMessage("No se encontraron clientes")
        end
    end
```

---

## 5. Registrar Mascota

```mermaid
sequenceDiagram
    participant R as Recepcionista
    participant MV as MascotasView
    participant MC as MascotasController
    participant API as ApiService
    participant DB as Base de Datos
    participant NS as NotificationService
    
    Note over R,NS: Registro de Nueva Mascota
    
    R->>MV: Selecciona cliente propietario
    R->>MV: Hace clic en "Nueva Mascota"
    
    MV->>MC: Evento nueva mascota
    MC->>MC: validateClientSelected()
    MC->>MV: render() formulario de mascota
    MV->>MV: preloadClientInfo()
    
    R->>MV: Completa datos de la mascota
    R->>MV: Hace clic en "Guardar Mascota"
    
    MV->>MC: Evento submit del formulario
    MC->>MC: validateMascotaData()
    
    alt Datos válidos
        MC->>API: post('/api/mascotas', mascotaData)
        API->>DB: INSERT INTO mascotas
        
        alt Mascota creada exitosamente
            DB-->>API: Mascota insertada con ID
            API-->>MC: { success: true, data: mascota }
            MC->>NS: success("Mascota registrada exitosamente")
            MC->>MV: addMascotaToClientList(mascota)
            MC->>MV: clearForm()
            
        else Error de base de datos
            DB-->>API: Error de inserción
            API-->>MC: { success: false, message: "Error interno" }
            MC->>NS: error("Error al guardar mascota")
        end
        
    else Datos inválidos
        MC->>MV: showValidationErrors(errors)
        MC->>NS: warning("Por favor corrija los errores")
    end
```

---

## 6. Crear Historia Clínica

```mermaid
sequenceDiagram
    participant V as Veterinario
    participant HV as HistoriasView
    participant HC as HistoriasController
    participant API as ApiService
    participant DB as Base de Datos
    participant NS as NotificationService
    
    Note over V,NS: Creación de Historia Clínica
    
    V->>HV: Selecciona mascota para consulta
    V->>HV: Hace clic en "Nueva Historia"
    
    HV->>HC: Evento nueva historia
    HC->>HC: validateMascotaSelected()
    HC->>HV: render() formulario historia clínica
    HV->>HV: preloadMascotaInfo()
    HV->>HV: setCurrentDate()
    HV->>HV: setVeterinarioInfo()
    
    V->>HV: Ingresa motivo de consulta
    V->>HV: Ingresa diagnóstico
    V->>HV: Ingresa tratamiento
    V->>HV: Ingresa observaciones
    V->>HV: Hace clic en "Guardar Historia"
    
    HV->>HC: Evento submit del formulario
    HC->>HC: validateHistoriaData()
    
    alt Datos válidos (motivo consulta requerido)
        HC->>API: post('/api/historias-clinicas', historiaData)
        API->>DB: INSERT INTO historias_clinicas
        
        alt Historia creada exitosamente
            DB-->>API: Historia insertada con ID
            API-->>HC: Historia completa
            HC->>NS: success("Historia clínica guardada")
            HC->>HV: showHistoriaDetails(historia)
            
            HC->>HV: showPostCreationOptions()
            Note over HV: Opciones: Crear orden examen, Ver historial, Nueva historia
            
        else Error de base de datos
            DB-->>API: Error de inserción
            API-->>HC: Error 500
            HC->>NS: error("Error al guardar historia")
        end
        
    else Motivo consulta vacío
        HC->>HV: highlightField('motivo_consulta')
        HC->>NS: error("El motivo de consulta es obligatorio")
    end
```

---

## 7. Crear Orden de Examen

```mermaid
sequenceDiagram
    participant V as Veterinario
    participant OV as OrdenesView
    participant OC as OrdenesController
    participant API as ApiService
    participant DB as Base de Datos
    participant NS as NotificationService
    
    Note over V,NS: Creación de Orden de Examen
    
    V->>OV: Desde historia clínica, clic "Nueva Orden"
    
    OV->>OC: Evento nueva orden
    OC->>OC: validateHistoriaClinicaId()
    OC->>OV: render() formulario orden examen
    OV->>OV: preloadHistoriaInfo()
    OV->>OV: setCurrentDate()
    OV->>OV: setVeterinarioInfo()
    OV->>OV: setEstadoPendiente()
    
    V->>OV: Selecciona tipo de examen
    V->>OV: Ingresa observaciones específicas
    V->>OV: Hace clic en "Crear Orden"
    
    OV->>OC: Evento submit del formulario
    OC->>OC: validateOrdenData()
    
    alt Tipo de examen especificado
        OC->>API: post('/api/ordenes-examen', ordenData)
        API->>DB: INSERT INTO ordenes_examen
        
        alt Orden creada exitosamente
            DB-->>API: Orden insertada con ID
            API-->>OC: Orden completa con estado PENDIENTE
            OC->>NS: success("Orden de examen creada")
            OC->>OV: showOrdenDetails(orden)
            OC->>OV: redirectToOrdenesList()
            
            Note over NS: Opcional: Notificar a laboratoristas
            
        else Error de base de datos
            DB-->>API: Error de inserción
            API-->>OC: Error 500
            OC->>NS: error("Error al crear orden")
        end
        
    else Tipo de examen no especificado
        OC->>OV: highlightField('tipoExamen')
        OC->>NS: error("Debe especificar el tipo de examen")
    end
```

---

## 8. Procesar Orden de Examen

```mermaid
sequenceDiagram
    participant L as Laboratorista
    participant OV as OrdenesView
    participant OC as OrdenesController
    participant API as ApiService
    participant DB as Base de Datos
    participant NS as NotificationService
    
    Note over L,NS: Procesamiento de Orden por Laboratorista
    
    L->>OV: Accede a "Órdenes Pendientes"
    OV->>OC: loadOrdenesPendientes()
    OC->>API: get('/api/ordenes-examen?estado=pendiente')
    API->>DB: SELECT * FROM ordenes_examen WHERE estado = 'pendiente'
    
    DB-->>API: Lista de órdenes pendientes
    API-->>OC: Array de órdenes
    OC->>OV: renderOrdenesPendientes(ordenes)
    
    L->>OV: Selecciona orden específica
    L->>OV: Revisa detalles de la orden
    L->>OV: Hace clic en "Iniciar Proceso"
    
    OV->>OC: Evento iniciar proceso
    OC->>OC: validateOrdenDisponible()
    
    alt Orden disponible para procesar
        OC->>API: put('/api/ordenes-examen/' + ordenId + '/proceso')
        API->>DB: BEGIN TRANSACTION
        
        API->>DB: SELECT estado FROM ordenes_examen WHERE id = ? FOR UPDATE
        
        alt Orden aún pendiente
            DB-->>API: estado = 'pendiente'
            API->>DB: UPDATE ordenes_examen SET estado='en_proceso', laboratoristaId=?, inicio=NOW()
            API->>DB: COMMIT
            
            DB-->>API: Orden actualizada
            API-->>OC: Orden con estado EN_PROCESO
            OC->>NS: success("Orden tomada para procesamiento")
            OC->>OV: updateOrdenStatus('en_proceso')
            OC->>OV: showOrdenEnProceso()
            
        else Orden ya tomada por otro laboratorista
            DB-->>API: estado = 'en_proceso'
            API->>DB: ROLLBACK
            API-->>OC: Error 409 "Orden ya en proceso"
            OC->>NS: warning("Esta orden ya está siendo procesada")
            OC->>OV: refreshOrdenesList()
        end
        
    else Error de base de datos
        API->>DB: ROLLBACK
        API-->>OC: Error 500
        OC->>NS: error("Error al procesar orden")
    end
```

---

## 9. Registrar Resultados

```mermaid
sequenceDiagram
    participant L as Laboratorista
    participant OV as OrdenesView
    participant OC as OrdenesController
    participant API as ApiService
    participant DB as Base de Datos
    participant NS as NotificationService
    participant V as Veterinario
    
    Note over L,V: Registro de Resultados de Laboratorio
    
    L->>OV: Accede a "Mis Órdenes en Proceso"
    OV->>OC: loadMisOrdenesEnProceso()
    OC->>API: get('/api/ordenes-examen?estado=en_proceso&laboratorista=' + labId)
    API->>DB: SELECT * FROM ordenes_examen WHERE estado = 'en_proceso' AND laboratoristaId = ?
    
    DB-->>API: Órdenes asignadas al laboratorista
    API-->>OC: Array de órdenes en proceso
    OC->>OV: renderOrdenesEnProceso(ordenes)
    
    L->>OV: Selecciona orden para finalizar
    L->>OV: Hace clic en "Registrar Resultados"
    
    OV->>OC: Evento registrar resultados
    OC->>OV: render() formulario de resultados
    OV->>OV: preloadOrdenInfo()
    OV->>OV: setFechaRealizacion(today)
    
    Note over L: Laboratorista realiza examen físico
    
    L->>OV: Ingresa resultados detallados
    L->>OV: Ingresa observaciones adicionales
    L->>OV: Confirma fecha de realización
    L->>OV: Hace clic en "Finalizar Orden"
    
    OV->>OC: Evento submit resultados
    OC->>OC: validateResultados()
    
    alt Resultados completos
        OC->>API: put('/api/ordenes-examen/' + ordenId + '/resultados')
        API->>DB: BEGIN TRANSACTION
        
        API->>DB: UPDATE ordenes_examen SET estado='completado', resultados=?, fecha_realizacion=?, observaciones=?, completado=NOW()
        DB-->>API: Orden actualizada
        
        API->>DB: COMMIT
        API-->>OC: Orden completada
        
        OC->>NS: success("Resultados registrados exitosamente")
        OC->>OV: showOrdenCompletada()
        OC->>OV: removeFromPendingList()
        
        Note over NS: Opcional: Notificar al veterinario solicitante
        OC->>V: notification("Resultados disponibles para orden #" + ordenId)
        
    else Resultados vacíos
        OC->>OV: highlightField('resultados')
        OC->>NS: error("Debe ingresar los resultados del examen")
        
    else Error de base de datos
        API->>DB: ROLLBACK
        API-->>OC: Error 500
        OC->>NS: error("Error al guardar resultados")
    end
```

---

## 10. Flujo Completo de Atención

```mermaid
sequenceDiagram
    participant C as Cliente
    participant R as Recepcionista
    participant V as Veterinario
    participant L as Laboratorista
    participant Sistema as Sistema
    participant DB as Base de Datos
    
    Note over C,DB: Flujo Completo de Atención Veterinaria
    
    C->>R: Llega con mascota a consulta
    
    rect rgb(240, 248, 255)
        Note over R,Sistema: FASE 1: RECEPCIÓN
        R->>Sistema: Busca cliente por cédula
        Sistema->>DB: SELECT cliente
        
        alt Cliente no existe
            R->>Sistema: Registra nuevo cliente
            Sistema->>DB: INSERT cliente
        end
        
        alt Mascota no registrada
            R->>Sistema: Registra nueva mascota
            Sistema->>DB: INSERT mascota
        end
        
        R->>V: Deriva cliente y mascota
    end
    
    rect rgb(240, 255, 240)
        Note over V,DB: FASE 2: CONSULTA MÉDICA
        V->>Sistema: Crea historia clínica
        V->>Sistema: Registra motivo consulta
        V->>Sistema: Realiza examen físico
        V->>Sistema: Establece diagnóstico
        V->>Sistema: Define tratamiento
        Sistema->>DB: INSERT historia_clinica
        
        alt Requiere exámenes de laboratorio
            V->>Sistema: Crea orden de examen
            Sistema->>DB: INSERT orden_examen (estado: PENDIENTE)
            Sistema->>L: Notifica nueva orden disponible
        end
    end
    
    rect rgb(255, 240, 240)
        Note over L,DB: FASE 3: LABORATORIO
        L->>Sistema: Ve órdenes pendientes
        L->>Sistema: Toma orden específica
        Sistema->>DB: UPDATE orden (estado: EN_PROCESO)
        
        Note over L: Realiza examen de laboratorio
        
        L->>Sistema: Registra resultados
        Sistema->>DB: UPDATE orden (estado: COMPLETADO)
        Sistema->>V: Notifica resultados disponibles
    end
    
    rect rgb(255, 255, 240)
        Note over V,C: FASE 4: SEGUIMIENTO
        V->>Sistema: Revisa resultados de laboratorio
        V->>Sistema: Actualiza diagnóstico si necesario
        V->>Sistema: Ajusta tratamiento
        Sistema->>DB: UPDATE historia_clinica
        
        V->>C: Entrega diagnóstico final
        V->>C: Explica tratamiento
        C->>R: Recoge mascota
    end
    
    Note over C,DB: Proceso Completo: Cliente → Recepción → Consulta → Laboratorio → Seguimiento
```

---

## 11. Gestionar Usuarios

```mermaid
sequenceDiagram
    participant A as Administrador
    participant UV as UsuariosView
    participant UC as UsuariosController
    participant API as ApiService
    participant DB as Base de Datos
    participant NS as NotificationService
    
    Note over A,NS: Gestión de Usuarios del Sistema
    
    A->>UV: Accede a "Gestión de Usuarios"
    UV->>UC: loadUsuariosList()
    UC->>API: get('/api/usuarios')
    API->>DB: SELECT u.*, GROUP_CONCAT(r.nombre) as roles FROM usuarios u LEFT JOIN usuario_roles ur ON u.id = ur.usuario_id LEFT JOIN roles r ON ur.rol_id = r.id GROUP BY u.id
    
    DB-->>API: Lista de usuarios con roles
    API-->>UC: Array de usuarios
    UC->>UV: renderUsuariosList(usuarios)
    
    A->>UV: Hace clic en "Nuevo Usuario"
    UV->>UC: Evento nuevo usuario
    UC->>UV: render() formulario nuevo usuario
    
    A->>UV: Completa datos del usuario
    A->>UV: Selecciona roles a asignar
    A->>UV: Hace clic en "Crear Usuario"
    
    UV->>UC: Evento submit usuario
    UC->>UC: validateUserData()
    
    alt Datos válidos y username único
        UC->>API: post('/api/usuarios', userData)
        API->>DB: BEGIN TRANSACTION
        
        API->>DB: INSERT INTO usuarios
        DB-->>API: Usuario insertado con ID
        
        loop Para cada rol seleccionado
            API->>DB: INSERT INTO usuario_roles (usuario_id, rol_id)
        end
        
        API->>DB: COMMIT
        API-->>UC: Usuario creado con roles
        
        UC->>NS: success("Usuario creado exitosamente")
        UC->>UV: updateUsuariosList()
        UC->>UV: clearForm()
        
    else Username ya existe
        API->>DB: ROLLBACK
        API-->>UC: Error ER_DUP_ENTRY
        UC->>NS: error("El nombre de usuario ya existe")
        UC->>UV: highlightField('username')
        
    else Datos inválidos
        UC->>UV: showValidationErrors(errors)
        UC->>NS: warning("Por favor corrija los errores")
    end
```

---

## 12. Asignar Roles

```mermaid
sequenceDiagram
    participant A as Administrador
    participant UV as UsuariosView
    participant UC as UsuariosController
    participant API as ApiService
    parameter DB as Base de Datos
    participant NS as NotificationService
    participant U as UsuarioAfectado
    
    Note over A,U: Asignación de Roles a Usuario
    
    A->>UV: Selecciona usuario para editar roles
    UV->>UC: Evento gestionar roles
    UC->>API: get('/api/usuarios/' + userId + '/roles')
    API->>DB: SELECT r.* FROM roles r JOIN usuario_roles ur ON r.id = ur.rol_id WHERE ur.usuario_id = ?
    
    DB-->>API: Roles actuales del usuario
    API-->>UC: Array de roles actuales
    
    UC->>API: get('/api/roles')
    API->>DB: SELECT * FROM roles
    DB-->>API: Todos los roles disponibles
    API-->>UC: Array de roles disponibles
    
    UC->>UV: renderRolesManagement(rolesActuales, rolesDisponibles)
    
    A->>UV: Selecciona/deselecciona roles
    A->>UV: Hace clic en "Guardar Cambios"
    
    UV->>UC: Evento submit roles
    UC->>UC: validateRoleChanges()
    
    alt Al menos un rol seleccionado
        UC->>API: put('/api/usuarios/' + userId + '/roles', { roles: newRoles })
        API->>DB: BEGIN TRANSACTION
        
        API->>DB: DELETE FROM usuario_roles WHERE usuario_id = ?
        
        loop Para cada rol seleccionado
            API->>DB: INSERT INTO usuario_roles (usuario_id, rol_id)
        end
        
        API->>DB: COMMIT
        API-->>UC: Roles actualizados
        
        UC->>NS: success("Roles actualizados exitosamente")
        UC->>UV: updateUserRoleDisplay()
        
        Note over UC: Si el usuario tiene sesión activa
        alt Usuario tiene sesión activa
            UC->>U: invalidateSession("Sus permisos han sido actualizados")
            U->>Sistema: Debe hacer login nuevamente
        end
        
    else Ningún rol seleccionado
        UC->>NS: error("El usuario debe tener al menos un rol")
        UC->>UV: preventSubmit()
        
    else Error de base de datos
        API->>DB: ROLLBACK
        API-->>UC: Error 500
        UC->>NS: error("Error al actualizar roles")
    end
```

---

## 🔧 Consideraciones Técnicas

### **Patrones Implementados**

#### **1. MVC (Model-View-Controller)**
- **View**: Maneja la presentación y eventos de UI
- **Controller**: Procesa lógica de negocio y coordina flujos
- **Model**: Servicios que manejan datos y API

#### **2. Observer Pattern**
- NotificationService proporciona feedback visual
- Callbacks para comunicación entre componentes

#### **3. Command Pattern**
- Cada acción del usuario se encapsula en métodos específicos
- Validaciones antes de ejecutar comandos

### **Manejo de Errores**

#### **Niveles de Error:**
1. **Validación de UI**: Antes de enviar datos
2. **Validación de API**: En el servidor
3. **Errores de Base de Datos**: Transacciones y rollbacks
4. **Errores de Red**: Timeout y conectividad

#### **Estrategias de Recuperación:**
- Retry automático para errores temporales
- Rollback de transacciones en errores críticos
- Mensajes descriptivos para errores de usuario
- Logs detallados para errores de sistema

### **Optimizaciones**

#### **Performance:**
- Lazy loading de datos grandes
- Caching de consultas frecuentes
- Debouncing en búsquedas en tiempo real

#### **Concurrencia:**
- Locks optimistas en órdenes de examen
- Timestamps para detectar conflictos
- Refrescar datos en conflictos detectados

#### **Seguridad:**
- Validación en cliente Y servidor
- Sanitización de inputs
- Control de sesiones y permisos
- Auditoría de acciones críticas

## 📊 Métricas y Monitoreo

### **KPIs del Sistema:**
- Tiempo promedio de atención por mascota
- Número de órdenes procesadas por día
- Tiempo de respuesta del sistema
- Errores por tipo y frecuencia

### **Puntos de Monitoreo:**
- Autenticaciones fallidas
- Errores de base de datos
- Tiempos de respuesta de API
- Uso de recursos del servidor