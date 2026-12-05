# Birleştir

Tarayıcıda çalışan, kaydırmalı bir sayı birleştirme bulmacası. Bağımlılığı yok, sadece HTML, CSS ve JavaScript.

## Nasıl oynanır

- **Ok tuşları** veya **WASD** ile (mobilde kaydırarak) tüm taşları bir yöne it.
- Aynı değerdeki iki taş çarpışınca birleşir ve değeri ikiye katlanır; kazanılan değer skora eklenir.
- Her hamleden sonra boş bir hücreye yeni bir taş (2 ya da 4) gelir.
- **Hedef:** 1024 taşına ulaşmak (ilk altın taş). Ulaşınca **Devam et** ile daha yüksek skor için oynamayı sürdürebilirsin. Hedef `game.js` içindeki `TARGET` ile değiştirilebilir.
- Tahta dolar ve birleşecek komşu kalmazsa oyun biter.
- Taşlar birleşince ses (taş büyüdükçe ton yükselir) ve titreşim olur; kazanınca kısa bir melodi çalar. Alttaki 🔊 ve 📳 düğmeleriyle ayrı ayrı açılıp kapatılır, tercih saklanır.
  - iPhone'da titreşim iOS 18 ve sonrasında çalışır; sessiz modda ses çalmaz.
- **Geri al** ile son 20 hamleye kadar dönebilirsin. En iyi skor tarayıcıda saklanır.

## iPhone'da uygulama gibi kullanma

Oyun bir web uygulaması (PWA) olarak hazırlandı. Ana ekrana eklenince tarayıcı çubukları olmadan, kendi ikonuyla tam ekran açılır ve internet olmadan da çalışır.

1. Oyunun yayında olduğu adresi (HTTPS) iPhone'da **Safari** ile aç.
2. **Paylaş** düğmesine, ardından **Ana Ekrana Ekle**'ye dokun.
3. Ana ekrandaki **Birleştir** ikonuna dokunarak aç.

Telefon yan çevrildiğinde oyun dönmez, telefona göre dik kalır. iOS Safari web sayfalarının ekran yönünü kilitlemesine izin vermediği için oyun ters yönde çevrilir ve kaydırma yönleri buna göre düzeltilir. Dönüş sırasında iOS'un kendi kısa döndürme animasyonu yine de görünebilir; hiç oynamaması için Denetim Merkezi'ndeki **Dikey Yön Kilidi** de açılabilir.

> Dosyalar değiştikten sonra telefondaki eski sürümün yenilenmesi için `sw.js` içindeki `CACHE` sürümünü artır.

## Çalıştırma

ES modülleri kullandığı için dosyayı doğrudan açmak yerine bir yerel sunucu başlat:

```bash
npm start            # python3 -m http.server 8000
# sonra http://localhost:8000 adresini aç
```

## Test

```bash
npm test             # Node 18+ yerleşik test çalıştırıcısı
```

## Dosyalar

| Dosya | Açıklama |
| --- | --- |
| `game.js` | Saf oyun mantığı (kaydırma, birleştirme, hamle kontrolü) |
| `main.js` | Arayüz, klavye ve dokunmatik kontroller |
| `feedback.js` | Birleşme sesi ve titreşim |
| `style.css` | Görünüm |
| `game.test.js` | Oyun mantığı testleri |
| `manifest.webmanifest` | Uygulama adı, ikonlar, tam ekran ayarı |
| `sw.js` | Çevrimdışı çalışma için önbellek |
| `icons/` | Ana ekran ikonları |
