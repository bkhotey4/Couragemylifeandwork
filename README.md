# 考績之後，再站起來

給被考績打擊的人的鼓勵網站：192 則走出低谷的故事、書單、30 天修復計畫、成果記錄、心情紀錄、去留決策、2 分鐘呼吸練習與睡前故事。所有紀錄只存在使用者自己的裝置。

- 網站：https://bkhotey4.github.io/Couragemylifeandwork/
- 原始碼（GitHub）：https://github.com/bkhotey4/Couragemylifeandwork
- Android App 下載：https://github.com/bkhotey4/Couragemylifeandwork/releases/tag/android-latest

## 在新電腦上接著做

1. 安裝 [Git](https://git-scm.com/)、[GitHub CLI](https://cli.github.com/) 和 [Python 3](https://www.python.org/)（本機預覽用）。
2. 下載專案：

   ```bash
   git clone https://github.com/bkhotey4/Couragemylifeandwork.git
   cd Couragemylifeandwork
   ```

3. 登入 GitHub，之後才能推送更新（每台電腦都要自己登入一次，登入憑證不會放在專案裡）：

   ```bash
   gh auth login
   ```

4. 在 Claude 桌面版選這個資料夾開新對話，就能繼續做。

每次開始前先 `git pull` 拿最新版，改完就 `git push`，兩台電腦才不會互相蓋掉。

## 本機預覽

網站是純 HTML／CSS／JavaScript，不需要安裝任何套件：

```bash
python -m http.server 8771
```

再打開 http://localhost:8771 。Claude Code 的預覽設定在 `.claude/launch.json`，名稱是 `static`。

## 發布

推到 `main` 就會自動更新：

- GitHub Pages 直接從 `main` 的根目錄發布網站。
- `.github/workflows/android.yml` 會重新編譯 Android App，放到 Releases 的 `android-latest`。詳見 [app/README.md](app/README.md)。

## 檔案

| 檔案 | 內容 |
|---|---|
| `index.html` | 主頁：故事、30 天計畫、成果與心情紀錄等 |
| `tools.js` | 進度、備份還原、自評草稿、信件、行事曆、抒壓書寫、去留決策、呼吸練習 |
| `books.js` | 書單資料 |
| `sleep.html` | 睡前故事 |
| `privacy.html` | 隱私權政策 |
| `native.js` | 只在 Android App 裡作用：存檔走分享選單、每日提醒 |
| `sw.js`、`manifest.webmanifest`、`icons/` | 離線使用與安裝到手機主畫面 |
| `app/` | Android App 的編譯設定 |
