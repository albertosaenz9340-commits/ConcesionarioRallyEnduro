using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using ConcesionarioRallyEnduro.Data;

var builder = WebApplication.CreateBuilder(args);

// =========================================
// CONEXIÓN MYSQL
// =========================================
var connectionString = builder.Configuration
    .GetConnectionString("DefaultConnection");

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseMySql(
        connectionString,
        ServerVersion.AutoDetect(connectionString)
    )
);

// =========================================
// CONTROLADORES + CAMELCASE JSON
// =========================================
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
    });

// =========================================
// CORS
// CORRECCIÓN: política separada para desarrollo y producción.
// En desarrollo se permite cualquier origen.
// Para producción cambiar "http://tudominio.com" por el real.
// =========================================
var esDesarrollo = builder.Environment.IsDevelopment();

builder.Services.AddCors(options =>
{
    options.AddPolicy("Desarrollo", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });

    options.AddPolicy("Produccion", policy =>
    {
        policy.WithOrigins("http://tudominio.com")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

// =========================================
// ARCHIVOS ESTÁTICOS
// =========================================
app.UseDefaultFiles();
app.UseStaticFiles();

// =========================================
// PIPELINE
// =========================================
app.UseRouting();

// Aplica la política según el entorno
app.UseCors(esDesarrollo ? "Desarrollo" : "Produccion");

app.UseAuthorization();

app.MapControllers();

app.Run();