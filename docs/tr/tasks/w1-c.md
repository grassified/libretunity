# W1-C · Keşif

[Görevler](../how-to/team.md) · [Türler](../../../src/domain/workflow.ts) · [Sözleşmeler](../reference/contracts.md) · [Örnekler](../../../fixtures/synthetic/w1/)

Öğrenciye yalnızca paylaşılabilir alanları göster. Bugünkü iki dilli örnek ayrı veri kullanıyor. Yeni görünüm okuyucusu var, sayfalar henüz bağlı değil.

## Sınırlar ve ilk adımlar

`w1/discovery` dalını kullan. D’nin JSON yolu dışında `src/pages/`, `src/ui/`, `src/discovery/`, `config/libre.yaml` ve yeni `tests/discovery.test.ts` sende. Derlemede yalnızca D’nin `discover.json` çıktısını `readDiscover` ile al. İki dilde `index` kullan. 14 Şubat atölyesini çevrilmiş başlık, kaynak, durum ve bilinmeyen son başvuruyla göster.

Önce `Discover` doğrulamasını bağla, sonra liste ve ayrıntıyı sına. `src/pages/demo/catalog-v1.json.ts` D’ye ait. Bricolage Grotesque, Bursa çizimi, görünüm seçimi ve duyarlı düzeni koru. Ham kaynağı veya özel taslağı okuma.

## Kabul ölçütleri

Boş sonucu, klavyeyi, 320 pikseli, iki temayı ve betiksiz liste → ayrıntı → dil geçişini sına. [Clear Voice](../reference/design.md) kimliğini koru. Taslakları, önerileri ve kanıtı istemciden uzak tut. Bu dilimde yeniden tasarım veya yeni süzgeç yok.

Bugünkü komutlar yalnızca mevcut sınırları doğrular. Uygulama için başarısız örnek ve yeni testler ekle. Yalnızca kurgusal veriyi kullan. Gerçek yayın yok. [Devir listesine](../how-to/team.md) göre girdi, çıktı, sonuçlar, eksikler ve geri dönüşü PR’a ekle.

```sh
node --test --test-isolation=none tests/w1-c.test.ts
npm run verify
```
