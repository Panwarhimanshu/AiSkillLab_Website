// Deterministic checking and coaching for any task rule: explain the actual mistake, then escalate.
import {cellAt} from './sheets-validator.mjs';
import {tasks as builtinTasks} from './tasks.mjs';
import {mailCheck,mailLadder} from './mail.mjs';
export const SCAN={rows:60,cols:15};
export const FUNCTIONS={SUM:'adds numbers together',AVERAGE:'finds the mean',MAX:'finds the largest number',MIN:'finds the smallest number',COUNT:'counts the numbers',MEDIAN:'finds the middle value'};
export const CONDITIONS={NUMBER_GREATER:'Greater than',NUMBER_GREATER_THAN_EQ:'Greater than or equal to',NUMBER_LESS:'Less than',NUMBER_LESS_THAN_EQ:'Less than or equal to',NUMBER_EQ:'Equal to'};
export const CHARTS={BAR:'bar',COLUMN:'column',LINE:'line',PIE:'pie'};
const norm=v=>String(v??'').replace(/[\s$]/g,'').toUpperCase();
const name=(r,c)=>String.fromCharCode(65+c)+(r+1);
export function parseA1(text){
 const m=norm(text).match(/^([A-Z])(\d{1,3})(?::([A-Z])(\d{1,3}))?$/);if(!m||+m[2]<1)return null;
 const c1=m[1].charCodeAt(0)-65,r1=+m[2]-1,r={c1,r1,c2:m[3]?m[3].charCodeAt(0)-65:c1,r2:m[4]?+m[4]-1:r1};return r.c2<r.c1||r.r2<r.r1?null:r;
}
const box=r=>r&&{c1:r.startColumnIndex??0,r1:r.startRowIndex??0,c2:r.endColumnIndex-1,r2:r.endRowIndex-1};
const same=(a,b)=>!!a&&!!b&&['c1','r1','c2','r2'].every(k=>a[k]===b[k]);
const a1=r=>r?name(r.r1,r.c1)+(r.r1!==r.r2||r.c1!==r.c2?':'+name(r.r2,r.c2):''):'nothing';
const formula=c=>c?.userEnteredValue?.formulaValue;
const shown=c=>c?.effectiveValue?.numberValue??c?.effectiveValue?.stringValue;
const entered=c=>formula(c)??shown(c)??'';
const source=d=>{const s=d?.sourceRange?.sources??[];return s.length===1?box(s[0]):null};
const resolve=t=>typeof t==='string'?builtinTasks.find(x=>x.id===t):t;
const numeric=v=>typeof v==='number'?v:typeof v==='string'&&v.trim()!==''?Number(v.replace(/,/g,'')):NaN;
export const equalValue=(actual,expected)=>typeof expected==='number'?Math.abs(numeric(actual)-expected)<1e-6:String(actual??'').trim().toLowerCase()===String(expected).trim().toLowerCase();

export function dataUnchanged(data,sheet){return data.every((row,r)=>row.every((v,c)=>{const got=shown(cellAt(sheet,r,c));return v===''?got===undefined||got==='':got===v}));}

