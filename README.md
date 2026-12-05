# Birleştir

Tarayıcıda çalışan, kaydırmalı bir sayı birleştirme bulmacası. Bağımlılığı yok, sadece HTML, CSS ve JavaScript.

## Nasıl oynanır

- **Ok tuşları** veya **WASD** ile (mobilde kaydırarak) tüm taşları bir yöne it.
- Aynı değerdeki iki taş çarpışınca birleşir ve değeri ikiye katlanır; kazanılan değer skora eklenir.
- Her hamleden sonra boş bir hücreye yeni bir taş (2 ya da 4) gelir.
- Tahta dolar ve birleşecek komşu kalmazsa oyun biter.
- **Geri al** ile son 20 hamleye kadar dönebilirsin. En iyi skor tarayıcıda saklanır.

## iPhone'da uygulama gibi kullanma

Oyun bir web uygulaması (PWA) olarak hazırlandı. Ana ekrana eklenince tarayıcı çubukları olmadan, kendi ikonuyla tam ekran açılır ve internet olmadan da çalışır.

1. Oyunun yayında olduğu adresi (HTTPS) iPhone'da **Safari** ile aç.
2. **Paylaş** düğmesine, ardından **Ana Ekrana Ekle**'ye dokun.
3. Ana ekrandaki **Birleştir** ikonuna dokunarak aç.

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
| `style.css` | Görünüm |
| `game.test.js` | Oyun mantığı testleri |
| `manifest.webmanifest` | Uygulama adı, ikonlar, tam ekran ayarı |
| `sw.js` | Çevrimdışı çalışma için önbellek |
| `icons/` | Ana ekran ikonları |
