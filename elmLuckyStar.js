// 饿了么/淘宝闪购「幸运星」签到 for Loon
// 移植自社区青龙脚本 v1.6.2 的接口逻辑（mtop 签名 / homepage / recordsignin）
// 抓 cookie: 打开淘宝闪购或饿了么 App，进入「我的」里的幸运星/会员权益中心页面
// 定时签到: 每天 08:30
const COOKIE_KEY = 'cookie_elem';
const APP_KEY = '12574478';
const GATEWAY = 'https://waimai-guide.ele.me/h5/';
const APPID = 'wxece3a9a4c82f58c9';
const ASAC_SIGNIN = 'alsc3Lhy681SA5TT4iHgL3';
const LAT = 31.2304, LNG = 121.4737;
const CPN = ["PLAY_NOTICE_CPN","INTERACT_RESOURCE_CPN","MORE_MENU_CPN","STAR_MSG_CONTENT_CPN","PLAY_RESOURCE_CPN","INTERACT_CENTER_SKIN_COMPONENT","INTERACT_CENTER_BUBBLE","INTERACT_CENTER_LOTTERY","INTERACT_CENTER_DRAW_BUBBLE","INTERACT_CENTER_CDP_CONFIG","INTERACT_CENTER_MODAL_TASK"];

function md5cycle(x,k){var a=x[0],b=x[1],c=x[2],d=x[3];a=ff(a,b,c,d,k[0],7,-680876936);d=ff(d,a,b,c,k[1],12,-389564586);c=ff(c,d,a,b,k[2],17,606105819);b=ff(b,c,d,a,k[3],22,-1044525330);a=ff(a,b,c,d,k[4],7,-176418897);d=ff(d,a,b,c,k[5],12,1200080426);c=ff(c,d,a,b,k[6],17,-1473231341);b=ff(b,c,d,a,k[7],22,-45705983);a=ff(a,b,c,d,k[8],7,1770035416);d=ff(d,a,b,c,k[9],12,-1958414417);c=ff(c,d,a,b,k[10],17,-42063);b=ff(b,c,d,a,k[11],22,-1990404162);a=ff(a,b,c,d,k[12],7,1804603682);d=ff(d,a,b,c,k[13],12,-40341101);c=ff(c,d,a,b,k[14],17,-1502002290);b=ff(b,c,d,a,k[15],22,1236535329);a=gg(a,b,c,d,k[1],5,-165796510);d=gg(d,a,b,c,k[6],9,-1069501632);c=gg(c,d,a,b,k[11],14,643717713);b=gg(b,c,d,a,k[0],20,-373897302);a=gg(a,b,c,d,k[5],5,-701558691);d=gg(d,a,b,c,k[10],9,38016083);c=gg(c,d,a,b,k[15],14,-660478335);b=gg(b,c,d,a,k[4],20,-405537848);a=gg(a,b,c,d,k[9],5,568446438);d=gg(d,a,b,c,k[14],9,-1019803690);c=gg(c,d,a,b,k[3],14,-187363961);b=gg(b,c,d,a,k[8],20,1163531501);a=gg(a,b,c,d,k[13],5,-1444681467);d=gg(d,a,b,c,k[2],9,-51403784);c=gg(c,d,a,b,k[7],14,1735328473);b=gg(b,c,d,a,k[12],20,-1926607734);a=hh(a,b,c,d,k[5],4,-378558);d=hh(d,a,b,c,k[8],11,-2022574463);c=hh(c,d,a,b,k[11],16,1839030562);b=hh(b,c,d,a,k[14],23,-35309556);a=hh(a,b,c,d,k[1],4,-1530992060);d=hh(d,a,b,c,k[4],11,1272893353);c=hh(c,d,a,b,k[7],16,-155497632);b=hh(b,c,d,a,k[10],23,-1094730640);a=hh(a,b,c,d,k[13],4,681279174);d=hh(d,a,b,c,k[0],11,-358537222);c=hh(c,d,a,b,k[3],16,-722521979);b=hh(b,c,d,a,k[6],23,76029189);a=hh(a,b,c,d,k[9],4,-640364487);d=hh(d,a,b,c,k[12],11,-421815835);c=hh(c,d,a,b,k[15],16,530742520);b=hh(b,c,d,a,k[2],23,-995338651);a=ii(a,b,c,d,k[0],6,-198630844);d=ii(d,a,b,c,k[7],10,1126891415);c=ii(c,d,a,b,k[14],15,-1416354905);b=ii(b,c,d,a,k[5],21,-57434055);a=ii(a,b,c,d,k[12],6,1700485571);d=ii(d,a,b,c,k[3],10,-1894986606);c=ii(c,d,a,b,k[10],15,-1051523);b=ii(b,c,d,a,k[1],21,-2054922799);a=ii(a,b,c,d,k[8],6,1873313359);d=ii(d,a,b,c,k[15],10,-30611744);c=ii(c,d,a,b,k[6],15,-1560198380);b=ii(b,c,d,a,k[13],21,1309151649);a=ii(a,b,c,d,k[4],6,-145523070);d=ii(d,a,b,c,k[11],10,-1120210379);c=ii(c,d,a,b,k[2],15,718787259);b=ii(b,c,d,a,k[9],21,-343485551);x[0]=add32(a,x[0]);x[1]=add32(b,x[1]);x[2]=add32(c,x[2]);x[3]=add32(d,x[3])}
function cmn(q,a,b,x,s,t){a=add32(add32(a,q),add32(x,t));return add32((a<<s)|(a>>>(32-s)),b)}
function ff(a,b,c,d,x,s,t){return cmn((b&c)|(~b&d),a,b,x,s,t)}
function gg(a,b,c,d,x,s,t){return cmn((b&d)|(c&~d),a,b,x,s,t)}
function hh(a,b,c,d,x,s,t){return cmn(b^c^d,a,b,x,s,t)}
function ii(a,b,c,d,x,s,t){return cmn(c^(b|~d),a,b,x,s,t)}
function add32(a,b){return (a+b)&0xFFFFFFFF}
function md51(s){var n=s.length,state=[1732584193,-271733879,-1732584194,271733878],i;for(i=64;i<=n;i+=64)md5cycle(state,md5blk(s.substring(i-64,i)));s=s.substring(i-64);var tail=new Array(16).fill(0);for(i=0;i<s.length;i++)tail[i>>2]|=s.charCodeAt(i)<<((i%4)<<3);tail[i>>2]|=0x80<<((i%4)<<3);if(i>55){md5cycle(state,tail);tail=new Array(16).fill(0)}tail[14]=n*8;md5cycle(state,tail);return state}
function md5blk(s){var md5blks=[],i;for(i=0;i<64;i+=4)md5blks[i>>2]=s.charCodeAt(i)+(s.charCodeAt(i+1)<<8)+(s.charCodeAt(i+2)<<16)+(s.charCodeAt(i+3)<<24);return md5blks}
function rhex(n){var s='',j;for(j=0;j<4;j++)s+=('0'+((n>>(j*8+4))&0x0F).toString(16)).slice(-1)+('0'+((n>>(j*8))&0x0F).toString(16)).slice(-1);return s}
function md5(s){return md51(unescape(encodeURIComponent(s))).map(rhex).join('')}

