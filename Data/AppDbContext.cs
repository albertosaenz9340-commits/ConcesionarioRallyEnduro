using Microsoft.EntityFrameworkCore;
using ConcesionarioRallyEnduro.Models;

namespace ConcesionarioRallyEnduro.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<Usuario> Usuarios { get; set; }
        public DbSet<Producto> Productos { get; set; }
        public DbSet<Carrito> Carritos { get; set; }
        public DbSet<Compra> Compras { get; set; }
        public DbSet<DetalleCompra> DetalleCompras { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // =====================================
            // TABLA USUARIOS
            // =====================================
            modelBuilder.Entity<Usuario>(entity =>
            {
                entity.ToTable("usuarios");
                entity.HasKey(x => x.Id);

                entity.Property(x => x.Id)
                    .HasColumnName("id");

                entity.Property(x => x.Nombre)
                    .IsRequired()
                    .HasColumnName("nombre")
                    .HasMaxLength(100);

                entity.Property(x => x.UsuarioLogin)
                    .IsRequired()
                    .HasColumnName("usuario_login")
                    .HasMaxLength(50);

                entity.Property(x => x.Password)
                    .IsRequired()
                    .HasColumnName("password")
                    .HasMaxLength(255);

                entity.Property(x => x.Cedula)
                    .IsRequired()
                    .HasColumnName("cedula")
                    .HasMaxLength(20);

                // CORRECCIÓN: campo descripcion agregado
                entity.Property(x => x.Descripcion)
                    .HasColumnName("descripcion")
                    .HasMaxLength(500)
                    .HasDefaultValue("");

                entity.Property(x => x.FechaRegistro)
                    .HasColumnName("fecha_registro");
            });

            // =====================================
            // TABLA PRODUCTOS
            // =====================================
            modelBuilder.Entity<Producto>(entity =>
            {
                entity.ToTable("productos");
                entity.HasKey(x => x.Id);

                entity.Property(x => x.Id)
                    .HasColumnName("id");

                entity.Property(x => x.Nombre)
                    .IsRequired()
                    .HasColumnName("nombre")
                    .HasMaxLength(100);

                entity.Property(x => x.Precio)
                    .HasColumnName("precio")
                    .HasColumnType("decimal(10,2)");

                entity.Property(x => x.Imagen)
                    .HasColumnName("imagen")
                    .HasMaxLength(255);

                entity.Property(x => x.Tipo)
                    .HasColumnName("tipo")
                    .HasMaxLength(20);

                entity.Property(x => x.Categoria)
                    .HasColumnName("categoria")
                    .HasMaxLength(20);

                entity.Property(x => x.Descuento)
                    .HasColumnName("descuento")
                    .HasColumnType("decimal(5,2)");
            });

            // =====================================
            // TABLA CARRITOS
            // CORRECCIÓN: ProductoNombre era IsRequired pero
            // en la BD la columna no tiene NOT NULL — se quita IsRequired
            // =====================================
            modelBuilder.Entity<Carrito>(entity =>
            {
                entity.ToTable("carritos");
                entity.HasKey(x => x.Id);

                entity.Property(x => x.Id)
                    .HasColumnName("id");

                entity.Property(x => x.UsuarioId)
                    .HasColumnName("usuario_id");

                entity.Property(x => x.ProductoNombre)
                    .HasColumnName("producto_nombre")
                    .HasMaxLength(100);

                entity.Property(x => x.ProductoPrecio)
                    .HasColumnName("producto_precio")
                    .HasColumnType("decimal(10,2)");

                entity.Property(x => x.FechaAgregado)
                    .HasColumnName("fecha_agregado");
            });

            // =====================================
            // TABLA COMPRAS
            // =====================================
            modelBuilder.Entity<Compra>(entity =>
            {
                entity.ToTable("compras");
                entity.HasKey(x => x.Id);

                entity.Property(x => x.Id)
                    .HasColumnName("id");

                entity.Property(x => x.UsuarioId)
                    .HasColumnName("usuario_id");

                entity.Property(x => x.Total)
                    .HasColumnName("total")
                    .HasColumnType("decimal(10,2)");

                entity.Property(x => x.FechaCompra)
                    .HasColumnName("fecha_compra");

                // NUEVO: número de referencia único
                entity.Property(x => x.Referencia)
                    .IsRequired()
                    .HasColumnName("referencia")
                    .HasMaxLength(30);

                // CORRECCIÓN: relación navegación Compra -> DetalleCompras
                entity.HasMany(x => x.Detalles)
                    .WithOne()
                    .HasForeignKey(d => d.CompraId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // =====================================
            // TABLA DETALLE COMPRAS
            // =====================================
            modelBuilder.Entity<DetalleCompra>(entity =>
            {
                entity.ToTable("detalle_compras");
                entity.HasKey(x => x.Id);

                entity.Property(x => x.Id)
                    .HasColumnName("id");

                entity.Property(x => x.CompraId)
                    .HasColumnName("compra_id");

                entity.Property(x => x.ProductoNombre)
                    .IsRequired()
                    .HasColumnName("producto_nombre")
                    .HasMaxLength(100);

                entity.Property(x => x.ProductoPrecio)
                    .HasColumnName("producto_precio")
                    .HasColumnType("decimal(10,2)");
            });
        }
    }
}