import {spawn} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {parseEnv} from 'node:util';
import {fileURLToPath} from 'node:url';
import {cryptoBox} from '../api/config.mjs';
import {googleAdapter} from '../api/google.mjs';
import {createServer} from '../api/server.mjs';
import {sampleConfig,fixtureDb,fixtureProvider,authFixture,sampleToken,userA} from '../tests/fixture.mjs';
// A separate, explicitly labeled loopback-only sandbox. No Google/Supabase credentials, no live services.
const apiPort=Number(process.env.DEMO_API_PORT||4000),webPort=Number(process.env.DEMO_WEB_PORT||5173);
// Real Google Sheets works in the demo once .env holds a Google OAuth client.
let env={};try{env=parseEnv(await readFile(new URL('../.env',import.meta.url),'utf8'))}catch{}
const real=[env.GOOGLE_CLIENT_ID,env.GOOGLE_CLIENT_SECRET].every(v=>v&&!/REPLACE/.test(v));
// Saved in .demo-data (delete that folder to start over). DEMO_DATA=memory keeps nothing.
const saved=process.env.DEMO_DATA!=='memory'&&/^[0-9a-f]{64}$/i.test(env.TOKEN_KEY_HEX||''),dataDir=process.env.DEMO_DATA_DIR||fileURLToPath(new URL('../.demo-data',import.meta.url));
const cfg={...sampleConfig({api:'http://127.0.0.1:'+apiPort,origin:'http://127.0.0.1:'+webPort}),port:apiPort,...(saved?{box:cryptoBox(env.TOKEN_KEY_HEX)}:{}),...(process.env.DEMO_DATA!=='memory'&&env.XAPI_ENDPOINT?{xapi:{endpoint:env.XAPI_ENDPOINT,key:env.XAPI_KEY,secret:env.XAPI_SECRET}}:{}),googleReady:real,...(real?{clientId:env.GOOGLE_CLIENT_ID,clientSecret:env.GOOGLE_CLIENT_SECRET}:{})},db=await fixtureDb(cfg.box,{connected:false,...(saved?{dataDir}:{})}),provider=fixtureProvider();
const app=createServer({cfg,db,google:real?googleAdapter(cfg):provider.adapter,authenticate:authFixture});
await new Promise((resolve,reject)=>{app.server.once('error',reject);app.server.listen(cfg.port,'127.0.0.1',resolve)});
app.automate();setTimeout(()=>void app.sheets.warm(),3000);
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js',...(process.env.LAB_BUILT?['preview','--outDir','../dist-local']:[]),'--host','127.0.0.1','--port',String(webPort),'--strictPort'],{stdio:'inherit',env:{...process.env,VITE_SAMPLE_MODE:'true',VITE_API_URL:cfg.api,VITE_SAMPLE_TOKEN:sampleToken}});
console.log('LOCAL SAMPLE MODE: '+cfg.origin+' — embedded PostgreSQL + interactive sheet in headless Chrome, checked automatically. Real Google Sheets: '+(real?'ready':'not set up (docs/GOOGLE_SHEETS_SETUP.md)'));
let closing=false;async function stop(code=0){if(closing)return;closing=true;vite.kill();await app.close();await db.close();process.exit(code);}
const note=m=>console.log(new Date().toISOString()+' '+m);
for(const sig of ['SIGINT','SIGTERM','SIGHUP'])process.on(sig,()=>{note('Stopping: '+sig);void stop()});vite.on('exit',(code,sig)=>{if(!closing)note('Stopping: the web server ended (code '+code+', signal '+sig+')');void stop(closing?0:1)});
process.on('exit',c=>note('Lab ended with code '+c));