function cookieGet(cookie,key){var m=new RegExp('(?:^|;\\s*)'+key+'=([^;]*)').exec(cookie||'');return m?m[1]:''}
function mergeCookie(oldStr,newStr){
  var map={},order=[];
  [oldStr,newStr].forEach(function(str){(str||'').split(';').forEach(function(p){var i=p.indexOf('=');if(i>0){var k=p.slice(0,i).trim(),v=p.slice(i+1).trim();if(k&&v){if(!(k in map))order.push(k);map[k]=v}}})});
  return order.map(function(k){return k+'='+map[k]}).join('; ');
}
function notify(title,sub,body){if(typeof $notification!=='undefined')$notification.post(title,sub||'',body||'')}

if (typeof $request !== 'undefined' && $request && $request.headers) {
  // 抓 cookie
  var h=$request.headers, ck=h['Cookie']||h['cookie']||'';
  if (ck && (cookieGet(ck,'cookie2')||cookieGet(ck,'unb')||cookieGet(ck,'sgcookie'))) {
    var old=$persistentStore.read(COOKIE_KEY)||'';
    var merged=mergeCookie(old,ck);
    if (merged!==old) {
      $persistentStore.write(merged,COOKIE_KEY);
      if (!cookieGet(old,'cookie2')) notify('饿了么幸运星','Cookie 获取成功','可以等每天 08:30 自动签到了');
      console.log('elm cookie saved, len='+merged.length);
    }
  }
  $done({});
} else {
  main();
}

