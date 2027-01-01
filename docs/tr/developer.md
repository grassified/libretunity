# Geliştirici rehberi

[Belge dizini](README.md) · [Öğrenci turu](tutorials/student.md) · [Mimari](explanation/decisions.md) · [Komutlar](reference/toolchain.md) · [English](../en/developer.md)

Bir duyuruda iki tarih varsa öğrenci hangisine güvenebilir? Libretunity kaynağı ve bilinmeyenleri görünür kılar. Bugün yerel uygulama tek kurgusal atölyeyi gösteriyor. W1 örneklerinde iki duyuru farklı günler veriyor. Amaç, bu farkı insan inceleyene kadar korumak. Uçtan uca işleme henüz hazır değil. Yapay zekâ veya belirli bir editör gerekmez.

## Kur ve çalıştır

Yeni bir kopya için erişimin varsa aşağıdakileri çalıştır. Dış katkı için önce [katkı adımlarındaki](../../CONTRIBUTING.md) çatal yolunu kullan. Mevcut çalışmanı koru. [Kurulumdan](how-to/setup.md) Node.js 24.24.0 ve npm 11.21.3 seç.

```sh
git clone https://github.com/grassified/libretunity.git
cd libretunity
node -v
npm -v
npm ci
npm run dev
```

Terminaldeki yerel adresi aç. Bir dil seç, robot sözcüğünü ara, ayrıntıyı aç ve dili değiştir. Aynı kayıt görünmeli. Sunucuyu Ctrl+C ile durdur. Linux x64 üzerinde sınandı. Windows ve macOS adımları yerel cihazlarda doğrulanmadı.

## Depo yapısı

- [Şemalar](../../schemas/) biçimi, [alan kodu](../../src/domain/) anlamı denetler. [Kurgusal girdiler](../../fixtures/synthetic/) ve [testler](../../tests/) beklenen davranışı gösterir. Ortak değişiklikleri D ve etkilenen kişilerle önceden kararlaştır.
- [Bugünkü akışta](../architecture.md) yerel YAML denetlenir. [Yayıncı](../../src/publishing/demo.ts) yalnızca seçili alanları verir. [Sayfalar](../../src/pages/) ve [arayüz](../../src/ui/) bunları iki dilde gösterir. Üretilen `dist/` dizinini düzenleme.
- [W1 planında](how-to/team.md) A metni alır, B kanıtlı bir taslak çıkarır, D insan kararını denetleyip paylaşılabilir alanları seçer, C bunları sunar. Görev belgende listelenen yollarla sınırlı kal.

## İlk katkıdan incelemeye

1. [Katkı kurallarını](../../CONTRIBUTING.md) ve [ajan talimatlarını](../../AGENTS.md) oku. Atanmış [görevini](how-to/team.md) bul. Örneğini [sözleşmeyle](reference/contracts.md) karşılaştır. Onaylı noktadan görev dalını aç.
2. Görev belgendeki odaklı testi çalıştır. Örneğin A için aşağıdaki ilk komutu kullan. Bir eksik davranışı kurgusal testle göster, düzelt ve yeni testi ayrıca çalıştır. Son iki komut her paket içindir.

```sh
node --test --test-isolation=none tests/w1-a.test.ts
npm run verify
git status --short
```

3. Sürüm uyuşmazlığında etkin araç yollarını denetle. Bağlantı hatasında harf büyüklüğünü ve iki dilde hedefi karşılaştır. Test hatasında ilk başarısız örneği tek başına çalıştır. Derleme kilidinde [kurtarma adımlarını](how-to/hosting.md) izle. [Güvenlik](../../SECURITY.md) ve [gizlilik](../../PRIVACY.md) kurallarını koru.
4. Farkın tamamını incele. [Katkı adımlarına](../../CONTRIBUTING.md) dön ve yetkin varsa inceleme isteği (PR) aç.
