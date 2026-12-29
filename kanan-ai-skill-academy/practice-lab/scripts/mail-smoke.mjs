// Does the email activity like a learner, against a running demo.  node scripts/mail-smoke.mjs [screenshot-folder]
// The lab shows a picture, so a second local copy of the mailbox gives the position of each control.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {mail} from '../api/mail.mjs';
const LAB=process.env.LAB_URL||'http://127.0.0.1:5173',shots=process.argv[2],b=await chromium.launch({channel:process.env.SHEET_BROWSER_CHANNEL||'chrome',headless:true}),ctx=await b.newContext({viewport:{width:1440,height:900}}),p=await ctx.newPage(),errors=[],t0=Date.now();
p.on('pageerror',e=>errors.push(e.message));const step=x=>console.log(((Date.now()-t0)/1000).toFixed(1)+'s',x),shot=n=>shots&&p.screenshot({path:`${shots}/${n}.png`}),canvas=p.locator('.sheet-box canvas'),see=x=>p.getByText(x).first().waitFor({timeout:9000});let copy;
const click=async(role,name,exact=true,scope='body')=>{const l=copy.locator(scope).getByRole(role,{name,exact}).first(),r=await l.boundingBox(),q=await canvas.boundingBox();await p.mouse.click(q.x+r.x+r.width/2,q.y+r.y+r.height/2);await l.click();await p.waitForTimeout(250)};
const type=async text=>{await p.keyboard.type(text);await copy.keyboard.type(text)};const press=async k=>{await p.keyboard.press(k);await copy.keyboard.press(k);await p.waitForTimeout(200)};
try{
 await p.goto(LAB+'/#lab');const end=p.getByRole('button',{name:'End session'}),start=p.getByRole('button',{name:'Start activity'});await start.or(end).first().waitFor({timeout:20000});if(await end.isVisible()){p.once('dialog',d=>d.accept());await end.click()}
 await p.getByRole('button',{name:/Email essentials/}).click();await start.click();await p.waitForFunction(()=>{const c=document.querySelector('.sheet-box canvas');return c&&c.width!==300&&!document.querySelector('.sheet-state')},null,{timeout:30000});
 const q=await canvas.boundingBox();copy=await (await b.newContext({viewport:{width:Math.round(q.width),height:Math.round(q.height)}})).newPage();await copy.goto(LAB+'/mail/index.html');await copy.evaluate(d=>window.academy.load(null,{data:d}),mail.data);await p.waitForTimeout(600);step('mailbox open');await shot('m1-inbox');
 await click('button','Star Photos from the workshop');await see('You starred a different email');await click('button','Star Photos from the workshop');await click('button','Star Budget approval needed by Friday');await see('1 of 6 done');step('star: mistake explained, then passed');
 await click('button','Open Team meeting on Thursday');await click('button','Reply');await type('Thanks for the invitation.');await click('button','Send');await see('does not say that you will attend');await shot('m2-reply-hint');await click('button','Reply');await type('I will attend.');await shot('m3-reply');await click('button','Send');await see('2 of 6 done');step('reply: missing text explained, then passed');
 await click('button','Compose');await type('hr@academy.example');await press('Tab');await type('omar@academy.example');await press('Tab');await type('Leave request');await press('Tab');await type('May I have a day off on Monday?');await click('button','Send');await see('3 of 6 done');step('new email passed');
 await click('button','Create label');await type('Invoices');await press('Enter');await see('The label is ready');await click('button',/^Inbox/,false);await click('button','Open Your December invoice');await click('button','Label');await click('checkbox','Invoices');await see('4 of 6 done');step('label passed');
 await click('button',/^Inbox/,false);await click('button','Open 50 offers you will love this week');await click('button','Archive',true,'main');await see('5 of 6 done');
 await click('button','Open URGENT: your mailbox closes today');await shot('m4-suspicious');await click('button','Report spam');await see('All tasks are correct');step('archive and spam passed: 6 of 6');await p.waitForTimeout(500);await shot('m5-done');
 await p.getByRole('button',{name:'Activity analytics'}).click();await see('Completed Report a suspicious email');await p.waitForTimeout(700);await p.getByText('What you did').scrollIntoViewIfNeeded();await shot('m6-log');
 await p.getByRole('button',{name:'Connections'}).click();await p.waitForTimeout(400);await shot('m7-connections');assert.deepEqual(errors,[]);console.log('PASS email lab');
}catch(e){await shot('m-failed');console.error('FAILED',e.message.split('\n').slice(0,3).join(' '));process.exitCode=1}
await b.close();
