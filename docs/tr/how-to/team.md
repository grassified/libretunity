# W1 · Dört bağımsız görev

[Kurulumu](setup.md) ve [öğrenci turunu](../tutorials/student.md) tamamla. Kapsamı ve uygunluğunu özel olarak doğrula. Ayrı yetki verildikten sonra her kısa dalı onaylı W1.0 noktasından aç. [Sözleşmeler](../reference/contracts.md) ve [kurgusal örnekler](../../../fixtures/synthetic/w1/) ortak. Aşağıdaki odaklı komutlar bugün sınırları sınar. Diğer kabul adımları gelecekteki işlerdir.

Ortak değişiklik için D’ye ve etkilenen her sahibine başarısız örneği, yolu, eski ve yeni yapıları, okuyucu etkisini, geçişi ve geri dönüşü ilet. Düzenlemeden önce birlikte anlaşın. D türleri, şemaları, testleri ve örnekleri tek değişiklikte koordine eder. Önce A ile B’yi, sonra B ile D’yi ve son olarak D ile C’yi bütünleştir. Dördü de örneklerle başlayabilir.

Her devirde dal, sürüm, sahip olunan yollar, girdi → çıktı, hata örneği, odaklı sonuçlar, `npm run verify` sonuçları, TR/EN etkisi, denenmeyenler, yapay zekâ kullanımı ve geri dönüş yer alsın. [Katkı](../../../CONTRIBUTING.md) ve [beyan](../../../AI-USAGE.md) kurallarına uy. Bağımsız inceleme ve başarılı CI iste. Gerçek kayıt, uzak işlem, yayın veya kendiliğinden editörlük yetkisi yok.

Tam klonda aşağıdaki komutla ortak başlangıç commit’ini bul. Tek bir SHA çıktığını doğrula ve birleşen W1.0 PR ile karşılaştır. Ana dal ilerlese de görev dalını bu SHA üzerinden aç.

```sh
git log origin/main --first-parent --merges --format=%H --fixed-strings --grep="feat: establish W1 shared data contracts"
```

## W1-A · Edinim

`w1/capture` dalını kullan, `src/acquisition/` ve `tests/acquisition.test.ts` oluştur. `node --test --test-isolation=none tests/w1-a.test.ts` çalıştır. D’nin kapalı [kaynağı](../../../fixtures/synthetic/source.yaml) ve B’nin edinim sözleşmesiyle `Acquire` işlevini yaz. `intake-a.yaml` ve `intake-b.yaml` baytlarıyla başla. İlgili girdi kimliği ve zamanları `notice-a.yaml` ve `notice-b.yaml` dosyalarından dışarıdan ver. Doğrulanan kayıtları `readCapture` ile bu beklenen çıktılarla karşılaştır.

Yalnızca bilerek verilen UTF-8 girdiyi kabul et. Bilinmeyen kaynağı, eksik bağlantıyı, boş veya geçersiz baytları, 64 KiB ya da 4000 kod noktasını aşan girdiyi reddet. Tekrarı ve değişen girdiyi sına. Gönderilen dosya yolu, URL’den alma, son başvuru tahmini, onay veya uygunluk kararı yok. Önce isteğe bağlı çevrimdışı RSS’yi ertele. Kalırsa DTD, dış varlık ve uzak başvuruları reddet.

## W1-B · Çıkarım ve uzlaştırma

`w1/extraction` dalını kullan, `src/extraction/`, `src/verification/rules.ts` ve `tests/extraction.test.ts` oluştur. `node --test --test-isolation=none tests/w1-b.test.ts` çalıştır. A’nın iki duyuru örneğiyle `Extract` ve `Reconcile` işlevlerini yaz. D için `readDraft` ile `pending.yaml` anlamını karşıla. Hariç tutma ve belirsiz yaş için `rules.yaml` → `partial.yaml` kullan.

Birebir Unicode konumlarını, olumsuzluğu, bilinmeyen ücret ile ücretsiz ayrımını, tekrarlanan etkinlikleri, olası yinelenmeleri ve iki tartışmalı günü sına. İncelemeye kadar günü gösterme. Kanıt değişirse yeniden onay gereksin. Otomatik birleştirme, yayın, eşleştirme veya dış çıkarım yok.

## W1-C · Keşif

`w1/discovery` dalını kullan. D’nin JSON yolu dışında `src/pages/`, `src/ui/`, `src/discovery/`, `config/libre.yaml` ve yeni `tests/discovery.test.ts` sende. `node --test --test-isolation=none tests/w1-c.test.ts` çalıştır. Derlemede yalnızca D’nin `discover.json` çıktısını `readDiscover` ile al. İki dilde `index` kullan. 14 Şubat atölyesini çevrilmiş başlık, kaynak, durum ve bilinmeyen son başvuruyla göster.

Boş sonucu, klavyeyi, 320 pikseli, iki temayı ve betiksiz liste → ayrıntı → dil geçişini sına. [Clear Voice](../reference/design.md) kimliğini koru. Taslakları, önerileri ve kanıtı istemciden uzak tut. Bu dilimde yeniden tasarım veya yeni süzgeç yok.

## W1-D · Doğrulama ve yayın

`w1/verification-publishing` dalını kullan. `src/domain/`, `schemas/`, `fixtures/synthetic/`, `src/io/`, `src/verification/synthetic.ts` dahil doğrulama kapıları, `scripts/draft.ts`, `src/publishing/`, `src/pages/demo/catalog-v1.json.ts`, derleme, CI, güvenlik ve bütünleştirme testleri sende. `node --test --test-isolation=none tests/w1-d.test.ts` çalıştır. B’nin bekleyen örneğini güvenilen yerel inceleme eylemine bağla. Kurgusal `resolution.json` kararını `canonical.yaml` ve C’nin `discover.json` çıktısıyla karşılaştır. Eski okuyucuyu koru.

Eski sürüme yazmayı, düzeltmeyi, geri çekmeyi, tekrar kullanımı, özel işaretleri, bağımsız okumayı, başarısız derlemeyi ve kurtarmayı sına. Kararları özel tut. YAML veya test örneğinden yetki verme. Gerçek yayın için ayrı insan yetkisi ve haklar gerekir. Canlı doğrulama hizmeti veya dağıtım yok.

## Takvim

3 Ocak 2027 özellik dondurma hedefidir. 4–15 Ocak sınav dönemini koru. Önce canlı kaynakları, PDF, OCR ve ek bütünleştirmeleri ertele. Çevrimdışı akış, insan incelemesi, iki dil, erişilebilirlik, güvenli çıktılar veya iki bağımsız düzenleyici ve iki kategoriden beş izinli kayıt eksikse prototip etiketini koru. 16–17 Ocak incelemesi uygunluk ve izinlere bağlıdır.
