const API_URL = "http://localhost:5000/api";

let usuarioActual = null;
let carrito = [];

// =========================================
// TOAST — reemplaza todos los alert()
// CORRECCIÓN: alert() reemplazado por notificaciones
// no bloqueantes que se pueden estilizar
// =========================================
function mostrarToast(mensaje, tipo = "info") {
    let contenedor = document.getElementById("toastContenedor");
    if (!contenedor) {
        contenedor = document.createElement("div");
        contenedor.id = "toastContenedor";
        contenedor.style.cssText = `
            position: fixed; bottom: 24px; right: 24px;
            display: flex; flex-direction: column; gap: 10px;
            z-index: 9999; pointer-events: none;`;
        document.body.appendChild(contenedor);
    }

    const colores = {
        success: "#27ae60",
        error:   "#e74c3c",
        info:    "#2980b9",
        warning: "#f39c12"
    };

    const toast = document.createElement("div");
    toast.style.cssText = `
        background: ${colores[tipo] || colores.info};
        color: white; padding: 12px 20px; border-radius: 10px;
        font-size: 14px; font-weight: bold; max-width: 320px;
        box-shadow: 0 4px 16px rgba(0,0,0,0.5);
        opacity: 0; transform: translateY(10px);
        transition: opacity 0.3s, transform 0.3s;
        pointer-events: auto;`;
    toast.innerText = mensaje;
    contenedor.appendChild(toast);

    // Animar entrada
    requestAnimationFrame(() => {
        toast.style.opacity = "1";
        toast.style.transform = "translateY(0)";
    });

    // Salida automática a los 3s
    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(10px)";
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// =========================================
// SPINNER de carga
// CORRECCIÓN: feedback visual mientras espera el servidor
// =========================================
function mostrarSpinner(boton) {
    if (!boton) return;
    boton.dataset.textoOriginal = boton.innerText;
    boton.disabled = true;
    boton.innerText = "Cargando...";
}

function ocultarSpinner(boton) {
    if (!boton) return;
    boton.disabled = false;
    boton.innerText = boton.dataset.textoOriginal || "Aceptar";
}

// =========================================
// INICIALIZACIÓN
// =========================================
document.addEventListener("DOMContentLoaded", () => {
    mostrarFormulario("login");

    const asignarClick = (id, funcion) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener("click", funcion);
    };

    asignarClick("btnInicio",       mostrarInicio);
    asignarClick("btnProductos",    cargarProductos);
    asignarClick("btnOfertas",      cargarOfertas);
    asignarClick("btnContacto",     mostrarContacto);
    asignarClick("btnHistorial",    mostrarHistorial);
    asignarClick("btnCarrito",      abrirCarrito);
    asignarClick("finalizarCompra", finalizarCompra);

    const asignarCerrar = (id, funcion) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener("click", (e) => {
            e.stopPropagation();
            funcion();
        });
    };
    asignarCerrar("btnCerrarCarrito",  cerrarModal);
    asignarCerrar("btnCerrarPerfil",   cerrarModalPerfil);
    asignarCerrar("btnCerrarPassword", cerrarModalCambiarPassword);

    asignarClick("btnMenuPerfil", toggleMenuPerfil);

    document.addEventListener("click", (e) => {
        const wrapper = document.querySelector(".perfil-menu-wrapper");
        const menu    = document.getElementById("menuPerfil");
        if (wrapper && menu && !wrapper.contains(e.target))
            menu.style.display = "none";
    });

    document.querySelectorAll(".modal").forEach(modal => {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) modal.style.display = "none";
        });
    });

    // Enter en los campos de login dispara iniciarSesion()
    ["loginUsuario", "loginPassword"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener("keydown", (e) => {
            if (e.key === "Enter") iniciarSesion();
        });
    });
});

