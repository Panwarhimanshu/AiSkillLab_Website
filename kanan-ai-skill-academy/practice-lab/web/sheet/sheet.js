// Runs ONLY inside the server's headless browser. Students see pixels and send input;
// the server reads evidence from this page, so a learner cannot submit a forged answer.
import {createUniver,LocaleType,mergeLocales} from '@univerjs/presets';
import {UniverSheetsCorePreset} from '@univerjs/preset-sheets-core';
import coreEN from '@univerjs/preset-sheets-core/locales/en-US';
import {UniverSheetsConditionalFormattingPreset} from '@univerjs/preset-sheets-conditional-formatting';
import cfEN from '@univerjs/preset-sheets-conditional-formatting/locales/en-US';
import {UniverSheetsSortPreset} from '@univerjs/preset-sheets-sort';
import sortEN from '@univerjs/preset-sheets-sort/locales/en-US';
import {UniverSheetsFilterPreset} from '@univerjs/preset-sheets-filter';
import filterEN from '@univerjs/preset-sheets-filter/locales/en-US';
import {UniverSheetsFindReplacePreset} from '@univerjs/preset-sheets-find-replace';
import findEN from '@univerjs/preset-sheets-find-replace/locales/en-US';
import '@univerjs/preset-sheets-core/lib/index.css';
import '@univerjs/preset-sheets-conditional-formatting/lib/index.css';
import '@univerjs/preset-sheets-sort/lib/index.css';
import '@univerjs/preset-sheets-filter/lib/index.css';
import '@univerjs/preset-sheets-find-replace/lib/index.css';
import './sheet.css';
import {chartLayer,colName} from './chart.js';

// Page-local clipboard: the headless browser must never touch the host's or another learner's.
let clip=[];
Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
 write:async items=>{clip=items},read:async()=>clip,
 writeText:async t=>{clip=[new ClipboardItem({'text/plain':new Blob([t],{type:'text/plain'})})]},
 readText:async()=>{for(const i of clip)if(i.types.includes('text/plain'))return (await i.getType('text/plain')).text();return ''}
}});
const $=id=>document.getElementById(id);
const notify=(type,data={})=>window.academyNotify?.({type,...data});
let SOURCE=[['']],LABELS=[],TITLE=''; // set by load(): the activity comes from the server
const SHEET='practice',ROWS=100,COLS=20,SCAN_ROWS=60,SCAN_COLS=15;
const cell=v=>typeof v==='number'?{v,t:2}:{v,t:1};
function blank(){
 const cellData={};const put=(r,c,x)=>{(cellData[r]??={})[c]=x};
 SOURCE.forEach((row,r)=>row.forEach((v,c)=>v!==''&&put(r,c,{...cell(v),...(r===0?{s:'head'}:{})})));
 LABELS.forEach(([r,c,v])=>put(r,c,{...cell(v),...(r===0?{s:'head'}:{})}));
 return {id:'academy',name:TITLE,appVersion:'1',locale:LocaleType.EN_US,styles:{head:{bl:1,bg:{rgb:'#e8f0fe'}}},sheetOrder:[SHEET],sheets:{[SHEET]:{id:SHEET,name:'Practice',rowCount:ROWS,columnCount:COLS,cellData,columnData:{0:{w:110},3:{w:150},4:{w:120}},defaultColumnWidth:90,defaultRowHeight:24}}};
}
const {univerAPI}=createUniver({locale:LocaleType.EN_US,locales:{[LocaleType.EN_US]:mergeLocales(coreEN,cfEN,sortEN,filterEN,findEN)},presets:[UniverSheetsCorePreset({container:'grid',ribbonType:'simple',footer:{sheetBar:false}}),UniverSheetsConditionalFormattingPreset(),UniverSheetsSortPreset(),UniverSheetsFilterPreset(),UniverSheetsFindReplacePreset()]});
const book=()=>univerAPI.getActiveWorkbook(),sheet=()=>book().getActiveSheet();
const selection=()=>sheet()?.getActiveRange()?.getA1Notation()??null;
let toastTimer;function toast(text){$('toast').textContent=text;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{$('toast').hidden=true},3500)}
const charts=chartLayer({host:$('charts'),editor:$('editor'),selection,read:(r1,c1,r2,c2)=>sheet().getRange(r1,c1,r2-r1+1,c2-c1+1).getRawValues(),onChange:kind=>changed(kind==='move'?null:'chart')});

