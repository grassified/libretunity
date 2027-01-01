# v1 sözleşmeleri

| Şema                                           | Kurgusal girdi                                           | Sınır                                                   |
| ---------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------- |
| [Kaynak](../../../schemas/source-v1.json)      | [Tanım](../../../fixtures/synthetic/source.yaml)         | Tür ve hak beyanı edinim başlatmaz.                     |
| [Öneri](../../../schemas/intake-v1.json)       | [Metin](../../../fixtures/synthetic/intake.yaml)         | 1–4000 karakter, özel. `publicPermission` bir iddiadır. |
| [Fırsat](../../../schemas/opportunity-v1.json) | [Atölye](../../../fixtures/synthetic/demo-robotics.yaml) | Kayıt, kanıt ve geçmiş.                                 |
| [Topluluk](../../../schemas/community-v1.json) | [Örnek](../../../fixtures/synthetic/community.yaml)      | Dil, tema, filtre ve tercihler.                         |
| [Tema](../../../schemas/theme-v1.json)         | [Mürekkep](../../../fixtures/synthetic/theme.yaml)       | Renk ve boyut sınırları.                                |

[Okuyucu](../../../src/domain/contracts.ts) 64 KiB UTF-8, tek YAML 1.2 belgesi, 2000 ziyaret ve en fazla 12 üst koleksiyonla sınırlı. Takma ad, çapa, açık etiket, yinelenen anahtar, boş metin ve yön değiştirme denetim karakteri reddedilir. Yerel JSON Schema 2020-12, kapalı nesneler, biçim denetimi, tür dönüşümü yok. Yalnızca alan adı biçimli HTTPS bağlantıları. Bu kontrol ağ güvenliğini veya kullanım hakkını kanıtlamaz. Bölge adı Intl tarafından tanınmalı. Zaman damgası T, saniye, en çok üç kesir basamağı ve açık sapma veya Z ister. Artık saniye ve bilinmeyen sapma kabul edilmez.

Başında sıfır olmayan işaretsiz ondalık tamsayı kullan. Demo yalnızca çevirisi bulunan `robotics` kategorisini kabul eder. Politikada `terms` ve `checkedAt` beyanlarını reddeder.

## Derleme profili

[Doğrulayıcı](../../../src/verification/demo.ts) yalnızca `demo-source`, kapalı HTML, çözülmemiş haklar, bekleyen robots ve sabit örnek adresini kabul eder. Eski yayın modülü yalnızca `demo-robotics` okur. Geçerli kimlik benzersiz ve `demo-` öneklidir. Geçmiş 1’den başlar, boşluksuz ve zamanda geriye gitmeden oluşturma, isteğe bağlı düzenlemeler ve tek son onay içerir. Sürüm ve son onay zamanı eşleşir. URL ve kaynak eşleşmeli. İncelemeden geç olmayan tek insan kanıtında konum ve tam olarak özgün metin, düzenleyici, kategoriler, başlangıç, takım, resmî bağlantı ve durum yolları gerekir. Bu kurallar insan kimliğini doğrulamaz.

Türkçe özgün başlık, tek İngilizce çeviri, planlanmış durum, bölgesiz gün, `team.required` açıkça `false` ve yalnızca `/team/min` uygulanamaz. Diğer isteğe bağlı olgular, açıklamalar, düzenleyici URL’si, ilişkili geçmiş, kanıt aralığı ve özeti kapsam dışı. Bilinmeyeni atla. Eksik ücret ücretsiz, eksik koşul sınırsız katılım anlamına gelmez. Çelişkide alanı boş bırak ve seçenekleri kanıta bağla. Bu profil çelişkili kaydı yayımlamaz.

`demo/catalog-v1.json` üst düzeyde `version`, `synthetic` ve `items` taşır. Her öğede yalnızca kimlik, sürüm, iki başlık, gün, takım gereksinimi, uygulanamaz alanlar, kaynak kimliği ve URL’si, örnek inceleme durumu ve zamanı var. HTML ayrıca doğrulanmış düzenleyici adını ve kategori kimliklerini kullanır. Bunlar v1 JSON çıktısına girmez. Gerçek okuyucu kurgusal veriyi reddetmeli. Gün UTC ile biçimlenir, saat üretilmez. Sıra gün, yerel başlık ve kimliktir.

