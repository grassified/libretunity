# W1-B · Çıkarım ve uzlaştırma

[Görevler](../how-to/team.md) · [Türler](../../../src/domain/workflow.ts) · [Sözleşmeler](../reference/contracts.md) · [Örnekler](../../../fixtures/synthetic/w1/)

Her iddiayı metindeki yerine bağla ve çelişkileri görünür tut. Taslak doğrulaması var, belirlenimci çıkarım ve normalleştirme henüz yok.

## Sınırlar ve ilk adımlar

`w1/extraction` dalını kullan, `src/extraction/`, `src/verification/rules.ts` ve `tests/extraction.test.ts` oluştur. A’nın `notice-a.yaml` ve `notice-b.yaml` örnekleriyle `Extract` ve `Reconcile` işlevlerini yaz. D için `readDraft` ile `pending.yaml` anlamını karşıla. Hariç tutma ve belirsiz yaş için `rules.yaml` → `partial.yaml` kullan.

Önce doğrulanmış `Capture` girdilerinden kanıtlı iddialar üret. Sonra çelişkileri ve olası eşleri işaretle. Özel `Draft` beklemede kalır. Desteksiz çıkarım, otomatik onay ve çalışma zamanı yapay zekâsı yok.

## Kabul ölçütleri

Birebir Unicode konumlarını, olumsuzluğu, bilinmeyen ücret ile ücretsiz ayrımını, tekrarlanan etkinlikleri, olası yinelenmeleri ve iki tartışmalı günü sına. İncelemeye kadar günü gösterme. Kanıt değişirse yeniden onay gereksin. Otomatik birleştirme, yayın, eşleştirme veya dış çıkarım yok.

Bugünkü komutlar yalnızca mevcut sınırları doğrular. Uygulama için başarısız örnek ve yeni testler ekle. Yalnızca kurgusal veriyi kullan. Gerçek yayın yok. [Devir listesine](../how-to/team.md) göre girdi, çıktı, sonuçlar, eksikler ve geri dönüşü PR’a ekle.

```sh
node --test --test-isolation=none tests/w1-b.test.ts
npm run verify
```
