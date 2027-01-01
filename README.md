# 🧊 Akü Coders | Pro Blockchain Simülatörü

**Akü Coders** ekibi tarafından geliştirilen bu proje; blokzincir mimarisini, **Proof of Work (PoW)** madencilik sürecini ve **SHA-256** kriptografik bağ bütünlüğünü tarayıcı üzerinde görsel ve etkileşimli olarak deneyimlemek için hazırlanmış bir takım çalışmasıdır.

## 📸 Arayüz Önizleme

Uygulama; koyu siber terminal teması, üst özet gösterge paneli (toplam blok, madencilik zorluğu, ağ güvenlik durumu), canlı **Siber Ağ Topolojisi** düğüm haritası, sol tarafta zorluk ve madencilik kontrolleri ile sağda düzenlenebilir blok kartlarını tek ekranda sunar.

## ✨ Özellikler

- **SHA-256 & Proof of Work (PoW) Madenciliği:** 1 ile 5 arasında ayarlanabilen zorluk seviyesiyle yeni bloklar üretilir. Arayüzün donmaması için madencilik işlemi asenkron ilerler ve her 500 denemede bir (`nonce`) canlı hash arama logu güncellenir.
- **Siber Ağ Topolojisi (Canlı Düğüm Haritası):** Zincirdeki her blok ızgara desenli radar üzerinde dairesel düğüm olarak gösterilir; yeni blok eklendikçe harita otomatik olarak sağa kayar.
- **Anlık Manipülasyon ("Hack") Testi ve Zincir Doğrulama:** Geçmişteki herhangi bir bloğun veri alanı doğrudan kart üzerinden değiştirilebilir. Değişiklik anında hash uyuşmazlığı yakalanır, kırılan blok ve **ondan sonraki tüm bloklar** topoloji haritasında (kırmızı nabız animasyonuyla), blok kartlarında ve kayıt defteri tablosunda geçersiz işaretlenir.
- **Ağ Geçmişi Kayıt Defteri (Ledger):** Tüm blokların numarası, tarih/saat bilgisi, `nonce` değeri, veri özeti ve hash değeri tablo hâlinde listelenir.
- **CSV Denetim Raporu Dışa Aktarma:** Ağdaki tüm kayıtlar Türkçe karakter uyumlu (UTF-8 BOM, `;` ayırıcılı) şekilde `AkuCoders_Denetim_Raporu.csv` adıyla bilgisayara indirilebilir.
- **Tarayıcıda Kalıcı Saklama:** Zincir verileri `localStorage` (`aku_pro_blockchain`) üzerinde tutulur; sayfa yenilense bile bloklar korunur. İlk açılışta otomatik olarak **Blok #0** (`Akü Coders Başlangıç Bloğu`) oluşturulur.

## 🛠️ Kullanılan Teknolojiler

- **HTML5 / CSS3** — Koyu neon tema, CSS Grid/Flexbox düzeni, özel kaydırıcı ve durum animasyonları
- **JavaScript (ES6+)** — `Blockchain` sınıfı, `localStorage` yönetimi, `Blob` API ile CSV indirme
- **jQuery 3.7.1** *(CDN)* — DOM güncellemeleri ve olay yönetimi
- **CryptoJS 4.1.1** *(CDN)* — `SHA-256` hash hesaplama

## 📂 Proje Yapısı

```text
blockchain-main/
├── index.html   # Ana sayfa, gösterge paneli, topoloji radarı ve kayıt defteri tablosu
├── style.css    # Koyu siber tema, animasyonlar ve bileşen stilleri
└── app.js       # Blockchain sınıfı, PoW madenciliği, doğrulama ve CSV dışa aktarma mantığı
