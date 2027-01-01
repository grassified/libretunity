# W1-D · Doğrulama ve yayın

[Görevler](../how-to/team.md) · [Türler](../../../src/domain/workflow.ts) · [Sözleşmeler](../reference/contracts.md) · [Örnekler](../../../fixtures/synthetic/w1/)

İncelemeyi belirli bir sürüme bağla ve güvenli yerel çıktı üret. İlk yayın için bellekte kurgusal denetim var. Kalıcı işlem ve kurtarma akışı eksik. Mevcut çalışmayı sürdür, paralel kopya başlatma.

## Sınırlar ve ilk adımlar

`w1/verification-publishing` dalını kullan. `src/domain/`, `schemas/`, `fixtures/synthetic/`, `src/io/`, `src/verification/synthetic.ts` dahil doğrulama kapıları, `scripts/draft.ts`, `src/publishing/`, `src/pages/demo/catalog-v1.json.ts`, derleme, CI, güvenlik ve bütünleştirme testleri sende. B’nin `pending.yaml` örneğini güvenilen yerel inceleme eylemine bağla. Kurgusal `resolution.json` kararını `canonical.yaml` ve C’nin `discover.json` çıktısıyla karşılaştır. Eski okuyucuyu koru.

Önce `readDraft` ve `syntheticReview` ile kimlik, sürüm, özet ve çelişki çözümünü denetle. Sonra sürümlü YAML ve izinli JSON üret. Hata son geçerli çıktıyı korumalı. B’nin `src/verification/rules.ts` dosyasını ayır. Ortak değişiklikleri etkilenenlerle koordine et.

## Kabul ölçütleri

Eski sürüme yazmayı, düzeltmeyi, geri çekmeyi, tekrar kullanımı, özel işaretleri, bağımsız okumayı, başarısız derlemeyi ve kurtarmayı sına. Kararları özel tut. YAML veya test örneğinden yetki verme. Gerçek yayın için ayrı insan yetkisi ve haklar gerekir. Canlı doğrulama hizmeti veya dağıtım yok.

Bugünkü komutlar yalnızca mevcut sınırları doğrular. Uygulama için başarısız örnek ve yeni testler ekle. Yalnızca kurgusal veriyi kullan. Gerçek yayın yok. [Devir listesine](../how-to/team.md) göre girdi, çıktı, sonuçlar, eksikler ve geri dönüşü PR’a ekle.

```sh
node --test --test-isolation=none tests/w1-d.test.ts
npm run verify
```
