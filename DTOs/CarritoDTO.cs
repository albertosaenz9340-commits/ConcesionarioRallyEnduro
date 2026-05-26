using System.ComponentModel.DataAnnotations;

namespace ConcesionarioRallyEnduro.DTOs
{
    public class CarritoDTO
    {
        [Required]
        public int UsuarioId { get; set; }

        [Required]
        [MaxLength(100)]
        public string ProductoNombre { get; set; } = string.Empty;

        [Required]
        public decimal ProductoPrecio { get; set; }
    }
}