using Bilgi_Yarismasi.Data;
using Bilgi_Yarismasi.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;

namespace BilgiYarismasi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class QuizController : ControllerBase
    {
        private readonly QuizContext _context;

        public QuizController(QuizContext context)
        {
            _context = context;
        }

        // 1. KAYIT OL
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] Kullanici model)
        {
            if (await _context.Kullanicilar.AnyAsync(x => x.email == model.email))
                return BadRequest("Bu email zaten kayıtlı.");

            model.kayit_tarihi = DateTime.Now;
            _context.Kullanicilar.Add(model);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Kayıt Başarılı" });
        }

        // 2. GİRİŞ YAP
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto loginReq)
        {
            var user = await _context.Kullanicilar
                .FirstOrDefaultAsync(x => x.email == loginReq.Email && x.sifre_hash == loginReq.Sifre);

            if (user == null)
                return Unauthorized("Email veya şifre hatalı!");

            return Ok(user);
        }

        // 3. SORULARI GETİR
        [HttpGet("sorular")]
        public async Task<IActionResult> GetQuestions([FromQuery] int adet = 10)
        {
            if (adet < 5) adet = 5;
            if (adet > 50) adet = 50;

            var sorular = await _context.Sorular
                .Include(s => s.Secenekler)
                .OrderBy(r => Guid.NewGuid())
                .Take(adet)
                .ToListAsync();

            return Ok(sorular);
        }

        // 4. SKOR KAYDET (GÜNCELLENEN KISIM)
        [HttpPost("skor-kaydet")]
        public async Task<IActionResult> SaveScore([FromBody] Skor skorData)
        {
            try
            {
                var sqlSorgusu = "EXEC sp_SkorKaydetGuncelle @p0, @p1, @p2, @p3";

                await _context.Database.ExecuteSqlRawAsync(sqlSorgusu,
                    skorData.kullanici_id,
                    skorData.puan,
                    skorData.soru_sayisi,
                    skorData.dogru_sayisi
                );


                var userScore = await _context.Skorlar
                    .Where(x => x.kullanici_id == skorData.kullanici_id)
                    .Select(x => x.puan)
                    .FirstOrDefaultAsync();

                var genelSira = await _context.Skorlar.CountAsync(x => x.puan > userScore) + 1;


                // Haftalık tablosundan güncel puanı çekiyoruz
                var userWeeklyScore = await _context.HaftalikSkorlar
                    .Where(x => x.kullanici_id == skorData.kullanici_id)
                    .Select(x => x.puan)
                    .FirstOrDefaultAsync();

                var haftalikSira = await _context.HaftalikSkorlar.CountAsync(x => x.puan > userWeeklyScore) + 1;


                // C) Sonucu Dön (Sıralamalarla birlikte)
                return Ok(new
                {
                    message = "Skor başarıyla işlendi.",
                    genelSira = genelSira,
                    haftalikSira = haftalikSira
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        // 5. SKORLARI GETİR (Liderlik Tablosu)
        [HttpGet("skorlar")]
        public async Task<IActionResult> GetLeaderboard([FromQuery] string tur = "genel")
        {

            if (tur == "haftalik")
            {
                var haftalikListe = await _context.HaftalikSkorlar
                    .Include(x => x.Kullanici)
                    .OrderByDescending(x => x.puan)
                    .ThenBy(x => x.tarih)
                    .ThenBy(x => x.kullanici_id)
                    .Select(x => new
                    {
                        KullaniciId = x.kullanici_id,
                        AdSoyad = x.Kullanici.adi + " " + x.Kullanici.soyadi,
                        Puan = x.puan,
                        DogruSayisi = x.dogru_sayisi,
                        SoruSayisi = x.soru_sayisi,
                        Tarih = x.tarih
                    })
                    .ToListAsync();

                return Ok(haftalikListe);
            }

            else
            {
                var genelListe = await _context.Skorlar
                    .Include(x => x.Kullanici)
                    .OrderByDescending(x => x.puan)
                    .ThenBy(x => x.tarih)
                    .ThenBy(x => x.kullanici_id)
                    .Select(x => new
                    {
                        KullaniciId = x.kullanici_id,
                        AdSoyad = x.Kullanici.adi + " " + x.Kullanici.soyadi,
                        Puan = x.puan,
                        DogruSayisi = x.dogru_sayisi,
                        SoruSayisi = x.soru_sayisi,
                        Tarih = x.tarih
                    })
                    .ToListAsync();

                return Ok(genelListe);
            }
        }

        // 6. KULLANICI SİL
        [HttpDelete("kullanici-sil/{id}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            try
            {
                var user = await _context.Kullanicilar.FindAsync(id);
                if (user == null)
                {
                    return NotFound("Kullanıcı bulunamadı.");
                }

                await _context.Database.ExecuteSqlRawAsync("EXEC sp_KullaniciSil @p0", id);

                return Ok(new { message = "Hesabınız ve tüm verileriniz başarıyla silindi." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Silme işlemi sırasında hata oluştu: " + ex.Message });
            }
        }

        public class LoginDto
        {
            [JsonPropertyName("email")]
            public string Email { get; set; }

            [JsonPropertyName("sifre")]
            public string Sifre { get; set; }
        }
    }
}