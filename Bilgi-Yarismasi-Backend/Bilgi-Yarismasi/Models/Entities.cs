using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace Bilgi_Yarismasi.Models
{
    [Table("Kullanici")]
    public class Kullanici
    {
        [Key]
        public int kullanici_id { get; set; }
        public string adi { get; set; }
        public string soyadi { get; set; }
        public string email { get; set; }
        public string sifre_hash { get; set; }
        public DateTime kayit_tarihi { get; set; }
    }

    [Table("Soru")]
    public class Soru
    {
        [Key]
        public int soru_id { get; set; }
        public string soru_metni { get; set; }
        public string kategori { get; set; }
        public string zorluk { get; set; }
        public string dogru_cevap { get; set; }
        public ICollection<Secenek> Secenekler { get; set; }
    }

    [Table("Secenek")]
    public class Secenek
    {
        [Key]
        public int secenek_id { get; set; }
        public int soru_id { get; set; }
        public char secenek_harfi { get; set; }
        public string secenek_metni { get; set; }

        [JsonIgnore]
        [ForeignKey("soru_id")]
        public Soru Soru { get; set; }
    }

    // --- GENEL SKOR TABLOSU ---
    [Table("Skor")]
    public class Skor
    {
        [Key]
        public int skor_id { get; set; }
        public int kullanici_id { get; set; }
        public int puan { get; set; }
        public int soru_sayisi { get; set; }
        public int dogru_sayisi { get; set; }
        public DateTime tarih { get; set; }

        [JsonIgnore]
        [ForeignKey("kullanici_id")]
        public virtual Kullanici? Kullanici { get; set; }
    }

    [Table("SkorHaftalik")]
    public class SkorHaftalik
    {
        [Key]
        public int skor_id { get; set; }
        public int kullanici_id { get; set; }
        public int puan { get; set; }
        public int soru_sayisi { get; set; }
        public int dogru_sayisi { get; set; }
        public DateTime tarih { get; set; }

        [JsonIgnore]
        [ForeignKey("kullanici_id")]
        public virtual Kullanici? Kullanici { get; set; }
    }
}