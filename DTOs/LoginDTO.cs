using System.ComponentModel.DataAnnotations;

namespace ConcesionarioRallyEnduro.DTOs
{
    public class LoginDTO
    {
        [Required]
        public string Usuario { get; set; } = string.Empty;

        [Required]
        public string Password { get; set; } = string.Empty;
    }
}