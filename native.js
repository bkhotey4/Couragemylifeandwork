// 只在 Android App（Capacitor）裡作用：存檔改走分享選單，並提供每日提醒。
// 在一般瀏覽器裡 window.Capacitor 不存在，這個檔案什麼都不做。
{
  const cap = window.Capacitor;
  window.isNativeApp = !!(cap && cap.isNativePlatform && cap.isNativePlatform());

  if (window.isNativeApp) {
    const Filesystem = cap.registerPlugin("Filesystem");
    const Share = cap.registerPlugin("Share");
    const Notes = cap.registerPlugin("LocalNotifications");

    const toBase64 = blob => new Promise((ok, fail) => {
      const r = new FileReader();
      r.onload = () => ok(String(r.result).split(",")[1] || "");
      r.onerror = () => fail(r.error);
      r.readAsDataURL(blob);
    });

    // WebView 沒有下載功能：先把檔案寫進 App 的暫存資料夾，再開分享選單，讓使用者存到雲端硬碟、寄給自己或傳到 LINE
    window.nativeSave = async (blob, name) => {
      try {
        const { uri } = await Filesystem.writeFile({ path: name, data: await toBase64(blob), directory: "CACHE" });
        await Share.share({ title: name, files: [uri] });
      } catch (e) {
        if (!/cancel/i.test(String(e && e.message))) alert("沒辦法存檔：" + (e && e.message ? e.message : e));
      }
    };

    // 每日提醒：一週七天各一句不同的話，點通知會打開對應的頁面
    const LINES = [
      ["今天過得怎麼樣？", "花三秒記一下心情就好。", "#mood"],
      ["今天有沒有一件做到的小事？", "再小都算，記下來，考核時用得到。", "#wins"],
      ["累了就休息一下", "兩分鐘呼吸練習，讓身體先鬆下來。", "#progress"],
      ["你比自己以為的走得更遠", "看看這段時間的進度。", "#progress"],
      ["一週快過完了", "這週做到了什麼？寫下一件就好。", "#wins"],
      ["週末了", "讀一則故事，然後好好休息。", "#stories"],
      ["新的一週", "看看 30 天計畫的下一步。", "#repair"]
    ];
    const IDS = LINES.map((_, i) => 100 + i);
    const msg = t => { $("remind-msg").textContent = t; };
    const valid = v => isObj(v) && typeof v.time === "string" && /^\d{2}:\d{2}$/.test(v.time) && typeof v.on === "boolean";
    const saved = load("remind", { time: "21:30", on: false }, valid);

    const cancelAll = () => Notes.cancel({ notifications: IDS.map(id => ({ id })) }).catch(() => {});

    const turnOn = async () => {
      const time = $("remind-time").value || "21:30";
      const [hour, minute] = time.split(":").map(Number);
      let perm = await Notes.checkPermissions();
      if (perm.display !== "granted") perm = await Notes.requestPermissions();
      if (perm.display !== "granted") {
        msg("沒有取得通知權限。可以到手機的「設定 → 應用程式 → 再站起來 → 通知」打開。");
        return;
      }
      await cancelAll();
      // Capacitor 的 weekday：1 是星期日，7 是星期六
      await Notes.schedule({
        notifications: LINES.map(([title, body, go], i) => ({
          id: IDS[i], title, body,
          schedule: { on: { weekday: i + 1, hour, minute }, allowWhileIdle: true },
          extra: { go }
        }))
      });
      store("remind", { time, on: true });
      msg(`已開啟：每天 ${time} 提醒你。`);
    };

    const turnOff = async () => {
      await cancelAll();
      store("remind", { time: $("remind-time").value || saved.time, on: false });
      msg("已關閉每日提醒。");
    };

    const panel = $("remind");
    if (panel) {
      panel.hidden = false;
      $("remind-time").value = saved.time;
      msg(saved.on ? `目前每天 ${saved.time} 提醒你。` : "目前沒有開啟提醒。");
      $("remind-on").addEventListener("click", () => turnOn().catch(e => msg("開啟失敗：" + (e && e.message ? e.message : e))));
      $("remind-off").addEventListener("click", () => turnOff().catch(() => {}));
    }

    Notes.addListener("localNotificationActionPerformed", a => {
      const go = a && a.notification && a.notification.extra && a.notification.extra.go;
      if (typeof go === "string" && go.startsWith("#")) location.hash = go;
    });
  }
}