// One notification per burst of mutations, after protected data has been checked.
let queued=null,loading=true;
// Compare cells before and after, so undo or formatting is never reported as typing.
let known={};const readCell=at=>{const r=sheet().getRange(at),v=r.getRawValues()[0][0];return {f:r.getFormula()||'',v:v??''}};
function remember(){known={};const r=sheet().getRange(0,0,SCAN_ROWS,SCAN_COLS),v=r.getRawValues(),f=r.getFormulas();v.forEach((row,y)=>row.forEach((x,c)=>{if((x!==null&&x!==undefined&&x!=='')||f[y]?.[c])known[colName(c)+(y+1)]={f:f[y]?.[c]||'',v:x??''}}))}
function describeEdits(list){
 const undoing=['Undo','Redo'].includes(said)&&Date.now()-saidAt<700;
 return list.map(e=>{if(e.kind!=='cell'||!e.at)return e;const old=known[e.at]??{f:'',v:''},now=readCell(e.at);known[e.at]=now;const same=old.f===now.f&&(now.f!==''||old.v===now.v);// The sheet also refreshes styles by itself; only count formatting the learner just asked for.
  if(same)return styled&&Date.now()-styled.at<1500?{kind:'style',at:e.at,name:styled.name}:null;return {kind:'cell',at:e.at,...(undoing?{}:{how:now.f?'formula':now.v===''?'cleared':'value'})}}).filter(Boolean);
}
function changed(kind,at){
 if(loading)return;
 if(!queued){queued=[];setTimeout(()=>{const list=queued;queued=null;const restored=protect(),edits=describeEdits(list);charts.draw();$('saved').textContent='Saved';notify('change',{edits:restored?[{kind:'source_restored'}]:edits})},30)}
 if(kind&&!queued.some(x=>x.kind===kind&&x.at===at)&&queued.length<5)queued.push({kind,at});
}
function protect(){
 const range=sheet().getRange(0,0,SOURCE.length,SOURCE[0].length),values=range.getRawValues(),formulas=range.getFormulas();
 if(SOURCE.every((row,r)=>row.every((v,c)=>(v===''?(values[r]?.[c]??'')==='':values[r]?.[c]===v)&&!formulas[r]?.[c])))return false;
 range.setValues(SOURCE.map(row=>row.map(v=>({...(v===''?{v:null,t:null}:cell(v)),f:null,si:null,p:null}))));
 toast('The practice data in A1:'+colName(SOURCE[0].length-1)+SOURCE.length+' is protected, so it was restored.');return true;
}
const BLOCKED=/^sheet\.command\.(insert|remove|delete)[a-z-]*(row|col|sheet|range)|^sheet\.command\.(move|hide)[a-z-]*(rows?|cols?)\b|^sheet\.command\.(copy-worksheet|copy-sheet)|protection/;
univerAPI.addEvent(univerAPI.Event.BeforeCommandExecute,e=>{if(!loading&&BLOCKED.test(e.id)){e.cancel=true;toast('That action is turned off in this practice sheet.')}});
univerAPI.addEvent(univerAPI.Event.CommandExecuted,({id,params})=>{
 if(id==='sheet.mutation.set-range-values'){const r=Object.keys(params?.cellValue??{})[0],c=r===undefined?undefined:Object.keys(params.cellValue[r]??{})[0],at=c===undefined?undefined:colName(+c)+(+r+1);changed('cell',at)}
 else if(id==='sheet.operation.set-selections'){const s=params?.selections?.at(-1)?.range;if(s&&!loading&&params.type!==1&&(s.startRow+','+s.startColumn)!==picked){picked=s.startRow+','+s.startColumn;notify('select',{cell:colName(s.startColumn)+(s.startRow+1)})}}
 else if(/^sheet\.mutation\.(add|set|delete|move)-conditional-rule$/.test(id))changed('format');
 else if(/^formula\.mutation\.set-formula-calculation-(result|notification)$/.test(id)||/^sheet\.mutation\./.test(id))changed(null);
});

