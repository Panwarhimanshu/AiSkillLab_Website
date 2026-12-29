import test from 'node:test';
import assert from 'node:assert/strict';
import {gradeSheets,fieldMask} from './sheets-validator.mjs';
const id='demo-sheet-id',sid=123;
const range=(a,b,c,d)=>({sheetId:sid,startRowIndex:a,endRowIndex:b,startColumnIndex:c,endColumnIndex:d});
const number=n=>({userEnteredValue:{numberValue:n},effectiveValue:{numberValue:n}});
const str=s=>({userEnteredValue:{stringValue:s},effectiveValue:{stringValue:s}});
const f=(formulaValue,effective)=>({userEnteredValue:{formulaValue},effectiveValue:{numberValue:effective}});
const snapshot=()=>({spreadsheetId:id,sheets:[{properties:{sheetId:sid,title:'Practice'},data:[{startRow:0,startColumn:0,rowData:[
{values:[str('Product'),str('Revenue')]},{values:[str('Laptop'),number(50000),{},{},f('=SUM(B2:B5)',125000)]},
{values:[str('Mouse'),number(12500),{},{},f('=average($B$2:$B$5)',31250)]},{values:[str('Keyboard'),number(22500),{},{},f('=MAX(B2:B5)',50000)]},
{values:[str('Monitor'),number(40000)]}]}],charts:[{chartId:1,spec:{basicChart:{chartType:'BAR',headerCount:0,domains:[{domain:{sourceRange:{sources:[range(1,5,0,1)]}}}],series:[{series:{sourceRange:{sources:[range(1,5,1,2)]}}}]}}}],conditionalFormats:[{ranges:[range(1,5,1,2)],booleanRule:{condition:{type:'NUMBER_GREATER',values:[{userEnteredValue:'30000'}]},format:{backgroundColor:{green:1}}}}]}]});
const grade=(taskId,s=snapshot())=>gradeSheets({taskId,spreadsheetId:id,sheetId:sid,snapshot:s});
for (const t of ['GS_SUM_01','GS_AVG_02','GS_MAX_03','GS_CHART_04','GS_FORMAT_05']) test(t+' passes valid evidence',()=>assert.equal(grade(t).status,'passed'));
test('hardcode fails even when number matches',()=>{const s=snapshot();s.sheets[0].data[0].rowData[1].values[4]=number(125000);assert.equal(grade('GS_SUM_01',s).reason_code,'FORMULA_REQUIRED')});
test('wrong formula cannot pass with expected value',()=>{const s=snapshot();s.sheets[0].data[0].rowData[1].values[4]=f('=MAX(B2:B5)',125000);assert.equal(grade('GS_SUM_01',s).status,'failed')});
test('wrong computed result fails',()=>{const s=snapshot();s.sheets[0].data[0].rowData[1].values[4]=f('=SUM(B2:B5)',1);assert.equal(grade('GS_SUM_01',s).reason_code,'VALUE_MISMATCH')});
test('changed input data requires review',()=>{const s=snapshot();s.sheets[0].data[0].rowData[2].values[1]=number(3);assert.equal(grade('GS_SUM_01',s).status,'review')});
test('resource mismatch requires review',()=>{const s=snapshot();s.spreadsheetId='other';assert.equal(grade('GS_SUM_01',s).reason_code,'RESOURCE_MISMATCH')});
test('missing sheet or grid requires review',()=>{const s=snapshot();delete s.sheets[0].data;assert.equal(grade('GS_SUM_01',s).reason_code,'GRID_EVIDENCE_MISSING')});
test('wrong chart fails',()=>{const s=snapshot();s.sheets[0].charts[0].spec.basicChart.chartType='COLUMN';assert.equal(grade('GS_CHART_04',s).status,'failed')});
test('header-inclusive bar chart passes when headerCount=1',()=>{const s=snapshot(),c=s.sheets[0].charts[0].spec.basicChart;c.headerCount=1;c.domains[0].domain.sourceRange.sources=[range(0,5,0,1)];c.series[0].series.sourceRange.sources=[range(0,5,1,2)];assert.equal(grade('GS_CHART_04',s).status,'passed')});
test('wrong formatting threshold fails',()=>{const s=snapshot();s.sheets[0].conditionalFormats[0].booleanRule.condition.values[0].userEnteredValue='20000';assert.equal(grade('GS_FORMAT_05',s).status,'failed')});
test('unsupported task routes review',()=>assert.equal(grade('unknown').status,'review'));
test('field mask is balanced',()=>{let n=0;for(let c of fieldMask){if(c==='(')n++;if(c===')')n--;assert(n>=0)}assert.equal(n,0)});
