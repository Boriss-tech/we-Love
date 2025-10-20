# Diagrama de Clases UML - Sistema WeLove

## Definición de Clases

### Clase Clinica
```
┌─────────────────────────────┐
│          Clinica            │
├─────────────────────────────┤
│ - id: string                │
│ - nombre: string            │
│ - direccion: string         │
│ - telefono: string          │
│ - email: string             │
│ - createdAt: DateTime       │
│ - updatedAt: DateTime       │
├─────────────────────────────┤
│ + getId(): string           │
│ + getNombre(): string       │
│ + setNombre(nombre: string) │
│ + getDireccion(): string    │
│ + setDireccion(dir: string) │
│ + getTelefono(): string     │
│ + setTelefono(tel: string)  │
│ + getEmail(): string        │
│ + setEmail(email: string)   │
└─────────────────────────────┘
```

### Clase Rol
```
┌─────────────────────────────┐
│            Rol              │
├─────────────────────────────┤
│ - id: number                │
│ - nombre: string            │
├─────────────────────────────┤
│ + getId(): number           │
│ + getNombre(): string       │
│ + setNombre(nombre: string) │
│ + toString(): string        │
└─────────────────────────────┘
```

### Clase Usuario
```
┌─────────────────────────────┐
│           Usuario           │
├─────────────────────────────┤
│ - id: string                │
│ - username: string          │
│ - nombre: string            │
│ - apellido: string          │
│ - password: string          │
│ - clinicaId: string         │
│ - createdAt: DateTime       │
│ - updatedAt: DateTime       │
├─────────────────────────────┤
│ + getId(): string           │
│ + getUsername(): string     │
│ + setUsername(user: string) │
│ + getNombre(): string       │
│ + setNombre(nombre: string) │
│ + getApellido(): string     │
│ + setApellido(ap: string)   │
│ + changePassword(pwd: str)  │
│ + authenticate(pwd: str)    │
│ + hasRole(rol: string): bool│
│ + addRole(rol: Rol)         │
│ + removeRole(rol: Rol)      │
│ + getFullName(): string     │
└─────────────────────────────┘
```

### Clase Cliente
```
┌─────────────────────────────┐
│           Cliente           │
├─────────────────────────────┤
│ - id: string                │
│ - nombre: string            │
│ - apellido: string          │
│ - telefono: string          │
│ - email: string             │
│ - direccion: string         │
│ - cedula: string            │
│ - clinicaId: string         │
│ - createdAt: DateTime       │
│ - updatedAt: DateTime       │
├─────────────────────────────┤
│ + getId(): string           │
│ + getNombre(): string       │
│ + setNombre(nombre: string) │
│ + getApellido(): string     │
│ + setApellido(ap: string)   │
│ + getTelefono(): string     │
│ + setTelefono(tel: string)  │
│ + getEmail(): string        │
│ + setEmail(email: string)   │
│ + getDireccion(): string    │
│ + setDireccion(dir: string) │
│ + getCedula(): string       │
│ + setCedula(cedula: string) │
│ + getFullName(): string     │
│ + getMascotas(): Mascota[]  │
└─────────────────────────────┘
```

### Clase Mascota
```
┌─────────────────────────────┐
│          Mascota            │
├─────────────────────────────┤
│ - id: string                │
│ - nombre: string            │
│ - especie: string           │
│ - raza: string              │
│ - edad: number              │
│ - fechaNacimiento: Date     │
│ - peso: number              │
│ - genero: Genero            │
│ - color: string             │
│ - clienteId: string         │
│ - clinicaId: string         │
│ - createdAt: DateTime       │
│ - updatedAt: DateTime       │
├─────────────────────────────┤
│ + getId(): string           │
│ + getNombre(): string       │
│ + setNombre(nombre: string) │
│ + getEspecie(): string      │
│ + setEspecie(esp: string)   │
│ + getRaza(): string         │
│ + setRaza(raza: string)     │
│ + getEdad(): number         │
│ + setEdad(edad: number)     │
│ + getPeso(): number         │
│ + setPeso(peso: number)     │
│ + getGenero(): Genero       │
│ + setGenero(gen: Genero)    │
│ + calcularEdad(): number    │
│ + getHistorias(): Historia[]│
│ + getOrdenes(): Orden[]     │
└─────────────────────────────┘
```

### Enumeración Genero
```
┌─────────────────────────────┐
│        <<enumeration>>      │
│          Genero             │
├─────────────────────────────┤
│ MACHO                       │
│ HEMBRA                      │
└─────────────────────────────┘
```

