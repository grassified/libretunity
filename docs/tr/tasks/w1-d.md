# W1-D · Doğrulama ve yayın

[Görevler](../how-to/team.md) · [Türler](../../../src/domain/workflow.ts) · [Sözleşmeler](../reference/contracts.md) · [Örnekler](../../../fixtures/synthetic/w1/)

İncelemeyi sürüme bağlamak için mevcut yerel simülasyonu kullan. Yalnızca kurgusal atölye verisi desteklenir.

## Sınırlar ve ilk adımlar

`w1/verification-publishing` dalını kullan. `src/domain/`, `schemas/`, `fixtures/synthetic/`, `src/io/`, `src/verification/synthetic.ts` dahil doğrulama kapıları, `scripts/draft.ts`, `src/publishing/`, `src/pages/demo/catalog-v1.json.ts`, derleme, CI, güvenlik ve bütünleştirme testleri sende. B’nin `pending.yaml` örneğini güvenilen yerel inceleme eylemine bağla. Kurgusal `resolution.json` kararını `canonical.yaml` ve C’nin `discover.json` çıktısıyla karşılaştır. Eski okuyucuyu koru.

Önce `readDraft` ve `syntheticReview` ile kimlik, sürüm, özet ve çelişki çözümünü denetle. Sonra sürümlü YAML ve izinli JSON üret. Hata son geçerli çıktıyı korumalı. B’nin `src/verification/rules.ts` dosyasını ayır. Ortak değişiklikleri etkilenenlerle koordine et.

## Kabul ölçütleri

Eski sürüme yazmayı, düzeltmeyi, geri çekmeyi, tekrar kullanımı, özel işaretleri, bağımsız okumayı, başarısız derlemeyi ve kurtarmayı sına. Kararları özel tut. YAML veya test örneğinden yetki verme. Gerçek yayın için ayrı insan yetkisi ve haklar gerekir. Canlı doğrulama hizmeti veya dağıtım yok.

Sınır ve kalıcılık testlerini çalıştır. Yalnızca kurgusal veriyi kullan. Gerçek yayın yok. [Devir listesine](../how-to/team.md) göre girdi, çıktı, sonuçlar, eksikler ve geri dönüşü PR’a ekle.

```sh
node --test --test-isolation=none tests/w1-d.test.ts tests/editorial.test.ts
npm run verify
```

## Yerel deneme

Çalışma kopyasının dışında erişimi kısıtlı boş bir dizinde [güvenilen aracı](../../../src/publishing/editorial.ts) kullan. Doğrulanmış taslağı, kaynakları ve seçenekleri incele. Kodda `editorial(root)` çağır. Her çelişki için açık seçim ve gerekçeyle `approve(input, decision)` çağır. Dönen onayı bir kez `publish(input, receipt)` çağrısına ver. Dönen denetim noktasını ayrı sakla. Gönderilen dosyalardan karar veya denetim noktası yükleme. [Testler](../../../tests/editorial.test.ts) yalnızca kurgusal örnekler kullanır.

`editorial(root, head)` ile yeniden aç. Düzeltmede sıradaki taslak sürümü, önceki girdi özeti ve yeni inceleme gerekir. Her sürüm kendi YAML dosyasını korur. `withdraw()` boş çıktı kaydeder ve diziyi kapatır. Yalnızca güncel çıktıyı `readEdition(root, head)` ile oku. Çalışma dizinini sunma. Kesintide yazıcıları durdur, yarım kalan dizinleri ve kullanılmadığını doğruladığın kilidi ayır, sakladığın denetim noktasıyla karşılaştır. Uyuşmazlıkta dur. Denetim noktasını tahmin etme, geri çekilen içeriği geri yükleme.

Yerel derlemede `LIBRETUNITY_EDITION_ROOT` (mutlak dizin) ve `LIBRETUNITY_EDITION_PIN` (güvenilen denetim noktasından `generation:hash`) değerlerini birlikte ayarla. `npm run build` çalıştır ve `demo/discover-v1.json` dosyasını incele. Eksik ayar hata verir. İkisi de yoksa özeti bağımsız olarak sabitlenmiş demo kullanılır. Derleme boyunca sürümü sabit tut. Eski katalog ayrı kalır. Başarısız derleme önceki çıktıyı korur. Geri çekmeden önce sunumu durdur ve yeni derlemeyi doğrula. Deneme güvenilen yerel kod ve depolama varsayar. Editör kimliğini doğrulayamaz veya yöneticinin eski sürüme dönmesini engelleyemez.

[Çevrimdışı atölye](../../../src/publishing/workshop.ts) elle girilen iki kaydı alır ve `demo-source` kaynağını güvenilir yerel kopyadan okur. Çıkarılan taslağa sabit bir demo kimliği verir. `npm run verify` ile çalışan [bütünleştirme testi](../../../tests/workflow.ts) kurgusal incelemeyi, statik sayfaları, eski sürümle derlemeyi ve geri çekmeyi sınar.
