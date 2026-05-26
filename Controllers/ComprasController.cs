using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ConcesionarioRallyEnduro.Data;
using ConcesionarioRallyEnduro.Models;

namespace ConcesionarioRallyEnduro.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ComprasController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ComprasController(AppDbContext context)
        {
            _context = context;
        }

        // =========================================
        // GENERAR REFERENCIA ÚNICA
        // Formato: RE-20260526-A3F7
        // =========================================
        private static string GenerarReferencia()
        {
            string fecha  = DateTime.Now.ToString("yyyyMMdd");
            string codigo = Guid.NewGuid().ToString("N")[..6].ToUpper();
            return $"RE-{fecha}-{codigo}";
        }

        // =========================================
        // FINALIZAR COMPRA
        // CORRECCIÓN: DateTime.Now (hora local) + referencia única
        // =========================================
        [HttpPost("finalizar/{usuarioId}")]
        public IActionResult FinalizarCompra(int usuarioId)
        {
            var items = _context.Carritos
                .Where(x => x.UsuarioId == usuarioId)
                .ToList();

            if (items.Count == 0)
                return BadRequest(new { success = false, message = "El carrito está vacío" });

            decimal total = items.Sum(x => x.ProductoPrecio);

            Compra compra = new Compra
            {
                UsuarioId   = usuarioId,
                Total       = total,
                FechaCompra = DateTime.Now,
                Referencia  = GenerarReferencia()
            };

            _context.Compras.Add(compra);
            _context.SaveChanges();

            foreach (var item in items)
            {
                DetalleCompra detalle = new DetalleCompra
                {
                    CompraId       = compra.Id,
                    ProductoNombre = item.ProductoNombre ?? "Producto sin nombre",
                    ProductoPrecio = item.ProductoPrecio
                };
                _context.DetalleCompras.Add(detalle);
            }

            _context.Carritos.RemoveRange(items);
            _context.SaveChanges();

            return Ok(new
            {
                success    = true,
                message    = "Compra realizada exitosamente",
                total,
                referencia = compra.Referencia
            });
        }

        // =========================================
        // HISTORIAL DE COMPRAS
        // Incluye referencia y detalles completos
        // =========================================
        [HttpGet("historial/{usuarioId}")]
        public IActionResult Historial(int usuarioId)
        {
            var historial = _context.Compras
                .Include(c => c.Detalles)
                .Where(x => x.UsuarioId == usuarioId)
                .OrderByDescending(x => x.FechaCompra)
                .Select(c => new
                {
                    c.Id,
                    c.Referencia,
                    c.Total,
                    c.FechaCompra,
                    detalles = c.Detalles.Select(d => new
                    {
                        d.ProductoNombre,
                        d.ProductoPrecio
                    })
                })
                .ToList();

            return Ok(new { success = true, historial });
        }
    }
}