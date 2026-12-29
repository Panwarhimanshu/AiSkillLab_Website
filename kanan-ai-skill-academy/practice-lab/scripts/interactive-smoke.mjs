// Drives the lab like a learner, against a running "npm run demo". Uses the installed Chrome.
//   node scripts/interactive-smoke.mjs [screenshot-folder]
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
const LAB=process.env.LAB_URL||'http://127.0.0.1:5173';
const shots=process.argv[2],b=await chromium.launch({channel:process.env.SHEET_BROWSER_CHANNEL||'chrome',headless:true});
const ctx=await b.newContext({viewport:{width:1440,height:900}}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
await ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin:LAB});
const shot=n=>shots?p.screenshot({path:shots+'/'+n+'.png'}):null,step=m=>console.log(((Date.now()-t0)/1000).toFixed(1)+'s',m),t0=Date.now();
const canvas=p.locator('.sheet-box canvas'),see=(text,timeout=9000)=>p.getByText(text).first().waitFor({timeout});
// Grid geometry of the sheet app at 100% zoom.
// A picture has arrived and the "Opening" cover is gone.
const visible=()=>p.waitForFunction(()=>{const c=document.querySelector('.sheet-box canvas');return c&&c.width!==300&&!document.querySelector('.sheet-state')},null,{timeout:30000});
const X={A:100,B:200,C:290,D:410,E:545},Y=r=>125+(r-1)*24.2;
const pos=async(c,r)=>{const q=await canvas.boundingBox();return [q.x+X[c],q.y+Y(r)]};
const click=async(c,r)=>p.mouse.click(...await pos(c,r)),drag=async(a,z)=>{await p.mouse.move(...await pos(...a));await p.mouse.down();await p.mouse.move(...await pos(...z),{steps:6});await p.mouse.up()};
const type=async(c,r,text)=>{await click(c,r);await p.waitForTimeout(150);await p.keyboard.type(text);await p.keyboard.press('Enter')};
const at=async(x,y)=>{const q=await canvas.boundingBox();await p.mouse.click(x<0?q.x+q.width+x:q.x+x,q.y+y);await p.waitForTimeout(450)};
try{
 await p.goto(LAB+'/#lab');const end=p.getByRole('button',{name:'End session'}),start=p.getByRole('button',{name:'Start activity'});
 await start.or(end).first().waitFor({timeout:20000});if(await end.isVisible()){p.once('dialog',d=>d.accept());await end.click()}
 await p.waitForTimeout(500);await start.click();await visible();await see('There is nothing to submit');await p.waitForTimeout(700);step('sheet open');await shot('1-open');
 await type('E',2,'125000');await see('You typed the answer itself');await see('Hint 1');step('hardcoded answer explained, hint shown');await shot('2-hint');
 await type('E',2,'=SUM(B2:B4)');await see('misses the last product');await type('E',2,'=SUM(B2:B5)');await see('1 of 5 done');step('SUM passed');
 await type('E',3,'=AVERAGE(B2:B5)');await see('2 of 5 done');
 await p.evaluate(()=>navigator.clipboard.writeText('=MAX(B2:B5)'));await click('E',4);await p.waitForTimeout(150);await p.keyboard.press('Control+v');await see('3 of 5 done');step('AVERAGE typed, MAX pasted: passed');
 await type('B',2,'1');await p.waitForTimeout(1200);await shot('3-protected');
 await drag(['A',1],['B',5]);await p.waitForTimeout(200);await at(108,20);await at(129,56);await see('column chart');step('chart inserted, column type explained');await shot('4-chart');
 const q=await canvas.boundingBox();await p.mouse.click(q.x+q.width-130,q.y+103);await p.waitForTimeout(300);await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await see('4 of 5 done');step('bar chart passed');
 await drag(['B',2],['B',5]);await p.waitForTimeout(200);await at(162,20);await at(189,122);await p.waitForTimeout(400);
 await at(-233,317);await at(-249,379);await at(-80,317);await at(-87,457);await at(-157,353);await p.keyboard.press('Control+a');await p.keyboard.type('30000');await at(-37,497);
 await see('All tasks are correct');step('conditional formatting passed: 5 of 5');await shot('5-format');
 await p.reload();await visible();await see('All tasks are correct');await p.waitForTimeout(800);step('reload kept the sheet and results');await shot('6-reloaded');
 // Time from a key press to the changed picture arriving.
 await click('C',10);await p.waitForTimeout(500);const lag=[];
 for(const ch of 'abcdefgh'){const wait=p.evaluate(()=>new Promise(r=>{const c=document.querySelector('.sheet-box canvas').getContext('2d'),d=c.drawImage;const t=performance.now();c.drawImage=function(...a){d.apply(this,a);delete c.drawImage;r(performance.now()-t)};setTimeout(()=>r(null),2000)}));await p.keyboard.type(ch);lag.push(await wait);await p.waitForTimeout(120)}
 const ok=lag.filter(x=>x!==null).sort((a,b)=>a-b);console.log('typing to picture, ms: median',Math.round(ok[ok.length>>1]),'slowest',Math.round(ok.at(-1)),'missed',lag.length-ok.length);await p.keyboard.press('Escape');
 await p.getByRole('button',{name:'Activity analytics'}).click();await see('5 / 5 passed');await p.waitForTimeout(3200);await shot('7-analytics');step('analytics 5/5');
 const selected=async name=>{await p.waitForFunction(n=>document.querySelector('.task-row.selected b')?.textContent===n,name,{timeout:20000})};
 await p.getByRole('row',{name:/Average revenue/}).first().click();await visible();await selected('Average revenue');await see('This task is recorded');step('analytics row opened its task');await p.waitForTimeout(600);await shot('8-from-analytics');
 p.once('dialog',d=>d.accept());await end.click();await start.waitFor();await p.getByRole('button',{name:'Activity analytics'}).click();await see('reopen your saved work');
 await p.getByRole('button',{name:'Visualize performance'}).first().click();await visible();await selected('Visualize performance');await see('5 of 5 done');await p.waitForTimeout(900);step('ended session reopened at the chart, still 5 of 5');await shot('9-reopened');
 await p.getByRole('button',{name:'Create activities'}).click();await p.getByLabel('Activity title').fill('Class test scores');
 await p.getByLabel('Answer cell').fill('D2');await p.getByLabel('Function').selectOption('AVERAGE');await p.getByLabel('Range').fill('B2:B6');
 await p.getByRole('button',{name:'Add task'}).click();const two=p.locator('.task-edit').nth(1);await two.getByLabel('Type').selectOption('value');await two.getByLabel('Answer cell').fill('D3');await two.getByLabel('Correct answer').fill('Chen');await two.getByLabel('Question').fill('Who has the highest score? Type the name in D3.');await shot('10-builder');
 await p.getByRole('button',{name:'Publish activity'}).click();await see('is published');step('instructor activity published');
 await p.getByRole('button',{name:'Practice lab'}).click();p.once('dialog',d=>d.accept());await end.click();await p.getByRole('button',{name:/Class test scores/}).click();await shot('11-choose');await start.click();await visible();await p.waitForTimeout(900);
 await type('D',2,'=AVERAGE(B2:B5)');await see('misses the last row');await type('D',2,'=AVERAGE(B2:B6)');await see('1 of 2 done');await type('D',3,'chen');await see('All tasks are correct');await shot('12-instructor-activity');step('instructor activity completed');
 await p.getByRole('button',{name:'Activity analytics'}).click();await see('Your activities');await p.waitForTimeout(800);await shot('13-history');await p.getByRole('button',{name:'Connections'}).click();await p.waitForTimeout(300);await shot('14-google');
 assert.deepEqual(errors,[]);console.log('PASS interactive lab');
}catch(e){await shot('failed');console.error('FAILED',e.message.split('\n')[0]);process.exitCode=1}
if(errors.length)console.log('page errors:',errors.slice(0,3));await b.close();
