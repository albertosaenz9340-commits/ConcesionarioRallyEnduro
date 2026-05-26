namespace ConcesionarioRallyEnduro.Models
{
    public class Usuario
    {
        public int Id { get; set; }

        public string Nombre { get; set; } = string.Empty;

        public string UsuarioLogin { get; set; } = string.Empty;

        // Almacena el hash BCrypt, nunca la contraseña en texto plano
        public string Password { get; set; } = string.Empty;

        public string Cedula { get; set; } = string.Empty;

        // Campo de descripción personal del usuario
        public string Descripcion { get; set; } = string.Empty;

        public DateTime FechaRegistro { get; set; } = DateTime.UtcNow;
    }
}