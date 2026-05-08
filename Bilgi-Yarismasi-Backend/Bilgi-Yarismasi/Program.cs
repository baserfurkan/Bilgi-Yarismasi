using Bilgi_Yarismasi.Data;
using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

// 1. Veritabaný Baðlantýsýný Ekle
builder.Services.AddDbContext<QuizContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// 2. CORS Politikasý (React için izin)
builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactPolicy", policy =>
    {
        policy.AllowAnyOrigin() // Her yerden gelen isteðe izin ver
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// 3. JSON Döngü Hatasýný Çözme (Soru -> Seçenek -> Soru döngüsü için)
builder.Services.AddControllers().AddJsonOptions(x =>
   x.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Pipeline Ayarlarý
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// 4. CORS'u Aktif Et (ÖNEMLÝ: UseAuthorization'dan önce olmalý)
app.UseCors("ReactPolicy");

app.UseAuthorization();

app.MapControllers();

app.Run();