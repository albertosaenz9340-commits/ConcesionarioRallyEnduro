using Microsoft.AspNetCore.Mvc;
using ConcesionarioRallyEnduro.Data;
using ConcesionarioRallyEnduro.Models;
using ConcesionarioRallyEnduro.DTOs;

namespace ConcesionarioRallyEnduro.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsuariosController : ControllerBase
    {
        private readonly AppDbContext _context;

        public UsuariosController(AppDbContext context)
        {
            _context = context;
        }

        // =========================================
        // REGISTRAR USUARIO
        // CORRECCIÓN: contraseña hasheada con BCrypt
        // =========================================
        [HttpPost("registrar")]
        public IActionResult Registrar(RegistroDTO dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(new { success = false, message = "Datos inválidos", errores = ModelState });

            string usuarioLoginIdentificador = string.IsNullOrWhiteSpace(dto.Usuario)
                ? dto.Cedula
                : dto.Usuario;

            var existe = _context.Usuarios.FirstOrDefault(x =>
                x.UsuarioLogin == usuarioLoginIdentificador ||
                x.Cedula == dto.Cedula);

            if (existe != null)
                return BadRequest(new { success = false, message = "Usuario o cédula ya registrados" });

            // CORRECCIÓN: hash de contraseña antes de guardar
            string passwordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password);

            Usuario usuario = new Usuario
            {
                Nombre       = dto.Nombre,
                UsuarioLogin = usuarioLoginIdentificador,
                Password     = passwordHash,
                Cedula       = dto.Cedula
            };

            _context.Usuarios.Add(usuario);
            _context.SaveChanges();

            return Ok(new { success = true, message = "Usuario registrado exitosamente" });
        }

        // =========================================
        // INICIAR SESIÓN
        // CORRECCIÓN: verificación con BCrypt.Verify
        // =========================================
        [HttpPost("login")]
        public IActionResult Login(LoginDTO dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(new { success = false, message = "Datos inválidos" });

            var usuario = _context.Usuarios.FirstOrDefault(x =>
                x.UsuarioLogin == dto.Usuario);

            // CORRECCIÓN: verificar hash en lugar de comparar texto plano
            if (usuario == null || !BCrypt.Net.BCrypt.Verify(dto.Password, usuario.Password))
                return BadRequest(new { success = false, message = "Credenciales incorrectas" });

            return Ok(new
            {
                success = true,
                usuario = new
                {
                    usuario.Id,
                    usuario.Nombre,
                    // CORRECCIÓN: devolvemos también la cédula para que
                    // el frontend pueda validar correctamente en cambiarPassword
                    usuario.Cedula,
                    usuario.Descripcion,
                    Usuario = usuario.UsuarioLogin
                }
            });
        }

        // =========================================
        // RECUPERAR / CAMBIAR CONTRASEÑA
        // CORRECCIÓN: hash de la nueva contraseña
        // =========================================
        [HttpPost("recuperar")]
        public IActionResult Recuperar(PasswordDTO dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(new { success = false, message = "Datos inválidos" });

            var usuario = _context.Usuarios.FirstOrDefault(x => x.Cedula == dto.Cedula);

            if (usuario == null)
                return BadRequest(new { success = false, message = "Cédula no encontrada" });

            // CORRECCIÓN: guardar hash de la nueva contraseña
            usuario.Password = BCrypt.Net.BCrypt.HashPassword(dto.NuevaPassword);
            _context.SaveChanges();

            return Ok(new { success = true, message = "Contraseña actualizada correctamente" });
        }

        // =========================================
        // ACTUALIZAR DESCRIPCIÓN DE PERFIL
        // CORRECCIÓN: endpoint nuevo para persistir la descripción en BD
        // =========================================
        [HttpPut("perfil/{id}")]
        public IActionResult ActualizarPerfil(int id, PerfilDTO dto)
        {
            var usuario = _context.Usuarios.Find(id);

            if (usuario == null)
                return NotFound(new { success = false, message = "Usuario no encontrado" });

            usuario.Descripcion = dto.Descripcion;
            _context.SaveChanges();

            return Ok(new { success = true, message = "Perfil actualizado" });
        }

        // =========================================
        // ELIMINAR CUENTA
        // =========================================
        [HttpDelete("{id}")]
        public IActionResult EliminarCuenta(int id)
        {
            var usuario = _context.Usuarios.Find(id);

            if (usuario == null)
                return NotFound(new { success = false, message = "Usuario no encontrado" });

            _context.Usuarios.Remove(usuario);
            _context.SaveChanges();

            return Ok(new { success = true, message = "Cuenta eliminada" });
        }
    }
}