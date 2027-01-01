# Bir topluluğun kaynaklarını yönetmek

## Bugün yapılabilenler

[Kurulumdan](setup.md) sonra depo kökünde aşağıdaki kurgusal öneriyi incele. Yalnızca UTF-8 metin kullan. URL isteğe bağlı. Bağlantı ve izin beyanı doğrulanmış sayılmaz.

```yaml intake
version: 1
locale: tr
url: https://example.org/news/robot
text: "Robotik atölyesi"
publicPermission: false
```

Şu komut POSIX kabuğunda veya Windows cmd içinde [örnek dosyayı](../../../fixtures/synthetic/intake.yaml) içe aktarır, YAML olarak dışa verir ve yeniden doğrular. PowerShell kullanıyorsan satırı cmd içinde çalıştır.

```sh
node scripts/draft.ts < fixtures/synthetic/intake.yaml | node scripts/draft.ts
```

İlk komutu tek başına kullanıp çıktıyı depo dışında yeni, erişimi sınırlı bir dosyaya kaydedebilirsin. Yeniden almak için örnek yerine o dosyayı kullan. Hata durumunda çıkış kodu 1, çıktı boş. Dosyayı yayıma taşıma. Sunucu, kuyruk, otomatik gönderim ve moderasyon yok.

[Tema dosyasında](../../../config/libre.yaml) renkleri tek tek değiştir, `npm run verify` çalıştır, aydınlık ve karanlık görünümü incele. Hata varsa son çalışan dosyaya dön. [Topluluk örneği](../../../fixtures/synthetic/community.yaml) ayrı bir örnek temaya bağlanır. Topluluk markasını [tema deneyiyle](../reference/design.md) önizle. Topluluk filtreleri henüz etkin değil.

## Planlanan kayıt yönetimi

1. Genel kayıt yetkilisi ortak listeyi yönetir. Her topluluk yalnızca kendi alanında yetkilidir. Paylaşım izni olan açık kataloglarla kendi listesini birleştirebilir. Özel kayıtlar ve yetkiler ayrı kalır. Kişi kaynak takip edebilir, gizleyebilir, önerebilir ve yerel tercihlerini dışa aktarıp silebilir. Bunlar kayıt defterini değiştirmez.
2. [Kapalı kaynağı](../../../fixtures/synthetic/source.yaml) örnek al. Kapsam ve kalıcı kimlik belirle. Tür, bağdaştırıcı, dil, seçiciler, dönüşümler, sıklık, bölge ve sınırları ekle. `policy.mode` başlangıçta `off`. Kimlik tekrarı değişikliği durdurur. Aynı adresi farklı kimlikle bulursan kapsam ve sahipliği incele, sessizce birleştirme.
3. Düzenlemede kimliği koru, önceki tanımı sakla ve örneklerle dene. Erişim, robots, koşullar, alıntı, çeviri ve yeniden dağıtım haklarını ayrı doğrula. Yetkili onayından sonra `manual` veya programı olan `scheduled` değerlendirilebilir. En sıkı sınırı uygula. YAML tek başına izin vermez.
4. Hata veya izin belirsizliğinde kapat, yeni edinim dursun. Yeniden açarken izinleri ve örneği tekrar denetle. Silmeden önce bağımlılıkları bul ve geçmiş kaynak kimliğini koru. Kapatma geçmiş kayıtları silmez. Hak kaybı ayrıca geri çekme incelemesi gerektirir. Hatalı ayarı geri al, son izinli kataloğu koru.

## Planlanan editör incelemesi

Öğrenci bir duyuru, düzenleyici kendi etkinliğini, topluluk ise kaynak tanımı önerebilir. Hepsi güvenilmez girdidir. Organizatörün kimliği, yetkisi ve kullanım hakkı bağımsız doğrulanır. [Alım sınırlarını](../reference/contracts.md) uygula. Ekleri reddet, tekrarları sınırla, ileride sağlayıcı başına kota ve kötüye kullanım denetimi koy.

Özel taslakta kaynak kimliği, URL, edinim zamanı, alan ve kanıt konumunu tamamla. Benzerleri karşılaştır. Çelişkili değeri gösterme. Yetkili editör gerekçeyle reddedebilir, düzeltme isteyebilir veya iki dili ve yayın kapsamını doğrulayıp belirli sürümü onaylayabilir. Yerel onay ortak yayına yetmez. Yalnızca temizlenmiş onaylı alanları dışa ver. Düzeltme yeni sürüm ve onay ister. Geri çekmede [gizlilik sürecini](../../../PRIVACY.md) uygula. Gelecekte isteğe bağlı hizmetler aynı özel giriş sınırını korumalı.
