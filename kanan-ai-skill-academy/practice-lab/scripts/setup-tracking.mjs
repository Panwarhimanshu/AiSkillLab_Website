// Installs SQL LRS (free, Apache-2.0, github.com/yetanalytics/lrsql) into tools/lrsql and writes local keys to .env.
import {createHash,randomBytes} from 'node:crypto';
import {createReadStream,createWriteStream,existsSync,mkdirSync,readFileSync,renameSync,rmSync,writeFileSync} from 'node:fs';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url)),tools=join(root,'tools'),target=join(tools,'lrsql'),zip=join(tools,'lrsql-0.9.11.zip');
const url='https://github.com/yetanalytics/lrsql/releases/download/v0.9.11/lrsql.zip',sha='338dcec6cefd63a364bb391571ebbc7377047994460eb5033837851e11500e94';
mkdirSync(tools,{recursive:true});
if(!existsSync(target)){
 if(!existsSync(zip)){console.log('Downloading SQL LRS (191 MB)…');const r=await fetch(url);if(!r.ok)throw Error('Download failed: HTTP '+r.status);await pipeline(Readable.fromWeb(r.body),createWriteStream(zip+'.part'));renameSync(zip+'.part',zip)}
 const h=createHash('sha256');await pipeline(createReadStream(zip),h);if(h.digest('hex')!==sha){rmSync(zip);throw Error('The download does not match the published checksum, so it was removed. Run this again.')}
 console.log('Checksum matches the published release.');const tmp=target+'.new';mkdirSync(tmp,{recursive:true});
 const tar=process.platform==='win32'?join(process.env.SystemRoot,'System32','tar.exe'):'unzip';
 const x=process.platform==='win32'?spawnSync(tar,['-xf',zip,'-C',tmp],{stdio:'inherit'}):spawnSync(tar,['-q',zip,'-d',tmp],{stdio:'inherit'});if(x.status!==0)throw Error('Could not unpack '+zip);
 // Antivirus may still be scanning the new files, which briefly blocks renaming.
 for(let i=0;;i++){try{renameSync(tmp,target);break}catch(e){if(i>=30||!['EPERM','EBUSY','EACCES'].includes(e.code))throw e;await new Promise(r=>setTimeout(r,2000))}}
}
const file=join(root,'.env');let env=existsSync(file)?readFileSync(file,'utf8'):'';
if(!/^XAPI_ENDPOINT=/m.test(env)){const s=()=>randomBytes(24).toString('hex');env=env.replace(/\n*$/,'\n')+`# Activity tracking (SQL LRS on this computer). Sign in at http://127.0.0.1:8090 with the LRS_ADMIN values.\nXAPI_ENDPOINT=http://127.0.0.1:8090/xapi\nXAPI_KEY=${s()}\nXAPI_SECRET=${s()}\nLRS_ADMIN_USER=academy\nLRS_ADMIN_PASSWORD=Aa1!${randomBytes(12).toString('hex')}\n`;writeFileSync(file,env)}
console.log('Ready. Start it with: npm run tracking');
