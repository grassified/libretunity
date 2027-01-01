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

[Doğrulayıcı](../../../src/verification/demo.ts) yalnızca `demo-source`, kapalı HTML, çözülmemiş haklar, bekleyen robots ve sabit örnek adresini kabul eder. Yayın modülü yalnızca `demo-robotics` okur. Geçerli kimlik benzersiz ve `demo-` öneklidir. Geçmiş 1’den başlar, boşluksuz ve zamanda geriye gitmeden oluşturma, isteğe bağlı düzenlemeler ve tek son onay içerir. Sürüm ve son onay zamanı eşleşir. URL ve kaynak eşleşmeli. İncelemeden geç olmayan tek insan kanıtında konum ve tam olarak özgün metin, düzenleyici, kategoriler, başlangıç, takım, resmî bağlantı ve durum yolları gerekir. Bu kurallar insan kimliğini doğrulamaz.

Türkçe özgün başlık, tek İngilizce çeviri, planlanmış durum, bölgesiz gün, `team.required` açıkça `false` ve yalnızca `/team/min` uygulanamaz. Diğer isteğe bağlı olgular, açıklamalar, düzenleyici URL’si, ilişkili geçmiş, kanıt aralığı ve özeti kapsam dışı. Bilinmeyeni atla. Eksik ücret ücretsiz, eksik koşul sınırsız katılım anlamına gelmez. Çelişkide alanı boş bırak ve seçenekleri kanıta bağla. Bu profil çelişkili kaydı yayımlamaz.

`demo/catalog-v1.json` üst düzeyde `version`, `synthetic` ve `items` taşır. Her öğede yalnızca kimlik, sürüm, iki başlık, gün, takım gereksinimi, uygulanamaz alanlar, kaynak kimliği ve URL’si, örnek inceleme durumu ve zamanı var. HTML ayrıca doğrulanmış düzenleyici adını ve kategori kimliklerini kullanır. Bunlar v1 JSON çıktısına girmez. Gerçek okuyucu kurgusal veriyi reddetmeli. Gün UTC ile biçimlenir, saat üretilmez. Sıra gün, yerel başlık ve kimliktir.

## Genişletme sınırı

Tam doğrulamayı ayrı bir işlevde, ayrıştırmadan sonra ve açık alan seçimi öncesinde ekle. Ay, gün ve an kesinliğini koru. Bölge ile sapmayı, başlangıç ve bitişi, para birimini ve küçük birimi, yaş ve takım aralıklarını, çakışan yolları, kimlikleri, kanıt bağlarını ve dilleri denetle. Benzerlik birleştirme önerisidir. Geri alınabilir bağları ve önceki sürümü koru. Her düzeltme yeniden onay ister. Şema ve açık çıktı ayrı sürümlenir. Geçişte yedek al, deneme dönüşümünde adet, alan, kimlik ve kanıtı karşılaştır, eski okuyucu ve geri dönüşü test et. Yalnızca isteğe bağlı tema logosu kalıbına SVG uzantısı eklendi. Eski simge yollarını `assets/voice-nav-light.svg` ile değiştir veya logoyu kaldır. Eski okuyucularda yeni logoyu atla veya önceki temayı geri yükle. Derleme incelenmemiş dosyaları reddeder. [Tasarım](design.md) kurallarını izle. Sıkılaştırılmış profili geçemeyen girdiyi incelemeye ayır.
