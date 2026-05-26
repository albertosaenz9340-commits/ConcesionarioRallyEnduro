using Microsoft.AspNetCore.Mvc;
using ConcesionarioRallyEnduro.Data;

namespace ConcesionarioRallyEnduro.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductosController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ProductosController(AppDbContext context)
        {
            _context = context;
        }

        // =========================================
        // OBTENER TODOS LOS VEHÍCULOS
        // =========================================
        [HttpGet]
        public IActionResult ObtenerProductos()
        {
            var productos = _context.Productos.ToList();

            return Ok(new { success = true, productos });
        }

        // =========================================
        // OFERTAS
        // CORRECCIÓN: clave de respuesta unificada a "productos"
        // (antes devolvía "ofertas", diferente a los demás endpoints)
        // =========================================
        [HttpGet("ofertas")]
        public IActionResult ObtenerOfertas()
        {
            var productos = _context.Productos
                .Where(x => x.Categoria == "Oferta")
                .ToList();

            return Ok(new { success = true, productos });
        }

        // =========================================
        // FILTRAR POR TIPO
        // =========================================
        [HttpGet("tipo/{tipo}")]
        public IActionResult FiltrarPorTipo(string tipo)
        {
            var productos = _context.Productos
                .Where(x => x.Tipo != null && x.Tipo.ToLower() == tipo.ToLower())
                .ToList();

            return Ok(new { success = true, productos });
        }
    }
}