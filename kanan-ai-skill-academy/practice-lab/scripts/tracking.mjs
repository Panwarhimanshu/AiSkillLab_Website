// Runs SQL LRS on this computer only. Data stays in tools/lrsql.
import {spawn} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {parseEnv} from 'node:util';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url)),dir=join(root,'tools','lrsql'),win=process.platform==='win32',exe=join(dir,win?'runtimes/windows/bin/java.exe':'bin/run_sqlite.sh'); // lrsql.exe is a wrapper that needs a console window
if(!existsSync(exe)){console.error('Run this first: npm run tracking:setup');process.exit(1)}
const e=parseEnv(readFileSync(join(root,'.env'),'utf8')),u=new URL(e.XAPI_ENDPOINT);
const child=spawn(exe,win?['-Dfile.encoding=UTF-8','-Xmx384m','-server','-cp','lrsql.jar','lrsql.sqlite.main']:[],{cwd:dir,stdio:['ignore','inherit','inherit'],windowsHide:true,env:{...process.env,LRSQL_HTTP_HOST:'127.0.0.1',LRSQL_HTTP_PORT:u.port,LRSQL_SSL_PORT:'8453',LRSQL_DB_NAME:'academy.sqlite.db',LRSQL_API_KEY_DEFAULT:e.XAPI_KEY,LRSQL_API_SECRET_DEFAULT:e.XAPI_SECRET,LRSQL_ADMIN_USER_DEFAULT:e.LRS_ADMIN_USER,LRSQL_ADMIN_PASS_DEFAULT:e.LRS_ADMIN_PASSWORD,LRSQL_AUTHORITY_URL:u.origin,LRSQL_LOG_LEVEL:'WARN'}});
console.log('Activity records: '+u.origin+' (sign in with LRS_ADMIN_USER and LRS_ADMIN_PASSWORD from .env)');
child.on('error',x=>{console.error('Could not start SQL LRS:',x.message);process.exit(1)});child.on('exit',c=>process.exit(c??0));for(const s of ['SIGINT','SIGTERM'])process.on(s,()=>child.kill());
