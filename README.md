# Birleştir

Tarayıcıda çalışan, kaydırmalı bir sayı birleştirme bulmacası. Bağımlılığı yok, sadece HTML, CSS ve JavaScript.

## Nasıl oynanır

- **Ok tuşları** veya **WASD** ile (mobilde kaydırarak) tüm taşları bir yöne it.
- Aynı değerdeki iki taş çarpışınca birleşir ve değeri ikiye katlanır; kazanılan değer skora eklenir.
- Her hamleden sonra boş bir hücreye yeni bir taş (2 ya da 4) gelir.
- Tahta dolar ve birleşecek komşu kalmazsa oyun biter.
- **Geri al** ile son 20 hamleye kadar dönebilirsin. En iyi skor tarayıcıda saklanır.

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