## Genişletme sınırı

Tam doğrulamayı ayrı bir işlevde, ayrıştırmadan sonra ve açık alan seçimi öncesinde ekle. Ay, gün ve an kesinliğini koru. Bölge ile sapmayı, başlangıç ve bitişi, para birimini ve küçük birimi, yaş ve takım aralıklarını, çakışan yolları, kimlikleri, kanıt bağlarını ve dilleri denetle. Benzerlik birleştirme önerisidir. Geri alınabilir bağları ve önceki sürümü koru. Her düzeltme yeniden onay ister. Şema ve açık çıktı ayrı sürümlenir. Geçişte yedek al, deneme dönüşümünde adet, alan, kimlik ve kanıtı karşılaştır, eski okuyucu ve geri dönüşü test et. Yalnızca isteğe bağlı tema logosu kalıbına SVG uzantısı eklendi. Eski simge yollarını `assets/voice-nav-light.svg` ile değiştir veya logoyu kaldır. Eski okuyucularda yeni logoyu atla veya önceki temayı geri yükle. Derleme incelenmemiş dosyaları reddeder. [Tasarım](design.md) kurallarını izle. Sıkılaştırılmış profili geçemeyen girdiyi incelemeye ayır.

## W1.0 · Çevrimdışı veri aktarımı

[Türler](../../../src/domain/workflow.ts) kullanılmayan taslak imzaların yerini alır. Mevcut beş şema ailesi, komut ve demo JSON çıktısı v1 kalır. Taşınacak kayıtlı taslak yok. Yeni çağrılarda `Acquire` bayt ve kaynak bağlamı, `Extract` edinim listesi alır. [Örnekler](../../../fixtures/synthetic/w1/) elle hazırlanmış beklentilerdir. Çalışan bağdaştırıcı, çıkarım motoru, editör kimlik hizmeti veya yeni yol yok. `parse` yalnızca yapıyı denetler. Anlam için aşağıdaki sınırları kullan.

### A → B

[readCapture](../../../src/domain/capture.ts) verilen kaynak sürümü ve aynı HTTPS kökeniyle [capture v1](../../../schemas/capture-v1.json) kaydını denetler. A tek bir kayıt alanından bilinen sürümü seçer. Alanları karıştırma, gönderenin listesini yetki sayma. Düzenlemede kaynak kimliğini, kapatma veya kaldırmada geçmiş sürümleri koru. İzinli katalog birleşimlerini yerel tercihlerden ayır. [İşletim](../how-to/operators.md) belgesine bak. İki beyan da hak sağlamaz. Bilinçli paylaşım ve çevrimdışı RSS ayrıdır. İkincisi RSS kaynağı ister. Yalnız düz metin sakla. Ağdan alma, XML işleme, yönlendirme, DNS veya SSRF güvencesi yok.

Kimlik, UTF-8 `JSON.stringify([sourceId,sourceType,entryId===undefined?"url":"entry",entryId??url])` değerinin küçük harfli SHA-256 özetidir. En çok 128 ASCII karakterli sabit girdi kimliği, yoksa farklı URL kullan. İçerik özeti, çözülen `text` değerinin UTF-8 baytlarının küçük harfli SHA-256 özetidir. Boşluk ve satır sonlarını koru, kırpma ve Unicode normalleştirmesi yapma. Böylece kanıt konumu YAML yazımından bağımsız kalır. Belge başına 64 KiB, metin için 4000 Unicode kod noktası sınırı var. Aynı kimlik ve özet tekrar, aynı kimlikte farklı özet yeni sürümdür. Farklı kimlikleri ayrı tut. `published` veya `retrieved` değerinden etkinlik ya da son başvuru tarihi çıkarma.

