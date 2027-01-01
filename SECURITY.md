# Güvenlik / Security

## Türkçe

Henüz herkese açık güvenlik iletişim adresi veya desteklenen sürüm yok. Sorun bulursan işlemi durdur. Doğrulanmış özel bir kanalın varsa D’ye sürüm, etki ve kişisel bilgi içermeyen kurgusal tekrar adımlarını ilet. Yoksa önce güvenli kanal iste. Açık hata kaydına sır, gerçek girdi veya istismar ayrıntısı ekleme.

Yalnızca güvenilir bir çalışma kopyasında çalış. Geliştirme sunucusunu paylaşma. Özel dosyaları proje dışında tut. Yeni statik dosyaları ve bağlantıları incele. Kaynak metnini kod veya talimat olarak çalıştırma. Ağ bağdaştırıcısından önce izin listesi, DNS ve her yönlendirmede özel adres engeli, süre, boyut ve istek sınırları gerekir. [Bağımlılık risklerini](docs/tr/reference/toolchain.md) yeniden denetle. Şüpheli çıktıyı karantinaya al. Açığa çıkan anahtarları yetkili kişi iptal etsin. Son güvenli ve hâlâ izinli sürümü geri yükle, düzeltmeyi ve etkilenen kopyaları doğrula.

CI katkı kodunu çalıştırır. Önce iş akışı ve bağımlılık farklarını incele. Güvenilmeyen kodu sırlar, yazma yetkisi veya kalıcı özel koşucuyla çalıştırma. Dış isteklerde bağlanılan adresi de doğrula. Özel kayıtlar için yetki, kötüye kullanım denetimi ve kaldırma süreci olmadan alım açma.

## English

No public security contact or supported release exists yet. Stop the affected operation. If you have a verified private channel to D, send the version, impact and sanitized synthetic reproduction. Otherwise request a secure channel first. Never put secrets, real inputs or exploit details in a public issue.

Work only in a trusted checkout. Keep the development server private and private files outside the project. Review new static files and links. Never execute source material as code or instructions. Before adding network adapters require an allowlist, private-address blocking at DNS resolution and every redirect, timeouts, size and request caps. Recheck [dependency risks](docs/en/reference/toolchain.md). Quarantine suspect output. Have an authorized operator revoke exposed keys. Restore the last safe, still-permitted release and verify the fix and affected copies.

CI executes contributor code. Review workflow and dependency changes first. Never give untrusted code secrets, write access or a persistent private runner. For future requests also verify the connected address. Do not open private intake without authorization, abuse checks and a withdrawal process.