function mtop(api,data,extraHeaders,cookie,cb){
  var payload=JSON.stringify(data);
  var tok=(cookieGet(cookie,'_m_h5_tk')||'').split('_')[0];
  var t=String(Date.now());
  var sign=md5(tok+'&'+t+'&'+APP_KEY+'&'+payload);
  var q={jsv:'2.7.5',appKey:APP_KEY,t:t,sign:sign,api:api,v:'1.0',type:'originaljson',dataType:'json',data:payload,platform:'android',product:'eleme',prodVersion:'12.8.8',ttid:'android@eleme_android_12.8.8'};
  var url=GATEWAY+api+'/1.0/5.0/?'+Object.keys(q).map(function(k){return k+'='+encodeURIComponent(q[k])}).join('&');
  var uid=cookieGet(cookie,'UTUSER')||cookieGet(cookie,'userId');
  var headers={
    'User-Agent':'Mozilla/5.0 (Linux; Android 13; 22081212C Build/TKQ1.220829.002; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/107.0.0.0 Mobile Safari/537.36 XWEB/1160 MMWEBSDK/20230805 MicroMessenger/8.0.58 WeChat/arm64 Weixin NetType/WIFI Language/zh_CN ABI/arm64 MiniProgramEnv/android',
    'Referer':'https://servicewechat.com/'+APPID+'/831/page-frame.html',
    'Origin':'https://servicewechat.com',
    'Accept':'application/json,text/plain,*/*',
    'Content-Type':'application/x-www-form-urlencoded',
    'Accept-Language':'zh-CN,zh;q=0.9',
    'x-tap':'wx',
    'Cookie':cookie
  };
  if(uid)headers['x-uid']=uid;
  if(extraHeaders)Object.keys(extraHeaders).forEach(function(k){headers[k]=extraHeaders[k]});
  $httpClient.post({url:url,headers:headers,body:''},function(err,resp,body){
    if(err){cb(err,null,cookie);return}
    var setCk='';
    if(resp&&resp.headers){setCk=resp.headers['Set-Cookie']||resp.headers['set-cookie']||''}
    var newCookie=cookie;
    ['_m_h5_tk','_m_h5_tk_enc'].forEach(function(k){
      var m=new RegExp(k+'=([^;,\\s]+)').exec(setCk);
      if(m)newCookie=mergeCookie(newCookie,k+'='+m[1]);
    });
    var js=null;try{js=JSON.parse(body)}catch(e){}
    cb(null,js,newCookie,resp?resp.status:0);
  });
}
function retOf(js){return js&&js.ret&&js.ret[0]?String(js.ret[0]):''}
function dataOf(js){return js&&js.data?(js.data.data||js.data):{}}

