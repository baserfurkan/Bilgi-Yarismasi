# Web Tabanlı Bilgi Yarışması (Quiz App)

Bu proje, kullanıcıların farklı kategorilerdeki soruları çözerek kendilerini test edebilecekleri, tam donanımlı (Full-Stack) bir web tabanlı bilgi yarışması uygulamasıdır. İstemci-sunucu (Client-Server) mimarisine uygun olarak geliştirilmiş olup, güçlü bir ilişkisel veritabanı altyapısına sahiptir.

## Kullanılan Teknolojiler (Tech Stack)

* **Frontend:** React, Vite, Axios, HTML/CSS
* **Backend:** C# ASP.NET Core Web API, Entity Framework Core
* **Veritabanı:** Microsoft SQL Server (T-SQL)

## Proje Özellikleri

* **Rastgele Soru Getirme:** Veritabanından her seferinde rastgele sorular çekilerek dinamik bir yarışma deneyimi sunulur.
* **Anlık Cevap Kontrolü:** Kullanıcının seçtiği şıklar anında API'ye gönderilir ve doğru/yanlış durumu arayüzde gösterilir.
* **Güvenli Veri Akışı:** Doğru cevaplar frontend tarafına gönderilmez, doğrulama işlemi sunucu (Backend) tarafında yapılır.
* **İlişkisel Veritabanı:** Tablolar arası bütünlüğü sağlamak amacıyla `Primary Key`, `Foreign Key` ve `ON DELETE CASCADE` yapıları kullanılmıştır.

## Veritabanı Şeması

Proje **5 ana tablodan** oluşmaktadır:
1. `Kullanici`: Sistemdeki kullanıcıların kimlik ve şifre(hash) bilgilerini tutar.
2. `Soru`: Soru metni, kategori ve zorluk derecesini barındırır.
3. `Secenek`: Sorulara ait (A, B, C, D) şıklarını tutar (Soru tablosu ile ilişkili).
4. `Yanit`: Kullanıcıların sorulara verdiği cevapları ve doğruluk durumunu kaydeder.
5. `Skor`: Kullanıcıların oyun sonu puan istatistiklerini tutar.

> *Not: Veritabanı oluşturma scriptleri projenin içerisindeki `database_script.sql` dosyasında mevcuttur.*

## Kurulum ve Çalıştırma

Projeyi kendi bilgisayarınızda çalıştırmak için aşağıdaki adımları izleyin:

### 1. Veritabanı Kurulumu
1. SQL Server Management Studio'yu (SSMS) açın.
2. Yeni bir veritabanı oluşturun (Örn: `QuizDB`).
3. Proje dizininde yer alan SQL scriptini çalıştırarak tabloları oluşturun ve test verilerini ekleyin.

### 2. Backend (API) Çalıştırılması
1. Visual Studio veya VS Code ile Backend klasörünü açın.
2. `appsettings.json` dosyasına girerek `DefaultConnection` kısmına kendi SQL Server bağlantı dizenizi (Connection String) yazın.
3. Terminalde şu komutları çalıştırın:
   ```bash
   dotnet restore
   dotnet run