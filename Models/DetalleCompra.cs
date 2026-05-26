namespace ConcesionarioRallyEnduro.Models
{
    public class DetalleCompra
    {
        public int Id { get; set; }

        public int CompraId { get; set; }

        public string ProductoNombre { get; set; } = string.Empty;

        public decimal ProductoPrecio { get; set; }
    }
}