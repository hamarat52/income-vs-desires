# Chrome Web Mağazası: Türkçe listeleme

Kaynak: eski `MAGAZA-LISTELEME.md` (`git mv` ile buraya taşındı, 28.10.2026).
Tek amaç, izin gerekçeleri, uzak kod, veri kullanımı ve sertifikalar ayrı
dosyada (iki dil ortak): [`../shared/gizlilik-sekmesi.md`](../shared/gizlilik-sekmesi.md).
Uzunluk ve eşitlik kontrolü: `node scripts/check-listing-length.js`.

Mağaza içi arama üç alana bakar: **ad**, **kısa açıklama**, **detaylı
açıklama**; ağırlık bu sırayla azalır. Türkçe'de bu işi yapan başka eklenti
bulunamadı (31.07.2026 taraması).

> **Ad ve kısa açıklama paketten okunur.** Chrome Web Store'da görünen ad
> manifest `name`, özet `description` alanıdır; panelde düzenlenemez.
> Manifest artık `__MSG_extName__` / `__MSG_extDescription__` kullanıyor;
> Türkçe değerler `_locales/tr/messages.json`'da. Detaylı açıklama, ekran
> görüntüleri ve YouTube videosu dil başına girilir; yalnız eklentide o dilin
> `_locales/<kod>` klasörü varsa (developer.chrome.com/docs/webstore/cws-dashboard-listing;
> PM 28.10 doğrulaması). `_locales/tr` var → Türkçe sayfa açılabilir.
> Varsayılan dil `en` (`default_locale`); Türkçe dışındaki her dil İngilizceye düşer.

## Ad (manifest'ten, ≤ 75)

```
Income vs Desires: Fiyatı Çalışma Saatine Çevir
```

`_locales/tr/messages.json > extName` (betik eşitliği denetler). 47 karakter.
Yusuf kararı 2026-12-07 (0.1.1): boşluklu marka + işlev. Önceki ad
`IncomeVsDesires` mağaza aramasında boşluklu yazınca bulunmuyordu (seo ölçümü,
OBS `Derin Araştırmalar/SEO/2026-12-07 Chrome Web Store ASO Taslağı.md`).
Panel başlığı kısa marka olarak `appName` (`IncomeVsDesires`) kullanır.

## Kısa açıklama (manifest'ten, ≤ 112)

```
Maaşını gir, fiyatlar çalışma saatine dönüşsün. 500 TL yerine 1,8 saat. Veri toplamaz, kayıt istemez, ücretsiz.
```

`_locales/tr/messages.json > extDescription` ile birebir (betik denetler).
Örnek: 50.000 TL · 8 saat · 22 gün → saatlik ₺284,09; 500 TL →
`IVD.formatDuration` = "1,8 saat" (`test/test-money.js`).

## Detaylı açıklama

```
Income vs Desires, alışveriş sitelerindeki fiyatları aylık net maaşına göre çalışma saatine çeviren ücretsiz bir Chrome eklentisidir.

Fiyat etiketleri parayla konuşur, sen ise hayatını saatle yaşıyorsun. 2.499 TL'lik bir ayakkabı, günde 8 saat çalışan biri için "1,1 gün" diye yazar. Rakama tıklarsan fiyat geri gelir.

NASIL ÇALIŞIR

1. Aylık net maaşını, günde kaç saat ve ayda kaç gün çalıştığını gir.
2. Alışverişe çık. Fiyatlar artık saat, gün ve ay olarak yazıyor.
3. Fikrin değişir.

Saatlik ücretin şöyle hesaplanır: net maaş / (günlük saat x aylık gün).
50.000 TL maaşla günde 8 saat, ayda 22 gün çalışan biri için saati 284,09 TL.

BİRİMLER SENİN DÜZENİNDEN GELİR

"1 gün" senin bir günlük mesain, "1 ay" ise tam bir maaşın. Takvim günü değil, çalışarak geçirdiğin süre. Böylece rakam soyut kalmıyor. Takvim süresini tercih edersen "1 gün = 24 saat" seçeneğini aç.

SABİT GİDERLERİN

Kira, aidat ve dijital abonelikleri girersin; ayın kaç gününü hangisine çalıştığını halka grafikte gösterir. Yıllık ödemeler otomatik aylığa bölünür. Kiranın maaşının yüzde kaçı olduğunu bilmek yerine, ayın kaç gününü ona çalıştığını görürsün.

DÖVİZLİ FİYATLAR

Türk lirası, dolar, euro ve sterlin desteklenir. Bunlardan biriyle yazılmış bir fiyat önce senin para birimine çevrilir. Kurlar Avrupa Merkez Bankası verisinden günlük alınır.

GERÇEK SAYFALARDA TEST EDİLDİ (28 Ekim 2026)

Türkiye'deki 10 büyük alışveriş sitesinde ve bir fiyat karşılaştırma sayfasında denendi. Tek bir sayfada 145'e kadar fiyatı çevirdi; tarama bu 11 sayfanın 10'unda 50 milisaniye ya da daha kısa sürdü. ABD'deki iki mağazada dolar fiyatlarla da çalıştı.

Eklenti site listesi tutmaz, sayfadaki fiyat yazımını tanır. Bu yüzden test edilmeyen sitelerde de çalışır.

DİL

Türkçe ve İngilizce; tarayıcının diline göre açılır.

GİZLİLİK

Sunucumuz yok. Hesap yok. Analitik yok. Maaşın ve giderlerin Chrome'un kendi ayar deposunda durur; Chrome senkronizasyonun açıksa Chrome bunları kendi Google hesabındaki diğer cihazlarına taşır, bize hiçbir şey gelmez. Gezdiğin siteler, gördüğün fiyatlar hiçbir yere gitmez. Dışarıya çıkan tek istek, döviz kuru tablosunu çeken günlük çağrıdır (ana kaynağa ulaşılamazsa aynı tablo iki yedek kaynaktan istenir).

Google'ın e-posta, doküman, dosya ve takvim servislerinde, bazı ekip ve yazılım araçlarında ve Türkiye'deki mevduat ve katılım bankalarının sitelerinde (internet şubeleri dahil) eklenti hiç çalışmaz. İstediğin siteyi de panelden tek tıkla kapatabilirsin.

ÜCRETSİZ

Reklam yok, abonelik yok, "pro" sürüm yok.
```

