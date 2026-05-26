\# 🏁 Concesionario Rally \& Enduro — Documentación Completa



\## Tabla de contenidos



1\. \[Descripción general](#1-descripción-general)

2\. \[Stack tecnológico](#2-stack-tecnológico)

3\. \[Estructura del proyecto](#3-estructura-del-proyecto)

4\. \[Base de datos](#4-base-de-datos)

5\. \[Backend — Modelos](#5-backend--modelos)

6\. \[Backend — DTOs](#6-backend--dtos)

7\. \[Backend — AppDbContext](#7-backend--appdbcontext)

8\. \[Backend — Controladores y endpoints](#8-backend--controladores-y-endpoints)

9\. \[Frontend — Arquitectura](#9-frontend--arquitectura)

10\. \[Frontend — Flujo de pantallas](#10-frontend--flujo-de-pantallas)

11\. \[Frontend — Funciones JavaScript](#11-frontend--funciones-javascript)

12\. \[Frontend — Estilos CSS](#12-frontend--estilos-css)

13\. \[Seguridad implementada](#13-seguridad-implementada)

14\. \[Instalación y puesta en marcha](#14-instalación-y-puesta-en-marcha)

15\. \[Dependencias y paquetes NuGet](#15-dependencias-y-paquetes-nuget)

16\. \[Imágenes de productos](#16-imágenes-de-productos)

17\. \[Datos de prueba incluidos](#17-datos-de-prueba-incluidos)



\---



\## 1. Descripción general



\*\*Concesionario Rally \& Enduro\*\* es una aplicación web full stack para la gestión y venta de vehículos de competición (autos rally y motos enduro). Permite a los usuarios registrarse, explorar el catálogo, agregar vehículos al carrito, finalizar compras y consultar su historial de facturas. Está construida con ASP.NET Core como backend API REST y un frontend estático en HTML, CSS y JavaScript vanilla servido desde el mismo servidor.



\### Funcionalidades principales



\- Registro e inicio de sesión de usuarios

\- Recuperación y cambio de contraseña

\- Catálogo completo de vehículos con filtros por tipo y ofertas

\- Carrito de compras persistido en base de datos

\- Proceso de compra con generación de factura y número de referencia único

\- Historial de compras con detalle completo por factura

\- Perfil de usuario con descripción editable

\- Eliminación de cuenta



\---



\## 2. Stack tecnológico



| Capa | Tecnología |

|------|-----------|

| Backend | ASP.NET Core 8 (C#) |

| ORM | Entity Framework Core 8 |

| Base de datos | MySQL |

| Conector MySQL | Pomelo.EntityFrameworkCore.MySql |

| Hash de contraseñas | BCrypt.Net-Next |

| Frontend | HTML5 + CSS3 + JavaScript (vanilla) |

| Servidor de archivos estáticos | ASP.NET Core Static Files |

| Comunicación | API REST con JSON en camelCase |



\---



\## 3. Estructura del proyecto



```

ConcesionarioRallyEnduro/

│

├── Controllers/                   # Controladores de la API REST

│   ├── UsuariosController.cs      # Registro, login, perfil, contraseña, eliminar

│   ├── ProductosController.cs     # Catálogo, ofertas, filtro por tipo

│   ├── CarritoController.cs       # Agregar, obtener y eliminar items del carrito

│   └── ComprasController.cs       # Finalizar compra e historial de facturas

│

├── Data/

│   └── AppDbContext.cs            # Contexto EF Core con mapeo de todas las tablas

│

├── Models/                        # Entidades de base de datos

│   ├── Usuario.cs

│   ├── Producto.cs

│   ├── Carrito.cs

│   ├── Compra.cs

│   └── DetalleCompra.cs

│

├── DTOs/                          # Objetos de transferencia de datos

│   ├── RegistroDTO.cs

│   ├── LoginDTO.cs

│   ├── PasswordDTO.cs

│   ├── CarritoDTO.cs

│   └── PerfilDTO.cs

│

├── wwwroot/                       # Frontend estático servido por ASP.NET Core

│   ├── index.html                 # Única página HTML (SPA manual)

│   ├── style.css                  # Estilos globales

│   ├── script.js                  # Toda la lógica del frontend

│   └── img/                       # Imágenes de los vehículos

│       ├── wrxsti.jpg

│       ├── evox.jpg

│       ├── yarisgr.jpg

│       ├── focusrs.jpg

│       ├── quattro.jpg

│       ├── ktm450.jpg

│       ├── crf450rx.jpg

│       ├── wr450f.jpg

│       ├── husqvarna501.jpg

│       ├── beta480.jpg

│       └── placeholder.svg        # Imagen de reemplazo para fotos no disponibles

│

├── appsettings.json               # Cadena de conexión MySQL

├── Program.cs                     # Configuración del servidor y pipeline

├── database.sql                   # Script completo de creación de BD y datos

├── ConcesionarioRallyEnduro.csproj

└── ConcesionarioRallyEnduro.sln

```



\---



\## 4. Base de datos



\*\*Nombre de la base de datos:\*\* `concesionario\_rally\_enduro`



\### Diagrama de tablas



```

usuarios ──────────────┬──── carritos

&#x20;   id (PK)            │         id (PK)

&#x20;   nombre             │         usuario\_id (FK → usuarios.id)

&#x20;   usuario\_login      │         producto\_nombre

&#x20;   password (hash)    │         producto\_precio

&#x20;   cedula             │         fecha\_agregado

&#x20;   descripcion        │

&#x20;   fecha\_registro     ├──── compras

&#x20;                      │         id (PK)

&#x20;                      │         usuario\_id (FK → usuarios.id)

&#x20;                      │         total

&#x20;                      │         fecha\_compra

&#x20;                      │         referencia

&#x20;                      │              │

&#x20;                      │              └──── detalle\_compras

&#x20;                      │                       id (PK)

&#x20;                      │                       compra\_id (FK → compras.id)

&#x20;                      │                       producto\_nombre

&#x20;                      │                       producto\_precio

&#x20;                      │

productos (independiente)

&#x20;   id (PK)

&#x20;   nombre

&#x20;   precio

&#x20;   imagen

&#x20;   tipo       (Carro / Moto)

&#x20;   categoria  (Normal / Oferta)

&#x20;   descuento

```



\### Descripción de cada tabla



\#### `usuarios`

Almacena los datos de los usuarios registrados.



| Columna | Tipo | Descripción |

|---------|------|-------------|

| `id` | INT AUTO\_INCREMENT | Clave primaria |

| `nombre` | VARCHAR(100) NOT NULL | Nombre completo del usuario |

| `usuario\_login` | VARCHAR(50) NOT NULL UNIQUE | Identificador de login (generalmente la cédula) |

| `password` | VARCHAR(255) NOT NULL | Hash BCrypt de la contraseña |

| `cedula` | VARCHAR(20) NOT NULL UNIQUE | Cédula del usuario, usada también para recuperar contraseña |

| `descripcion` | VARCHAR(500) | Descripción personal editable por el usuario |

| `fecha\_registro` | TIMESTAMP | Fecha y hora de creación de la cuenta |



\#### `productos`

Catálogo de vehículos disponibles para la venta.



| Columna | Tipo | Descripción |

|---------|------|-------------|

| `id` | INT AUTO\_INCREMENT | Clave primaria |

| `nombre` | VARCHAR(100) NOT NULL | Nombre del vehículo |

| `precio` | DECIMAL(10,2) NOT NULL | Precio base en pesos colombianos |

| `imagen` | VARCHAR(255) | Ruta relativa de la imagen (ej: `img/wrxsti.jpg`) |

| `tipo` | VARCHAR(20) | `Carro` o `Moto` |

| `categoria` | VARCHAR(20) | `Normal` u `Oferta` |

| `descuento` | DECIMAL(5,2) | Porcentaje de descuento (0 si no aplica) |



\#### `carritos`

Items que cada usuario tiene pendientes de comprar. Se vacía al finalizar la compra.



| Columna | Tipo | Descripción |

|---------|------|-------------|

| `id` | INT AUTO\_INCREMENT | Clave primaria |

| `usuario\_id` | INT NOT NULL | FK → usuarios.id (CASCADE DELETE) |

| `producto\_nombre` | VARCHAR(100) | Nombre del producto al momento de agregarlo |

| `producto\_precio` | DECIMAL(10,2) | Precio final (con descuento ya aplicado) |

| `fecha\_agregado` | TIMESTAMP | Cuándo se agregó al carrito |



\#### `compras`

Cabecera de cada transacción completada.



| Columna | Tipo | Descripción |

|---------|------|-------------|

| `id` | INT AUTO\_INCREMENT | Clave primaria |

| `usuario\_id` | INT NOT NULL | FK → usuarios.id (CASCADE DELETE) |

| `total` | DECIMAL(10,2) | Suma total de la compra |

| `fecha\_compra` | DATETIME NOT NULL | Fecha y hora local exacta de la compra |

| `referencia` | VARCHAR(30) NOT NULL | Código único de referencia (ej: `RE-20260526-A3F7X9`) |



\#### `detalle\_compras`

Productos individuales asociados a cada compra.



| Columna | Tipo | Descripción |

|---------|------|-------------|

| `id` | INT AUTO\_INCREMENT | Clave primaria |

| `compra\_id` | INT NOT NULL | FK → compras.id (CASCADE DELETE) |

| `producto\_nombre` | VARCHAR(100) | Nombre del producto en el momento de la compra |

| `producto\_precio` | DECIMAL(10,2) | Precio pagado por ese producto |



\### Relaciones y comportamiento en cascada

Todos los `carritos`, `compras` y `detalle\_compras` se eliminan automáticamente si se elimina el usuario (`ON DELETE CASCADE`). Los `detalle\_compras` también se eliminan si se elimina la compra padre.



\---



\## 5. Backend — Modelos



Los modelos son clases C# que representan las tablas de la base de datos. Todos están en el namespace `ConcesionarioRallyEnduro.Models`.



\### `Usuario.cs`

```csharp

public class Usuario {

&#x20;   public int Id { get; set; }

&#x20;   public string Nombre { get; set; }

&#x20;   public string UsuarioLogin { get; set; }

&#x20;   public string Password { get; set; }      // Siempre almacenado como hash BCrypt

&#x20;   public string Cedula { get; set; }

&#x20;   public string Descripcion { get; set; }   // Descripción personal editable

&#x20;   public DateTime FechaRegistro { get; set; } = DateTime.UtcNow;

}

```



\### `Producto.cs`

```csharp

public class Producto {

&#x20;   public int Id { get; set; }

&#x20;   public string Nombre { get; set; }

&#x20;   public decimal Precio { get; set; }

&#x20;   public string Imagen { get; set; }

&#x20;   public string Tipo { get; set; }          // "Carro" o "Moto"

&#x20;   public string Categoria { get; set; }     // "Normal" u "Oferta"

&#x20;   public decimal Descuento { get; set; }    // Porcentaje 0-100

}

```



\### `Carrito.cs`

```csharp

public class Carrito {

&#x20;   public int Id { get; set; }

&#x20;   public int UsuarioId { get; set; }

&#x20;   public string ProductoNombre { get; set; }

&#x20;   public decimal ProductoPrecio { get; set; }  // Precio con descuento ya aplicado

&#x20;   public DateTime FechaAgregado { get; set; } = DateTime.UtcNow;

}

```



\### `Compra.cs`

```csharp

public class Compra {

&#x20;   public int Id { get; set; }

&#x20;   public int UsuarioId { get; set; }

&#x20;   public decimal Total { get; set; }

&#x20;   public DateTime FechaCompra { get; set; } = DateTime.Now;   // Hora local

&#x20;   public string Referencia { get; set; }    // Ej: "RE-20260526-A3F7X9"

&#x20;   public List<DetalleCompra> Detalles { get; set; } = new();  // Navegación EF

}

```



\### `DetalleCompra.cs`

```csharp

public class DetalleCompra {

&#x20;   public int Id { get; set; }

&#x20;   public int CompraId { get; set; }

&#x20;   public string ProductoNombre { get; set; }

&#x20;   public decimal ProductoPrecio { get; set; }

}

```



\---



\## 6. Backend — DTOs



Los DTOs (Data Transfer Objects) son clases que definen exactamente qué datos acepta cada endpoint. Evitan exponer el modelo completo y permiten validaciones independientes. Todos están en `ConcesionarioRallyEnduro.DTOs`.



\### `RegistroDTO.cs`

Usado por `POST /api/Usuarios/registrar`.



| Campo | Tipo | Validación |

|-------|------|-----------|

| `Nombre` | string | Required, MaxLength(100) |

| `Usuario` | string | Opcional — si viene vacío, se usa la cédula |

| `Password` | string | Required, MinLength(6) |

| `Cedula` | string | Required, MaxLength(20) |



\### `LoginDTO.cs`

Usado por `POST /api/Usuarios/login`.



| Campo | Tipo | Validación |

|-------|------|-----------|

| `Usuario` | string | Required |

| `Password` | string | Required |



\### `PasswordDTO.cs`

Usado por `POST /api/Usuarios/recuperar`.



| Campo | Tipo | Validación |

|-------|------|-----------|

| `Cedula` | string | Required |

| `NuevaPassword` | string | Required, MinLength(6) |



\### `CarritoDTO.cs`

Usado por `POST /api/Carrito/agregar`.



| Campo | Tipo | Validación |

|-------|------|-----------|

| `UsuarioId` | int | Required |

| `ProductoNombre` | string | Required, MaxLength(100) |

| `ProductoPrecio` | decimal | Required |



\### `PerfilDTO.cs`

Usado por `PUT /api/Usuarios/perfil/{id}`.



| Campo | Tipo | Validación |

|-------|------|-----------|

| `Descripcion` | string | MaxLength(500) |



\---



\## 7. Backend — AppDbContext



`AppDbContext` es la clase que conecta los modelos C# con las tablas MySQL. Hereda de `DbContext` (Entity Framework Core) y configura el mapeo explícito de columnas mediante Fluent API en `OnModelCreating`.



\### DbSets expuestos

```csharp

public DbSet<Usuario> Usuarios { get; set; }

public DbSet<Producto> Productos { get; set; }

public DbSet<Carrito> Carritos { get; set; }

public DbSet<Compra> Compras { get; set; }

public DbSet<DetalleCompra> DetalleCompras { get; set; }

```



\### Mapeo de columnas

Dado que C# usa PascalCase y MySQL usa snake\_case, cada propiedad tiene su columna declarada explícitamente. Por ejemplo:



```csharp

entity.Property(x => x.UsuarioLogin)

&#x20;   .HasColumnName("usuario\_login")

&#x20;   .HasMaxLength(50);

```



\### Relación Compra → DetalleCompras

La relación de navegación está configurada con `HasMany`/`WithOne` para poder hacer `.Include()` en el historial:



```csharp

entity.HasMany(x => x.Detalles)

&#x20;   .WithOne()

&#x20;   .HasForeignKey(d => d.CompraId)

&#x20;   .OnDelete(DeleteBehavior.Cascade);

```



\---



\## 8. Backend — Controladores y endpoints



Todos los controladores heredan de `ControllerBase` y están decorados con `\[ApiController]`. La ruta base sigue el patrón `api/\[controller]`.



\---



\### `UsuariosController` — `/api/Usuarios`



\#### `POST /api/Usuarios/registrar`

Registra un nuevo usuario.



\*\*Body (JSON):\*\*

```json

{

&#x20; "nombre": "Juan Pérez",

&#x20; "usuario": "1043669340",

&#x20; "password": "miPassword123",

&#x20; "cedula": "1043669340"

}

```



\*\*Lógica:\*\*

1\. Si `usuario` viene vacío, se usa la `cedula` como login.

2\. Verifica que el `usuario\_login` y la `cedula` no estén ya en uso.

3\. Hashea la contraseña con `BCrypt.Net.BCrypt.HashPassword()`.

4\. Inserta el usuario en la BD.



\*\*Respuestas:\*\*

\- `200 OK` → `{ success: true, message: "Usuario registrado exitosamente" }`

\- `400 Bad Request` → `{ success: false, message: "Usuario o cédula ya registrados" }`



\---



\#### `POST /api/Usuarios/login`

Inicia sesión y devuelve los datos del usuario.



\*\*Body (JSON):\*\*

```json

{

&#x20; "usuario": "1043669340",

&#x20; "password": "miPassword123"

}

```



\*\*Lógica:\*\*

1\. Busca el usuario por `usuario\_login`.

2\. Verifica la contraseña con `BCrypt.Net.BCrypt.Verify()`.

3\. Devuelve `Id`, `Nombre`, `Cedula`, `Descripcion` y `Usuario` (login).



\*\*Respuestas:\*\*

\- `200 OK` → `{ success: true, usuario: { id, nombre, cedula, descripcion, usuario } }`

\- `400 Bad Request` → `{ success: false, message: "Credenciales incorrectas" }`



\---



\#### `POST /api/Usuarios/recuperar`

Cambia la contraseña usando la cédula como identificador.



\*\*Body (JSON):\*\*

```json

{

&#x20; "cedula": "1043669340",

&#x20; "nuevaPassword": "nuevaPass456"

}

```



\*\*Lógica:\*\*

1\. Busca el usuario por cédula.

2\. Hashea la nueva contraseña con BCrypt.

3\. Actualiza el campo `password` en la BD.



\*\*Respuestas:\*\*

\- `200 OK` → `{ success: true, message: "Contraseña actualizada correctamente" }`

\- `400 Bad Request` → `{ success: false, message: "Cédula no encontrada" }`



\---



\#### `PUT /api/Usuarios/perfil/{id}`

Actualiza la descripción personal del usuario.



\*\*Parámetro de ruta:\*\* `id` (int) — ID del usuario.



\*\*Body (JSON):\*\*

```json

{

&#x20; "descripcion": "Fanático del rally desde 2010."

}

```



\*\*Respuestas:\*\*

\- `200 OK` → `{ success: true, message: "Perfil actualizado" }`

\- `404 Not Found` → `{ success: false, message: "Usuario no encontrado" }`



\---



\#### `DELETE /api/Usuarios/{id}`

Elimina la cuenta y todos sus datos asociados (CASCADE).



\*\*Parámetro de ruta:\*\* `id` (int) — ID del usuario.



\*\*Respuestas:\*\*

\- `200 OK` → `{ success: true, message: "Cuenta eliminada" }`

\- `404 Not Found` → `{ success: false, message: "Usuario no encontrado" }`



\---



\### `ProductosController` — `/api/Productos`



\#### `GET /api/Productos`

Devuelve todos los vehículos del catálogo.



\*\*Respuesta:\*\*

```json

{

&#x20; "success": true,

&#x20; "productos": \[ { "id": 1, "nombre": "Subaru WRX STI...", "precio": 185000000, ... } ]

}

```



\---



\#### `GET /api/Productos/ofertas`

Devuelve solo los vehículos con `categoria = "Oferta"`.



\*\*Respuesta:\*\* igual que el anterior, clave `productos`.



\---



\#### `GET /api/Productos/tipo/{tipo}`

Filtra por `tipo`. Valores válidos: `Carro` o `Moto` (insensible a mayúsculas).



\*\*Ejemplo:\*\* `GET /api/Productos/tipo/moto`



\*\*Respuesta:\*\* igual que los anteriores, clave `productos`.



\---



\### `CarritoController` — `/api/Carrito`



\#### `POST /api/Carrito/agregar`

Agrega un vehículo al carrito del usuario.



\*\*Body (JSON):\*\*

```json

{

&#x20; "usuarioId": 1,

&#x20; "productoNombre": "KTM 450 EXC-F",

&#x20; "productoPrecio": 68000000

}

```



\*\*Nota:\*\* `productoPrecio` debe enviarse con el descuento ya calculado desde el frontend.



\*\*Respuestas:\*\*

\- `200 OK` → `{ success: true, message: "Vehículo agregado al carrito" }`

\- `400 Bad Request` → datos inválidos



\---



\#### `GET /api/Carrito/{usuarioId}`

Obtiene todos los items del carrito de un usuario.



\*\*Respuesta:\*\*

```json

{

&#x20; "success": true,

&#x20; "carrito": \[

&#x20;   { "id": 5, "usuarioId": 1, "productoNombre": "KTM 450 EXC-F", "productoPrecio": 68000000, "fechaAgregado": "..." }

&#x20; ]

}

```



\---



\#### `DELETE /api/Carrito/eliminar/{id}`

Elimina un item específico del carrito por su `id` de registro.



\*\*Respuestas:\*\*

\- `200 OK` → `{ success: true, message: "Producto eliminado" }`

\- `404 Not Found` → `{ success: false, message: "Producto no encontrado" }`



\---



\### `ComprasController` — `/api/Compras`



\#### `POST /api/Compras/finalizar/{usuarioId}`

Finaliza la compra: crea la factura, mueve los items del carrito a `detalle\_compras` y vacía el carrito.



\*\*Lógica interna:\*\*

1\. Lee todos los items del carrito del usuario.

2\. Calcula el total.

3\. Genera un número de referencia único con formato `RE-AAAAMMDD-XXXXXX` (usando `Guid`).

4\. Inserta en `compras` con `DateTime.Now` (hora local).

5\. Inserta cada item en `detalle\_compras`.

6\. Elimina todos los items del carrito.



\*\*Respuesta:\*\*

```json

{

&#x20; "success": true,

&#x20; "message": "Compra realizada exitosamente",

&#x20; "total": 316000000,

&#x20; "referencia": "RE-20260526-A3F7X9"

}

```



\---



\#### `GET /api/Compras/historial/{usuarioId}`

Devuelve el historial completo de compras con sus detalles, ordenado de más reciente a más antiguo.



\*\*Respuesta:\*\*

```json

{

&#x20; "success": true,

&#x20; "historial": \[

&#x20;   {

&#x20;     "id": 3,

&#x20;     "referencia": "RE-20260526-A3F7X9",

&#x20;     "total": 316000000,

&#x20;     "fechaCompra": "2026-05-26T21:59:00",

&#x20;     "detalles": \[

&#x20;       { "productoNombre": "Toyota GR Yaris Rally", "productoPrecio": 185250000 },

&#x20;       { "productoNombre": "KTM 450 EXC-F", "productoPrecio": 68000000 }

&#x20;     ]

&#x20;   }

&#x20; ]

}

```



\---



\## 9. Frontend — Arquitectura



El frontend es una \*\*SPA manual\*\* (Single Page Application sin framework). Consiste en un único archivo `index.html` con todas las secciones ya en el DOM, que se muestran u ocultan dinámicamente mediante JavaScript manipulando `style.display`.



\### Secciones del DOM



| ID | Descripción | Visible cuando |

|----|-------------|---------------|

| `#pantallaAuth` | Pantalla de login/registro/recuperar | Usuario no autenticado |

| `#pantallaPrincipal` | App principal con header, nav y contenido | Usuario autenticado |

| `#contenidoPrincipal` | Área dinámica donde se inyecta el HTML de cada vista | Siempre (dentro de pantallaPrincipal) |

| `#modalCarrito` | Modal del carrito de compras | Al hacer click en "Carrito" |

| `#modalPerfil` | Modal para editar descripción | Desde el menú de perfil |

| `#modalCambiarPassword` | Modal para cambiar contraseña | Desde el menú de perfil |



\### Estado global en JavaScript

```javascript

let usuarioActual = null;  // Objeto con id, nombre, cedula, descripcion, usuario

let carrito = \[];          // Array con los items actuales del carrito

```



\---



\## 10. Frontend — Flujo de pantallas



```

Carga inicial

&#x20;   └── pantallaAuth (display: flex)

&#x20;           ├── formLogin        (por defecto visible)

&#x20;           ├── formRegistro     (oculto, se muestra con "Crear cuenta")

&#x20;           └── formRecuperar    (oculto, se muestra con "Recuperar contraseña")



Login exitoso

&#x20;   └── pantallaPrincipal (display: block)

&#x20;           ├── Header con nombre del usuario y botón de perfil (⋯)

&#x20;           ├── Nav: Inicio | Vehículos | Ofertas | Mis Compras | Contacto | Carrito

&#x20;           └── #contenidoPrincipal (se reemplaza dinámicamente)

&#x20;                   ├── mostrarInicio()       → texto de bienvenida

&#x20;                   ├── cargarProductos()     → grid de tarjetas de vehículos

&#x20;                   ├── cargarOfertas()       → grid solo con ofertas

&#x20;                   ├── mostrarHistorial()    → facturas completas

&#x20;                   └── mostrarContacto()    → información de contacto



Cerrar sesión

&#x20;   └── pantallaAuth (display: flex) ← vuelve al estado inicial

```



\---



\## 11. Frontend — Funciones JavaScript



\### Utilidades generales



\#### `mostrarToast(mensaje, tipo)`

Muestra una notificación flotante no bloqueante en la esquina inferior derecha. Desaparece automáticamente a los 3 segundos.



\- `tipo` puede ser: `"success"` (verde), `"error"` (rojo), `"info"` (azul), `"warning"` (naranja)

\- Crea el contenedor `#toastContenedor` dinámicamente si no existe

\- Usa transiciones CSS para animar entrada y salida



\#### `mostrarSpinner(boton)` / `ocultarSpinner(boton)`

Deshabilita un botón y cambia su texto a `"Cargando..."` durante una operación async, luego lo restaura al texto original guardado en `dataset.textoOriginal`.



\---



\### Autenticación



\#### `mostrarFormulario(tipo)`

Oculta los tres formularios de auth y muestra solo el indicado (`"login"`, `"registro"` o `"recuperar"`).



\#### `iniciarSesion()`

1\. Valida que los campos no estén vacíos.

2\. Llama a `POST /api/Usuarios/login`.

3\. Si es exitoso: guarda `usuarioActual`, muestra `pantallaPrincipal`, llama a `mostrarInicio()` y `obtenerCarrito()`.

4\. \*\*Enter en los campos de login también ejecuta esta función.\*\*



\#### `registrarUsuario()`

1\. Valida campos, longitud mínima de contraseña (6 caracteres) y que las dos cédulas coincidan.

2\. Llama a `POST /api/Usuarios/registrar`.

3\. Si la cédula ya existe, el campo se resalta en rojo y el error desaparece al empezar a escribir.



\#### `recuperarPassword()`

Llama a `POST /api/Usuarios/recuperar` con cédula y nueva contraseña.



\#### `cerrarSesion()`

Limpia `usuarioActual` y `carrito`, resetea el contador, oculta `pantallaPrincipal` y muestra `pantallaAuth` con `display: flex` (no `block`, para mantener el centrado).



\---



\### Perfil



\#### `abrirModalPerfil()`

Abre el modal de edición de perfil y rellena los campos con los datos de `usuarioActual`.



\#### `guardarPerfil()`

Llama a `PUT /api/Usuarios/perfil/{id}` y actualiza `usuarioActual.descripcion` en memoria si la operación es exitosa.



\#### `abrirModalCambiarPassword()`

Abre el modal de cambio de contraseña.



\#### `cambiarPassword()`

1\. Verifica que la cédula ingresada coincida con `usuarioActual.cedula`.

2\. Verifica que las dos contraseñas coincidan.

3\. Llama a `POST /api/Usuarios/recuperar`.



\#### `confirmarEliminarCuenta()` / `eliminarCuenta()`

Muestra un `confirm()` nativo y, si el usuario acepta, llama a `DELETE /api/Usuarios/{id}` y luego cierra sesión.



\#### `toggleMenuPerfil()`

Muestra u oculta el menú desplegable del botón `⋯`. Se cierra automáticamente al hacer click fuera.



\---



\### Productos



\#### `cargarProductos()`

Llama a `GET /api/Productos` y renderiza todas las tarjetas.



\#### `cargarOfertas()`

Llama a `GET /api/Productos/ofertas` y renderiza solo las ofertas.



\#### `renderizarProductos(lista, titulo)`

Genera el HTML de la grilla de tarjetas. Para cada producto:

\- Aplica `Math.round()` al precio con descuento para evitar decimales flotantes.

\- Muestra el badge `-X%` si hay descuento.

\- El `onerror` de la imagen apunta a `img/placeholder.svg` (sin loop infinito).



\---



\### Carrito



\#### `agregarAlCarrito(nombre, precio)`

Llama a `POST /api/Carrito/agregar` y actualiza el contador. Muestra un toast de confirmación.



\#### `obtenerCarrito()`

Llama a `GET /api/Carrito/{usuarioId}` y actualiza la variable global `carrito` y el contador en el nav.



\#### `abrirCarrito()`

Renderiza los items de `carrito` en el modal, calcula el total y lo muestra.



\#### `eliminarDelCarrito(id)`

Llama a `DELETE /api/Carrito/eliminar/{id}`, actualiza `carrito` y re-renderiza el modal.



\#### `finalizarCompra()`

Llama a `POST /api/Compras/finalizar/{usuarioId}` y muestra un toast con el mensaje y la referencia generada.



\---



\### Vistas estáticas



\#### `mostrarInicio()`

Inyecta HTML estático con la descripción del concesionario en `#contenidoPrincipal`.



\#### `mostrarContacto()`

Inyecta HTML con teléfonos, email, dirección y horario de atención.



\#### `mostrarHistorial()`

1\. Llama a `GET /api/Compras/historial/{usuarioId}`.

2\. Por cada compra genera una \*\*factura visual completa\*\* con:

&#x20;  - Encabezado con logo y número de referencia

&#x20;  - Datos: cliente, fecha, hora y cantidad de artículos

&#x20;  - Tabla con nombre y precio de cada vehículo

&#x20;  - Total destacado al pie



\---



\## 12. Frontend — Estilos CSS



El archivo `style.css` usa un tema oscuro con acento dorado (`#f1c40f`).



\### Variables de color usadas

| Color | Uso |

|-------|-----|

| `#111111` / `#2c3e50` | Gradiente de fondo del body |

| `#000` | Fondo del header |

| `#111` | Fondo del nav |

| `#1a1a1a` / `#1e1e1e` | Cards, modales, dropdowns |

| `#2c2c2c` | Inputs y botones secundarios |

| `#f1c40f` | Color de acento dorado (títulos, precios, botones) |

| `#27ae60` | Botón "Agregar al Carrito" |

| `#e67e22` | Botón "Finalizar compra" |

| `#c0392b` | Botón "Cerrar sesión" |

| `#e74c3c` | Errores, badge de descuento, botón eliminar |



\### Componentes principales



\- \*\*`.contenedor-auth`\*\* — caja centrada de 370px para los formularios de auth

\- \*\*`.productos-grid`\*\* — flex wrap con gap de 25px para las tarjetas de productos

\- \*\*`.producto-card`\*\* — tarjeta de 240px con hover scale(1.05) y badge de descuento absoluto

\- \*\*`.modal`\*\* — overlay fijo con fondo semitransparente; se cierra al hacer click fuera

\- \*\*`.perfil-dropdown`\*\* — menú desplegable absoluto del botón ⋯

\- \*\*`#toastContenedor`\*\* — stack de notificaciones fijas en esquina inferior derecha

\- \*\*`.btn-finalizar`\*\* — botón naranja de acción principal en el modal del carrito

\- \*\*`button:disabled`\*\* — opacidad 0.5 y cursor not-allowed durante cargas



\### Responsive (max-width: 768px)

\- Header se apila en columna

\- Nav se envuelve en múltiples filas

\- Contenedor de auth ocupa el 90% del ancho

\- Modales ocupan el 90% del ancho

\- Cards de productos ocupan el 90% con máximo de 300px

\- Toast ocupa todo el ancho inferior



\---



\## 13. Seguridad implementada



| Aspecto | Implementación |

|---------|---------------|

| Contraseñas | Hasheadas con BCrypt (factor de costo por defecto: 11) — nunca se almacena texto plano |

| Verificación de login | `BCrypt.Verify()` — comparación segura contra timing attacks |

| Validación de entrada | `\[Required]`, `\[MinLength]`, `\[MaxLength]` en todos los DTOs |

| CORS | Política separada por entorno: abierta en Development, restringida a dominio en Production |

| Unicidad | `usuario\_login` y `cedula` tienen restricción `UNIQUE` en la BD |

| Contraseña mínima | 6 caracteres validados tanto en frontend como en backend |



\### Lo que NO está implementado (para producción real)

\- \*\*JWT / autenticación stateless\*\* — actualmente cualquier usuario puede llamar cualquier endpoint si conoce el ID

\- \*\*HTTPS\*\* — necesario en producción

\- \*\*Rate limiting\*\* — sin protección contra fuerza bruta en el login

\- \*\*Logs de auditoría\*\* — sin registro de acciones sensibles



\---



\## 14. Instalación y puesta en marcha



\### Requisitos previos

\- \[.NET 8 SDK](https://dotnet.microsoft.com/download)

\- \[MySQL 8.0+](https://dev.mysql.com/downloads/)

\- Un navegador moderno



\### Paso 1 — Clonar o descargar el proyecto

```bash

git clone <url-del-repositorio>

cd ConcesionarioRallyEnduro

```



\### Paso 2 — Crear la base de datos

Abre MySQL Workbench o la consola de MySQL y ejecuta:

```bash

mysql -u root -p < database.sql

```

Esto crea la BD, todas las tablas e inserta los 10 vehículos de prueba.



\*\*Si ya tienes la BD de una versión anterior\*\*, ejecuta solo las migraciones:

```sql

ALTER TABLE usuarios

&#x20;   ADD COLUMN descripcion VARCHAR(500) NOT NULL DEFAULT '';



ALTER TABLE compras

&#x20;   ADD COLUMN referencia VARCHAR(30) NOT NULL DEFAULT '',

&#x20;   MODIFY COLUMN fecha\_compra DATETIME NOT NULL;

```



\### Paso 3 — Instalar el paquete BCrypt

```bash

dotnet add package BCrypt.Net-Next

```



\### Paso 4 — Configurar la cadena de conexión

Edita `appsettings.json` con tus credenciales de MySQL:

```json

{

&#x20; "ConnectionStrings": {

&#x20;   "DefaultConnection": "server=localhost;database=concesionario\_rally\_enduro;user=root;password=TU\_PASSWORD;"

&#x20; }

}

```



\### Paso 5 — Agregar las imágenes

Coloca los archivos `.jpg` de los vehículos en `wwwroot/img/` (ver sección 16). El archivo `placeholder.svg` también debe ir en esa carpeta.



\### Paso 6 — Ejecutar el proyecto

```bash

dotnet run

```

El servidor arranca en `http://localhost:5000`. Abre esa URL en el navegador.



\---



\## 15. Dependencias y paquetes NuGet



| Paquete | Versión | Uso |

|---------|---------|-----|

| `Microsoft.EntityFrameworkCore` | 8.x | ORM principal |

| `Pomelo.EntityFrameworkCore.MySql` | 8.x | Conector MySQL para EF Core |

| `BCrypt.Net-Next` | 4.x | Hash y verificación de contraseñas |



Todas las dependencias de ASP.NET Core (`Microsoft.AspNetCore.\*`) vienen incluidas con el SDK de .NET 8 y no requieren instalación adicional.



\---



\## 16. Imágenes de productos



Las imágenes deben colocarse en `wwwroot/img/` con \*\*exactamente\*\* estos nombres:



| Vehículo | Archivo requerido |

|----------|------------------|

| Subaru WRX STI Rally Edition | `wrxsti.jpg` |

| Mitsubishi Lancer Evolution X | `evox.jpg` |

| Toyota GR Yaris Rally | `yarisgr.jpg` |

| Ford Focus RS Rally | `focusrs.jpg` |

| Audi Quattro Sport Rally | `quattro.jpg` |

| KTM 450 EXC-F | `ktm450.jpg` |

| Honda CRF450RX | `crf450rx.jpg` |

| Yamaha WR450F | `wr450f.jpg` |

| Husqvarna FE 501 | `husqvarna501.jpg` |

| Beta RR Racing 480 | `beta480.jpg` |

| \*(respaldo para imágenes rotas)\* | `placeholder.svg` |



Si una imagen no existe, el frontend la reemplaza automáticamente con `placeholder.svg` gracias al atributo `onerror` en las etiquetas `<img>`.



\---



\## 17. Datos de prueba incluidos



El script `database.sql` inserta automáticamente 10 vehículos:



\### Carros



| Nombre | Precio | Categoría | Descuento |

|--------|--------|-----------|-----------|

| Subaru WRX STI Rally Edition | $185.000.000 | Normal | 0% |

| Mitsubishi Lancer Evolution X | $210.000.000 | Normal | 0% |

| Toyota GR Yaris Rally | $195.000.000 | Oferta | 5% → \*\*$185.250.000\*\* |

| Ford Focus RS Rally | $175.000.000 | Normal | 0% |

| Audi Quattro Sport Rally | $320.000.000 | Oferta | 10% → \*\*$288.000.000\*\* |



\### Motos



| Nombre | Precio | Categoría | Descuento |

|--------|--------|-----------|-----------|

| KTM 450 EXC-F | $68.000.000 | Normal | 0% |

| Honda CRF450RX | $72.000.000 | Normal | 0% |

| Yamaha WR450F | $69.000.000 | Oferta | 7% → \*\*$64.170.000\*\* |

| Husqvarna FE 501 | $76.000.000 | Normal | 0% |

| Beta RR Racing 480 | $71.000.000 | Oferta | 6% → \*\*$66.740.000\*\* |



No hay usuarios de prueba precargados — el primer usuario debe crearse desde la pantalla de registro.



\---



\*Documentación generada para la versión final del proyecto ConcesionarioRallyEnduro.\*