function formulaCheck(rule,sheet){
 const {r1,c1}=parseA1(rule.cell),c=cellAt(sheet,r1,c1),raw=entered(c),f=norm(formula(c)),sig=String(raw),fn=rule.function,want=parseA1(rule.range),goal=`=${fn}(${rule.range})`;
 const values=rule.values??'number',item=rule.item??'row',no=(code,text)=>({ok:false,sig,code,text});
 if(sig===''){
  for(let r=0;r<SCAN.rows;r++)for(let col=0;col<SCAN.cols;col++)if(norm(formula(cellAt(sheet,r,col)))===goal)return {ok:false,sig:'moved:'+name(r,col),code:'WRONG_CELL',text:`Right formula, wrong place: it is in ${name(r,col)}. Put it in ${rule.cell}.`};
  return no('NOT_STARTED',null);
 }
 const text=c.effectiveValue?.stringValue??'';
 if(text.startsWith('#CALC')||text==='Loading...')return {ok:false,sig:'',code:'CALCULATING',text:null};
 if(!f)return /^[A-Z]+\(.*\)?$/i.test(norm(raw))?no('NO_EQUALS','Start the formula with an equals sign, or Sheets treats it as text.'):no('HARDCODED','You typed the answer itself. Use a formula, so it updates when the data changes.');
 const m=f.match(/^=([A-Z]+)\((.*)\)$/);
 if(m&&m[1]===fn){
  if(m[2]===rule.range)return equalValue(c.effectiveValue?.numberValue,rule.expected)?{ok:true,sig,code:'OK',text:null}:no('RESULT','The formula is right, but its result is not. Check that the practice data has not changed.');
  const got=/:/.test(m[2])?parseA1(m[2]):null;
  if(!got)return no('NOT_A_RANGE',`Use one range with a colon, from the first ${values} value to the last.`);
  if(got.c1!==want.c1||got.c2!==want.c2)return no('WRONG_COLUMN',`${m[2]} is not the ${values} data. Look in ${want.c1===want.c2?'column '+name(0,want.c1).slice(0,1):'columns '+name(0,want.c1).slice(0,1)+' to '+name(0,want.c2).slice(0,1)}.`);
  if(got.r1>want.r1)return no('RANGE_START',`Your range starts at row ${got.r1+1}, so it skips the first ${item}. Start at ${name(want.r1,want.c1)}.`);
  if(got.r2<want.r2)return no('RANGE_END',`Your range stops at row ${got.r2+1}, so it misses the last ${item}. End at ${name(want.r2,want.c2)}.`);
  return no('RANGE_WIDE',`Your range includes extra cells. Select only the ${values} values, ${name(want.r1,want.c1)} to ${name(want.r2,want.c2)}.`);
 }
 if(text.startsWith('#NAME'))return no('FUNCTION_NAME',`Sheets does not recognise that function. Check the spelling of ${fn}.`);
 if(m&&FUNCTIONS[m[1]])return no('WRONG_FUNCTION',`${m[1]} does a different job. This task needs the function that ${FUNCTIONS[fn]}.`);
 if(text.startsWith('#'))return no('FORMULA_ERROR',`The formula returns ${text.slice(0,12)}. Check the brackets and the range.`);
 return no('OTHER_FORMULA',`This task practises ${fn}. Try it with one range instead.`);
}
function valueCheck(rule,sheet){
 const {r1,c1}=parseA1(rule.cell),c=cellAt(sheet,r1,c1),v=shown(c),sig=String(entered(c));
 if(sig==='')return {ok:false,sig,code:'NOT_STARTED',text:null};
 if(String(v).startsWith('#CALC')||v==='Loading...')return {ok:false,sig:'',code:'CALCULATING',text:null};
 if(equalValue(v,rule.expected))return {ok:true,sig,code:'OK',text:null};
 if(typeof rule.expected==='number'&&Number.isNaN(numeric(v)))return {ok:false,sig,code:'NOT_A_NUMBER',text:`The answer in ${rule.cell} should be a number, without words or units.`};
 return {ok:false,sig,code:'VALUE_WRONG',text:`The answer in ${rule.cell} is not right yet. Look at the practice data again.`};
}
function chartCheck(rule,sheet){
 const charts=sheet.charts??[],sig=charts.length?JSON.stringify(charts.map(c=>c.spec)):'',want=parseA1(rule.range),label=CHARTS[rule.chartType];
 const look=spec=>{
  const pie=spec?.pieChart,b=spec?.basicChart,no=(code,text)=>({ok:false,sig,code,text});
  if((!pie&&!b)||(pie&&rule.chartType!=='PIE'))return no('CHART_TYPE',`That is not a ${label} chart. Change the chart type.`);
  if(b&&((b.series??[]).length!==1||(b.domains??[]).length!==1))return no('CHART_SERIES',`The chart should show one series. Use only the two columns in ${rule.range}.`);
  const d=source(pie?pie.domain:b.domains[0].domain),s=source(pie?pie.series:b.series[0].series),starts=pie?[want.r1,want.r1+1]:[(b.headerCount??0)===1?want.r1:want.r1+1];
  if(d?.c1!==want.c1||d.c2!==want.c1||s?.c1!==want.c2||s.c2!==want.c2||d.r2!==want.r2||s.r2!==want.r2)return no('CHART_RANGE',`The chart does not cover the right data (labels ${a1(d)}, values ${a1(s)}). Set the data range to ${rule.range}.`);
  if(!starts.includes(d.r1)||d.r1!==s.r1)return no('CHART_HEADER',`Check the data range and the "Use row ${want.r1+1} as headers" box, so the header is not plotted as data.`);
  const type=pie?'PIE':b.chartType;
  if(type!==rule.chartType)return no('CHART_TYPE',`The data is right, but this is a ${String(type).toLowerCase()} chart. Choose ${rule.chartType==='BAR'?'the chart with horizontal bars':'the '+label+' chart'}.`);
  return {ok:true,sig,code:'OK',text:null};
 };
 if(!charts.length)return {ok:false,sig,code:'NOT_STARTED',text:null};
 const all=charts.map(c=>look(c.spec));return all.find(x=>x.ok)??all.at(-1);
}
function formatCheck(rule,sheet){
 const rules=sheet.conditionalFormats??[],sig=rules.length?JSON.stringify(rules):'',want=parseA1(rule.range),op=CONDITIONS[rule.condition],or=rule.condition.endsWith('_EQ');
 const look=r=>{
  const no=(code,text)=>({ok:false,sig,code,text}),c=r.booleanRule?.condition,vs=c?.values??[],v=vs[0]?.userEnteredValue,f=r.booleanRule?.format,got=box(r.ranges?.[0]);
  if((r.ranges??[]).length!==1||!same(got,want))return no('FORMAT_RANGE',`Your rule applies to ${a1(got)}. It should cover only ${rule.range}.`);
  if(c?.type!==rule.condition)return no('FORMAT_OPERATOR',!or&&c?.type===rule.condition+'_THAN_EQ'?`"${CONDITIONS[c.type]}" also matches ${rule.threshold} itself. Choose "${op}".`:`The rule should compare numbers. Choose "${op}".`);
  if(vs.length!==1||numeric(v)!==rule.threshold)return no('FORMAT_THRESHOLD',`Your rule compares with ${String(v).slice(0,15)}. The limit in this task is ${rule.threshold}.`);
  if((f?.backgroundColor??f?.backgroundColorStyle?.rgbColor??f?.backgroundColorStyle?.themeColor)==null)return no('FORMAT_FILL','The rule works, but it has no fill colour. Pick a background colour.');
  return {ok:true,sig,code:'OK',text:null};
 };
 if(!rules.length)return {ok:false,sig,code:'NOT_STARTED',text:null};
 const all=rules.map(look);return all.find(x=>x.ok)??all[0];
}
const CHECKS={formula:formulaCheck,value:valueCheck,chart:chartCheck,conditional:formatCheck};
// sig identifies what the learner did for this task; '' means not attempted yet.
export function diagnose(task,sheet){const {rule}=resolve(task);return rule.kind.startsWith('mail_')?mailCheck(rule,sheet):CHECKS[rule.kind](rule,sheet)}
const REASONS={formula:'FORMULA_AND_VALUE_OK',value:'VALUE_OK',chart:'CHART_OK',conditional:'CONDITIONAL_RULE_OK'};
export function gradeTask(task,d){
 const kind=resolve(task).rule.kind;
 if(kind.startsWith('mail_'))return {status:d.ok?'passed':'failed',score:d.ok?100:0,reason_code:d.ok?'MAIL_OK':'MAIL_NOT_YET',evidence:{kind,check:d.code}};
 const code=d.ok?(resolve(task).rule.chartType==='BAR'?'BAR_CHART_OK':REASONS[kind]):kind==='formula'?(['HARDCODED','NO_EQUALS'].includes(d.code)?'FORMULA_REQUIRED':d.code==='RESULT'?'VALUE_MISMATCH':'FORMULA_MISMATCH'):kind==='value'?'VALUE_WRONG':kind==='chart'?'CHART_WRONG':'CONDITIONAL_RULE_MISSING_OR_WRONG';
 return {status:d.ok?'passed':'failed',score:d.ok?100:0,reason_code:code,evidence:{kind,check:d.code}};
}
// Same three steps everywhere; only menu names differ between the built-in sheet and Google Sheets.
export function ladder(task,{google=false}={}){
 const t=resolve(task),r=t.rule;if(r.kind.startsWith('mail_'))return mailLadder(r,google);
 const own=t.hint&&!builtinTasks.includes(t)?t.hint:null;let steps;
 if(r.kind==='formula'){const [a,z]=r.range.split(':'),v=r.values??'number';steps=[`Click ${r.cell}. You need the function that ${FUNCTIONS[r.function]}.`,`Type =${r.function}( and then drag over the ${v} values in ${r.range}.`,`Step by step: click ${r.cell}, type =${r.function}( , drag from ${a} to ${z}, type ) and press Enter.`]}
 else if(r.kind==='value')steps=['Read the task again and find the rows of data it is about.',`Type only the answer in ${r.cell}, with no extra words.`,`Step by step: check each row of the practice data against the question, click ${r.cell}, type your answer and press Enter.`];
 else if(r.kind==='chart'){const [a,z]=r.range.split(':'),label=CHARTS[r.chartType];steps=['Select the data first, including the headers. Then look in the Insert menu.',`Select ${r.range} and choose Insert > Chart. A chart editor opens on the right.`,`Step by step: drag from ${a} to ${z}, choose Insert > Chart, then set Chart type to "${label[0].toUpperCase()+label.slice(1)} chart" and keep "Use row ${parseA1(a).r1+1} as headers" ticked.`]}
 else {const [a,z]=r.range.split(':'),op=CONDITIONS[r.condition];steps=[`Select only the cells ${r.range}. Then look in the Format menu.`,`Select ${r.range} and choose Format > Conditional formatting. The rule should compare numbers.`,`Step by step: drag from ${a} to ${z}, choose Format > Conditional formatting, ${google?`set "Format cells if" to "${op}"`:`change "Text" to "Number", choose "${op}"`}, enter ${r.threshold}${google?', pick a fill colour and click Done':' and click Submit'}.`]}
 return own?[own,...steps.slice(1)]:steps;
}
