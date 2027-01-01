# Libretunity

[**Türkçe geliştirici rehberi**](docs/tr/developer.md) · [**English developer guide**](docs/en/developer.md)

## Türkçe

**Alfa öncesi — Aktif olarak geliştiriliyor**

[Hızlı başlangıç](#hızlı-başlangıç) · [Depo yapısı](docs/tr/developer.md#depo-yapısı) · [W1 görevleri](docs/tr/how-to/team.md) · [İlk katkı](CONTRIBUTING.md) · [Güvenlik](SECURITY.md) · [Gizlilik](PRIVACY.md)

**Opportunity without barriers.** Libre + Opportunity. Bursa’nın 17 ilçesindeki lise ve üniversite öğrencileri ile topluluklar için bağımsız, açık kaynak geliştirmeye yönelik fırsat altyapısı. Bir burs ya da atölye duyurusunda tarih görülebilir ama ücret ve katılım koşulları eksik kalabilir. Libretunity bilginin kaynağını, inceleme zamanını ve hâlâ neyi sorman gerektiğini birlikte gösterir.

**W1 · Yerel prototip.** Uygulama kurgusal veri kullanır. Fırsatları işleyecek motorun bütünü hâlâ geliştiriliyor. [Ortak sözleşmeler](docs/tr/reference/contracts.md) kurgusal örneklerle sınanır. Tek kurgusal atölyeyi Türkçe ve İngilizce gezebilir, JSON çıktısını okuyabilir ve yerel bir öneri dosyasını doğrulayabilirsin. Tarayıcıda başlık, kategori veya düzenleyici ara. Görünüm seçimin bu cihazda kalır. Betiksiz gezinti sistem temasını izler. Gerçek başvuru, otomatik toplama, uygunluk hesabı, çalışma zamanı yapay zekâsı veya canlı site yok. İnsan onaylı yayın ve başka toplulukların kendi dizinlerini kurabilmesi hedefleniyor. UHRET ilk pilot. Proje bağımsız. İleride Türkiye geneline, uluslararası topluluklara ve bağımsız derneklere açılması hedefleniyor.

![Türkçe fırsat listesi](docs/discovery.png)

[Kurucu onaylı V1 Clear Voice](docs/tr/reference/design.md) · [Açık zemin için yazı logosu](docs/voice-wordmark-light.svg) · [Öğrenci turu](docs/tr/tutorials/student.md) · [Mobil ayrıntı](docs/detail.png) · [İngilizce karanlık görünüm](docs/discovery-en.png) · [Belgeler](docs/tr/README.md) · [Ekibe katıl](docs/tr/how-to/team.md)

### Hızlı başlangıç

Proje kökünde Node.js 24.24.0 ve npm 11.21.3 kullan. [Kurulum ve sorun giderme](docs/tr/how-to/setup.md).

```sh
node -v
npm -v
npm ci
npm run verify
```

Ardından `npm run dev` çalıştır, terminaldeki yerel adresi aç ve Türkçeyi seç. Sunucuyu Ctrl+C ile durdur. `npm run build` statik `dist/` dizinini oluşturur.

Sürümlü YAML → şema ve kurgusal onay denetimi → seçilmiş alanlar → yerel dile göre sıralanmış Astro sayfaları ve JSON. Veritabanı, ücretli hizmet ve anahtar gerekmez. [Mimari](docs/tr/explanation/decisions.md) · [İşletim](docs/tr/how-to/operators.md)

Özgün yazılım [AGPL-3.0-only](LICENSE) kapsamındadır. Yazılım sürümü ve canlı dağıtım beklemede. Geliştirmede kapsamlı yapay zekâ desteği kullanıldı. [Katkı](CONTRIBUTING.md) · [Ajanlar](AGENTS.md) · [Yönetim](GOVERNANCE.md) · [Güvenlik](SECURITY.md) · [Gizlilik](PRIVACY.md) · [Lisans](LICENSING.md) · [Yapay zekâ](AI-USAGE.md)

## English

**Pre-alpha — Under Active Development**

[Quick start](#first-run) · [Repository structure](docs/en/developer.md#repository-structure) · [W1 tasks](docs/en/how-to/team.md) · [First contribution](CONTRIBUTING.md) · [Security](SECURITY.md) · [Privacy](PRIVACY.md)

**Opportunity without barriers.** Libre + Opportunity. Independent infrastructure for discovering opportunities, for open-source development. We’re starting with high-school and university students and communities across all 17 districts of Bursa. A scholarship or workshop announcement might give a date but leave out costs and participation rules. Libretunity puts the source, the review time and the questions still worth asking together.

**W1 · Local prototype.** The app uses synthetic data. The full opportunity-processing engine is still under development. [Shared contracts](docs/en/reference/contracts.md) use fictional test cases. Browse one fictional workshop in Turkish and English, read its JSON projection and validate a local suggestion file. Search by title, category or organizer in your browser. Appearance stays on this device. Script-free browsing follows your system. No real applications, automated collection, eligibility engine, runtime AI or live site. Human-approved publication and independent community catalogs are planned. UHRET is the first pilot. The project is independent. Future scope includes the rest of Türkiye, international communities and independent associations.

![English discovery in dark mode](docs/discovery-en.png)

[Founder-approved V1 Clear Voice](docs/en/reference/design.md) · [Wordmark for light backgrounds](docs/voice-wordmark-light.svg) · [Student tour](docs/en/tutorials/student.md) · [Mobile detail](docs/detail.png) · [Turkish desktop](docs/discovery.png) · [Documentation](docs/en/README.md) · [Join the team](docs/en/how-to/team.md)

### First run

Use Node.js 24.24.0 and npm 11.21.3 at the repository root. [Setup and troubleshooting](docs/en/how-to/setup.md).

```sh
node -v
npm -v
npm ci
npm run verify
```

Then run `npm run dev`, open the local address printed in the terminal and choose English. Stop with Ctrl+C. `npm run build` produces a static `dist/` directory.

Versioned YAML → schema and simulated approval checks → selected fields → locale-sorted Astro pages and JSON. No database, paid service or key required. [Architecture](docs/en/explanation/decisions.md) · [Operations](docs/en/how-to/operators.md)

Original software is licensed under [AGPL-3.0-only](LICENSE). Software releases and deployment remain on hold. Development uses substantial AI assistance. [Contributing](CONTRIBUTING.md) · [Agents](AGENTS.md) · [Governance](GOVERNANCE.md) · [Security](SECURITY.md) · [Privacy](PRIVACY.md) · [Licensing](LICENSING.md) · [AI use](AI-USAGE.md)
