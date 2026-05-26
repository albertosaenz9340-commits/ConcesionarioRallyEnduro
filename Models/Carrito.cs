namespace ConcesionarioRallyEnduro.Models
{
    public class Carrito
    {
        public int Id { get; set; }

        public int UsuarioId { get; set; }

        public string ProductoNombre { get; set; } = string.Empty;

        public decimal ProductoPrecio { get; set; }

        public DateTime FechaAgregado { get; set; } = DateTime.UtcNow;
    }
}