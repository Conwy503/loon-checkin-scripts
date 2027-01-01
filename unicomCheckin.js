// 中国联通首页签到（Loon版，由 Surge 模块说明的最小路线转换：getContinuous 查状态 + daySign 打卡）
// 抓取: 打开联通 App 触发 onLine.htm 自动存 token_online/appId；定时: 每日签到领话费红包/积分
const isReq = typeof $request !== "undefined";
function notify(t, s, b) { console.log(t + " " + (b || "")); $notification.post(t, s || "", b || ""); }
const sleep = ms => new Promise(r => setTimeout(r, ms));

if (isReq) {
  const body = $request.body || "";
  const headers = $request.headers || {};
  const cookie = headers["Cookie"] || headers["cookie"] || "";
  const pick = (src, key) => {
    let m = src.match(new RegExp(key + "=([^&;]+)"));
    return m ? decodeURIComponent(m[1]) : "";
  };
  const token = pick(body, "token_online") || pick(cookie, "token_online");
  const appId = pick(body, "appId") || pick(cookie, "appId");
  if (token) {
    const old = $persistentStore.read("unicom_token_online");
    $persistentStore.write(token, "unicom_token_online");
    if (appId) $persistentStore.write(appId, "unicom_appId");
    if (old !== token) notify("联通签到", "", "token_online 获取成功 🎉");
  }
  $done({});
} else {
  (async () => {
    const token = $persistentStore.read("unicom_token_online");
    if (!token) { notify("联通签到", "", "未获取 token_online，请先打开联通 App 抓取"); $done(); return; }
    let appId = $persistentStore.read("unicom_appId") || "";
    if (!appId) {
      const r = () => Math.floor(Math.random() * 10);
      appId = `${r()}f${r()}af${r()}${r()}ad${r()}912d306b5053abf90c7ebbb695887bc870ae0706d573c348539c26c5c0a878641fcc0d3e90acb9be1e6ef858a59af546f3c826988332376b7d18c8ea2398ee3a9c3db947e2471d32a49${r()}${r()}`;
      $persistentStore.write(appId, "unicom_appId");
    }
    let uuid = $persistentStore.read("unicom_uuid") || "";
    if (!uuid) { uuid = Array.from({length:32}, () => "0123456789abcdef"[Math.floor(Math.random()*16)]).join(""); $persistentStore.write(uuid, "unicom_uuid"); }
    const UA = "Dalvik/2.1.0 (Linux; U; Android 12; Mi 10 Pro MIUI/21.11.3);unicom{version:android@11.0802}";
    const jar = { token_online: token, appId: appId };
    function req(method, url, body) {
      return new Promise(resolve => {
        const opts = { url, headers: { "User-Agent": UA, "Cookie": Object.entries(jar).map(([k,v]) => `${k}=${v}`).join("; "), "Content-Type": "application/x-www-form-urlencoded" } };
        if (body !== undefined) opts.body = body;
        $httpClient[method](opts, (err, resp, data) => {
          if (err) return resolve({ error: String(err) });
          const sc = (resp && resp.headers && (resp.headers["Set-Cookie"] || resp.headers["set-cookie"])) || "";
          String(sc).split(/,(?=[^;,=]+?=)/).forEach(part => { const m = part.match(/^\s*([^=;]+)=([^;]*)/); if (m) jar[m[1].trim()] = m[2].trim(); });
          try { resolve(JSON.parse(data)); } catch (e) { resolve({ error: "响应解析失败", raw: String(data).slice(0,200) }); }
        });
      });
    }
    // 1) onLine 刷新登录态
    const onlineBody = `isFirstInstall=1&netWay=Wifi&version=android%4011.0000&token_online=${encodeURIComponent(token)}&provinceChanel=general&deviceModel=ALN-AL10&step=dingshi&androidId=291a7deb1d716b5a&reqtime=${Date.now()}&appId=${encodeURIComponent(appId)}`;
    const online = await req("post", "https://m.client.10010.com/mobileService/onLine.htm", onlineBody);
    if (!(online.code === "0" || online.code === 0)) {
      notify("联通签到", "", `登录态失效[${online.code||""}] ${online.msg||online.error||""}，请打开联通 App 重新抓取`);
      $done(); return;
    }
    async function redPacket() {
      const r = await req("post", "https://act.10010.com/SigninApp/convert/getTelephone", "");
      if (r.status === "0000" && r.data) return { total: parseFloat(r.data.telephone) || 0, exp: parseFloat(r.data.needexpNumber) || 0, month: r.data.month || "" };
      return null;
    }
    async function phoneBalance() {
      const r = await req("get", "https://m.client.10010.com/servicequerybusiness/balancenew/accountBalancenew.htm");
      if (r.code === "0000" && /^\d/.test(String(r.curntbalancecust||""))) return String(r.curntbalancecust);
      return null;
    }
    const fmtRed = (rp, gain) => {
      if (!rp) return "";
      let s = gain !== null && gain !== undefined ? `本次领取话费红包 ${gain.toFixed(2)}元，红包余额 ${rp.total.toFixed(2)}元` : `话费红包余额 ${rp.total.toFixed(2)}元`;
      if (rp.exp > 0) s += `（其中 ${rp.exp}元 ${rp.month}月底到期）`;
      return s;
    };
    // 2) 查签到状态 + 签到前红包余额
    const before = await redPacket();
    const cont = await req("get", `https://activity.10010.com/sixPalaceGridTurntableLottery/signin/getContinuous?taskId=&channel=wode&imei=${uuid}`);
    if (cont.code !== "0000") { notify("联通签到", "", `查询失败[${cont.code||""}] ${cont.desc||cont.error||""}`); $done(); return; }
    const cd = cont.data || {};
    const contDays = cd.continuousDays || cd.continuousDay || cd.signDays || "";
    if (cd.todayIsSignIn === "y") {
      const bal = await phoneBalance();
      notify("联通签到", "", `今日已签到 ✅${contDays ? `，已连签 ${contDays} 天` : ""}；${fmtRed(before)}${bal ? `；话费余额 ${bal}元` : ""}`);
      $done(); return;
    }
    await sleep(1000);
    // 3) 打卡
    const sign = await req("post", "https://activity.10010.com/sixPalaceGridTurntableLottery/signin/daySign", "");
    if (sign.code === "0000") {
      const d = sign.data || {};
      await sleep(800);
      const after = await redPacket();
      const gain = (before && after) ? Math.max(after.total - before.total, 0) : null;
      const bal = await phoneBalance();
      const prize = [d.statusDesc, d.redSignMessage, d.prizeName, d.rewardDesc].filter(Boolean).join(" ");
      notify("联通签到", "", `签到成功 🎉${prize ? " " + prize : ""}；${fmtRed(after, gain)}${bal ? `；话费余额 ${bal}元` : ""}`);
    } else if (sign.code === "0002" && /已经签到/.test(sign.desc||"")) {
      const bal = await phoneBalance();
      notify("联通签到", "", `今日已完成签到 ✅；${fmtRed(before)}${bal ? `；话费余额 ${bal}元` : ""}`);
    } else {
      notify("联通签到", "", `签到失败[${sign.code||""}] ${sign.desc||sign.error||""}`);
    }
    $done();
  })().catch(e => { notify("联通签到", "", "异常：" + (e.message || e)); $done(); });
}
