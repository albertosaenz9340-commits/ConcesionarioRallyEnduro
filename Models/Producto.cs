namespace ConcesionarioRallyEnduro.Models
{
    public class Producto
    {
        public int Id { get; set; }

        public string Nombre { get; set; } = string.Empty;

        public decimal Precio { get; set; }

        public string Imagen { get; set; } = string.Empty;

        // Carro o Moto
        public string Tipo { get; set; } = string.Empty;

        // Normal u Oferta
        public string Categoria { get; set; } = "Normal";

        public decimal Descuento { get; set; } = 0;
    }
}