using System.ComponentModel.DataAnnotations;

namespace ConcesionarioRallyEnduro.DTOs
{
    public class RegistroDTO
    {
        [Required]
        [MaxLength(100)]
        public string Nombre { get; set; } = string.Empty;

        public string Usuario { get; set; } = string.Empty;

        // CORRECCIÓN: longitud mínima de contraseña
        [Required]
        [MinLength(6, ErrorMessage = "La contraseña debe tener al menos 6 caracteres")]
        public string Password { get; set; } = string.Empty;

        [Required]
        [MaxLength(20)]
        public string Cedula { get; set; } = string.Empty;
    }
}