### Clase HistoriaClinica
```
┌─────────────────────────────┐
│       HistoriaClinica       │
├─────────────────────────────┤
│ - id: string                │
│ - mascotaId: string         │
│ - fecha: Date               │
│ - motivoConsulta: string    │
│ - diagnostico: string       │
│ - tratamiento: string       │
│ - observaciones: string     │
│ - veterinarioId: string     │
│ - clinicaId: string         │
│ - createdAt: DateTime       │
│ - updatedAt: DateTime       │
├─────────────────────────────┤
│ + getId(): string           │
│ + getFecha(): Date          │
│ + setFecha(fecha: Date)     │
│ + getMotivo(): string       │
│ + setMotivo(motivo: string) │
│ + getDiagnostico(): string  │
│ + setDiagnostico(diag: str) │
│ + getTratamiento(): string  │
│ + setTratamiento(trat: str) │
│ + getObservaciones(): str   │
│ + setObservaciones(obs: str)│
│ + addOrdenExamen(ord: Orden)│
│ + getOrdenes(): Orden[]     │
└─────────────────────────────┘
```

### Clase OrdenExamen
```
┌─────────────────────────────┐
│        OrdenExamen          │
├─────────────────────────────┤
│ - id: string                │
│ - mascotaId: string         │
│ - historiaClinicaId: string │
│ - tipoExamen: string        │
│ - fechaSolicitud: Date      │
│ - fechaRealizacion: Date    │
│ - estado: EstadoOrden       │
│ - observaciones: string     │
│ - resultados: string        │
│ - veterinarioId: string     │
│ - laboratoristaId: string   │
│ - clinicaId: string         │
│ - createdAt: DateTime       │
│ - updatedAt: DateTime       │
├─────────────────────────────┤
│ + getId(): string           │
│ + getTipoExamen(): string   │
│ + setTipoExamen(tipo: str)  │
│ + getFechaSolicitud(): Date │
│ + getFechaRealizacion(): Date│
│ + getEstado(): EstadoOrden  │
│ + setEstado(est: EstadoOrden)│
│ + getObservaciones(): string│
│ + setObservaciones(obs: str)│
│ + getResultados(): string   │
│ + setResultados(res: string)│
│ + marcarPendiente()         │
│ + marcarEnProceso()         │
│ + completar(resultados: str)│
│ + cancelar()                │
│ + asignarLaboratorista(id)  │
└─────────────────────────────┘
```

### Enumeración EstadoOrden
```
┌─────────────────────────────┐
│        <<enumeration>>      │
│        EstadoOrden          │
├─────────────────────────────┤
│ PENDIENTE                   │
│ EN_PROCESO                  │
│ COMPLETADO                  │
│ CANCELADO                   │
└─────────────────────────────┘
```

## Diagrama de Relaciones UML

```
                    Clinica
                       │ 1
                       │
         ┌─────────────┼─────────────┐
         │             │             │
         │ 1           │ 1           │ 1
         │             │             │
    Usuario ←──── * Cliente ←──── * Mascota
         │             │             │
         │ *           │             │ 1
         │             │             │
         │             │             │ *
         │             │             │
      Rol └─── * ─── * └─── HistoriaClinica
                                     │ 1
                                     │
                                     │ *
                                     │
                              OrdenExamen ───→ Usuario
                                     │       (laboratorista)
                                     │ *
                                     │
                                     └───→ Usuario
                                           (veterinario)
```

## Patrones de Diseño Aplicados

### 1. **Active Record Pattern**
Cada clase de entidad encapsula tanto los datos como las operaciones de acceso a la base de datos.

### 2. **Factory Pattern** (Implícito en los servicios)
Los servicios de base de datos actúan como factories para crear instancias de las entidades.

### 3. **Observer Pattern** (Potencial implementación)
Para notificar cambios de estado en las órdenes de examen.

### 4. **Strategy Pattern** (En validaciones)
Diferentes estrategias de validación según el tipo de entidad.

## Responsabilidades por Clase

### **Clinica**
- Gestionar información de la clínica
- Proporcionar contexto para usuarios, clientes y operaciones

### **Rol**
- Definir permisos y capacidades
- Permitir autorización granular

### **Usuario**
- Autenticación y autorización
- Gestionar roles múltiples
- Crear historias clínicas y órdenes de examen

### **Cliente**
- Almacenar información del propietario
- Relacionar con sus mascotas

### **Mascota**
- Información básica de la mascota
- Historial médico (a través de historias clínicas)

### **HistoriaClinica**
- Registrar consultas médicas
- Base para generar órdenes de examen
- Mantener historial médico

### **OrdenExamen**
- Gestionar solicitudes de exámenes
- Control de estados del proceso
- Asignación de laboratoristas

## Principios SOLID Aplicados

### **S - Single Responsibility**
Cada clase tiene una responsabilidad específica claramente definida.

### **O - Open/Closed**
Las clases están abiertas para extensión (nuevos tipos de examen) pero cerradas para modificación.

### **L - Liskov Substitution**
Las subclases (si las hubiera) pueden reemplazar a las clases base sin afectar la funcionalidad.

### **I - Interface Segregation**
Interfaces específicas para diferentes roles (veterinario, laboratorista, recepcionista).

### **D - Dependency Inversion**
Las clases dependen de abstracciones (interfaces de base de datos) no de implementaciones concretas.