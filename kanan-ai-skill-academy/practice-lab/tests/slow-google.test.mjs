import test from 'node:test';
import assert from 'node:assert/strict';
import {googleAdapter} from '../api/google.mjs';
import {startAutomation} from '../api/automation.mjs';
import {sampleConfig} from './fixture.mjs';
test('a failed read is tried once more; a failed write is not repeated',async()=>{
 let n=0;const g=googleAdapter(sampleConfig(),async()=>{if(++n===1)throw Error('stall');return new Response('{"spreadsheetId":"x"}')});assert.equal((await g.snapshot('t','x')).spreadsheetId,'x');assert.equal(n,2);
 n=0;const w=googleAdapter(sampleConfig(),async()=>{n++;throw Error('stall')});await assert.rejects(w.create('t','session'),/GOOGLE_NETWORK/);assert.equal(n,1);
});
test('one stuck file does not stop the others from being checked',async()=>{
 const seen=[],row=id=>({id,user_id:'u',mode:'official',spreadsheet_id:id,sheet_id:1,activity:{tasks:[{id:'T',target:'E2',rule:{kind:'value',cell:'E2',expected:1}}],data:[]}}),none=async()=>{};let free;
 const lab={claim:async()=>({job_id:null}),sync:none,maintenance:none,googleSessions:async()=>[row('stuck'),row('fine')],gmailSessions:async()=>[],progress:async()=>[],track:none,googleProgress:none,recordCheck:none,googleSnapshot:async s=>{seen.push(s.id);if(s.id==='stuck')await new Promise(r=>free=r);return {spreadsheetId:s.id,sheets:[{properties:{sheetId:1},data:[]}]}}};
 const a=startAutomation({lab,pollMs:0,stepMs:3600000});for(let i=0;i<3;i++){await a.step({wait:false});await new Promise(r=>setTimeout(r,20))}a.stop();free();
 assert.equal(seen.filter(x=>x==='stuck').length,1);assert.equal(seen.filter(x=>x==='fine').length,3);
});