function main(){
  var cookie=$persistentStore.read(COOKIE_KEY)||'';
  if(!cookie||!cookieGet(cookie,'cookie2')){
    notify('饿了么幸运星','还没有 Cookie','打开淘宝闪购/饿了么 App，进幸运星页面抓取一次');
    console.log('elm no cookie');$done();return;
  }
  var homeData={bizScene:'interact_center',version:'2.0.0',latitude:LAT,longitude:LNG,cpnCodes:JSON.stringify(CPN)};
  mtop('mtop.alsc.interact.et.interact.center.homepage',homeData,null,cookie,function(err,js,cookie2){
    if(err){notify('饿了么幸运星','网络错误',String(err));$done();return}
    if(cookie2!==cookie){cookie=cookie2;$persistentStore.write(cookie,COOKIE_KEY)}
    var ret=retOf(js);
    if(/TOKEN_EMPTY|TOKEN_EXPIRED|TOKEN_EXOIRED/.test(ret)){
      // token 刚申领到，重发一次
      mtop('mtop.alsc.interact.et.interact.center.homepage',homeData,null,cookie,function(err2,js2,cookie3){
        if(cookie3&&cookie3!==cookie){cookie=cookie3;$persistentStore.write(cookie,COOKIE_KEY)}
        handleHome(js2,cookie);
      });
      return;
    }
    handleHome(js,cookie);
  });
}
function handleHome(js,cookie){
  var ret=retOf(js);
  if(!/^SUCCESS/.test(ret)){
    notify('饿了么幸运星','首页请求失败',ret||'无响应');
    console.log('elm homepage fail: '+ret);$done();return;
  }
  var d=dataOf(js);
  var star=null;
  try{star=d.property.data.STAR.amount}catch(e){}
  var signIn=(d.signIn&&d.signIn.data)||{};
  var dtos=signIn.signInQueryPrizeDTOS||[];
  var today=null;
  dtos.forEach(function(x){if(x&&x.today)today=x});
  if(today&&today.signIn){
    notify('饿了么幸运星','今日已签到',star!==null?('幸运星余额 '+star):'');
    console.log('elm already signed, star='+star);$done();return;
  }
  var copyId=(today&&today.extInfo&&today.extInfo.copyId)||(signIn.extInfo&&signIn.extInfo.copyId)||'';
  var strategy=signIn.signInRewardStrategy||'';
  var data={bizScene:'interact_center',latitude:LAT,longitude:LNG};
  if(copyId)data.copyId=copyId;
  var order=strategy==='SIGNIN_AND_RECEIVE'
    ?['mtop.alsc.interact.playapp.signin.component.signinandreceive','mtop.alsc.interact.playapp.signin.component.recordsignin']
    :['mtop.alsc.interact.playapp.signin.component.recordsignin','mtop.alsc.interact.playapp.signin.component.signinandreceive'];
  trySign(order,0,data,cookie,star);
}
function trySign(order,i,data,cookie,star){
  if(i>=order.length){notify('饿了么幸运星','签到失败','两个接口都未成功');$done();return}
  mtop(order[i],data,{asac:ASAC_SIGNIN},cookie,function(err,js,cookie2){
    if(cookie2&&cookie2!==cookie){cookie=cookie2;$persistentStore.write(cookie,COOKIE_KEY)}
    var ret=retOf(js);
    console.log('elm sign '+order[i].split('.').pop()+': '+ret);
    if(/^SUCCESS/.test(ret)){
      var rewards=(dataOf(js).rewards)||[];
      var total=0;rewards.forEach(function(x){total+=Number(x.prizeValue||x.equityValue||0)});
      notify('饿了么幸运星','签到成功'+(total?(' +'+total+' 星'):''),star!==null?('签到前余额 '+star):'');
      $done();return;
    }
    if(/已签到|REPEAT|ALREADY/i.test(ret)){notify('饿了么幸运星','今日已签到','');$done();return}
    if(/REWARD_MODE/.test(ret)){trySign(order,i+1,data,cookie,star);return}
    notify('饿了么幸运星','签到失败',ret||String(err||'无响应'));
    $done();
  });
}