// Name each command once, with how it was started. Menus report their own path.
const NAMES=[[/^univer\.command\.undo$/,'Undo'],[/^univer\.command\.redo$/,'Redo'],[/^univer\.command\.copy$/,'Copy'],[/^univer\.command\.cut$/,'Cut'],[/^univer\.command\.paste$|^sheet\.command\.paste-(value|format)/,'Paste'],[/set-range-bold$/,'Bold'],[/set-range-italic$/,'Italic'],[/set-range-underline$/,'Underline'],[/set-range-stroke$/,'Strikethrough'],[/set-range-text-color$/,'Text colour'],[/set-background-color$/,'Fill colour'],[/font-?size|font-(increase|decrease)$/,'Font size'],[/font-family$/,'Font'],[/text-align$/,'Alignment'],[/text-wrap$/,'Text wrapping'],[/text-rotation$/,'Text rotation'],[/border/,'Borders'],[/merge/,'Merge cells'],[/numfmt/,'Number format'],[/^sheet\.command\.sort-range/,'Sort'],[/^sheet\.command\..*filter/,'Filter'],[/format-painter$/,'Paint format'],[/clear-selection-(all|format|content)$/,'Clear'],[/conditional.*rule$/,null],[/^ui\.operation\.open-find-dialog$/,'Find']];
let via='toolbar',quietUntil=0,picked='',said='',saidAt=0,styled=null;const STYLED=/^(Bold|Italic|Underline|Strikethrough|Text (colour|wrapping|rotation)|Fill colour|Font|Font size|Alignment|Borders|Number format|Paint format)$/;
document.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey))return;via='shortcut';const k=e.key.toLowerCase();if(k==='z')act(via,e.shiftKey?'Redo':'Undo');else if(k==='y')act(via,'Redo')},true);document.addEventListener('pointerdown',e=>{via=e.target.closest?.('[role="menu"],[class*="context-menu"]')&&e.target.closest('[class*="context"]')?'context':'toolbar'},true);
function act(g,name){const now=Date.now();if(loading||(name===said&&now-saidAt<400))return;said=name;saidAt=now;notify('action',{g,name})}
univerAPI.addEvent(univerAPI.Event.CommandExecuted,({id})=>{if(/\.mutation\./.test(id))return;const n=NAMES.find(([re])=>re.test(id))?.[1];if(!n)return;if(STYLED.test(n))styled={name:n,at:Date.now()};if(Date.now()>=quietUntil)act(via,n)});
const run=(id,params)=>univerAPI.executeCommand(id,params);
const menus={
 Edit:[['Undo','Ctrl+Z',()=>univerAPI.undo()],['Redo','Ctrl+Y',()=>univerAPI.redo()],['Copy','Ctrl+C',()=>univerAPI.copy()],['Paste','Ctrl+V',()=>univerAPI.paste()]],
 Insert:[['Chart','',()=>charts.insert()]],
 Format:[['Bold','Ctrl+B',()=>run('sheet.command.set-range-bold')],['Italic','Ctrl+I',()=>run('sheet.command.set-range-italic')],['Conditional formatting','',()=>{charts.close();return run('sheet.operation.open.conditional.formatting.panel',{value:3})}]]
};
function closeMenus(){document.querySelectorAll('.menu.open').forEach(m=>{m.classList.remove('open');m.querySelector('.drop')?.remove()})}
for(const [name,items] of Object.entries(menus)){
 const m=document.createElement('div'),b=document.createElement('button');m.className='menu';b.textContent=name;m.append(b);$('menus').append(m);
 b.onmousedown=e=>e.preventDefault();
 b.onclick=()=>{const was=m.classList.contains('open');closeMenus();if(was)return;act('menu',name);m.classList.add('open');const d=document.createElement('div');d.className='drop';for(const [label,keys,fn] of items){const i=document.createElement('button');i.append(label,Object.assign(document.createElement('kbd'),{textContent:keys}));i.onmousedown=e=>e.preventDefault();i.onclick=()=>{closeMenus();act('menu',name+' > '+label);quietUntil=Date.now()+500;fn()};d.append(i)}m.append(d)};
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.menu'))closeMenus()},true);
let cursor='';document.addEventListener('mousemove',e=>{const c=getComputedStyle(e.target).cursor;if(c!==cursor){cursor=c;notify('cursor',{cursor:c})}},{passive:true});

const OPS={greaterThan:'NUMBER_GREATER',greaterThanOrEqual:'NUMBER_GREATER_THAN_EQ',lessThan:'NUMBER_LESS',lessThanOrEqual:'NUMBER_LESS_THAN_EQ',equal:'NUMBER_EQ',notEqual:'NUMBER_NOT_EQ',between:'NUMBER_BETWEEN',notBetween:'NUMBER_NOT_BETWEEN'};
const inField=()=>/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)&&!!document.activeElement.closest('#editor,[class*="sidebar"],[role="dialog"]');
window.academy={
 ready:false,
 load(state,activity){loading=true;if(activity){SOURCE=activity.data;LABELS=activity.cells??[];TITLE=activity.title}$('title').textContent=TITLE;const old=book();if(old)univerAPI.disposeUnit(old.getId());univerAPI.createWorkbook(state?.workbook??blank());charts.load(state?.charts);return new Promise(r=>setTimeout(()=>{remember();loading=false;charts.draw();r(true)},300))},
 async select(a1){if(!book().isCellEditing())sheet().getRange(a1).activate()},
 state:()=>({workbook:book().save(),charts:charts.state()}),
 evidence(spreadsheetId,sheetId){
  const range=sheet().getRange(0,0,SCAN_ROWS,SCAN_COLS),values=range.getRawValues(),formulas=range.getFormulas();
  const rowData=values.map((row,r)=>({values:row.map((v,c)=>{const f=formulas[r]?.[c];if((v===null||v===undefined||v==='')&&!f)return {};const val=typeof v==='number'?{numberValue:v}:{stringValue:String(v??'')};return {effectiveValue:val,userEnteredValue:f?{formulaValue:f}:val}})}));
  const conditionalFormats=sheet().getConditionalFormattingRules().map(({ranges,rule})=>({
   ranges:ranges.map(r=>({sheetId,startRowIndex:r.startRow,endRowIndex:r.endRow+1,startColumnIndex:r.startColumn,endColumnIndex:r.endColumn+1})),
   booleanRule:{condition:{type:rule.type==='highlightCell'&&rule.subType==='number'?OPS[rule.operator]??'OTHER':'OTHER',values:[rule.value??[]].flat().map(v=>({userEnteredValue:String(v)}))},format:rule.style?.bg?.rgb?{backgroundColor:{css:rule.style.bg.rgb}}:{}}}));
  return {spreadsheetId,sheets:[{properties:{sheetId,title:'Practice'},data:[{startRow:0,startColumn:0,rowData}],charts:charts.evidence(sheetId),conditionalFormats}]};
 },
 editing:()=>inField()||!!book().isCellEditing(),
 async copy(){if(inField()){const a=document.activeElement;return a.value.slice(a.selectionStart,a.selectionEnd)}via='shortcut';await univerAPI.copy();return navigator.clipboard.readText()},
 async paste(text){const mine=(await navigator.clipboard.readText()).replace(/\r/g,'').trimEnd();if(text&&text.replace(/\r/g,'').trimEnd()!==mine)await navigator.clipboard.writeText(text);via='shortcut';await univerAPI.paste()}
};
await window.academy.load(null,{title:'Practice sheet',data:[['']],cells:[]});window.academy.ready=true;
