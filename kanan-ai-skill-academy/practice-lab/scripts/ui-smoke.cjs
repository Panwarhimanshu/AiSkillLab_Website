const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
(async()=>{
 const setup=spawn(process.execPath,['scripts/demo.mjs'],{cwd:process.cwd(),stdio:'inherit'});
 let browser;
 try {
  for(let i=0;i<80;i++){try{const h=await fetch('http://127.0.0.1:4000/health');const w=await fetch('http://127.0.0.1:5173/');if(h.ok&&w.ok)break;}catch{}await new Promise(r=>setTimeout(r,500))}
  browser=await chromium.launch({headless:true});

 try{
 const page=await browser.newPage({viewport:{width:1440,height:1050}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5173/',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Start practical lab'}).waitFor({timeout:20000});

 await page.getByRole('button',{name:'Start practical lab'}).click();
 await page.getByText('Local practice sandbox').waitFor({timeout:20000});
 await page.getByRole('textbox',{name:'E2 formula'}).fill('125000');
 await page.getByRole('button',{name:'Save',exact:true}).first().click();
 await page.getByText('Saved in local sample only').waitFor();
 await page.getByRole('button',{name:'Submit task for validation'}).click();
 await page.getByText('Enter a formula rather than a hardcoded answer.').waitFor({timeout:18000});
 await page.getByRole('textbox',{name:'E2 formula'}).fill('=SUM(B2:B5)');
 await page.getByRole('button',{name:'Save',exact:true}).first().click();
 await page.getByRole('button',{name:'Submit task for validation'}).click();
 await page.getByText('Correct formula and calculated value.').waitFor({timeout:18000});
 await page.getByRole('button',{name:/Average revenue/}).click();
 await page.getByRole('textbox',{name:'E3 formula'}).fill('=AVERAGE(B2:B5)');
 await page.getByRole('button',{name:'Save',exact:true}).nth(1).click();
 await page.getByRole('button',{name:'Submit task for validation'}).click();
 await page.getByText('Correct formula and calculated value.').waitFor({timeout:18000});
 await page.getByRole('button',{name:/Highest revenue/}).click();
 await page.getByRole('textbox',{name:'E4 formula'}).fill('=MAX(B2:B5)');
 await page.getByRole('button',{name:'Save',exact:true}).nth(2).click();
 await page.getByRole('button',{name:'Submit task for validation'}).click();
 await page.getByText('Correct formula and calculated value.').waitFor({timeout:18000});
 await page.getByRole('button',{name:/Visualize performance/}).click();
 await page.getByLabel('Chart type').selectOption('BAR');
 await page.getByRole('button',{name:'Submit task for validation'}).click();
 await page.getByText('Correct bar chart and data ranges.').waitFor({timeout:18000});
 await page.getByRole('button',{name:/Highlight high revenue/}).click();
 await page.getByRole('button',{name:'Apply fill'}).click();
 await page.getByRole('button',{name:'Submit task for validation'}).click();
 await page.getByText('Correct conditional formatting rule.').waitFor({timeout:18000});

 await page.getByRole('button',{name:'Activity analytics'}).click();
 await page.getByText('5 / 5 passed',{exact:true}).waitFor();

 assert.deepEqual(errors,[]);
 console.log('PASS Chromium: lab launch, hardcoded answer rejected, all five tasks graded, analytics 5/5, no JS page errors.');
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('button',{name:'Practice lab'}).click();

 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);
 assert.equal(overflow,false);
 console.log('PASS Chromium: mobile viewport no horizontal page overflow.');
 }finally{await browser?.close()}
 }finally{setup.kill('SIGINT');}
})().catch(e=>{console.error(e);process.exit(1)});
