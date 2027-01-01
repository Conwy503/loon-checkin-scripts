// 京东京豆签到+做任务（Loon版，移植自青龙社区脚本接口逻辑，2026-10实测接口）
// 抓取: Safari登录京东网页版「我的」页面触发；定时: 每日签到+赚京豆任务
const isReq = typeof $request !== "undefined";
function notify(t, s, b) { $notification.post(t, s || "", b || ""); }
function read(k) { return $persistentStore.read(k); }
function write(v, k) { return $persistentStore.write(v, k); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rand = (a, b) => a + Math.random() * (b - a);

if (isReq) {
  const cv = ($request.headers["Cookie"] || $request.headers["cookie"] || "");
  const items = cv.match(/(pt_key|pt_pin)=.+?;/g);
  if (items && items.length === 2) {
    const cookie = items.join("");
    let arr = [];
    try { arr = JSON.parse(read("CookiesJD") || "[]"); } catch (e) {}
    const pin = (cookie.match(/pt_pin=(.+?);/) || [])[1] || "";
    const idx = arr.findIndex(a => (a.cookie || "").includes("pt_pin=" + pin));
    if (idx >= 0) { if (arr[idx].cookie !== cookie) { arr[idx].cookie = cookie; write(JSON.stringify(arr), "CookiesJD"); notify("京东签到", "", "更新京东 Cookie 成功 🎉"); } }
    else { arr.push({ cookie }); write(JSON.stringify(arr), "CookiesJD"); notify("京东签到", "", "写入京东 Cookie 成功 🎉"); }
  }
  $done({});
} else {
  (async () => {
    let arr = [];
    try { arr = JSON.parse(read("CookiesJD") || "[]"); } catch (e) {}
    if (!arr.length) { notify("京东签到", "", "未获取 Cookie，请先用 Safari 登录京东网页版抓取"); $done(); return; }
    const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1";
    function api(cookie, functionId, body) {
      return new Promise(resolve => {
        const ts = Date.now();
        const uuid = Array.from({length:16}, () => "0123456789abcdef"[Math.floor(Math.random()*16)]).join("");
        const url = `https://api.m.jd.com/client.action?functionId=${functionId}&appid=ld&client=android&clientVersion=11.0.0&networkType=wifi&osVersion=31&uuid=${uuid}&timestamp=${ts}`;
        $httpClient.post({
          url,
          headers: { "User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8", "Cookie": cookie, "Referer": "https://h5.m.jd.com/", "Origin": "https://h5.m.jd.com" },
          body: "body=" + encodeURIComponent(JSON.stringify(body)) + "&build=167728"
        }, (err, resp, data) => {
          if (err) return resolve({ error: String(err) });
          try { resolve(JSON.parse(data)); } catch (e) { resolve({ error: "响应解析失败", raw: String(data).slice(0,200) }); }
        });
      });
    }
    const ok = r => r && (r.code === "0" || r.code === 0 || r.success) && !r.errorCode;
    const throttled = r => r && (["VH304","TI120"].includes(String(r.errorCode||"")) || /火爆|人数较多/.test(r.errorMessage||""));
    const msg = r => (r && (r.errorMessage || r.message || r.echo || r.error)) || "未知";
    let lines = [];
    for (const acc of arr) {
      const cookie = acc.cookie;
      // 1) 签到
      const body = { flag: "cp_sign", version: 2, channel: "签到领京豆" };
      await api(cookie, "signBeanIndex", body);
      const act = await api(cookie, "signBeanAct", body);
      if (ok(act)) { const d = act.data || {}; lines.push("签到成功" + (d.beanNum ? ` +${d.beanNum}京豆` : (d.message ? " " + d.message : ""))); }
      else lines.push("签到：" + msg(act));
      await sleep(rand(2000, 4000));
      // 2) 逛首页
      let done = 0, thr = 0;
      await api(cookie, "beanHomeIconDoTask", { flag: "0", viewChannel: "myjd" });
      await sleep(rand(2000, 4000));
      const home = await api(cookie, "beanHomeIconDoTask", { flag: "1", viewChannel: "AppHome" });
      if (throttled(home)) thr++; else if (ok(home)) { done++; lines.push("逛首页 OK"); }
      // 3) 任务列表
      const res = await api(cookie, "beanTaskList", { viewChannel: "AppHome", beanVersion: 1 });
      const tasks = ((res.data || {}).taskInfos) || [];
      for (const t of tasks) {
        if (done >= 10) break;
        if ((t.times || 0) >= (t.maxTimes || 1)) continue;
        for (const sub of (t.subTaskVOS || [])) {
          if (done >= 10) break;
          if (sub.status !== 1 || !sub.taskToken) continue;
          const r1 = await api(cookie, "beanDoTask", { actionType: 1, taskToken: sub.taskToken });
          if (throttled(r1)) { thr++; await sleep(rand(3000,6000)); continue; }
          if (t.taskType === 8 || t.taskType === 9) {
            await sleep(Math.min(t.waitDuration || 5, 15) * 1000 + rand(1000,3000));
            const r0 = await api(cookie, "beanDoTask", { actionType: 0, taskToken: sub.taskToken });
            if (throttled(r0)) thr++;
            else if (ok(r0)) { done++; lines.push(`${t.taskName||"任务"} OK`); }
            else lines.push(`${t.taskName||"任务"}：${msg(r0)}`);
          } else {
            if (ok(r1)) { done++; lines.push(`${t.taskName||"任务"} OK`); }
            else lines.push(`${t.taskName||"任务"}：${msg(r1)}`);
          }
          await sleep(rand(3000, 8000));
          break;
        }
      }
      lines.push(`任务完成 ${done} 个` + (thr ? `（限流 ${thr} 次）` : ""));
    }
    const text = lines.join("\n");
    console.log(text);
    notify("京东京豆", "", text);
    $done();
  })().catch(e => { notify("京东京豆", "", "异常：" + (e.message || e)); $done(); });
}
