const APP_HTML = "<!doctype html>\n<html lang=\"ru\"><head>\n<meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover\">\n<meta name=\"theme-color\" content=\"#d9ea2e\"><title>Музей друзей</title>\n<script src=\"https://telegram.org/js/telegram-web-app.js\"></script>\n<script src=\"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js\"></script>\n<style>\n:root{--lime:#d9ea2e;--yellow:#ffe100;--ink:#101010;--paper:#fff}*{box-sizing:border-box}body{margin:0;background:var(--lime);color:var(--ink);font:15px system-ui,-apple-system,sans-serif}button,input{font:inherit}button{border:0;border-radius:18px;padding:13px 18px;background:var(--ink);color:white;font-weight:750}.screen{min-height:100dvh;padding:calc(16px + env(safe-area-inset-top)) 16px calc(20px + env(safe-area-inset-bottom));max-width:620px;margin:auto}.brand{font-size:24px;font-weight:950;letter-spacing:-1px}.card{background:#111;color:#fff;border-radius:28px;padding:20px;margin:14px 0}.card p{color:#ddd;line-height:1.5}.card button{background:var(--yellow);color:#111;width:100%}.row{display:flex;gap:10px;align-items:center;justify-content:space-between}.muted{opacity:.65}.hide{display:none!important}#scene{position:fixed;inset:0;background:#080b12}#view{width:100%;height:100%;display:block}#hud{position:absolute;inset:calc(12px + env(safe-area-inset-top)) 12px auto;display:flex;justify-content:space-between;gap:8px}#hud button{background:#111c;border:1px solid #ffffff30}#tip{position:absolute;top:80px;left:18px;right:18px;text-align:center;color:#fff;text-shadow:0 2px 8px #000;pointer-events:none}.panel{position:absolute;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));padding:16px;border-radius:24px;background:#111e;color:#fff;backdrop-filter:blur(14px)}.panel button{margin:4px}.field{width:100%;padding:12px;border-radius:14px;border:0;background:#272727;color:white;margin:8px 0}.tag{font-size:12px;opacity:.7}\n</style></head><body>\n<main id=\"home\" class=\"screen\">\n <div class=\"row\"><div><div class=\"brand\">MUSEUM X</div><div class=\"tag\">МУЗЕЙ ТВОИХ ДРУЗЕЙ</div></div><button id=\"lang\">EN</button></div>\n <section class=\"card\"><h2 id=\"welcome\">Твой музей начинается здесь</h2><p id=\"intro\">Создай пространство воспоминаний, добавляй фотографии и приглашай друзей.</p><button id=\"enter\">Открыть мой музей</button></section>\n <section class=\"card\"><h3 id=\"accountTitle\">Аккаунт</h3><p id=\"account\">Подключаем Telegram…</p><div class=\"row\"><span id=\"coins\">0 монет</span><span id=\"level\">Уровень 1</span></div></section>\n <section class=\"card\"><h3 id=\"gateTitle\">Подписки</h3><div id=\"channels\">Проверяем обязательные каналы…</div><button id=\"check\" class=\"hide\">Проверить подписку</button></section>\n <p class=\"tag\">Museum X · Telegram Mini App</p>\n</main>\n<section id=\"scene\" class=\"hide\"><canvas id=\"view\"></canvas><div id=\"hud\"><button id=\"back\">←</button><button id=\"addPhoto\">＋ Фото</button><button id=\"toggleLang\">RU / EN</button></div><div id=\"tip\">Коснись экрана и проведи пальцем, чтобы осмотреть музей</div><div class=\"panel\"><div class=\"row\"><b id=\"museumName\">Мой музей</b><span id=\"saveState\">● онлайн</span></div><button id=\"save\">Сохранить</button><button id=\"decor\">Декорации</button><button id=\"report\">Пожаловаться</button><input id=\"photo\" type=\"file\" accept=\"image/*\" class=\"hide\"></div></section>\n<script>\n(()=>{const tg=window.Telegram?.WebApp;tg?.ready();tg?.expand();const $=id=>document.getElementById(id);let lang='ru',user=null,museum=null,renderer,scene,camera,raf,dirty=false,subscriptionPassed=false;\nconst words={ru:{welcome:'Твой музей начинается здесь',intro:'Создай пространство воспоминаний, добавляй фотографии и приглашай друзей.',enter:'Открыть мой музей',account:'Аккаунт',gate:'Обязательные подписки',check:'Проверить подписку',coins:'монет',level:'Уровень',tip:'Проведи пальцем, чтобы осмотреть музей',save:'Сохранить',decor:'Декорации',photo:'Добавить фото',online:'● онлайн',offline:'● локальный режим'},en:{welcome:'Your museum starts here',intro:'Create a place for memories, add photos and invite friends.',enter:'Open my museum',account:'Account',gate:'Required subscriptions',check:'Check subscription',coins:'coins',level:'Level',tip:'Swipe to look around the museum',save:'Save',decor:'Decorations',photo:'Add photo',online:'● online',offline:'● local mode'}};\nfunction t(k){return words[lang][k]||k}function setLang(){ $('welcome').textContent=t('welcome');$('intro').textContent=t('intro');$('enter').textContent=t('enter');$('accountTitle').textContent=t('account');$('gateTitle').textContent=t('gate');$('check').textContent=t('check');$('tip').textContent=t('tip');$('save').textContent=t('save');$('decor').textContent=t('decor');$('addPhoto').textContent='＋ '+t('photo');$('lang').textContent=lang==='ru'?'EN':'RU'}\n$('lang').onclick=()=>{lang=lang==='ru'?'en':'ru';setLang()};$('toggleLang').onclick=()=>{$('lang').click()};setLang();\nasync function api(path,opts={}){const initData=tg?.initData||'';const res=await fetch(path,{...opts,headers:{'X-Telegram-Init-Data':initData,...(opts.headers||{})}});const data=await res.json().catch(()=>({}));if(!res.ok)throw Error(data.error||'API_ERROR');return data}\nasync function boot(){if(!tg?.initData){$('account').textContent='Открой игру через Telegram, чтобы войти.';return}try{const a=await api('/api/auth/telegram');user=a.user;museum=a.museum;$('account').textContent=(user.first_name||'Игрок')+' · Telegram подключён';$('coins').textContent=(museum.coins||0)+' '+t('coins');$('level').textContent=t('level')+' '+(museum.level||1);$('museumName').textContent=museum.name||'Мой музей';await loadChannels()}catch(e){$('account').textContent='Ошибка входа: '+e.message}}\nasync function loadChannels(){try{const d=await api('/api/channels');if(!d.channels?.length){subscriptionPassed=true;$('channels').textContent='Нет обязательных подписок.';$('check').classList.add('hide');$('enter').disabled=false;return} $('channels').innerHTML=d.channels.map(c=>'<p><a style=\"color:#ffe100\" href=\"'+c.invite_url+'\" target=\"_blank\">'+escapeHtml(c.title)+'</a></p>').join('');$('check').classList.remove('hide');$('enter').disabled=true;const state=await api('/api/channels/check',{method:'POST'});subscriptionPassed=!!state.ok;if(subscriptionPassed){$('channels').textContent='Подписка подтверждена.';$('check').classList.add('hide');$('enter').disabled=false}}catch(e){$('channels').textContent='Не удалось загрузить список.'}}\nfunction escapeHtml(s){return String(s).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]))}\n$('check').onclick=async()=>{try{const d=await api('/api/channels/check',{method:'POST'});$('channels').textContent=(subscriptionPassed=!!d.ok,d.ok?'Подписка подтверждена.':'Подпишись на все каналы и повтори проверку.')}catch(e){$('channels').textContent='Проверка пока недоступна.'}};\nfunction buildScene(){if(!window.THREE){$('tip').textContent='Не удалось загрузить 3D-движок';return}scene=new THREE.Scene();scene.background=new THREE.Color(0x101a26);scene.fog=new THREE.Fog(0x101a26,8,32);camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,100);camera.position.set(0,1.65,7);renderer=new THREE.WebGLRenderer({canvas:$('view'),antialias:false,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);scene.add(new THREE.HemisphereLight(0xcde8ff,0x4b3c29,2));const light=new THREE.DirectionalLight(0xffe4ad,2);light.position.set(3,8,4);scene.add(light);\nconst floor=new THREE.Mesh(new THREE.PlaneGeometry(28,28),new THREE.MeshStandardMaterial({color:0x75634e,roughness:.9}));floor.rotation.x=-Math.PI/2;floor.position.y=0;scene.add(floor);\nconst wallMat=new THREE.MeshStandardMaterial({color:0xe6d8bd,roughness:.9});function wall(x,y,z,w,h,d){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),wallMat);m.position.set(x,y,z);scene.add(m)}wall(0,2,-8,16,4,.35);wall(-8,2,0,.35,4,16);wall(8,2,0,.35,4,16);wall(0,2,8,16,4,.35);\nconst frameMat=new THREE.MeshStandardMaterial({color:0xb98a45,metalness:.5,roughness:.4});for(let i=0;i<5;i++){const frame=new THREE.Mesh(new THREE.BoxGeometry(1.5,1.2,.12),frameMat);frame.position.set(-5+i*2.5,2.1,-7.78);scene.add(frame);const art=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1),new THREE.MeshStandardMaterial({color:[0x7d9ca5,0xd4a36b,0x718f73,0x927a9d,0xb9a77d][i]}));art.position.set(-5+i*2.5,2.1,-7.7);scene.add(art)}\nconst bench=new THREE.Mesh(new THREE.BoxGeometry(2,.25,.7),new THREE.MeshStandardMaterial({color:0x65452c}));bench.position.set(0,.55,0);scene.add(bench);\nfunction animate(){raf=requestAnimationFrame(animate);renderer.render(scene,camera)}animate();addEventListener('resize',()=>{if(!camera)return;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)})}\n$('enter').onclick=()=>{if(!subscriptionPassed){$('channels').textContent='Сначала подпишись на обязательные каналы и нажми «Проверить подписку».';return}$('home').classList.add('hide');$('scene').classList.remove('hide');buildScene()};$('back').onclick=()=>{$('scene').classList.add('hide');$('home').classList.remove('hide');if(raf)cancelAnimationFrame(raf);renderer?.dispose();renderer=null};\n$('save').onclick=async()=>{if(!museum)return;try{await api('/api/museum',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:museum.name||'Мой музей',visibility:museum.visibility||'private',data:{prototype:'museumx-v1'}})});$('saveState').textContent='● сохранено'}catch(e){$('saveState').textContent='● не сохранено'}};\n$('addPhoto').onclick=()=>$('photo').click();$('photo').onchange=async e=>{const f=e.target.files?.[0];if(!f||!museum)return;const form=new FormData();form.append('file',f);form.append('museumId',museum.id);try{await api('/api/media',{method:'POST',body:form});$('saveState').textContent='Фото отправлено на проверку'}catch(err){$('saveState').textContent='Ошибка загрузки: '+err.message}};\n$('decor').onclick=()=>alert(lang==='ru'?'Магазин декораций будет подключён на игровом этапе.':'Decoration shop will be added in the game stage.');$('report').onclick=()=>alert(lang==='ru'?'Жалобы будут доступны после подключения модерации.':'Reports will be available after moderation is configured.');\nlet last=null;$('view').addEventListener('pointerdown',e=>{last=[e.clientX,e.clientY]});$('view').addEventListener('pointermove',e=>{if(!last||!camera)return;const dx=e.clientX-last[0];camera.rotation.y-=dx*.004;last=[e.clientX,e.clientY]});$('view').addEventListener('pointerup',()=>last=null);\nboot();\n})();\n</script></body></html>";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Telegram-Init-Data",
  "Cache-Control": "no-store"
};
const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{...cors,"Content-Type":"application/json; charset=utf-8"}});
const uid=()=>crypto.randomUUID();
async function sign(keyBytes,message){
 const key=await crypto.subtle.importKey("raw",keyBytes,{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 return new Uint8Array(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(message)));
}
const hex=b=>[...b].map(x=>x.toString(16).padStart(2,"0")).join("");
async function telegramUser(initData,token){
 if(!initData||!token)return null;
 const p=new URLSearchParams(initData),hash=p.get("hash"),auth=Number(p.get("auth_date"));
 if(!hash||!Number.isFinite(auth)||Math.abs(Date.now()/1000-auth)>86400)return null;
 p.delete("hash");
 const check=[...p.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>k+"="+v).join("\n");
 const secret=await sign(new TextEncoder().encode("WebAppData"),token);
 const actual=hex(await sign(secret,check));
 if(actual.length!==hash.length)return null;
 let diff=0;for(let i=0;i<actual.length;i++)diff|=actual.charCodeAt(i)^hash.charCodeAt(i);
 if(diff)return null;
 try{const u=JSON.parse(p.get("user")||"null");return u?.id?u:null}catch{return null}
}
async function auth(req,env){return telegramUser(req.headers.get("X-Telegram-Init-Data")||"",env.BOT_TOKEN)}
async function telegram(env,method,payload){
 if(!env.BOT_TOKEN)throw new Error("BOT_TOKEN_NOT_CONFIGURED");
 const r=await fetch("https://api.telegram.org/bot"+env.BOT_TOKEN+"/"+method,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
 const d=await r.json();if(!d.ok)throw new Error(d.description||"TELEGRAM_API_ERROR");return d.result;
}
async function ensureMuseum(env,u){
 const id=String(u.id);
 await env.DB.prepare("INSERT INTO users(telegram_id,username,first_name,language_code) VALUES(?,?,?,?) ON CONFLICT(telegram_id) DO UPDATE SET username=excluded.username,first_name=excluded.first_name,language_code=excluded.language_code,updated_at=CURRENT_TIMESTAMP")
 .bind(id,u.username||null,u.first_name||"",u.language_code||"ru").run();
 let m=await env.DB.prepare("SELECT * FROM museums WHERE owner_id=?").bind(id).first();
 if(!m){const mid=uid();await env.DB.prepare("INSERT INTO museums(id,owner_id) VALUES(?,?)").bind(mid,id).run();m=await env.DB.prepare("SELECT * FROM museums WHERE id=?").bind(mid).first()}
 return m;
}
function isAdmin(id,env){return (env.ADMIN_IDS||"").split(",").map(s=>s.trim()).filter(Boolean).includes(String(id))}
async function send(env,chat_id,text,extra={}){return telegram(env,"sendMessage",{chat_id,text,...extra})}
const PLAYER_COMMANDS=[
{command:"start",description:"Запустить музей"},{command:"app",description:"Открыть Mini App"},{command:"museum",description:"Мой музей"},{command:"friends",description:"Друзья и приглашения"},{command:"visit",description:"Посетить музей друга"},{command:"invite",description:"Моя ссылка-приглашение"},{command:"tasks",description:"Ежедневные задания"},{command:"stars",description:"Найти спрятанные звёзды"},{command:"streak",description:"Серия ежедневных входов"},{command:"leaderboard",description:"Рейтинг публичных музеев"},{command:"report",description:"Пожаловаться на контент"},{command:"privacy",description:"Правила и безопасность"},{command:"delete_me",description:"Удалить мои данные"},{command:"help",description:"Помощь и все команды"}];
const ADMIN_COMMANDS=[
{command:"admin",description:"Панель администратора"},{command:"menu",description:"Меню администратора"},{command:"channels",description:"Список каналов подписки"},{command:"channel_add",description:"Добавить канал по ссылке"},{command:"channel_edit",description:"Изменить ссылку канала"},{command:"channel_toggle",description:"Включить или выключить канал"},{command:"channel_del",description:"Удалить канал подписки"},{command:"reports",description:"Жалобы на проверку"},{command:"users",description:"Сводка пользователей"},{command:"cancel",description:"Отменить операцию"}];
async function setupBot(env){
 await env.DB.exec("CREATE TABLE IF NOT EXISTS pending_channel_links_v2 (owner_id TEXT NOT NULL, channel_id TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(owner_id,channel_id))");
 const webhookUrl=new URL("/telegram/webhook",env.MINI_APP_URL).toString();
 await telegram(env,"setWebhook",{url:webhookUrl,allowed_updates:["message","my_chat_member","callback_query"],drop_pending_updates:false});
 await telegram(env,"setMyCommands",{commands:PLAYER_COMMANDS});
 const admins=(env.ADMIN_IDS||"").split(",").map(x=>x.trim()).filter(Boolean);
 for(const adminId of admins)await telegram(env,"setMyCommands",{commands:ADMIN_COMMANDS,scope:{type:"chat",chat_id:Number(adminId)}});
 await telegram(env,"setChatMenuButton",{menu_button:{type:"web_app",text:"Музей",web_app:{url:env.MINI_APP_URL}}});
 return {webhookUrl,playerCommands:PLAYER_COMMANDS.length,adminCommands:ADMIN_COMMANDS.length};
}
async function webhook(req,env){
 const update=await req.json();
 if(update.callback_query){
  const q=update.callback_query,actor=String(q.from?.id||""),chat=q.message?.chat?.id;
  if(!isAdmin(actor,env)){await telegram(env,"answerCallbackQuery",{callback_query_id:q.id,text:"Нет доступа"});return reply({ok:true})}
  const key=q.data||"";
  if(key==="admin_channels"){const rows=await env.DB.prepare("SELECT id,title,invite_url,status,enabled FROM sponsor_channels WHERE owner_id=? ORDER BY created_at DESC").bind(actor).all();const out=(rows.results||[]).map(c=>c.title+" ["+c.status+"] "+(c.enabled?"ON":"OFF")+"\\n"+c.invite_url+"\\nКлюч: "+c.id).join("\\n\\n")||"Каналов пока нет.";await telegram(env,"sendMessage",{chat_id:chat,text:out+"\\n\\nДобавить: /channel_add ссылка | название"})}
  else if(key==="admin_reports"){const rows=await env.DB.prepare("SELECT id,target_type,target_id,reason FROM reports WHERE status='open' ORDER BY created_at DESC LIMIT 15").all();await telegram(env,"sendMessage",{chat_id:chat,text:(rows.results||[]).map(x=>x.id+" · "+x.target_type+" "+x.target_id+" · "+x.reason).join("\\n")||"Открытых жалоб нет."})}
  else if(key==="admin_users"){const rows=await env.DB.prepare("SELECT COUNT(*) AS n FROM users").first();await telegram(env,"sendMessage",{chat_id:chat,text:"Зарегистрировано пользователей: "+(rows?.n||0)})}
  else if(key==="admin_help"){await telegram(env,"sendMessage",{chat_id:chat,text:"Управление спонсорами по ссылкам:\\n/channel_add https://t.me/+... | Название\\n/channel_edit КЛЮЧ https://t.me/+...\\n/channel_toggle КЛЮЧ\\n/channel_del КЛЮЧ\\n\\nДобавь бота администратором в канал с правом просмотра участников."})}
  await telegram(env,"answerCallbackQuery",{callback_query_id:q.id});return reply({ok:true});
 }
 if(update.my_chat_member){
  const e=update.my_chat_member,actor=String(e.from?.id||""),status=e.new_chat_member?.status;
  if(actor&&(status==="administrator"||status==="member")){
   const p=await env.DB.prepare("SELECT channel_id FROM pending_channel_links_v2 WHERE owner_id=? ORDER BY created_at DESC LIMIT 1").bind(actor).first();
   if(p){await env.DB.prepare("UPDATE sponsor_channels SET chat_id=?,status='active',updated_at=CURRENT_TIMESTAMP WHERE id=? AND owner_id=?").bind(String(e.chat.id),p.channel_id,actor).run();await env.DB.prepare("DELETE FROM pending_channel_links_v2 WHERE owner_id=? AND channel_id=?").bind(actor,p.channel_id).run();await send(env,actor,"Канал подключён. Ссылка сохранена; проверка подписки включена.")}
  }return reply({ok:true});
 }
 const m=update.message;if(!m?.text)return reply({ok:true});
 const chat=m.chat.id,id=String(m.from.id),[rawCmd,...args]=m.text.trim().split(/\s+/),cmd=(rawCmd||"").split("@")[0],arg=args.join(" "),admin=isAdmin(id,env);
 if(cmd==="/start"){await send(env,chat,"Добро пожаловать в Музей друзей! Открой Mini App кнопкой меню бота.",{reply_markup:{inline_keyboard:[[{text:"Открыть музей",web_app:{url:env.MINI_APP_URL}}]]}})}
 else if(cmd==="/app"){await send(env,chat,"Нажми кнопку «Открыть музей» в меню бота.")}
 else if(cmd==="/help"){await send(env,chat,"Команды игрока: /start /app /museum /friends /visit /invite /tasks /stars /streak /leaderboard /report /privacy /delete_me /help\\nКоманды администратора доступны владельцу: /admin /menu /channels /channel_add /channel_edit /channel_toggle /channel_del /reports /users /cancel")}
 else if((cmd==="/admin"||cmd==="/menu")&&admin){await send(env,chat,"Панель администратора Museum X\\nВыбери раздел:",{reply_markup:{inline_keyboard:[[{text:"Каналы подписки",callback_data:"admin_channels"},{text:"Жалобы",callback_data:"admin_reports"}],[{text:"Пользователи",callback_data:"admin_users"},{text:"Инструкция",callback_data:"admin_help"}]]}})}
 else if(cmd==="/channels"&&admin){const q=await env.DB.prepare("SELECT id,title,invite_url,status,enabled FROM sponsor_channels WHERE owner_id=? ORDER BY created_at DESC").bind(id).all();await send(env,chat,(q.results||[]).map((c,i)=>(i+1)+". "+c.title+" ["+c.status+"] "+(c.enabled?"ON":"OFF")+"\n"+c.invite_url+"\nKey: "+c.id).join("\n\n")||"Каналов нет. Добавь: /channel_add https://t.me/+... | Название")}
 else if(cmd==="/channel_add"&&admin){const [url,title]=arg.split("|").map(s=>s?.trim());if(!/^https:\/\/(t\.me|telegram\.me)\//i.test(url||""))await send(env,chat,"Формат: /channel_add https://t.me/+invite | Название");else{const key=uid();await env.DB.prepare("INSERT INTO sponsor_channels(id,owner_id,title,invite_url,status) VALUES(?,?,?,?,'pending')").bind(key,id,title||"Канал подписки",url).run();await env.DB.prepare("INSERT OR REPLACE INTO pending_channel_links_v2(owner_id,channel_id) VALUES(?,?)").bind(id,key).run();await send(env,chat,"Ссылка сохранена. Добавь @museumx_bot администратором канала (с правом просмотра участников). После этого канал подключится автоматически.")}}
 else if(cmd==="/channel_edit"&&admin){const [key,url]=arg.split(/\s+/);if(!key||!/^https:\/\/(t\.me|telegram\.me)\//i.test(url||""))await send(env,chat,"Формат: /channel_edit КЛЮЧ https://t.me/+новая");else{await env.DB.prepare("UPDATE sponsor_channels SET invite_url=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND owner_id=?").bind(url,key,id).run();await send(env,chat,"Ссылка обновлена.")}}
 else if(cmd==="/channel_toggle"&&admin){const c=await env.DB.prepare("SELECT enabled FROM sponsor_channels WHERE id=? AND owner_id=?").bind(arg,id).first();if(!c)await send(env,chat,"Ключ не найден. См. /channels");else{const n=c.enabled?0:1;await env.DB.prepare("UPDATE sponsor_channels SET enabled=?,status=CASE WHEN ?=1 THEN 'active' ELSE 'disabled' END WHERE id=? AND owner_id=?").bind(n,n,arg,id).run();await send(env,chat,n?"Канал включён.":"Канал выключен.")}}
 else if(cmd==="/channel_del"&&admin){if(arg.toLowerCase()==="all"){await env.DB.prepare("DELETE FROM pending_channel_links_v2 WHERE owner_id=?").bind(id).run();await env.DB.prepare("DELETE FROM sponsor_channels WHERE owner_id=?").bind(id).run();await send(env,chat,"Все спонсорские каналы удалены. Обязательная подписка отключена.")}else{await env.DB.prepare("DELETE FROM sponsor_channels WHERE id=? AND owner_id=?").bind(arg,id).run();await send(env,chat,"Канал удалён из обязательных подписок.")}}
 else if(cmd==="/users"&&admin){const q=await env.DB.prepare("SELECT COUNT(*) AS n FROM users").first();await send(env,chat,"Зарегистрировано пользователей: "+(q?.n||0))}
 else if(cmd==="/reports"&&admin){const q=await env.DB.prepare("SELECT id,target_type,target_id,reason FROM reports WHERE status='open' ORDER BY created_at DESC LIMIT 15").all();await send(env,chat,(q.results||[]).map(x=>x.id+" · "+x.target_type+" "+x.target_id+" · "+x.reason).join("\n")||"Открытых жалоб нет.")}
 else if(cmd==="/museum"){await send(env,chat,"Твой музей открывается в Mini App: нажми кнопку меню бота.")}
 else if(["/friends","/tasks","/stars","/streak","/leaderboard"].includes(cmd)){await send(env,chat,"Эта игровая функция будет включена на следующем этапе.")}
 else if(cmd==="/cancel"){await send(env,chat,"Нет активной операции.")}
 else{await send(env,chat,"Неизвестная команда. Напиши /help.")}
 return reply({ok:true});
}
export default {
 async scheduled(event,env,ctx){
  try{
   await env.DB.exec("CREATE TABLE IF NOT EXISTS app_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)");
   await env.DB.prepare("INSERT OR REPLACE INTO app_settings(key,value) VALUES('telegram_setup_last_attempt',?)").bind(new Date().toISOString()).run();
   const done=await env.DB.prepare("SELECT value FROM app_settings WHERE key='telegram_setup_done'").first();
   if(!done){
    const result=await setupBot(env);
    await env.DB.prepare("INSERT OR REPLACE INTO app_settings(key,value) VALUES('telegram_setup_done',?)").bind(JSON.stringify(result)).run();
    await env.DB.prepare("DELETE FROM app_settings WHERE key='telegram_setup_error'").run();
   }
  }catch(e){
   console.error("Telegram setup failed",String(e));
   try{await env.DB.prepare("INSERT OR REPLACE INTO app_settings(key,value) VALUES('telegram_setup_error',?)").bind(String(e).slice(0,500)).run()}catch{}
  }
 },
 async fetch(req,env){
  const url=new URL(req.url);
  if(req.method==="OPTIONS")return new Response(null,{headers:cors});
  if(url.pathname==="/"||url.pathname==="/index.html"){if(env.ASSETS)return env.ASSETS.fetch(req);return new Response(APP_HTML,{headers:{...cors,"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}});}
  try{
   if(url.pathname==="/telegram/setup"&&req.method==="GET"){
    if(!env.SETUP_KEY||url.searchParams.get("key")!==env.SETUP_KEY)return reply({error:"UNAUTHORIZED"},401);
    const done=await env.DB.prepare("SELECT value FROM app_settings WHERE key='telegram_setup_done'").first();
    if(done)return reply({ok:true,alreadyConfigured:true});
    const result=await setupBot(env);
    await env.DB.prepare("INSERT OR REPLACE INTO app_settings(key,value) VALUES('telegram_setup_done',?)").bind(JSON.stringify(result)).run();
    return reply({ok:true,configured:true,commands:result.playerCommands,adminCommands:result.adminCommands});
   }
   if(url.pathname==="/health")return reply({ok:true,service:"museumx-api",stage:1,botConfigured:!!env.BOT_TOKEN});
   if(url.pathname==="/telegram/webhook"&&req.method==="POST")return webhook(req,env);
   if(url.pathname==="/api/auth/telegram"&&req.method==="GET"){
    const u=await auth(req,env);if(!u)return reply({error:"INVALID_TELEGRAM_INIT_DATA"},401);
    const museum=await ensureMuseum(env,u);return reply({user:{id:u.id,username:u.username||null,first_name:u.first_name||""},museum});
   }
   if(url.pathname==="/api/museum"&&(req.method==="GET"||req.method==="PUT")){
    const u=await auth(req,env);if(!u)return reply({error:"INVALID_TELEGRAM_INIT_DATA"},401);
    const m=await ensureMuseum(env,u);
    if(req.method==="GET")return reply({museum:m});
    const b=await req.json(),name=String(b.name||m.name).slice(0,80),visibility=b.visibility==="public"?"public":"private",data=JSON.stringify(b.data&&typeof b.data==="object"?b.data:{});
    await env.DB.prepare("UPDATE museums SET name=?,visibility=?,data_json=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND owner_id=?").bind(name,visibility,data,m.id,String(u.id)).run();
    return reply({ok:true});
   }
   if(url.pathname==="/api/channels"&&req.method==="GET"){
    const q=await env.DB.prepare("SELECT id,title,invite_url FROM sponsor_channels WHERE enabled=1 AND required=1 AND status='active' ORDER BY created_at").all();return reply({channels:q.results||[]});
   }
   if(url.pathname==="/api/channels/check"&&req.method==="POST"){
    const u=await auth(req,env);if(!u)return reply({error:"INVALID_TELEGRAM_INIT_DATA"},401);
    const q=await env.DB.prepare("SELECT id,title,invite_url,chat_id FROM sponsor_channels WHERE enabled=1 AND required=1 AND status='active'").all(),missing=[];
    for(const c of q.results||[]){if(!c.chat_id){missing.push({id:c.id,title:c.title,url:c.invite_url});continue}try{const x=await telegram(env,"getChatMember",{chat_id:c.chat_id,user_id:u.id});if(!["member","administrator","creator"].includes(x.status))missing.push({id:c.id,title:c.title,url:c.invite_url})}catch{missing.push({id:c.id,title:c.title,url:c.invite_url})}}
    return reply({ok:missing.length===0,missing});
   }
   if(url.pathname==="/api/media"&&req.method==="POST"){
    const u=await auth(req,env);if(!u)return reply({error:"INVALID_TELEGRAM_INIT_DATA"},401);
    const f=await req.formData(),file=f.get("file"),museumId=String(f.get("museumId")||"");
    if(!(file instanceof File)||!museumId)return reply({error:"FILE_AND_MUSEUM_REQUIRED"},400);
    if(!["image/jpeg","image/png","image/webp","video/mp4","video/webm"].includes(file.type))return reply({error:"UNSUPPORTED_MEDIA_TYPE"},415);
    if(file.size>10*1024*1024)return reply({error:"FILE_TOO_LARGE_MAX_10MB"},413);
    const m=await env.DB.prepare("SELECT id FROM museums WHERE id=? AND owner_id=?").bind(museumId,String(u.id)).first();if(!m)return reply({error:"MUSEUM_NOT_FOUND"},404);
    const id=uid(),ext=file.type.split("/")[1].replace("jpeg","jpg"),key=String(u.id)+"/"+id+"."+ext;
    await env.MEDIA.put(key,await file.arrayBuffer(),{httpMetadata:{contentType:file.type}});
    await env.DB.prepare("INSERT INTO media(id,owner_id,museum_id,object_key,media_type,moderation_status,metadata_json) VALUES(?,?,?,?,?,'pending',?)").bind(id,String(u.id),museumId,key,file.type.startsWith("video/")?"video":"image",JSON.stringify({size:file.size,mime:file.type})).run();
    return reply({ok:true,mediaId:id,moderationStatus:"pending"},201);
   }
   if(url.pathname.startsWith("/api/media/")&&req.method==="GET"){
    const id=url.pathname.split("/").pop(),row=await env.DB.prepare("SELECT * FROM media WHERE id=?").bind(id).first();if(!row)return reply({error:"MEDIA_NOT_FOUND"},404);
    if(row.moderation_status!=="approved"){const u=await auth(req,env);if(!u||String(u.id)!==row.owner_id)return reply({error:"MEDIA_NOT_AVAILABLE"},404)}
    const obj=await env.MEDIA.get(row.object_key);if(!obj)return reply({error:"MEDIA_NOT_FOUND"},404);const h=new Headers(cors);obj.writeHttpMetadata(h);h.set("Cache-Control","private, no-store");return new Response(obj.body,{headers:h});
   }
   if(url.pathname==="/api/reports"&&req.method==="POST"){
    const u=await auth(req,env);if(!u)return reply({error:"INVALID_TELEGRAM_INIT_DATA"},401);
    const b=await req.json(),type=String(b.targetType||""),target=String(b.targetId||""),reason=String(b.reason||"other").slice(0,200);
    if(!["media","museum"].includes(type)||!target)return reply({error:"INVALID_REPORT"},400);
    const id=uid();await env.DB.prepare("INSERT INTO reports(id,reporter_id,target_type,target_id,reason) VALUES(?,?,?,?,?)").bind(id,String(u.id),type,target,reason).run();
    if(type==="media")await env.DB.prepare("UPDATE media SET moderation_status='hidden' WHERE id=?").bind(target).run();
    if(type==="museum")await env.DB.prepare("UPDATE museums SET visibility='private' WHERE id=?").bind(target).run();
    return reply({ok:true,reportId:id});
   }
   if(env.ASSETS){return env.ASSETS.fetch(req)}
   return reply({error:"NOT_FOUND"},404);
  }catch(e){return reply({error:"INTERNAL_ERROR",detail:env.ENVIRONMENT==="development"?String(e):undefined},500)}
 }
};
// Trigger deployment after switching the repository to public; no runtime behavior changed.
