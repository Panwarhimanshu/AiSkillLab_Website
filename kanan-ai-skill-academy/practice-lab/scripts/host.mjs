// Runs the lab and the records tool on this computer, independent of any terminal.
//   node scripts/host.mjs start | stop | status
import {spawn,spawnSync} from 'node:child_process';
import {existsSync,mkdirSync,openSync,readdirSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url)),logs=join(root,'logs'),LAB='http://127.0.0.1:5173/',RECORDS='http://127.0.0.1:8090/admin/index.html';
const self=join(root,'scripts','host.mjs'),jobs=[['keeper',self+'" keep'],['lab',join(root,'scripts','demo.mjs')],['records',join(root,'scripts','tracking.mjs')]];
const up=async url=>{try{return (await fetch(url,{signal:AbortSignal.timeout(3000)})).ok}catch{return false}};
const until=async(url,seconds)=>{for(let i=0;i<seconds;i++){if(await up(url))return true;await new Promise(r=>setTimeout(r,1000))}return false};
// Only processes started from this folder's own scripts are ever matched.
function running(){
 const r=spawnSync('powershell.exe',['-NoProfile','-Command',"Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | ForEach-Object { \"$($_.ProcessId)|$($_.CommandLine)\" }"],{encoding:'utf8',windowsHide:true});
 return (r.stdout||'').split(/\r?\n/).flatMap(l=>{const i=l.indexOf('|'),job=jobs.find(([,f])=>l.toLowerCase().replaceAll('"','').includes(f.toLowerCase().replaceAll('"','')));return job?[{pid:l.slice(0,i),name:job[0]}]:[]});
}
const newest=p=>statSync(p).isDirectory()?Math.max(0,...readdirSync(p).map(f=>newest(join(p,f)))):statSync(p).mtimeMs;
const command=process.argv[2]||'status';
if(command==='keep'){
 // Restarts the lab if it ends unexpectedly, more slowly each time, and says so in the log.
 let wait=2000;for(;;){const began=Date.now(),code=await new Promise(done=>{const c=spawn(process.execPath,[join(root,'scripts','demo.mjs')],{cwd:root,stdio:'inherit',windowsHide:true});c.on('exit',(x,s)=>done(x??s));c.on('error',()=>done('error'))});
  if(Date.now()-began>300000)wait=2000;console.log(new Date().toISOString()+' Lab ended ('+code+'). Restarting in '+wait/1000+'s');await new Promise(r=>setTimeout(r,wait));wait=Math.min(wait*2,60000)}
}else if(command==='start'){
 const built=join(root,'dist-local','index.html');
 if(!existsSync(built)||statSync(built).mtimeMs<Math.max(newest(join(root,'web')),newest(join(root,'vite.config.js')))){
  console.log('Preparing the site (about half a minute, only after changes)…');
  const r=spawnSync(process.execPath,[join(root,'node_modules/vite/bin/vite.js'),'build','--outDir','../dist-local','--logLevel','error'],{cwd:root,stdio:'inherit',env:{...process.env,VITE_SAMPLE_MODE:'true',VITE_API_URL:'http://127.0.0.1:4000',VITE_SAMPLE_TOKEN:'local-sample-token-ONLY'}});if(r.status!==0)process.exit(1);
 }
 mkdirSync(logs,{recursive:true});const now=new Set(running().map(x=>x.name));
 for(const [name,file] of jobs){
  if(name==='keeper')continue;
  if(now.has(name)||(name==='lab'&&now.has('keeper'))){console.log(name+': already running');continue}
  if(name==='records'&&!existsSync(join(root,'tools','lrsql'))){console.log('records: not installed (npm run tracking:setup)');continue}
  const out=openSync(join(logs,name+'.log'),'a');spawn(process.execPath,name==='lab'?[self,'keep']:[file],{cwd:root,detached:true,windowsHide:true,stdio:['ignore',out,out],env:{...process.env,LAB_BUILT:'1'}}).unref();
 }
 const lab=await until(LAB,45)&&await until('http://127.0.0.1:4000/health',10);console.log(lab?'Lab is running: '+LAB:'The lab did not start. See logs\\lab.log');
 if(existsSync(join(root,'tools','lrsql')))console.log(await until(RECORDS,45)?'Activity records are running: http://127.0.0.1:8090':'Records did not start. See logs\\records.log');
 if(lab&&process.argv.includes('--open'))spawn('explorer.exe',[LAB],{detached:true,stdio:'ignore'}).unref();
 process.exit(lab?0:1);
}else if(command==='stop'){
 const list=running();for(const x of list){spawnSync('taskkill',['/PID',x.pid,'/T','/F'],{windowsHide:true});console.log(x.name+': stopped')}if(!list.length)console.log('Nothing was running.');
}else console.log(`Lab: ${await up(LAB)?'running':'stopped'}\nRecords: ${await up(RECORDS)?'running':'stopped'}`);
