using System.ComponentModel.DataAnnotations;

namespace ConcesionarioRallyEnduro.DTOs
{
    // CORRECCIÓN: DTO para actualizar la descripción del perfil (persiste en BD)
    public class PerfilDTO
    {
        [MaxLength(500)]
        public string Descripcion { get; set; } = string.Empty;
    }
}