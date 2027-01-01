# W1-A · Edinim

[Görevler](../how-to/team.md) · [Türler](../../../src/domain/workflow.ts) · [Sözleşmeler](../reference/contracts.md) · [Örnekler](../../../fixtures/synthetic/w1/)

Bilerek verilen metni daha sonra doğrulanabilecek özel kayıtlara dönüştür. Okuyucu ve örnekler var, edinim bağdaştırıcısı yok.

## Sınırlar ve ilk adımlar

`w1/capture` dalını kullan, `src/acquisition/` ve `tests/acquisition.test.ts` oluştur. D’nin kapalı [kaynağı](../../../fixtures/synthetic/source.yaml) ve B ile paylaşılan edinim sözleşmesiyle `Acquire` işlevini yaz. `intake-a.yaml` ve `intake-b.yaml` baytlarıyla başla. İlgili girdi kimliği ve zamanları `notice-a.yaml` ve `notice-b.yaml` dosyalarından dışarıdan ver. Doğrulanan kayıtları `readCapture` ile bu beklenen çıktılarla karşılaştır.

Önce kapalı kayıt listesini ve kaynak kökenini denetle. Metni kırpma. Aynı kimlik ve özeti tekrar, değişen özeti yeni sürüm say. Doğrulanmış `Capture` kayıtlarını B’ye ver.

## Kabul ölçütleri

Yalnızca bilerek verilen UTF-8 girdiyi kabul et. Bilinmeyen kaynağı, eksik bağlantıyı, boş veya geçersiz baytları, 64 KiB ya da 4000 kod noktasını aşan girdiyi reddet. Tekrarı ve değişen girdiyi sına. Gönderilen dosya yolu, URL’den alma, son başvuru tahmini, onay veya uygunluk kararı yok. Önce isteğe bağlı çevrimdışı RSS’yi ertele. Kalırsa DTD, dış varlık ve uzak başvuruları reddet.

Bugünkü komutlar yalnızca mevcut sınırları doğrular. Uygulama için başarısız örnek ve yeni testler ekle. Yalnızca kurgusal veriyi kullan. Gerçek yayın yok. [Devir listesine](../how-to/team.md) göre girdi, çıktı, sonuçlar, eksikler ve geri dönüşü PR’a ekle.

```sh
node --test --test-isolation=none tests/w1-a.test.ts
npm run verify
```
