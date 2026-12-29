import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createServer as http} from 'node:http';
import {fixtureDb,fixtureProvider,sampleConfig,authFixture,sampleToken,testTokenB,userA} from './fixture.mjs';
import {createServer} from '../api/server.mjs';
import {createCoach} from '../api/coach.mjs';
import {sheetChanges} from '../api/automation.mjs';
import {createExporter} from '../api/xapi.mjs';
import {diagnose,ladder} from '../api/hints.mjs';
import {mail} from '../api/mail.mjs';
const box=(edit=()=>{})=>{const s=structuredClone(mail.data);s.get=id=>s.messages.find(m=>m.id===id);s.sent=x=>s.messages.unshift({id:'s'+s.messages.length,folder:'sent',to:[],cc:[],subject:'',body:'',labels:[],starred:false,...x});edit(s);return s};
const T=n=>mail.tasks[n-1],hr={to:['hr@academy.example'],cc:['Omar@academy.example'],subject:'leave request',body:'May I have a day off on Monday?'};
test('mail checks name the actual mistake',()=>{
 for(const [n,edit,code] of [
  [1,undefined,'NOT_STARTED'],[1,s=>{s.get('m6').starred=true},'WRONG_MESSAGE'],[1,s=>{s.get('m2').starred=true},'OK'],
  [2,undefined,'NOT_STARTED'],[2,s=>s.sent({to:['omar@academy.example'],body:'I will attend'}),'NOT_A_REPLY'],[2,s=>s.sent({to:['omar@academy.example'],replyTo:'m1',body:'Thanks'}),'REPLY_TEXT'],[2,s=>s.sent({to:['x@y.example'],replyTo:'m1',body:'I will attend'}),'REPLY_TO'],[2,s=>s.sent({to:['a@b.example'],forwardOf:'m1'}),'FORWARDED'],[2,s=>s.sent({to:['omar@academy.example'],replyTo:'m1',body:'Yes, I will ATTEND.'}),'OK'],
  [3,undefined,'NOT_STARTED'],[3,s=>s.sent({...hr,to:['jobs@academy.example']}),'TO'],[3,s=>s.sent({...hr,cc:[]}),'CC'],[3,s=>s.sent({...hr,subject:''}),'SUBJECT'],[3,s=>s.sent({...hr,body:'Hello'}),'BODY'],[3,s=>s.sent({to:['omar@academy.example'],body:'hi'}),'NOT_STARTED'],[3,s=>s.sent(hr),'OK'],
  [4,undefined,'NOT_STARTED'],[4,s=>{s.labels.push('Bills')},'LABEL_NAME'],[4,s=>{s.labels.push('Invoices')},'NOT_APPLIED'],[4,s=>{s.labels.push('Invoices');s.get('m2').labels=['Invoices']},'WRONG_MESSAGE'],[4,s=>{s.labels.push('invoices');s.get('m4').labels=['invoices']},'OK'],
  [5,undefined,'NOT_STARTED'],[5,s=>{s.get('m5').folder='trash'},'WRONG_FOLDER'],[5,s=>{s.get('m6').folder='archive'},'WRONG_MESSAGE'],[5,s=>{s.get('m5').folder='archive'},'OK'],
  [6,s=>{s.get('m5').folder='spam'},'WRONG_MESSAGE'],[6,s=>{s.get('m3').folder='trash'},'WRONG_FOLDER'],[6,s=>{s.get('m3').folder='spam'},'OK']]){const d=diagnose(T(n),box(edit));assert.equal(d.code,code,`task ${n}`);assert.equal(!!d.text,!['OK','NOT_STARTED'].includes(code))}
 for(const t of mail.tasks)assert.equal(ladder(t).length,3);
});
test('Google Sheets edits are found by comparing reads, without contents',()=>{
 const s=(cells,extra={})=>({sheets:[{properties:{sheetId:1},data:[{rowData:[1,2,3].map(r=>({values:['A','B','C'].map(c=>cells[c+r]?{userEnteredValue:{stringValue:cells[c+r]}}:{})}))}],...extra}]});
 assert.deepEqual(sheetChanges(s({A1:'x'}),s({A1:'x'}),1),[]);const d=sheetChanges(s({A1:'x',B2:'secret'}),s({A1:'y',C3:'new'},{charts:[{spec:{a:1}}],conditionalFormats:[{}]}),1);
 assert.deepEqual(d.map(x=>x.cell??x.kind),['A1','B2','C3','chart','format']);assert.ok(!/secret|new/.test(JSON.stringify(d)));
});
test('mail session, activity log and xAPI export',async t=>{
 const got=[];let status=200;const lrs=http((q,r)=>{let b='';q.on('data',x=>b+=x).on('end',()=>{got.push({url:q.url,h:q.headers,body:JSON.parse(b)});r.writeHead(status);r.end('[]')})});await new Promise(r=>lrs.listen(0,'127.0.0.1',r));
 const cfg=sampleConfig({demo:false});cfg.xapi={endpoint:`http://127.0.0.1:${lrs.address().port}/xapi`,key:'k',secret:'s'};const db=await fixtureDb(cfg.box),app=createServer({cfg,db,google:fixtureProvider().adapter,authenticate:authFixture}),{lab}=app;
 await new Promise(r=>app.server.listen(0,'127.0.0.1',r));cfg.api='http://127.0.0.1:'+app.server.address().port;t.after(async()=>{await app.close();await db.close();lrs.close()});
 const api=async(path,{body,token=sampleToken}={})=>{const r=await fetch(cfg.api+path,{method:body?'POST':'GET',headers:{authorization:'Bearer '+token,'idempotency-key':randomUUID(),...(body?{'content-type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});return {status:r.status,json:await r.json()}};
 const start=mode=>api('/v1/labs/sheets-essentials-v1/sessions',{body:{mode,assignment_id:'mail'}});
 assert.equal((await start('official')).json.error,'MAIL_PRACTICE_ONLY');const s=(await start('interactive')).json;assert.equal(s.app,'mail');assert.equal(s.tasks.length,6);assert.ok(!('rule' in s.tasks[0]));
 let clock=0;const coach=createCoach({session:await lab.sheetSession(s.id),lab,now:()=>clock});
 await coach.feed({mail:box()});assert.equal(await coach.feed({mail:box(x=>{x.get('m2').starred=true})}),'EM_STAR_01');assert.equal(coach.view().focus,'EM_REPLY_02');
 await coach.feed({mail:box(x=>{x.get('m2').starred=true;x.sent({to:['omar@academy.example'],replyTo:'m1',body:'ok'})})});clock=7000;await coach.tick();assert.match(coach.view().tasks[1].feedback,/does not say that you will attend/);assert.equal(coach.view().tasks[1].hints.length,1);
 await lab.track(s.id,userA,'sheet_edit',{task:'EM_STAR_01',meta:{kind:'star'}});await lab.track(s.id,userA,'heartbeat',{ms:1000});
 const log=(await api('/v1/sessions/'+s.id+'/timeline')).json.events.map(e=>e.text);assert.ok(log.includes('Completed Star an important email'));assert.ok(log.includes('Changed a star'));assert.ok(log.some(x=>/Got hint 1 .*after a mistake/.test(x)));assert.equal((await api('/v1/sessions/'+s.id+'/timeline',{token:testTokenB})).status,404);
 const {exporter}=app.automate({stepMs:3600000});status=503;assert.equal(await exporter.step(0),0);assert.equal(exporter.state(),'waiting');assert.equal((await api('/v1/me')).json.tracking.state,'waiting');assert.equal((await api('/v1/me',{token:testTokenB})).json.tracking,null);
 status=200;const n=await exporter.step(1e6);assert.equal(n,log.length);assert.equal(exporter.state(),'connected');const {h,body,url}=got.at(-1);assert.equal(url,'/xapi/statements');assert.equal(h['x-experience-api-version'],'1.0.3');assert.deepEqual(body.map(x=>x.id),got[0].body.map(x=>x.id));
 const pass=body.find(x=>x.verb.id.endsWith('/passed'));assert.equal(pass.result.success,true);assert.equal(pass.actor.account.name,userA);assert.ok(!/@academy|@local/.test(JSON.stringify(body)));assert.equal(await exporter.step(2e6),0);
 assert.throws(()=>createExporter({lab,cfg:{...cfg,xapi:{endpoint:'http://example.com/xapi'}}}),/HTTPS/);
});
