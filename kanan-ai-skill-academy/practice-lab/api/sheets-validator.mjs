// Pure deterministic assessment; official API responses are passed in by Node.
// Never execute formulas or accept a score from the browser/n8n.
const baseRows=[['Product','Revenue'],['Laptop',50000],['Mouse',12500],['Keyboard',22500],['Monitor',40000]];
const tasks={
 GS_SUM_01:{row:1,fn:'SUM',expected:125000},
 GS_AVG_02:{row:2,fn:'AVERAGE',expected:31250},
 GS_MAX_03:{row:3,fn:'MAX',expected:50000}
};
export const fieldMask='spreadsheetId,sheets(properties(sheetId,title),data(startRow,startColumn,rowData(values(userEnteredValue,effectiveValue))),charts(chartId,spec),conditionalFormats)';
export function cellAt(sheet,row,col){
 for(const block of sheet.data??[]){
   const r=row-(block.startRow??0),c=col-(block.startColumn??0);
   if(r>=0&&c>=0&&block.rowData?.[r]?.values?.[c]) return block.rowData[r].values[c];
 }
 return {};
}
const value=c=>c.effectiveValue?.numberValue??c.effectiveValue?.stringValue;
const norm=v=>String(v??'').replace(/[\s$]/g,'').toUpperCase();
const result=(ok,code,evidence)=>({status:ok?'passed':'failed',score:ok?100:0,reason_code:code,evidence});
const review=(code,evidence={})=>({status:'review',score:null,reason_code:code,evidence});
function exactRange(r,sheetId,sr,er,sc,ec){
 return r&&r.sheetId===sheetId&&(r.startRowIndex??0)===sr&&r.endRowIndex===er&&(r.startColumnIndex??0)===sc&&r.endColumnIndex===ec;
}
function sourceMatches(data,sheetId,sr,er,sc,ec){
 const xs=data?.sourceRange?.sources??[];
 return xs.length===1&&exactRange(xs[0],sheetId,sr,er,sc,ec);
}
export function gradeSheets({taskId,spreadsheetId,sheetId,snapshot}){
 if(snapshot?.spreadsheetId!==spreadsheetId) return review('RESOURCE_MISMATCH');
 const s=snapshot?.sheets?.find(x=>x.properties?.sheetId===sheetId);
 if(!s) return review('ASSIGNED_SHEET_MISSING');
 if(!Array.isArray(s.data))return review('GRID_EVIDENCE_MISSING');
 const unchanged=baseRows.every((row,r)=>row.every((v,c)=>value(cellAt(s,r,c))===v));
 if(!unchanged)return review('SOURCE_DATA_CHANGED');
 if(tasks[taskId]){
  const t=tasks[taskId],c=cellAt(s,t.row,4),f=c.userEnteredValue?.formulaValue,
    effective=c.effectiveValue?.numberValue;
  const formulaOk=norm(f)==='='+t.fn+'(B2:B5)',numberOk=typeof effective==='number'&&Math.abs(effective-t.expected)<1e-9;
  // Evidence contains only rubric comparison booleans and system-owned expected value,
  // not arbitrary student formulas or raw sheet data.
  return result(formulaOk&&numberOk,!f?'FORMULA_REQUIRED':!formulaOk?'FORMULA_MISMATCH':!numberOk?'VALUE_MISMATCH':'FORMULA_AND_VALUE_OK',{formula_ok:formulaOk,value_ok:numberOk,expected:t.expected});
 }
 if(taskId==='GS_CHART_04'){
  const ok=(s.charts??[]).some(c=>{
   const b=c.spec?.basicChart;if(!b||b.chartType!=='BAR')return false;
   // Accept separate header-free ranges or header-inclusive ranges with one header.
   const header=b.headerCount??0;
   const domains=b.domains??[],series=b.series??[];
   if(domains.length!==1||series.length!==1)return false;
   const start=header===1?0:1;
   return (header===0||header===1)&&sourceMatches(domains[0].domain,sheetId,start,5,0,1)&&sourceMatches(series[0].series,sheetId,start,5,1,2);
  });
  return result(ok,ok?'BAR_CHART_OK':'BAR_CHART_MISSING_OR_RANGE',{matching_bar_chart:ok});
 }
 if(taskId==='GS_FORMAT_05'){
  const ok=(s.conditionalFormats??[]).some(r=>{
   const b=r.booleanRule,c=b?.condition,vs=c?.values??[];
   const threshold=vs[0]?.userEnteredValue;
   const range=(r.ranges??[]);const bg=b?.format?.backgroundColor??b?.format?.backgroundColorStyle?.rgbColor??b?.format?.backgroundColorStyle?.themeColor;
   return range.length===1&&exactRange(range[0],sheetId,1,5,1,2)&&c?.type==='NUMBER_GREATER'&&vs.length===1&&typeof threshold==='string'&&threshold.trim()!==''&&Number(threshold)===30000&&bg!=null;
  });
  return result(ok,ok?'CONDITIONAL_RULE_OK':'CONDITIONAL_RULE_MISSING_OR_WRONG',{matching_rule:ok});
 }
 return review('TASK_NOT_SUPPORTED');
}
