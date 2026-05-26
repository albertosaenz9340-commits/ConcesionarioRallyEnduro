namespace ConcesionarioRallyEnduro.Models
{
    public class Compra
    {
        public int Id { get; set; }

        public int UsuarioId { get; set; }

        public decimal Total { get; set; }

        // CORRECCIÓN: hora local del servidor en lugar de UTC
        public DateTime FechaCompra { get; set; } = DateTime.Now;

        // NUEVO: número de referencia único por compra
        public string Referencia { get; set; } = string.Empty;

        // Propiedad de navegación para incluir los detalles en el historial
        public List<DetalleCompra> Detalles { get; set; } = new();
    }
}