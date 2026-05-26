using Microsoft.AspNetCore.Mvc;
using ConcesionarioRallyEnduro.Data;
using ConcesionarioRallyEnduro.Models;
using ConcesionarioRallyEnduro.DTOs;

namespace ConcesionarioRallyEnduro.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CarritoController : ControllerBase
    {
        private readonly AppDbContext _context;

        public CarritoController(AppDbContext context)
        {
            _context = context;
        }

        // =========================================
        // AGREGAR AL CARRITO
        // =========================================
        [HttpPost("agregar")]
        public IActionResult Agregar(CarritoDTO dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(new { success = false, message = "Datos inválidos" });

            Carrito carrito = new Carrito
            {
                UsuarioId      = dto.UsuarioId,
                ProductoNombre = dto.ProductoNombre,
                ProductoPrecio = dto.ProductoPrecio
            };

            _context.Carritos.Add(carrito);
            _context.SaveChanges();

            return Ok(new { success = true, message = "Vehículo agregado al carrito" });
        }

        // =========================================
        // OBTENER CARRITO POR USUARIO
        // =========================================
        [HttpGet("{usuarioId}")]
        public IActionResult ObtenerCarrito(int usuarioId)
        {
            var carrito = _context.Carritos
                .Where(x => x.UsuarioId == usuarioId)
                .ToList();

            return Ok(new { success = true, carrito });
        }

        // =========================================
        // ELIMINAR PRODUCTO DEL CARRITO
        // =========================================
        [HttpDelete("eliminar/{id}")]
        public IActionResult Eliminar(int id)
        {
            var item = _context.Carritos.Find(id);

            if (item == null)
                return NotFound(new { success = false, message = "Producto no encontrado" });

            _context.Carritos.Remove(item);
            _context.SaveChanges();

            return Ok(new { success = true, message = "Producto eliminado" });
        }
    }
}