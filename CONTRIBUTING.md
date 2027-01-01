# Katkı / Contributing

## Türkçe

### İlk katkı

1. [Geliştirici rehberi](docs/tr/developer.md) ve [AGENTS.md](AGENTS.md) ile başla. [Görev dizininden](docs/tr/how-to/team.md) atamanı, başlangıç noktanı ve dalını doğrula. Dış katkıda depo açıksa GitHub’da çatal oluştur, kendi çatalını klonla ve özgün depoyu `upstream` olarak ekle. PR hedefi `grassified/libretunity` deposunun `main` dalıdır.
2. Yalnızca görev yollarında çalış. Önce başarısız kurgusal örneği yaz. Ortak değişiklik için D ve etkilenenlerle anlaş. Kod ve commit mesajı İngilizce, belgeler ve arayüz iki dilde olsun. [Hakları](LICENSING.md) doğrula. AI kullandıysan değişikliği kendin incele, sına ve [kaydet](AI-USAGE.md).
3. Odaklı testten sonra aşağıdakileri çalıştır. Yeni dosyaları ayrıca oku. Yalnızca ilgili yolları seçerek hazırla ve `git diff --cached` ile incele. Kendi doğrulanmış Git kimliğini kullan. Kurucunun kimliğini veya erişim bilgilerini kullanma.

```sh
npm run verify
git status --short
git diff HEAD
git diff --check
```

4. Yetkin varsa küçük, doğru açıklamalı commit’ler oluştur. Hedef depoyu doğrula, görev dalında `git push -u origin HEAD` çalıştır. PR’da görev kaydına bağlan, [devir listesini](docs/tr/how-to/team.md) doldur ve sorumlu kişiden inceleme iste. Yalnızca yaptığın işi sahiplen.

### Ana dal

[Etkin kuralları](https://github.com/grassified/libretunity/rules) kontrol et. Hedeflenen iki kural kümesinde yalnızca kurucu PR üzerinden birleştirir. Bütünlük kuralları kurucu için de geçerlidir. `validate` başarılı olmalı, geçerli bir bağımsız onay alınmalı ve görüşmeler çözülmeli. Yeni incelenebilir commit eski onayı düşürür. Zorla gönderme ve ana dalı silme yasaktır. Kurucunun kendi PR’ı da başka yetkili bir kişiyi bekler.

Ret durumunda hedef dalı, CI kayıtlarını ve açık görüşmeleri denetle. Görev dalını düzelt ve yeniden inceleme iste. Kuralı aşma. Koruma doğrulanana kadar açık depoda çatal ve PR kullan.

## English

### First contribution

1. Start with the [developer guide](docs/en/developer.md) and [AGENTS.md](AGENTS.md). Confirm your assignment, base and branch in the [task index](docs/en/how-to/team.md). For external contributions once public, fork on GitHub, clone your fork and add the original repository as `upstream`. Target `main` in `grassified/libretunity` with your PR.
2. Work only in assigned paths. Write a failing synthetic example first. Agree shared edits with D and affected owners. Use English code and commits and bilingual docs and UI. Confirm [rights](LICENSING.md). Personally inspect, test and [disclose](AI-USAGE.md) any AI assistance.
3. After focused tests run the following. Inspect new files separately. Stage only relevant paths and review `git diff --cached`. Use your own verified Git identity. Never use the founder’s identity or credentials.

```sh
npm run verify
git status --short
git diff HEAD
git diff --check
```

4. When authorized, make small commits that accurately describe the work. Check the destination and run `git push -u origin HEAD` on the task branch. Link the issue in your PR, include the [handoff checklist](docs/en/how-to/team.md) and request maintainer review. Claim only work you did.

### Main branch

Check the [active rules](https://github.com/grassified/libretunity/rules). Under the two intended rulesets only the founder merges via PR. Integrity rules apply to the founder too. Require passing `validate`, one valid independent approval and resolved conversations. New reviewable commits dismiss stale approval. Force pushes and main deletion are prohibited. A founder PR also waits for another eligible reviewer.

On rejection check the target branch, CI logs and outstanding reviews. Fix your task branch and request fresh review. Never bypass a rejection. Use forks and PRs on a public repository until protection is verified.
