# Mimari karar kaydı

[Akış](../../architecture.md) · [Sözleşmeler](../reference/contracts.md) · [Paketler](../how-to/team.md)

## 001–003 ve 005 · Yerel temel için kabul edildi

1. **Statik modüler monolit.** Bir Astro derlemesi iki dilde betiksiz gezinme sağlar. Dosya erişimi [yerel sınırdan](../../../src/io/local.ts) geçer. Sayfalar alan kurallarını belirlemez. Doğrulayıcı şemayı okur, yayın modülü doğrulayıcıyı çağırır, keşif yalnızca çıktı türünü kullanır. Kaynak, depolama veya AI sağlayıcısı karar vermez. Etkileşim gereksinimini ölçmeden yeni çatı ekleme.
2. **Kalıcı kayıt.** İleride her temizlenmiş, insan onaylı kayıt kalıcı kimliğiyle sürümlü YAML olur. Beklenen sürüm uyuşmazsa yazmayı durdur. Dizin ve HTML yeniden üretilebilir. Türkçe I, ı, İ, i ayrımını koru. Arama p95 100 ms veya sıkıştırılmış dizin 250 KiB üstüne çıkarsa önce dil ve bölgeye ayır, sonra SQLite maliyetini ölç. Bunlar hedef, ölçüm değildir.
3. **İnsan incelemesi.** Kurgusal çıkarım denemesinde olumsuz koşul gözden kaçtı. Bu nedenle gelecekte A izinli girdiyi sınırlandırır, B iddiaları kanıt konumuyla çıkarır ve çelişkileri saklar, editör doğrular. Kopyaları geri alınabilir biçimde bağla. Zorunlu kuralları kişisel bütçe ve ilgi tercihlerinden ayır. Uygun, uygun değil, doğrulama gerekli ve tercih dışında sonuçlarını gerekçelendir. Kabul garantisi verme.
4. **005 uygulama sınırı.** Bugün yalnızca kurgusal onaydan açık alan seçimi ve iki dilli statik görünüm var. Yerel alım ayrıdır. Gerçek akış için bağımsız yetki, hak, doğrulama ve geri çekme süreci gerekir. [İşletim](../how-to/operators.md) ve [gizlilik](../../../PRIVACY.md) geçerlidir.

## 004 · Öneri ve ertelenen bağlantılar

[Taşınabilir barındırma](../how-to/hosting.md) için depo → isteğe bağlı izinli zamanlama → doğrulama → bağımsız statik çıktı. Sağlayıcı değişirse uygulama mantığı korunur. Gelecekte topluluklar yalnızca izinli, sürümü tanınan açık JSON’u derleme sırasında okuyacak. Kaynak ve kategori filtresi uygula, kimliğe göre tekilleştir, uyumsuz sürümde son izinli kopyayı koru. UHRET için ayrı Eleventy derlemesi önerilir. RSS için sabit kimlik, iCalendar için kesin zaman, bölge, sabit UID ve düzeltme sırası gerekir. Günlük örnekten saat üretme. Bu bağlantılar henüz yok.

AI isteğe bağlı ve ertelendi. Önce kuralları ve elle düzeltmeyi dene. İleride yalnızca izinli, kişisel olmayan açık parçalarla sağlayıcıdan bağımsız karşılaştırma yap. Sıfır harcama, süre, kota ve sınırlı tekrar uygula. Araç erişimi verme. Yapılandırılmış yanıtı ve kanıtı denetle, hatada elle incele. Model uygunluk veya yayın kararı veremez.

## 006 · Markdown önceliği

[Starlight 0.43.4](https://registry.npmjs.org/@astrojs%2fstarlight/0.43.4) Astro 7.2.10 ve markdown-remark 7.3.0 uyumlu serilerini ister. Ayrı deneyde Astro 7.5.5 ve markdown-remark 7.4.0 ile çevrimdışı kök ve alt yol derlendi. [İki dil](https://starlight.astro.build/guides/i18n/) için ikişer sayfa ve 404 üretildi. [Pagefind](https://starlight.astro.build/guides/site-search/) dizini iki dili tanıdı. Dizin klasörü yaklaşık 736 KiB, toplam çıktı 1,1 MiB disk alanı kullandı. İlk aktarım ölçülmedi. Alt yolda her dil için bir yerel Chromium denemesinde ilk arama sonucu, arayüz gecikmesi dahil, girişten 918 ms sonra göründü. Bu küçük örnek gerçek kullanımdaki süreyi göstermez.

Üretilen gezinme temel yolu korudu ama `guide.md` bağlantısı aynı kaldı ve hedef üretilmedi. Varsayılan yükleyici `src/content/docs/` bekliyor. Kilit 403’ten 583 bağımlılığa çıktı. Bu aşamada kurma. Tek kaynak olarak bu belgeleri koru. Sonraki deneyde üretilen bağlantıları, varlıkları ve depo bağlantılarını doğrula. [Özel CSS](https://starlight.astro.build/guides/css-and-tailwind/) ile yerel lisanslı font ve tema denenebilir. İlk Tab atlama bağlantısına ulaştı, Ctrl+K aramayı açtı ve karanlık tema çalıştı. Axe her iki deneme ana sayfasında görünen etiket ile erişilebilir ad arasında ciddi uyumsuzluk bildirdi. Kullanmadan önce bunu gider, dil geçişini ve ekran okuyucuları dene.
