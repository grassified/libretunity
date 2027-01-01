# Yerel kurulum

Linux, macOS veya Windows’ta [Node.js 24.24.0](https://nodejs.org/en/blog/release/v24.24.0) paketini sistemine uygun arşivden veya mevcut sürüm yöneticinle seç. [.nvmrc](../../../.nvmrc) sürümü belirtir. Önce doğru Node çalışmalı. Paket yöneticisi yanlışsa boş bir kullanıcı dizininde mevcut npm ile `npm install --prefix runtime --ignore-scripts --no-audit --no-fund npm@11.21.3` çalıştır. O oturumda `runtime/node_modules/.bin` yolunu PATH başına al. Windows PowerShell betik ilkesi engellerse `npm.cmd` kullan. Yönetici izni veya genel kurulum gerekmez. Linux x64 dışında yerel doğrulama bekleniyor.

[Depo kökünde](../../../README.md) çalıştır. İlk kurulum npm kayıt ağına erişir. Kilidi değiştirme. Sürüm hatasında iki sürümü ve PATH sırasını, yerel bağlama hatasında işletim sistemi ve işlemci mimarisini denetle. İsteğe bağlı platform paketlerini atlama.

```sh
node -v
npm -v
npm ci
npm run verify
```

`npm run validate` biçim, lint, tür, belge ve testleri çalıştırır. `npm run verify` ayrıca kök ve alt yol derlemelerini iki saat diliminde bayt bayt karşılaştırır ve kök çıktısını bırakır. Kurulumdan sonra `npm run build` çevrimdışı çalışır. Yalnızca `dist/` sunulur. Başka makineden bağımlılık klasörü kopyalama.

Ayrı terminalde geliştirme için `npm run dev` veya derlemeden sonra deneme için `npm run preview` kullan. Yazılan yerel adresi aç. Ön plandaki sunucudan Ctrl+C ile çık. Astro kodlama ajanları için arka planda süreç başlatabilir. Kendi sürecini aynı depodan `node scripts/astro.ts dev stop` veya `node scripts/astro.ts preview stop` ile durdur. Bu komutlar Astro telemetrisini süreç içinde kapatır. Doğrudan Astro çağrısı ve npm ağ istekleri bu kapsama girmez. [Araçlar](../reference/toolchain.md)
