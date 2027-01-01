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

[Ana dal kurallarına](https://github.com/grassified/libretunity/rules) göre yalnızca kurucu PR üzerinden birleştirebilir. Herkes için dal güncel olmalı, `validate` başarılı olmalı ve inceleme görüşmeleri çözülmelidir. Ana dala doğrudan veya zorla gönderme ve dalı silme yasaktır.

İnceleme kuralı bir onay ister. Yeni incelenebilir commit önceki onayı düşürür. GitHub istisnayı PR’ı birleştiren hesaba göre uygular. Kurucu kendi PR’ını başka birinin onayı olmadan birleştirebilir. Teknik olarak aynı istisnayı başkasının PR’ında da kullanabilir. Proje kuralı gereği kurucu katkı sahiplerinin değişikliklerini birleştirmeden önce incelemelidir. Bu istisna bütünlük denetimlerini kaldırmaz.

Ret durumunda hedef dalı, CI kayıtlarını ve açık görüşmeleri denetle. Görev dalını düzelt ve yeniden inceleme iste. Yazma erişimin yoksa çatal ve PR kullan.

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

Under the [main branch rules](https://github.com/grassified/libretunity/rules), only the founder can merge, and only through a PR. Everyone must keep the branch up to date, pass `validate` and resolve review conversations. Direct pushes, force pushes and deletion of main are blocked.

The review rule requires one approval. New reviewable commits dismiss stale approvals. GitHub applies the exception to the account performing the merge. The founder can merge their own PR without another person’s approval. The same exception technically applies when the founder merges someone else’s PR. Project policy requires the founder to review contributors’ changes before merging. The exception never waives integrity checks.

On rejection check the target branch, CI logs and outstanding reviews. Fix your task branch and request fresh review. Without write access use a fork and PR.
