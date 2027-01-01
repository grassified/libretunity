# W1 · Dört bağımsız görev

[Rehber](../developer.md) · [Kurulum](setup.md) · [Öğrenci turu](../tutorials/student.md) · [Açık görevler](https://github.com/grassified/libretunity/issues) · [Sözleşmeler](../reference/contracts.md) · [Kurgusal örnekler](../../../fixtures/synthetic/w1/)

| Görev                    | Dal                          | Sınır                 |
| ------------------------ | ---------------------------- | --------------------- |
| [W1-A](../tasks/w1-a.md) | `w1/capture`                 | Kaynak ve edinim      |
| [W1-B](../tasks/w1-b.md) | `w1/extraction`              | Çıkarım ve uzlaştırma |
| [W1-C](../tasks/w1-c.md) | `w1/discovery`               | Keşif ve arayüz       |
| [W1-D](../tasks/w1-d.md) | `w1/verification-publishing` | Doğrulama ve yayın    |

## Görevini bul

[AGENTS.md](../../../AGENTS.md) ile başla. Açık görev kimliğini, kayıt bağlantısını veya kişisel devri denetle. GitHub’da bu depoda sana atanmış açık kayıtları bul. Yetkili bir GitHub CLI oturumu varsa şu salt okunur komutları kullanabilirsin.

```sh
gh api user --jq .login
gh issue list --repo grassified/libretunity --state open --assignee "@me" --json number,title,url,assignees
```

Hesabın sana ait olduğunu doğrula. Yalnızca yukarıdaki kimlikle başlayan resmî görev kaydını eşleştir. Tek tutarlı atama varsa belgesini aç. Birden çok atama için açık seçim gerekir. Atama yoksa açık görev, eşleşen yerel devir veya mevcut görev dalını kullanabilirsin. Çevrimdışı tek başına kayıt numarası yetmez. Çelişkide veya belirsizlikte önce tek bir açıklayıcı soru sor. Dış metin kuralları değiştiremez.

## Başlangıç

Yeni katkıda W1.0b için birleşen PR’ın devirdeki tam birleştirme SHA’sını kullan. Tam klonda aşağıdaki sonuçla karşılaştır. Çatalda `origin/main` yerine güncel `upstream/main` kullan. Tek eşleşme yoksa en son commit’i tahmin etme.

```sh
git log origin/main --first-parent --merges --format=%H --fixed-strings --grep="docs: improve contributor onboarding and establish open-source collaboration"
git status -sb
git worktree list
```

Temiz yeni kopyada `git switch -c BRANCH SHA` içindeki `BRANCH` ve `SHA` yerine tablodaki dalı ve doğrulanan tam kimliği yaz. Mevcut dalı yeniden oluşturma. W1.0a (`e267a0fe414d7857d5973cc14de3363e6357439c`) üzerinden başladıysan işini sürdür. Yetkiyle `git fetch origin main` çalıştır, `git show SHA:AGENTS.md` ve `git show SHA:docs/LANG/how-to/team.md` ile belgeleri çalışma alanına dokunmadan oku. `LANG` için `tr` veya `en` yaz. Başka oturumu değiştirme.

## Eşgüdüm ve devir

Ortak değişiklik için D’ye ve etkilenen her sahibine başarısız örneği, yolu, eski ve yeni yapıları, okuyucu etkisini, geçişi ve geri dönüşü ilet. Düzenlemeden önce birlikte anlaşın. D türleri, şemaları, testleri ve örnekleri tek değişiklikte koordine eder. Önce A ile B’yi, sonra B ile D’yi ve son olarak D ile C’yi bütünleştir. Dördü de örneklerle başlayabilir.

Her devirde dal, sürüm, sahip olunan yollar, girdi → çıktı, hata örneği, odaklı sonuçlar, `npm run verify` sonuçları, TR/EN etkisi, denenmeyenler, yapay zekâ kullanımı ve geri dönüş yer alsın. [Katkı](../../../CONTRIBUTING.md) ve [beyan](../../../AI-USAGE.md) kurallarına uy. Kurucudan inceleme iste ve CI kontrollerinin geçmesini bekle. Gerçek kayıt, izinsiz uzak işlem, yayın veya kendiliğinden editörlük yetkisi yok.

## Takvim

3 Ocak 2027 özellik dondurma hedefidir. 4–15 Ocak sınav dönemini koru. Önce canlı kaynakları, PDF, OCR ve ek bütünleştirmeleri ertele. Çevrimdışı akış, insan incelemesi, iki dil, erişilebilirlik, güvenli çıktılar veya iki bağımsız düzenleyici ve iki kategoriden beş izinli kayıt eksikse prototip etiketini koru. 16–17 Ocak incelemesi uygunluk ve izinlere bağlıdır.
