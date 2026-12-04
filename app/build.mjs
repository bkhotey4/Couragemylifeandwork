// 編譯 Android App 時用的兩個步驟（GitHub Actions 會依序執行）：
//   node build.mjs www      把網站檔案複製到 www/，並在頁面裡加上 capacitor.js
//   node build.mjs android  在 `npx cap add android` 之後，換上網站的圖示、啟動畫面、通知權限、簽章與版本號
import { cpSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const site = join(here, "..");
const step = process.argv[2];

const edit = (file, fn) => {
  const before = readFileSync(file, "utf8");
  const after = fn(before);
  if (after === before) throw new Error("沒有改到任何東西：" + file);
  writeFileSync(file, after);
};

if (step === "www") {
  const www = join(here, "www");
  rmSync(www, { recursive: true, force: true });
  mkdirSync(www);
  // sw.js 不放進 App：檔案本來就在手機裡，不需要離線快取
  for (const f of ["index.html", "sleep.html", "privacy.html", "books.js", "tools.js", "native.js", "manifest.webmanifest"]) {
    copyFileSync(join(site, f), join(www, f));
  }
  cpSync(join(site, "icons"), join(www, "icons"), { recursive: true });
  copyFileSync(join(here, "node_modules/@capacitor/core/dist/capacitor.js"), join(www, "capacitor.js"));
  for (const f of ["index.html", "sleep.html"]) {
    edit(join(www, f), s => s.replace("<head>", '<head>\n<script src="capacitor.js"></script>'));
  }
  console.log("www ready");
} else if (step === "android") {
  const main = join(here, "android/app/src/main");
  const res = join(main, "res");

  // 圖示：一般圖示用網站的圖示，Android 8 以上的可變形圖示用 maskable 版本當前景
  for (const dir of readdirSync(res).filter(d => d.startsWith("mipmap-") && !d.includes("anydpi"))) {
    for (const name of ["ic_launcher.png", "ic_launcher_round.png"]) {
      if (existsSync(join(res, dir, name))) copyFileSync(join(site, "icons/icon-512.png"), join(res, dir, name));
    }
    if (existsSync(join(res, dir, "ic_launcher_foreground.png"))) {
      copyFileSync(join(site, "icons/icon-maskable-512.png"), join(res, dir, "ic_launcher_foreground.png"));
    }
  }
  const bg = join(res, "values/ic_launcher_background.xml");
  if (existsSync(bg)) edit(bg, s => s.replace(/#[0-9A-Fa-f]{6,8}/, "#F7F4EE"));

  // 啟動畫面：拿掉 Capacitor 的預設圖，換成網站的底色加上圖示
  for (const dir of readdirSync(res).filter(d => d.startsWith("drawable"))) {
    rmSync(join(res, dir, "splash.png"), { force: true });
  }
  writeFileSync(join(res, "drawable/splash.xml"),
    `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
  <item><color android:color="#F7F4EE"/></item>
  <item android:width="160dp" android:height="160dp" android:gravity="center" android:drawable="@mipmap/ic_launcher"/>
</layer-list>
`);

  // Android 13 以上要有通知權限才能跳每日提醒
  edit(join(main, "AndroidManifest.xml"), s => s.includes("POST_NOTIFICATIONS") ? s + " " : s.replace(
    /(<uses-permission[^>]*INTERNET[^>]*\/>)/,
    '$1\n    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />'));

  // 版本號跟著 GitHub Actions 的執行次數走，新版才能直接覆蓋安裝、不會清掉資料
  const run = Number(process.env.GITHUB_RUN_NUMBER || 1);
  const gradle = join(here, "android/app/build.gradle");
  edit(gradle, s => s
    .replace(/versionCode \d+/, `versionCode ${run}`)
    .replace(/versionName "[^"]*"/, `versionName "1.${run}"`));

  // 正式版簽章：金鑰放在 GitHub 的 Secrets，從環境變數讀，不會出現在程式碼裡
  if (process.env.KEYSTORE_PATH) {
    edit(gradle, s => s
      .replace(/(\n\s*buildTypes \{)/, `
    signingConfigs {
        release {
            storeFile file(System.getenv("KEYSTORE_PATH"))
            storePassword System.getenv("KEYSTORE_PASSWORD")
            keyAlias "courage"
            keyPassword System.getenv("KEYSTORE_PASSWORD")
        }
    }$1`)
      .replace(/(buildTypes \{\s*release \{)/, "$1\n            signingConfig signingConfigs.release"));
  }
  console.log("android patched, versionCode", run);
} else {
  console.error("用法：node build.mjs www | android");
  process.exit(1);
}
