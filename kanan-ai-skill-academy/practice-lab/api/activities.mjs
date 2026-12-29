// Turns an instructor's form into checked, immutable activity content.
import {randomBytes} from 'node:crypto';
import {check} from './config.mjs';
import {CHARTS,CONDITIONS,FUNCTIONS,SCAN,parseA1} from './hints.mjs';
const str=(v,max)=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,max):'';
const number=v=>{if(typeof v==='number')return Number.isFinite(v)?v:null;const t=String(v??'').trim();return /^-?(\d+|\d{1,3}(,\d{2,3})+)(\.\d+)?$/.test(t)?Number(t.replace(/,/g,'')):null};
const calc={SUM:a=>a.reduce((x,y)=>x+y,0),AVERAGE:a=>a.reduce((x,y)=>x+y,0)/a.length,MAX:a=>Math.max(...a),MIN:a=>Math.min(...a),COUNT:a=>a.length,MEDIAN:a=>{const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2}};
export function buildActivity(input){
 const bad=(ok,message)=>check(ok,400,'INVALID_ACTIVITY',message);
 const title=str(input?.title,100);bad(title,'Give the activity a title.');
 const raw=Array.isArray(input.data)?input.data:[];bad(raw.length>=2&&raw.length<=50&&raw.every(Array.isArray),'Add practice data with a header row and 1 to 49 rows below it.');
 const width=Math.max(...raw.map(r=>r.length));bad(width>=1&&width<=10,'Practice data can have up to 10 columns.');
 const data=raw.map((row,r)=>Array.from({length:width},(_,c)=>{const v=row[c];if(r>0){const n=number(v);if(n!==null)return n}const t=str(String(v??''),200);bad(!/^[=+@]/.test(t),'Practice data cannot contain formulas.');return t}));
 bad(data[0].every(h=>h!==''),'Every column needs a header.');
 const list=Array.isArray(input.tasks)?input.tasks:[];bad(list.length>=1&&list.length<=12,'Add between 1 and 12 tasks.');
 const used=new Set(),prefix='T'+randomBytes(6).toString('hex').toUpperCase();
 const inData=r=>r&&r.r2<data.length&&r.c2<width,norm=v=>String(v??'').replace(/[\s$]/g,'').toUpperCase();
 const tasks=list.map((t,i)=>{
  const at=`Task ${i+1}: `,kind=t?.kind;let rule,target,text,type,name;
  if(kind==='formula'||kind==='value'){
   const cell=norm(t.cell),p=parseA1(cell);bad(p&&!cell.includes(':')&&p.r1<SCAN.rows&&p.c1<SCAN.cols,at+'choose one answer cell between A1 and O60.');
   bad(p.r1>=data.length||p.c1>=width,at+`${cell} is inside the practice data. Choose an empty cell.`);bad(!used.has(cell),at+`${cell} is already used by another task.`);used.add(cell);target=cell;
   if(kind==='formula'){
    const fn=norm(t.function),range=norm(t.range),r=range.includes(':')?parseA1(range):null;bad(Object.hasOwn(FUNCTIONS,fn),at+'choose a function.');bad(inData(r),at+'the range must be inside the practice data, such as B2:B5.');
    const nums=[];for(let y=r.r1;y<=r.r2;y++)for(let x=r.c1;x<=r.c2;x++)if(typeof data[y][x]==='number')nums.push(data[y][x]);bad(nums.length,at+'the range has no numbers.');
    rule={kind,cell,function:fn,range,expected:calc[fn](nums),values:r.c1===r.c2?String(data[0][r.c1]).toLowerCase().slice(0,40):'number'};type='Formula';name=`${fn} of ${range}`;text=`In ${cell}, use ${fn} on ${range}.`;
   }else{const n=number(t.expected),e=n??str(String(t.expected??''),100);bad(e!=='',at+'enter the correct answer.');rule={kind,cell,expected:e};type='Answer';name=`Answer in ${cell}`;text='';bad(str(t.instructions,500),at+'write the question.')}
  }else if(kind==='chart'){
   const range=norm(t.range),r=parseA1(range);bad(Object.hasOwn(CHARTS,t.chartType),at+'choose a chart type.');bad(inData(r)&&r.c2===r.c1+1&&r.r2>r.r1,at+'the chart range must be two columns of the practice data with headers, such as A1:B5.');
   rule={kind,chartType:t.chartType,range};target=range;type='Chart';name=`${CHARTS[t.chartType]} chart`.replace(/^./,x=>x.toUpperCase());text=`Select ${range} and insert a ${CHARTS[t.chartType]} chart. Use the first row as headers.`;
  }else{
   bad(kind==='conditional',at+'choose a task type.');const range=norm(t.range),r=parseA1(range),n=number(t.threshold);bad(Object.hasOwn(CONDITIONS,t.condition),at+'choose a condition.');bad(inData(r),at+'the range must be inside the practice data, such as B2:B5.');bad(n!==null,at+'enter the number to compare with.');
   rule={kind,range,condition:t.condition,threshold:n};target=range;type='Formatting';name=`Highlight ${range}`;text=`Add conditional formatting to ${range}: ${CONDITIONS[t.condition].toLowerCase()} ${n}, with any background colour.`;
  }
  return {id:`${prefix}_${String(i+1).padStart(2,'0')}`,title:str(t.title,80)||name,type,target,instructions:str(t.instructions,500)||text,hint:str(t.hint,300)||null,rule};
 });
 return {title,data,tasks};
}
