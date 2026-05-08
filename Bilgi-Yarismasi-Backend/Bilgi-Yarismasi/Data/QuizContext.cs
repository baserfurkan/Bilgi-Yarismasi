using Bilgi_Yarismasi.Models;
using Microsoft.EntityFrameworkCore;

namespace Bilgi_Yarismasi.Data
{
    public class QuizContext : DbContext
    {
        public QuizContext(DbContextOptions<QuizContext> options) : base(options)
        {
        }

        public DbSet<Kullanici> Kullanicilar { get; set; }
        public DbSet<Soru> Sorular { get; set; }
        public DbSet<Secenek> Secenekler { get; set; }
        public DbSet<Skor> Skorlar { get; set; }
        public DbSet<SkorHaftalik> HaftalikSkorlar { get; set; }
    }
}