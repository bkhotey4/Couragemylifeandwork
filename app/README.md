# Android App

把網站包成 Android App（用 [Capacitor](https://capacitorjs.com/)），由 GitHub Actions 在雲端編譯，這台電腦不需要裝 Android 開發工具。

## 怎麼拿到 App

每次網站更新推上 GitHub，`.github/workflows/android.yml` 就會重新編譯，結果放在 Releases 的 **android-latest**：

https://github.com/bkhotey4/Couragemylifeandwork/releases/tag/android-latest

用 Android 手機打開，點 `courage.apk` 下載安裝。第一次要允許瀏覽器「安裝不明來源的應用程式」。

## 和網頁版不一樣的地方

- 「我的進度」多了 **每日提醒**：選時間後，每天跳一句話（一週七天不同），點通知會打開對應頁面。
- 備份檔、行事曆檔、分享圖卡：App 裡沒有下載功能，改成開分享選單，可以存到雲端硬碟、寄給自己或傳到 LINE。
- 不使用離線快取（sw.js）：檔案本來就裝在手機裡。

這些都寫在 `native.js`，在一般瀏覽器裡不會作用。

## 簽章金鑰（重要）

App 要用同一把金鑰簽章，新版才能直接覆蓋舊版、保留資料。

- 有設定 GitHub Secrets `ANDROID_KEYSTORE_B64`、`ANDROID_KEYSTORE_PASSWORD`：編譯正式版（release），另外產生上架 Google Play 用的 `courage.aab`。
- 沒設定：只能編譯測試版（debug），**每次的簽章都不同**，更新時要先刪掉舊 App，資料會一起消失。更新前請先在 App 裡「下載備份檔」。

金鑰別名是 `courage`，格式 PKCS12，金鑰密碼和檔案密碼相同。

## 上架 Google Play 的準備

- [ ] 設定好簽章金鑰，拿到 `courage.aab`
- [ ] Google Play 開發者帳號（一次性費用）
- [ ] 隱私權政策網址：https://bkhotey4.github.io/Couragemylifeandwork/privacy.html
- [ ] 手機截圖至少 2 張、512×512 圖示（`icons/icon-512.png`）、1024×500 宣傳圖
- [ ] 資料安全表單：不收集、不分享任何使用者資料
- [ ] 內容分級問卷
