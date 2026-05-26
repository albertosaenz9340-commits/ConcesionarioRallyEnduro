using System.ComponentModel.DataAnnotations;

namespace ConcesionarioRallyEnduro.DTOs
{
    public class PasswordDTO
    {
        [Required]
        public string Cedula { get; set; } = string.Empty;

        [Required]
        [MinLength(6, ErrorMessage = "La contraseña debe tener al menos 6 caracteres")]
        public string NuevaPassword { get; set; } = string.Empty;
    }
}