### B → D

[readDraft](../../../src/domain/draft.ts) bir ila sekiz güncel edinim üzerinden [draft v1](../../../schemas/draft-v1.json) kaydını denetler. Eski sürümleri özel tut. En çok 48 doğrulanmamış iddianın her biri kalıcı alanı, normalleştirilmiş değeri, yöntemi ve en çok 1024 kod noktalı birebir alıntıyı belirtir. Çözülen metinde Unicode skaler değerlerini sıfırdan say, `[start,end)` aralığını kullan. Tek kod noktalı emoji bir, birleştirme işareti ayrı sayılır. Kaynak kimliği, edinim kimliği ve özeti eşleştir. Alıntı eşleşmesi kural ya da çeviri doğruluğunu kanıtlamaz. Ay, gün ve an kesinliğini koru. An için bölge ve saat sapması uyuşmalı.

Bilinmeyen isteğe bağlı alanları atla. Eksik kritik alanları `missing`, güvenilir çıkarılamayanları `uncertain` içinde belirt. Açık olumsuzluğu değer olarak koru, uygulanamaz yolları `notApplicable` içinde listele. Aynı alanın farklı değerleri varsa çözümsüz çelişkiye tüm iddia kimliklerini ekle. İlişki önerisi iki duyuruya da dayanır. Başlık, zaman veya girdi sırasıyla birleştirme. Editör her çelişkide ayrı bir kararla gerekçe ve seçilen iddiayı belirtir. Seçenek ve kararları özel tut. Düzeltmede sürümü artır, `previousDigest` değerini `checkRevision` ile önceki bağlama bağla.

Aynı tarih için hem açık hem belirsiz kanıt varsa iddialar korunur ve alan `ambiguous-date` ile `uncertain` içinde kalır. Aynı eğitim düzeyine hem izin veren hem de katılımı yasaklayan iddialar `unsupported-rule` ile korunur. Her iki durum da kurgusal onayı engeller.

### İnceleme ve C

[syntheticReview](../../../src/verification/synthetic.ts) güvenilen yerel test çağrısıdır. Girdi özeti, sıralı ve değişmemiş belge metinleriyle UTF-8 `JSON.stringify([draft,inputs.map(({capture,source})=>[capture,source])])` değerinin küçük harfli SHA-256 özetidir. Biçim değişikliği bile yeniden inceleme ister. Kararı ayrı tut. Dosyayı onay çağrısına dönüştürme. Eşleşen kimlik, sürüm ve özet, aynı etkinliğin açık teyidi, kurgusal hak kararı ve eksiksiz tek destekleyici duyuru gerekir. Bellekteki onay yalnız kendi oturumunda bir kez geçer. Ret, geri çekme veya yerini yeni karara bırakma geçişi kapatır. Bu çağrı tek başına kalıcı durum veya gerçek yetki sağlamaz. Gerçek girdi, editör bilgileri ve günlükleri Git ve derlemeden uzak tut.

Onaylı alt küme Türkçe asıl, sağlanan İngilizce çeviri, tek gün, planlanmış durum, takım gerekmemesi ve uygulanamaz alt sınırla doğrudan fırsat v1 kaydına geçer. Diğer olgular özel kalır ve bu sınırlı denemeyi durdurur. Bu profilde açıklama yok. İleride her iki dil birlikte incelenmeli. [readDiscover](../../../src/domain/discover.ts) ayrı [Discover v1](../../../schemas/discover-v1.json) JSON örneğini derlemede denetler. Ortak olgular tek, başlıklar dil anahtarlı, kategori kimliklerinin çevirisi arayüzdedir. `unknown` eksik son başvuru, ücret, uygunluk ve konumu gösterir. Olgulara yalnızca kaynak kimliği, sabit URL ve inceleme özeti eşlik eder. Okuyucu denetimi yayın izni vermez. Mevcut demo yolu iki özgün YAML girdisinin özetini sabitler. Özet değişimini bağımsız incele. Kod, örnek ve şemaları birlikte geri al.
