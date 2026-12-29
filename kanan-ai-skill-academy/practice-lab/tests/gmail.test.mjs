import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {fixtureDb,fixtureProvider,sampleConfig,authFixture,sampleToken,testTokenB,userA} from './fixture.mjs';
import {createServer} from '../api/server.mjs';
import {googleAdapter} from '../api/google.mjs';
import {typed,GMAIL_SCOPES} from '../api/gmail.mjs';
import {diagnose} from '../api/hints.mjs';
import {mail} from '../api/mail.mjs';
const enc=s=>Buffer.from(s).toString('base64url');
// A small Gmail stand-in that refuses anything except reading and inserting.
function fakeGmail(){
 const g={box:[],labels:[{id:'INBOX',name:'INBOX',type:'system'},{id:'L_old',name:'Private family',type:'user'}],calls:[],off:false,scopes:GMAIL_SCOPES.join(' '),n:0,queries:[]};
 g.add=(labels,h={},body='',thread)=>{const id='g'+ ++g.n;g.box.push({id,threadId:thread??'t'+g.n,labelIds:labels,internalDate:String(Date.now()+g.n),payload:{mimeType:'multipart/alternative',headers:Object.entries(h).map(([name,value])=>({name,value})),parts:[{mimeType:'text/plain',body:{data:enc(body)}}]}});return g.box.at(-1)};
 g.fetch=async(url,o={})=>{
  const u=new URL(url),p=u.pathname,method=o.method??'GET',ok=(b,s=200)=>new Response(JSON.stringify(b),{status:s});g.calls.push(method+' '+u.host+p.replace(/g\d+$/,':id'));
  if(u.host==='oauth2.googleapis.com')return ok(p==='/revoke'?{}:{refresh_token:'r-gmail',access_token:'a-gmail',scope:g.scopes});
  assert.equal(u.host,'gmail.googleapis.com');if(g.off)return ok({error:{status:'PERMISSION_DENIED',details:[{reason:'SERVICE_DISABLED'}]}},403);
  if(p.endsWith('/profile'))return ok({emailAddress:'Tester@Gmail.com'});if(p.endsWith('/labels'))return ok({labels:g.labels});
  if(p.endsWith('/messages')&&method==='POST'){const b=JSON.parse(o.body),raw=Buffer.from(b.raw,'base64url').toString(),h=n=>raw.match(new RegExp('^'+n+': (.*)$','mi'))?.[1].trim();const m=g.add(b.labelIds,{From:h('From'),To:h('To'),Subject:h('Subject')});m.raw=raw;return ok({id:m.id,threadId:m.threadId})}
  if(method!=='GET')throw Error('The lab must never change mail: '+method+' '+p);
  if(p.endsWith('/messages')){const q=u.searchParams.get('q');g.queries.push(q);return ok({messages:g.box.filter(m=>m.labelIds.includes('SENT')&&!m.private).map(({id,threadId})=>({id,threadId}))})}
  const m=g.box.find(x=>x.id===p.split('/').pop());assert.ok(!m?.private);return m?ok(u.searchParams.get('format')==='minimal'?{id:m.id,labelIds:m.labelIds}:m):ok({error:{}},404);
 };return g;
}
test('only the learner\'s own words count in a Gmail reply',()=>{
 assert.equal(typed('Thanks.\r\n\r\nOn Mon, 28 Dec 2026 at 17:00, Omar Haddad <omar@academy.example>\r\nwrote:\r\n\r\n> Can you attend?\r\n'),'Thanks.');assert.equal(typed('I will attend.'),'I will attend.');assert.equal(typed('See this\n\n---------- Forwarded message ---------\nFrom: x'),'See this');
});
test('feedback is about the newest email',()=>{const s=(id,to)=>({id,folder:'sent',to:[to],cc:[],subject:'',body:'',labels:[]});assert.match(diagnose(mail.tasks[2],{labels:[],messages:[s('s2','new@academy.example'),s('s1','old@academy.example'),...mail.data.messages]}).text,/new@/)});
test('Gmail test account: connect, add practice emails, check, hint, track, disconnect',async t=>{
 const cfg=sampleConfig({demo:false}),db=await fixtureDb(cfg.box,{connected:false}),g=fakeGmail(),google={...googleAdapter(cfg,g.fetch)},app=createServer({cfg,db,google,authenticate:authFixture}),{lab}=app;
 await new Promise(r=>app.server.listen(0,'127.0.0.1',r));cfg.api='http://127.0.0.1:'+app.server.address().port;t.after(async()=>{await app.close();await db.close()});
 const api=async(path,{body,token=sampleToken}={})=>{const r=await fetch(cfg.api+path,{method:body?'POST':'GET',headers:{authorization:'Bearer '+token,'idempotency-key':randomUUID(),...(body?{'content-type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});return {status:r.status,json:await r.json(),headers:r.headers}};
 const connect=async()=>{const s=await api('/v1/oauth/google/start',{body:{purpose:'gmail'}}),u=new URL(s.json.authorization_url);const r=await fetch(cfg.api+'/v1/oauth/google/callback?code=c&state='+u.searchParams.get('state'),{redirect:'manual',headers:{cookie:s.headers.get('set-cookie').split(';')[0]}});return [new URL(r.headers.get('location')).searchParams.get('gmail'),u]};
 const start=(mode='gmail',assignment_id='mail')=>api('/v1/labs/sheets-essentials-v1/sessions',{body:{mode,assignment_id}});
 assert.equal((await start()).json.error,'GMAIL_NOT_CONNECTED');assert.equal((await start('gmail',null)).json.error,'GMAIL_MAIL_ONLY');
 g.off=true;assert.equal((await connect())[0],'api_off');g.off=false;g.scopes=GMAIL_SCOPES[0];assert.equal((await connect())[0],'permission');g.scopes=GMAIL_SCOPES.join(' ');
 const [result,url]=await connect();assert.equal(result,'connected');assert.equal(url.searchParams.get('scope'),GMAIL_SCOPES.join(' '));assert.match(url.searchParams.get('prompt'),/select_account/);
 const me=(await api('/v1/me')).json;assert.equal(me.gmail_address,'tester@gmail.com');assert.equal(me.google_connected,false);assert.equal((await api('/v1/me',{token:testTokenB})).json.gmail_address,null);assert.ok(!/tester|r-gmail/i.test(JSON.stringify((await db.query('SELECT * FROM academy_lab_poc.gmail_connections')).rows)));
 g.add(['INBOX'],{Subject:'Private'}).private=true;
 const s=(await start()).json;assert.equal(s.status,'active',JSON.stringify(s));assert.match(s.launch_url,/^https:\/\/mail\.google\.com\/mail\/\?authuser=tester/);const seeded=g.box.filter(m=>m.raw);assert.equal(seeded.length,7);assert.ok(seeded.every(m=>/^To: tester@gmail.com$/m.test(m.raw.replace(/\r/g,''))));
 const m=subject=>seeded.find(x=>x.raw.includes('Subject: '+subject)),auto=app.automate({pollMs:0,stepMs:3600000}),view=async()=>{await auto.step();return (await api('/v1/sessions/'+s.id+'/coach')).json.coach},at=i=>v=>v.tasks[i];
 let v=await view();assert.ok(v.tasks.every(x=>x.status==='not_started'));assert.ok(g.queries[0].startsWith('in:sent after:'));assert.match(g.queries[0],/to:academy\.example/);
 m('Budget').labelIds.push('STARRED');const invite=m('Team meeting');g.add(['SENT'],{To:'Omar Haddad <omar@academy.example>',Subject:'Re: Team meeting on Thursday'},'Thanks\n\nOn Mon Omar <omar@academy.example> wrote:\n> Can you attend?',invite.threadId);
 v=await view();assert.equal(at(0)(v).status,'passed');assert.match(at(1)(v).feedback,/does not say that you will attend/);
 g.add(['SENT'],{To:'omar@academy.example',Subject:'Re: Team meeting on Thursday'},'I will attend.',invite.threadId);g.add(['SENT'],{To:'hr@academy.example',Subject:'Leave request'},'Day off please');
 v=await view();assert.equal(at(1)(v).status,'passed');assert.match(at(2)(v).feedback,/Nobody was copied/);
 g.add(['SENT'],{To:'<hr@academy.example>',Cc:'omar@academy.example',Subject:'Leave request'},'Day off please');g.labels.push({id:'L1',name:'Invoices',type:'user'});m('Your December').labelIds.push('L1');m('50 offers').labelIds=['UNREAD'];const phish=m('URGENT');phish.labelIds=['TRASH'];
 v=await view();for(const i of [2,3,4])assert.equal(at(i)(v).status,'passed',String(i));assert.match(at(5)(v).feedback,/now in Bin/);assert.ok(!JSON.stringify(v).includes('Private family'));
 phish.labelIds=['SPAM'];v=await view();assert.equal(v.complete,true);
 const log=(await api('/v1/sessions/'+s.id+'/timeline')).json.events.map(e=>e.text);for(const x of ['Changed a star','Sent a reply','Sent a new email','Changed labels','Archived an email','Reported spam'])assert.ok(log.includes(x),x);
 assert.ok(g.calls.every(c=>/^GET|^POST oauth2|^POST gmail\.googleapis\.com\/gmail\/v1\/users\/me\/messages$/.test(c)));
 await api('/v1/sessions/'+s.id+'/end',{body:{}});assert.equal((await api('/v1/sessions/'+s.id+'/resume',{body:{}})).json.status,'active');assert.equal(g.box.filter(x=>x.raw).length,7);
 assert.equal((await api('/v1/oauth/google/disconnect',{body:{purpose:'gmail'}})).json.provider_revoked,true);assert.equal((await api('/v1/sessions/'+s.id)).json.status,'ended');assert.equal((await api('/v1/me')).json.gmail_address,null);
});
