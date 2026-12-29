// Hosts each learner's sheet in an isolated context of a headless browser and streams it to the lab.
import {WebSocketServer} from 'ws';
import {chromium} from 'playwright-core';
import {createCoach} from './coach.mjs';
import {ACTIONS,HOW,cleanAction} from './activity-log.mjs';
const VIEW={width:1100,height:640};
const KEYS=/^(Enter|Tab|Backspace|Delete|Escape|Home|End|PageUp|PageDown|Shift|Control|Alt|F2|F4|Arrow(Up|Down|Left|Right))$/;
const CTRL=/^([abiuzy]|Enter|Home|End|Backspace|Delete|Shift|Control|Arrow(Up|Down|Left|Right))$/i;
const num=(v,min,max)=>Number.isFinite(v)?Math.min(max,Math.max(min,v)):min;
export function createSheetHost({server,lab,cfg}){
 const options={url:cfg.origin+'/sheet/index.html',mailUrl:cfg.origin+'/mail/index.html',max:3,channel:'chrome',graceMs:120000,...cfg.sheet};
 const wss=new WebSocketServer({noServer:true,maxPayload:256*1024,perMessageDeflate:false});
 const live=new Map(),opening=new Map();let launching=null,browser=null,spare=null,closed=false;
 async function getBrowser(){
  if(browser?.isConnected())return browser;
  launching??=chromium.launch({headless:true,chromiumSandbox:true,...(options.executablePath?{executablePath:options.executablePath}:{channel:options.channel}),args:['--mute-audio','--disable-extensions']}).then(b=>{browser=b;b.on('disconnected',()=>{spare=null;for(const id of [...live.keys()])void drop(id,'The sheet restarted. Reconnecting…')});return b}).finally(()=>{launching=null});
  return launching;
 }
 async function newPage(url=options.url){
  const context=await (await getBrowser()).newContext({viewport:VIEW,acceptDownloads:false,serviceWorkers:'block',locale:'en-US'});
  try{
   const origin=new URL(url).origin;
   // The page can reach only its own static files: no internet, local network or API.
   await context.route('**/*',r=>{const u=new URL(r.request().url());return u.protocol==='data:'||u.protocol==='blob:'||(u.origin===origin&&r.request().method()==='GET')?r.continue():r.abort()});
   await context.routeWebSocket('**/*',()=>{});
   const page=await context.newPage(),entry={context,page,handler:()=>{}};
   context.on('page',p=>{if(p!==page)void p.close().catch(()=>{})});page.on('dialog',d=>void d.dismiss().catch(()=>{}));
   await page.exposeBinding('academyNotify',(_,m)=>entry.handler(m));
   await page.goto(url,{timeout:60000,waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.academy?.ready,null,{timeout:90000});return entry;
  }catch(e){await context.close().catch(()=>{});throw e}
 }
 const warm=()=>{if(!spare&&!closed)spare=newPage().catch(e=>{spare=null;if(!closed)console.error('Practice sheet not ready:',String(e.message).split('\n')[0]);return null});return spare};
 async function take(){const p=spare;spare=null;const entry=(p&&await p)||null;return entry&&!entry.page.isClosed()?entry:newPage()}
 async function open(session){
  const id=session.id;if(live.has(id))return live.get(id);if(opening.has(id))return opening.get(id);
  const p=(async()=>{
   const entry=session.activity.app==='mail'?await newPage(options.mailUrl):await take(),{page}=entry,s={id,user:session.user_id,entry,page,ws:null,edits:[],clicks:0,keys:0,cells:{},lastInput:0,lastBeat:Date.now(),streaming:false,leftAt:Date.now(),size:{...VIEW}};
   try{
    const saved=await lab.loadSheet(id);const {title,data,cells}=session.activity;await page.evaluate(([x,y])=>window.academy.load(x,y),[saved,{title,data,cells}]);
    s.cdp=await entry.context.newCDPSession(page);
    s.coach=createCoach({session,lab,onUpdate:v=>say(s,{type:'coach',coach:v})});
    s.cdp.on('Page.screencastFrame',f=>{
     const ack=()=>s.cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{});
     if(s.ws?.readyState===1)s.ws.send(Buffer.from(f.data,'base64'),{binary:true},()=>void ack());else void ack();
    });
    page.on('crash',()=>void drop(id,'The sheet restarted. Reconnecting…'));
    let timer;entry.handler=m=>{
     if(m?.type==='cursor')return say(s,{type:'cursor',cursor:String(m.cursor).slice(0,40)});
     if(m?.type==='action'){const a=cleanAction(m);if(a&&a.g!=='input'&&Date.now()-(s.actionAt??0)>80){s.actionAt=Date.now();void lab.track(id,s.user,'ui_action',{task:s.coach.focus,meta:a}).catch(()=>{})}return}
     if(m?.type==='select'){if(/^[A-Z]{1,2}\d{1,3}$/.test(m.cell??''))s.cells[m.cell]=(s.cells[m.cell]??0)+1;return}
     if(m?.type!=='change')return;
     for(const e of (m.edits??[]).slice(0,5))if(ACTIONS.has(e?.kind))s.edits.push({kind:e.kind,...(/^[A-Z]{1,2}\d{1,3}$/.test(e.at??'')?{cell:e.at}:{}),...(Object.hasOwn(HOW,e.how??'')?{how:e.how}:{}),...(e.kind==='style'&&cleanAction({g:'toolbar',name:e.name})?{name:e.name}:{})});
     clearTimeout(timer);timer=setTimeout(()=>void check(s).catch(()=>{}),200);
    };
    if(closed)throw Error('Closing');
    await check(s);live.set(id,s);const first=session.activity.tasks.find(t=>t.id===s.coach.focus);if(first)await page.evaluate(a=>window.academy.select(a),first.target).catch(()=>{});return s;
   }catch(e){await entry.context.close().catch(()=>{});throw e}
  })().finally(()=>opening.delete(id));
  opening.set(id,p);return p;
 }
 // Preparing a page is CPU-heavy, so only do it while nobody is working.
 let warmTimer;function warmSoon(){clearTimeout(warmTimer);warmTimer=setTimeout(()=>{if(!live.size&&!opening.size)void warm()},3000);warmTimer.unref?.()}
 // Evidence is read from the server's page; nothing here is supplied by the learner's browser.
 async function check(s){
  if(s.checking){s.again=true;return}s.checking=true;
  try{do{s.again=false;const row=await lab.sheetSession(s.id);if(!row)return drop(s.id,'This session has ended.');
   const edits=s.edits.splice(0),[evidence,state]=await s.page.evaluate(([a,b])=>[window.academy.evidence(a,b),window.academy.state()],[row.spreadsheet_id,row.sheet_id]);
   await lab.saveSheet(s.id,state);const task=await s.coach.feed(evidence)??s.coach.focus;
   for(const e of edits.slice(0,10))await lab.track(s.id,s.user,'sheet_edit',{task,meta:e});
  }while(s.again)}finally{s.checking=false}
 }
 async function counts(s){const a=cleanAction({g:'input',clicks:s.clicks,keys:s.keys,cells:s.cells});s.clicks=s.keys=0;s.cells={};if(a)await lab.track(s.id,s.user,'ui_action',{task:s.coach.focus,meta:a})}
 function say(s,m){if(s.ws?.readyState===1)s.ws.send(JSON.stringify(m))}
 async function stream(s){await s.cdp.send('Page.stopScreencast').catch(()=>{});if(s.ws)await s.cdp.send('Page.startScreencast',{format:'jpeg',quality:88,maxWidth:s.size.width,maxHeight:s.size.height,everyNthFrame:1})}
 function input(s,m){
  const quiet=p=>void p.catch(()=>{});
  if(m.t==='mouse'){
   const type={move:'mouseMoved',down:'mousePressed',up:'mouseReleased',wheel:'mouseWheel'}[m.k];if(!type)return;
   const button=['none','left','middle','right'].includes(m.b)?m.b:'none';
   if(m.k!=='move')s.lastInput=Date.now();if(m.k==='down')s.clicks++;
   return quiet(s.cdp.send('Input.dispatchMouseEvent',{type,x:num(m.x,0,s.size.width),y:num(m.y,0,s.size.height),button,buttons:num(m.bs,0,7)|0,clickCount:num(m.c,0,3)|0,modifiers:num(m.m,0,15)|0,...(m.k==='wheel'?{deltaX:num(m.dx,-2000,2000),deltaY:num(m.dy,-2000,2000)}:{})}));
  }
  if(m.t==='key'){
   const key=String(m.key??''),mods=num(m.m,0,15)|0,ctrl=(mods&6)!==0,printable=[...key].length===1;
   if(ctrl&&!(mods&1&&printable)?!CTRL.test(key):!printable&&!KEYS.test(key))return;
   if(m.k==='down'&&!/^(Shift|Control|Alt)$/.test(key))s.keys++;
   s.lastInput=Date.now();const text=m.k==='down'&&(!ctrl||mods&1)?(printable?key:key==='Enter'?'\r':undefined):undefined;
   return quiet(s.cdp.send('Input.dispatchKeyEvent',{type:m.k==='up'?'keyUp':text?'keyDown':'rawKeyDown',key,code:String(m.code??'').slice(0,20),windowsVirtualKeyCode:num(m.kc,0,255)|0,modifiers:mods,...(text?{text,unmodifiedText:text}:{})}));
  }
  if(m.t==='text'&&typeof m.text==='string'&&m.text.length<=2000){s.lastInput=Date.now();return quiet(s.cdp.send('Input.insertText',{text:m.text}))}
  if(m.t==='copy'){s.lastInput=Date.now();return quiet(s.page.evaluate(()=>window.academy.copy()).then(text=>say(s,{type:'clipboard',text:String(text??'').slice(0,20000)})))}
  if(m.t==='paste'&&typeof m.text==='string'&&m.text.length<=20000){s.lastInput=Date.now();return quiet(s.page.evaluate(()=>window.academy.editing()).then(e=>e?s.cdp.send('Input.insertText',{text:m.text}):s.page.evaluate(t=>window.academy.paste(t),m.text)))}
  if(m.t==='size'){const w=num(m.w,480,1920)|0,h=num(m.h,360,1200)|0;if(w===s.size.width&&h===s.size.height)return;s.size={width:w,height:h};return quiet(resize(s))}
 }
 // One resize or stream change at a time; overlapping them stalls the first picture for seconds.
 function resize(s){s.resizing=(s.resizing??Promise.resolve()).catch(()=>{}).then(async()=>{await s.cdp.send('Page.stopScreencast').catch(()=>{});await s.page.setViewportSize(s.size);say(s,{type:'size',...s.size});await stream(s)});return s.resizing}
 async function connect(ws,session){
  let s;const early=[];const queue=d=>{if(early.length<50)early.push(d)};ws.on('message',queue);ws.on('error',()=>{});
  try{s=await open(session)}catch{ws.close(1013,'Sheet unavailable');return}
  if(ws.readyState!==1)return;
  if(s.ws)s.ws.close(4001,'Opened in another tab');
  s.ws=ws;ws.off('message',queue);let count=0,windowAt=0;
  const receive=(data,binary)=>{if(binary)return ws.close(1003);const at=Date.now();if(at-windowAt>1000){windowAt=at;count=0}if(++count>400)return;let m;try{m=JSON.parse(data)}catch{return}if(m&&typeof m==='object')input(s,m)};
  ws.on('message',receive);
  ws.on('close',()=>{if(s.ws!==ws)return;s.ws=null;void counts(s).catch(()=>{});s.leftAt=Date.now();void stream(s).catch(()=>{});void lab.track(s.id,s.user,'viewer_disconnected').catch(()=>{})});
  say(s,{type:'coach',coach:s.coach.view()});for(const d of early)receive(d,false);
  await resize(s).catch(()=>ws.close(1011));void lab.track(s.id,s.user,'viewer_connected').catch(()=>{});
 }
 async function drop(id,reason='Closed'){
  const s=live.get(id);if(!s)return;live.delete(id);s.entry.handler=()=>{};await counts(s).catch(()=>{});
  s.ws?.close(4000,reason);await s.entry.context.close().catch(()=>{});if(!closed)warmSoon();
 }
 let beating=false;const timer=setInterval(async()=>{if(beating)return;beating=true;try{for(const s of [...live.values()]){
  const at=Date.now();
  if(at-(s.lastAccess??0)>3000){s.lastAccess=at;if(!await lab.sheetSession(s.id)){await drop(s.id,'This session has ended.');continue}}
  if(!s.ws){if(at-s.leftAt>options.graceMs)await drop(s.id);continue}
  await s.coach.tick();
  if(at-s.lastBeat>=15000){await counts(s);const ms=Math.min(15000,at-s.lastBeat);s.lastBeat=at;if(at-s.lastInput<=30000)await lab.track(s.id,s.user,'heartbeat',{task:s.coach.focus,ms})}
 }}catch(e){console.error('Practice sheet monitor:',e.code||e.name)}finally{beating=false}},1000);timer.unref?.();
 const deny=(socket,code)=>{if(!socket.destroyed)socket.end('HTTP/1.1 '+code+' Denied\r\nConnection: close\r\nContent-Length: 0\r\n\r\n')};
 const upgrade=async(req,socket,head)=>{
  const u=new URL(req.url,'http://x'),match=u.pathname.match(/^\/sheet\/([0-9a-f-]{36})$/i);if(!match)return;
  socket.on('error',()=>{});if(req.headers.origin!==cfg.origin)return deny(socket,403);
  try{const session=await lab.consumeSheetTicket(match[1],u.searchParams.get('ticket'));if(!session||socket.destroyed)return deny(socket,403);wss.handleUpgrade(req,socket,head,ws=>void connect(ws,session).catch(()=>ws.close(1011)))}catch{deny(socket,503)}
 };
 server.on('upgrade',upgrade);
 return {warm,full:()=>live.size+opening.size>=options.max,coach:id=>live.get(id)?.coach,drop,
  // Opening a task also selects its cells in the sheet.
  async select(id,task){const s=live.get(id),t=s&&(await lab.sheetSession(id))?.activity.tasks.find(t=>t.id===task);if(t)await s.page.evaluate(a=>window.academy.select(a),t.target).catch(()=>{})},
  async close(){closed=true;clearInterval(timer);clearTimeout(warmTimer);server.off('upgrade',upgrade);for(const id of [...live.keys()])await drop(id,'Server stopped');wss.close();await launching?.catch(()=>{});await browser?.close().catch(()=>{})}};
}