Kaynaklar: TR tablosu `docs/qa/saha-testi-2026-10-28.json`; ABD ölçümü
`store/raw/README.md` › "Saha notu" (headless Chrome, sayfadaki çip sayısı;
milisaniye ölçülmedi, o yüzden tabloya değil cümleye yazıldı).

---

## Diğer mağaza alanları

| Alan | Değer |
|---|---|
| Kategori | Alışveriş (Shopping) |
| Dil | Türkçe (bu sayfa). Varsayılan dil İngilizce (`default_locale: en`) |
| Gizlilik politikası URL | `https://hamaratlabs.com/income-vs-desires/gizlilik`: **yayında** (2026-11-08 `curl` 200; Safari cümlesi dahil) |
| Destek sitesi | `https://hamaratlabs.com/income-vs-desires/destek`: **yayında** (2026-11-08 `curl` 200) |
| Ana sayfa | `https://hamaratlabs.com/income-vs-desires/`: **yayında** (2026-11-08 `curl` 200) |

Tek site hamaratlabs.com (Yusuf kararı 2026-11-08); eski GitHub Pages kopyası
kapanıyor, ayrı alan adı yok. Kaynak `site/`, yayına kopyalama hamaratlabs.com
tarafında (bkz. kök `README.md`, "Tanıtım sitesi").

## Görseller

Boyut, kaynak ve alan eşlemesi: [`../shared/gorseller.md`](../shared/gorseller.md).

- **Mağaza ikonu (128×128)**: `shared/store-icon-128-padded.png` (96 + 16 px
  saydam pay; PM kararı 28.10.2026). `shared/store-icon-128.png` yüklenmeyecek.
- **Ekran görüntüleri (1280×800, alfasız PNG)**: mevcut set `tr/screenshots/`
  (28.10, eklentinin Türkçe-only sürümüyle çekildi). Yeni ham kareler TR arayüzle
  `store/raw/tr/desktop/` (2560×1600); ImageArtist çerçeveleyip buraya koyacak.
- **Küçük tanıtım karesi 440×280** ve **marquee 1400×560**: `shared/`:
  yerelleştirilemez, tek kare iki dile de gösterilir. Şu anki kareler Türkçe
  metin taşıyor (bkz. `store/README.md` açık soru).
- `store/arsiv/chrome-eski-35000tl/`: 35.000 TL ile çekilmiş eski kareler,
  yüklenmeyecek.

## Dikkat

- **Anahtar kelime doldurma yasak.** Kelimeler cümle içinde geçiyor, liste
  hâlinde değil. Böyle kalsın.
- **Marka isimleri** yalnızca "burada çalışır" bilgisi; logo yok, iş birliği
  izlenimi yok.
- **TR ve EN aynı özellikleri anlatır** (CWS diller arası tutarlılığı
  denetliyor). EN: [`../en/listing.md`](../en/listing.md).