// =========================================
// FORMULARIOS AUTH
// =========================================
function mostrarFormulario(tipo) {
    ["formLogin", "formRegistro", "formRecuperar"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = "none";
    });
    const mapa = { login: "formLogin", registro: "formRegistro", recuperar: "formRecuperar" };
    const el = document.getElementById(mapa[tipo]);
    if (el) el.style.display = "block";
}

// =========================================
// LOGIN
// =========================================
async function iniciarSesion() {
    const usuarioInput  = document.getElementById("loginUsuario");
    const passwordInput = document.getElementById("loginPassword");
    if (!usuarioInput || !passwordInput) return;

    const usuario  = usuarioInput.value.trim();
    const password = passwordInput.value.trim();

    if (!usuario || !password) {
        mostrarToast("Complete todos los campos", "warning");
        return;
    }

    const btn = document.querySelector("#formLogin button");
    mostrarSpinner(btn);

    try {
        const response = await fetch(`${API_URL}/Usuarios/login`, {
            method:  "POST",
            headers: { "Content-Type": "application/json" },
            body:    JSON.stringify({ usuario, password })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            usuarioActual = data.usuario;

            document.getElementById("infoUsuario").style.display  = "flex";
            document.getElementById("nombreUsuarioNav").innerText = usuarioActual.nombre;
            document.getElementById("pantallaAuth").style.display      = "none";
            document.getElementById("pantallaPrincipal").style.display = "block";

            mostrarInicio();
            await obtenerCarrito();
        } else {
            mostrarToast(data.message || "Credenciales incorrectas", "error");
        }
    } catch {
        mostrarToast("Error al conectar con el servidor", "error");
    } finally {
        ocultarSpinner(btn);
    }
}

// =========================================
// REGISTRO
// =========================================
async function registrarUsuario() {
    const nomIn  = document.getElementById("registroNombre");
    const cedIn  = document.getElementById("registroCedula");
    const passIn = document.getElementById("registroPassword");
    const repIn  = document.getElementById("registroCedulaRepetir");
    if (!nomIn || !cedIn || !passIn || !repIn) return;

    const nombre        = nomIn.value.trim();
    const cedula        = cedIn.value.trim();
    const password      = passIn.value.trim();
    const repetirCedula = repIn.value.trim();

    if (!nombre || !cedula || !password || !repetirCedula) {
        mostrarToast("Complete todos los campos", "warning");
        return;
    }

    // CORRECCIÓN: validación de longitud mínima de contraseña
    if (password.length < 6) {
        mostrarToast("La contraseña debe tener al menos 6 caracteres", "warning");
        return;
    }

    if (cedula !== repetirCedula) {
        mostrarToast("Las cédulas no coinciden", "error");
        return;
    }

    const btn = document.querySelector("#formRegistro button");
    mostrarSpinner(btn);

    try {
        const response = await fetch(`${API_URL}/Usuarios/registrar`, {
            method:  "POST",
            headers: { "Content-Type": "application/json" },
            body:    JSON.stringify({ nombre, usuario: cedula, password, cedula })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            mostrarToast(data.message || "¡Registro exitoso!", "success");
            nomIn.value = cedIn.value = passIn.value = repIn.value = "";
            mostrarFormulario("login");
        } else {
            const mensaje = data.message || "No se pudo registrar";
            mostrarToast(mensaje, "error");

            // Si la cédula/usuario ya existe, resaltar el campo visualmente
            if (mensaje.toLowerCase().includes("c\u00e9dula") || mensaje.toLowerCase().includes("usuario")) {
                cedIn.style.border = "2px solid #e74c3c";
                cedIn.style.background = "#2c1010";
                cedIn.addEventListener("input", () => {
                    cedIn.style.border = "";
                    cedIn.style.background = "";
                }, { once: true });
            }
        }
    } catch {
        mostrarToast("Error de conexión con el servidor", "error");
    } finally {
        ocultarSpinner(btn);
    }
}

// =========================================
// RECUPERAR CONTRASEÑA (desde auth)
// =========================================
async function recuperarPassword() {
    const cedIn  = document.getElementById("recuperarCedula");
    const passIn = document.getElementById("recuperarPassword");
    if (!cedIn || !passIn) return;

    const cedula        = cedIn.value.trim();
    const nuevaPassword = passIn.value.trim();

    if (!cedula || !nuevaPassword) {
        mostrarToast("Complete todos los campos", "warning");
        return;
    }

    if (nuevaPassword.length < 6) {
        mostrarToast("La contraseña debe tener al menos 6 caracteres", "warning");
        return;
    }

    const btn = document.querySelector("#formRecuperar button");
    mostrarSpinner(btn);

    try {
        const response = await fetch(`${API_URL}/Usuarios/recuperar`, {
            method:  "POST",
            headers: { "Content-Type": "application/json" },
            body:    JSON.stringify({ cedula, nuevaPassword })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            mostrarToast(data.message || "Contraseña actualizada", "success");
            cedIn.value = passIn.value = "";
            mostrarFormulario("login");
        } else {
            mostrarToast(data.message || "Error al recuperar contraseña", "error");
        }
    } catch {
        mostrarToast("Error al conectar con el servidor", "error");
    } finally {
        ocultarSpinner(btn);
    }
}

// =========================================
// MENÚ DE 3 PUNTOS
// =========================================
function toggleMenuPerfil() {
    const menu = document.getElementById("menuPerfil");
    if (!menu) return;
    menu.style.display = menu.style.display === "none" ? "flex" : "none";
}

// =========================================
// MODAL MODIFICAR PERFIL
// =========================================
function abrirModalPerfil() {
    const menu  = document.getElementById("menuPerfil");
    const modal = document.getElementById("modalPerfil");
    if (menu)  menu.style.display = "none";
    if (!modal || !usuarioActual) return;

    document.getElementById("perfilNombre").value      = usuarioActual.nombre       || "";
    document.getElementById("perfilCedula").value      = usuarioActual.cedula       || "";
    document.getElementById("perfilDescripcion").value = usuarioActual.descripcion  || "";

    modal.style.display = "block";
}

function cerrarModalPerfil() {
    const modal = document.getElementById("modalPerfil");
    if (modal) modal.style.display = "none";
}

// CORRECCIÓN: guardarPerfil ahora persiste en la BD vía API
async function guardarPerfil() {
    const desc = document.getElementById("perfilDescripcion").value.trim();

    try {
        const response = await fetch(`${API_URL}/Usuarios/perfil/${usuarioActual.id}`, {
            method:  "PUT",
            headers: { "Content-Type": "application/json" },
            body:    JSON.stringify({ descripcion: desc })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            usuarioActual.descripcion = desc;
            mostrarToast("Descripción guardada correctamente", "success");
            cerrarModalPerfil();
        } else {
            mostrarToast(data.message || "Error al guardar", "error");
        }
    } catch {
        mostrarToast("Error al conectar con el servidor", "error");
    }
}

// =========================================
// MODAL CAMBIAR CONTRASEÑA
// =========================================
function abrirModalCambiarPassword() {
    const menu  = document.getElementById("menuPerfil");
    const modal = document.getElementById("modalCambiarPassword");
    if (menu)  menu.style.display = "none";
    if (!modal) return;

    document.getElementById("cpCedula").value          = "";
    document.getElementById("cpPasswordNueva").value   = "";
    document.getElementById("cpPasswordRepetir").value = "";

    modal.style.display = "block";
}

function cerrarModalCambiarPassword() {
    const modal = document.getElementById("modalCambiarPassword");
    if (modal) modal.style.display = "none";
}

// CORRECCIÓN: ahora compara contra usuarioActual.cedula (no .usuario)
async function cambiarPassword() {
    const cedula          = document.getElementById("cpCedula").value.trim();
    const nuevaPassword   = document.getElementById("cpPasswordNueva").value.trim();
    const repetirPassword = document.getElementById("cpPasswordRepetir").value.trim();

    if (!cedula || !nuevaPassword || !repetirPassword) {
        mostrarToast("Complete todos los campos", "warning");
        return;
    }

    // CORRECCIÓN: comparar con .cedula, no con .usuario
    if (cedula !== usuarioActual.cedula) {
        mostrarToast("La cédula no coincide con la de tu cuenta", "error");
        return;
    }

    if (nuevaPassword.length < 6) {
        mostrarToast("La contraseña debe tener al menos 6 caracteres", "warning");
        return;
    }

    if (nuevaPassword !== repetirPassword) {
        mostrarToast("Las contraseñas no coinciden", "error");
        return;
    }

    const btn = document.querySelector("#modalCambiarPassword .form-grupo button");
    mostrarSpinner(btn);

    try {
        const response = await fetch(`${API_URL}/Usuarios/recuperar`, {
            method:  "POST",
            headers: { "Content-Type": "application/json" },
            body:    JSON.stringify({ cedula, nuevaPassword })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            mostrarToast("Contraseña actualizada correctamente", "success");
            cerrarModalCambiarPassword();
        } else {
            mostrarToast(data.message || "Error al cambiar contraseña", "error");
        }
    } catch {
        mostrarToast("Error al conectar con el servidor", "error");
    } finally {
        ocultarSpinner(btn);
    }
}

// =========================================
// ELIMINAR CUENTA
// =========================================
function confirmarEliminarCuenta() {
    const menu = document.getElementById("menuPerfil");
    if (menu) menu.style.display = "none";
    if (!usuarioActual) return;

    const confirmar = confirm("¿Estás seguro de que deseas eliminar tu cuenta?\nEsta acción no se puede deshacer.");
    if (!confirmar) return;

    eliminarCuenta();
}

async function eliminarCuenta() {
    try {
        const response = await fetch(`${API_URL}/Usuarios/${usuarioActual.id}`, {
            method: "DELETE"
        });

        const data = await response.json();

        if (response.ok && data.success) {
            mostrarToast("Tu cuenta ha sido eliminada", "info");
            cerrarSesion();
        } else {
            mostrarToast(data.message || "Error al eliminar cuenta", "error");
        }
    } catch {
        mostrarToast("Error al conectar con el servidor", "error");
    }
}

// =========================================
// PRODUCTOS
// =========================================
async function cargarProductos() {
    try {
        const response = await fetch(`${API_URL}/Productos`);
        const data     = await response.json();
        // CORRECCIÓN: clave unificada "productos"
        renderizarProductos(data.productos, "Catálogo de Vehículos");
    } catch {
        mostrarToast("Error al cargar productos", "error");
    }
}

// CORRECCIÓN: cargarOfertas ahora usa data.productos (clave unificada en el backend)
async function cargarOfertas() {
    try {
        const response = await fetch(`${API_URL}/Productos/ofertas`);
        const data     = await response.json();
        renderizarProductos(data.productos, "Ofertas");
    } catch {
        mostrarToast("Error al cargar ofertas", "error");
    }
}

function renderizarProductos(lista, titulo = "Catálogo") {
    const contenedor = document.getElementById("contenidoPrincipal");
    if (!contenedor) return;

    if (!lista || lista.length === 0) {
        contenedor.innerHTML = `
            <h2 class="titulo-seccion">${titulo}</h2>
            <p style="text-align:center;padding:30px;">No hay vehículos disponibles.</p>`;
        return;
    }

    let html = `<h2 class="titulo-seccion">${titulo}</h2><div class="productos-grid">`;

    lista.forEach(p => {
        // CORRECCIÓN: Math.round evita decimales flotantes en el precio
        let precioFinal       = p.precio;
        let etiquetaDescuento = "";

        if (p.descuento > 0) {
            precioFinal       = Math.round(p.precio - (p.precio * (p.descuento / 100)));
            etiquetaDescuento = `<span class="badge-descuento">-${p.descuento}%</span>`;
        }

        html += `
        <div class="producto-card">
            ${etiquetaDescuento}
            <img
                src="${p.imagen}"
                alt="${p.nombre}"
                onerror="this.onerror=null; this.src='img/placeholder.svg';"
            >
            <h3>${p.nombre}</h3>
            <p class="categoria-tipo">${p.tipo} | ${p.categoria}</p>
            <p class="precio">$${precioFinal.toLocaleString()}</p>
            <button onclick="agregarAlCarrito('${p.nombre.replace(/'/g, "\\'")}', ${precioFinal})">
                Agregar al Carrito
            </button>
        </div>`;
    });

    html += `</div>`;
    contenedor.innerHTML = html;
}

// =========================================
// CARRITO
// =========================================
async function agregarAlCarrito(nombre, precio) {
    if (!usuarioActual) return;

    try {
        const response = await fetch(`${API_URL}/Carrito/agregar`, {
            method:  "POST",
            headers: { "Content-Type": "application/json" },
            body:    JSON.stringify({
                usuarioId:      usuarioActual.id,
                productoNombre: nombre,
                productoPrecio: precio
            })
        });

        const data = await response.json();
        // CORRECCIÓN: toast en lugar de alert bloqueante
        mostrarToast(data.message || "Agregado al carrito", "success");
        await obtenerCarrito();
    } catch {
        mostrarToast("Error al agregar al carrito", "error");
    }
}

async function obtenerCarrito() {
    if (!usuarioActual) return;

    try {
        const response = await fetch(`${API_URL}/Carrito/${usuarioActual.id}`);
        const data     = await response.json();
        carrito        = data.carrito || [];

        const contador = document.getElementById("contadorCarrito");
        if (contador) contador.innerText = carrito.length;
    } catch {
        console.error("Error al obtener carrito");
    }
}

function abrirCarrito() {
    const modal      = document.getElementById("modalCarrito");
    const contenedor = document.getElementById("itemsCarrito");
    if (!modal || !contenedor) return;

    contenedor.innerHTML = "";
    let total = 0;

    if (carrito.length === 0) {
        contenedor.innerHTML = "<p>El carrito está vacío</p>";
        document.getElementById("totalCarrito").innerText = "Total: $0";
    } else {
        carrito.forEach(item => {
            total += item.productoPrecio;
            contenedor.innerHTML += `
            <div class="item-carrito">
                <div>
                    <h4>${item.productoNombre}</h4>
                    <p>$${item.productoPrecio.toLocaleString()}</p>
                </div>
                <button class="btn-eliminar" onclick="eliminarDelCarrito(${item.id})">❌</button>
            </div>`;
        });

        document.getElementById("totalCarrito").innerText = `Total: $${total.toLocaleString()}`;
    }

    modal.style.display = "block";
}

function cerrarModal() {
    const modal = document.getElementById("modalCarrito");
    if (modal) modal.style.display = "none";
}

async function eliminarDelCarrito(id) {
    try {
        const response = await fetch(`${API_URL}/Carrito/eliminar/${id}`, { method: "DELETE" });
        const data     = await response.json();
        mostrarToast(data.message || "Producto eliminado", "info");
        await obtenerCarrito();
        abrirCarrito();
    } catch {
        mostrarToast("Error al eliminar del carrito", "error");
    }
}

async function finalizarCompra() {
    if (!usuarioActual) return;

    if (carrito.length === 0) {
        mostrarToast("El carrito está vacío", "warning");
        return;
    }

    const btn = document.getElementById("finalizarCompra");
    mostrarSpinner(btn);

    try {
        const response = await fetch(`${API_URL}/Compras/finalizar/${usuarioActual.id}`, {
            method: "POST"
        });

        const data = await response.json();
        const ref = data.referencia ? ` | Ref: ${data.referencia}` : "";
        mostrarToast((data.message || "Compra realizada") + ref, "success");
        carrito = [];
        await obtenerCarrito();
        cerrarModal();
    } catch {
        mostrarToast("Error al finalizar compra", "error");
    } finally {
        ocultarSpinner(btn);
    }
}

// =========================================
// HISTORIAL DE COMPRAS — FACTURA COMPLETA
// =========================================
async function mostrarHistorial() {
    if (!usuarioActual) return;

    const contenedor = document.getElementById("contenidoPrincipal");
    if (!contenedor) return;

    contenedor.innerHTML = `<h2 class="titulo-seccion">Mis Compras</h2>
        <p style="text-align:center;padding:20px;color:#aaa;">Cargando...</p>`;

    try {
        const response = await fetch(`${API_URL}/Compras/historial/${usuarioActual.id}`);
        const data     = await response.json();

        if (!data.historial || data.historial.length === 0) {
            contenedor.innerHTML = `
                <h2 class="titulo-seccion">Mis Compras</h2>
                <p style="text-align:center;padding:30px;color:#aaa;">Aún no tienes compras realizadas.</p>`;
            return;
        }

        let html = `<h2 class="titulo-seccion">Mis Compras</h2>
            <div style="max-width:720px;margin:0 auto;padding:20px;">`;

        data.historial.forEach(compra => {
            const fecha = new Date(compra.fechaCompra).toLocaleDateString("es-CO", {
                year: "numeric", month: "long", day: "numeric"
            });
            const hora = new Date(compra.fechaCompra).toLocaleTimeString("es-CO", {
                hour: "2-digit", minute: "2-digit", second: "2-digit"
            });

            let filasDetalles = "";
            let subtotal = 0;
            compra.detalles.forEach(d => {
                subtotal += d.productoPrecio;
                filasDetalles += `
                <tr>
                    <td style="padding:10px 8px;border-bottom:1px solid #2a2a2a;font-size:14px;">${d.productoNombre}</td>
                    <td style="padding:10px 8px;border-bottom:1px solid #2a2a2a;font-size:14px;text-align:right;color:#f1c40f;">
                        $${d.productoPrecio.toLocaleString()}
                    </td>
                </tr>`;
            });

            html += `
            <div style="background:#1a1a1a;border-radius:14px;margin-bottom:28px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.5);">

                <!-- CABECERA FACTURA -->
                <div style="background:#111;padding:18px 24px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;border-bottom:2px solid #f1c40f44;">
                    <div>
                        <div style="font-size:11px;color:#888;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">Factura</div>
                        <div style="font-size:20px;font-weight:bold;color:#f1c40f;">🏁 Rally & Enduro Motors</div>
                    </div>
                    <div style="text-align:right;">
                        <div style="font-size:11px;color:#888;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">Referencia</div>
                        <div style="font-size:15px;font-weight:bold;color:white;font-family:monospace;">${compra.referencia}</div>
                    </div>
                </div>

                <!-- DATOS COMPRA -->
                <div style="padding:14px 24px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;background:#161616;border-bottom:1px solid #2a2a2a;">
                    <div>
                        <div style="font-size:11px;color:#888;margin-bottom:2px;">Cliente</div>
                        <div style="font-size:14px;font-weight:bold;">${usuarioActual.nombre}</div>
                    </div>
                    <div>
                        <div style="font-size:11px;color:#888;margin-bottom:2px;">Fecha</div>
                        <div style="font-size:14px;">${fecha}</div>
                    </div>
                    <div>
                        <div style="font-size:11px;color:#888;margin-bottom:2px;">Hora</div>
                        <div style="font-size:14px;">${hora}</div>
                    </div>
                    <div>
                        <div style="font-size:11px;color:#888;margin-bottom:2px;">Artículos</div>
                        <div style="font-size:14px;">${compra.detalles.length}</div>
                    </div>
                </div>

                <!-- TABLA PRODUCTOS -->
                <div style="padding:0 24px;">
                    <table style="width:100%;border-collapse:collapse;margin:8px 0;">
                        <thead>
                            <tr style="border-bottom:1px solid #333;">
                                <th style="padding:10px 8px;text-align:left;font-size:12px;color:#888;text-transform:uppercase;letter-spacing:1px;">Vehículo</th>
                                <th style="padding:10px 8px;text-align:right;font-size:12px;color:#888;text-transform:uppercase;letter-spacing:1px;">Precio</th>
                            </tr>
                        </thead>
                        <tbody>${filasDetalles}</tbody>
                    </table>
                </div>

                <!-- TOTAL -->
                <div style="padding:16px 24px;display:flex;justify-content:flex-end;border-top:2px solid #f1c40f44;background:#111;">
                    <div style="text-align:right;">
                        <div style="font-size:12px;color:#888;margin-bottom:4px;">TOTAL PAGADO</div>
                        <div style="font-size:22px;font-weight:bold;color:#f1c40f;">$${compra.total.toLocaleString()}</div>
                    </div>
                </div>

            </div>`;
        });

        html += `</div>`;
        contenedor.innerHTML = html;

    } catch {
        mostrarToast("Error al cargar historial", "error");
    }
}

// =========================================
// VISTAS ESTÁTICAS
// =========================================
function mostrarInicio() {
    const contenedor = document.getElementById("contenidoPrincipal");
    if (contenedor) {
        contenedor.innerHTML = `
        <h2 class="titulo-seccion">Rally & Enduro Motors 🏁</h2>
        <div style="text-align:center;padding:30px;max-width:700px;margin:0 auto;line-height:1.8;">
            <p>Concesionario especializado en autos rally y motos enduro.</p>
            <p>Además de nuestra amplia gama de vehículos, ofrecemos servicios de
            <strong>mantenimiento especializado</strong> y <strong>capacitación instructiva técnica básica</strong>,
            para que conozcas a fondo tu vehículo y lo mantengas en óptimas condiciones.</p>
            <p>🔧 Nuestros clientes registrados acceden a <strong>ofertas exclusivas</strong> en servicios
            de mantenimiento y talleres de capacitación. Revisa la sección de Ofertas para conocer
            las promociones vigentes.</p>
            <p style="color:#f1c40f;">Usa el menú para explorar nuestro catálogo, ofertas y contactarnos.</p>
        </div>`;
    }
}

function mostrarContacto() {
    const contenedor = document.getElementById("contenidoPrincipal");
    if (contenedor) {
        contenedor.innerHTML = `
        <h2 class="titulo-seccion">Contacto</h2>
        <div style="text-align:center;padding:30px;max-width:600px;margin:0 auto;line-height:2;">
            <p style="color:#aaa;margin-bottom:20px;">
                Nuestras líneas están disponibles principalmente para <strong>atención al cliente</strong>
                y para <strong>agendar citas de mantenimiento y capacitaciones técnicas</strong>.
            </p>
            <p>📞 +57 300 999 9999</p>
            <p>📞 +57 301 888 8888</p>
            <p>📧 rally@enduro.com</p>
            <p>📍 Bogotá, Colombia</p>
            <p style="color:#f1c40f;font-size:13px;margin-top:20px;">
                Horario de atención: Lunes a Viernes 8:00 am – 6:00 pm | Sábados 9:00 am – 2:00 pm
            </p>
        </div>`;
    }
}

function cerrarSesion() {
    usuarioActual = null;
    carrito       = [];

    document.getElementById("contadorCarrito").innerText        = "0";
    document.getElementById("infoUsuario").style.display        = "none";
    document.getElementById("pantallaPrincipal").style.display  = "none";
    // CORRECCIÓN: debe ser "flex" para que el centrado del CSS funcione
    document.getElementById("pantallaAuth").style.display       = "flex";

    mostrarFormulario("login");
}