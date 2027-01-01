# Güvenlik / Security

## Türkçe

Henüz herkese açık güvenlik iletişim adresi veya desteklenen sürüm yok. Sorun bulursan işlemi durdur. Doğrulanmış özel bir kanalın varsa D’ye sürüm, etki ve kişisel bilgi içermeyen kurgusal tekrar adımlarını ilet. Yoksa önce güvenli kanal iste. Açık hata kaydına sır, gerçek girdi veya istismar ayrıntısı ekleme.

Yalnızca güvenilir bir çalışma kopyasında çalış. Geliştirme sunucusunu paylaşma. Özel dosyaları proje dışında tut. Yeni statik dosyaları ve bağlantıları incele. Kaynak metnini kod veya talimat olarak çalıştırma. Ağ bağdaştırıcısından önce izin listesi, DNS ve her yönlendirmede özel adres engeli, süre, boyut ve istek sınırları gerekir. [Bağımlılık risklerini](docs/tr/reference/toolchain.md) yeniden denetle. Şüpheli çıktıyı karantinaya al. Açığa çıkan anahtarları yetkili kişi iptal etsin. Son güvenli ve hâlâ izinli sürümü geri yükle, düzeltmeyi ve etkilenen kopyaları doğrula.

CI katkı kodunu çalıştırır. Önce iş akışı ve bağımlılık farklarını incele. Güvenilmeyen kodu sırlar, yazma yetkisi veya kalıcı özel koşucuyla çalıştırma. Dış isteklerde bağlanılan adresi de doğrula. Özel kayıtlar için yetki, kötüye kullanım denetimi ve kaldırma süreci olmadan alım açma.

### Beş ayrı karar

1. **Kaynak paylaşımı.** Önce geçmişi, kayıtları, CI günlüklerini ve [dağıtım haklarını](LICENSING.md) denetle. Kaynağın görünür olması uygulamayı çalıştırmaz. Açığa çıkma riski veya belirsiz hak varsa paylaşma.
2. **Geliştirme.** Yalnızca incelenmiş kurgusal veriyle çalış. SVG araçlarındaki açıklar sürüyor. Güvenilmeyen SVG, HTML, seçici veya besleme işleme. [Dosya listesindeki](src/io/assets.ts) çizimleri doğrudan kopyala. Olağan CI tüm bulguları gösterir ve kritik düzeyde durur. Erişilebilir yüksek riskte çalışmayı durdur ve yeniden değerlendir.
3. **Yazılım sürümü.** Güncel tam denetim, `npm run audit:release` başarısı, inceleme ve ayrı izin gerekir. Yüksek ve kritik bulgular sürümü engeller.
4. **Canlı dağıtım.** Sürüm koşullarına ek olarak barındırma, hesap, gizlilik ve geri dönüş için ayrı onay gerekir.
5. **Gerçek katalog.** Ayrıca kaynak ve veri hakları, yetkili insanın sürüm onayı, çocukların korunması, düzeltme ve geri çekme süreci gerekir.

[İş akışı](.github/workflows/validate.yml) yalnızca okur. Dış katkıyı çalıştırmadan önce tüm farkı incele. Yazma yetkisi olanlar kendi dallarında iş akışlarını değiştirebilir. Varsayılan okuma izni tek başına bunu engellemez. Sır ekleme. Çalıştırma onayı birleştirme onayı değildir.

## English

No public security contact or supported release exists yet. Stop the affected operation. If you have a verified private channel to D, send the version, impact and sanitized synthetic reproduction. Otherwise request a secure channel first. Never put secrets, real inputs or exploit details in a public issue.

Work only in a trusted checkout. Keep the development server private and private files outside the project. Review new static files and links. Never execute source material as code or instructions. Before adding network adapters require an allowlist, private-address blocking at DNS resolution and every redirect, timeouts, size and request caps. Recheck [dependency risks](docs/en/reference/toolchain.md). Quarantine suspect output. Have an authorized operator revoke exposed keys. Restore the last safe, still-permitted release and verify the fix and affected copies.

CI executes contributor code. Review workflow and dependency changes first. Never give untrusted code secrets, write access or a persistent private runner. For future requests also verify the connected address. Do not open private intake without authorization, abuse checks and a withdrawal process.

### Five separate decisions

1. **Source visibility.** Check history, discussions, CI logs and [redistribution rights](LICENSING.md) first. Showing source does not run the application. Withhold it on material exposure or unclear rights.
2. **Development.** Use reviewed synthetic inputs only. SVG tooling findings remain open. Never process untrusted SVG, HTML, selectors or feeds. Copy reviewed [listed assets](src/io/assets.ts) verbatim. Ordinary CI reports all findings and fails at critical. Stop and reassess reachable high risks.
3. **Software release.** Require a fresh full audit, passing `npm run audit:release`, review and separate approval. High and critical findings block release.
4. **Deployment.** In addition to release checks, require separate hosting, account, privacy and rollback approval.
5. **Production catalog.** Also require source and data rights, authorized human approval of the revision, child safeguards, correction and withdrawal procedures.

The [workflow](.github/workflows/validate.yml) uses read-only access. Review the entire diff before running external contributions. Writers can change workflows on their own branches despite read-only defaults. Keep secrets out. Run approval does not authorize merging.
