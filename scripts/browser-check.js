// Optional browser QA. Set QA_BROWSER_MODULE to an installed Playwright package,
// and QA_BROWSER_EXECUTABLE if its bundled Chromium is unavailable.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile,mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.QA_BROWSER_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.QA_BROWSER_EXECUTABLE||undefined});
const prefix='/gate-2027-smart-planner/',base='https://planner.test'+prefix;
const routes=['dashboard','tracker','plan','weight','trends','calc','changes','research','settings'];
const output=process.env.QA_SCREENSHOTS;
try{
 const context=await browser.newContext({viewport:{width:1440,height:960},reducedMotion:'reduce'});
 // Serve the production artifact at the same URL depth as Pages without a network dependency.
 await context.route('https://planner.test/**',async route=>{
   const url=new URL(route.request().url());
   if(!url.pathname.startsWith(prefix))return route.fulfill({status:404,body:'Unexpected path'});
   const filename=url.pathname.slice(prefix.length)||'index.html';
   const types={'.css':'text/css','.js':'text/javascript','.html':'text/html'};
   return route.fulfill({body:await readFile(path.join('dist',filename)),contentType:types[path.extname(filename)]});
 });
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.clock.install({time:new Date('2026-12-07T12:00:00Z')});
 const goto=async pageName=>{await page.goto(base+'#'+pageName);await page.waitForFunction(()=>document.title.includes('Smart Planner')&&document.querySelector('h1'));};
 const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gate2027-preparation-planner-v1')));
 await goto('dashboard');assert.equal(await page.locator('.metric strong').first().innerText(),'0%');
 if(output){await mkdir(output,{recursive:true});await page.screenshot({path:path.join(output,'desktop.png')});}
 await page.locator('.mission input[data-task]').first().click();
 let s=await state();assert.equal(s.history.length,1);const learned=s.history[0].id;
 await page.reload();await page.locator('h1').waitFor();assert.equal((await state()).history[0].id,learned);
 await goto('tracker/db');await page.locator('[data-bulk="db"]').check();s=await state();assert.ok(s.finished.db);
 assert.equal(Object.values(s.progress).filter(r=>r.practice).length,0);
 await page.locator('[data-topic="db.sql"][data-phase="practice"]').check();
 await page.locator('[data-topic="db.sql"][data-phase="learn"]').uncheck();
 assert.equal(await page.locator('[data-bulk="db"]').evaluate(e=>e.indeterminate),true);
 await page.locator('#topic-search').fill('SQL');assert.equal(await page.locator('.topicrow').count(),1);
 await page.locator('#topic-search').fill('');await page.locator('[data-topic="db.sql"][data-phase="learn"]').check();
 await goto('calc');await page.getByRole('button',{name:'Use completed subjects'}).click();
 assert.equal(await page.locator('[data-score]:checked').count(),1);
 await page.getByRole('button',{name:'Select all',exact:true}).click();assert.match(await page.locator('#estimated').innerText(),/^80/);
 await page.getByRole('button',{name:'Clear',exact:true}).click();assert.match(await page.locator('#estimated').innerText(),/^0/);
 await page.locator('[data-raw="0"]').fill('15');await page.locator('[data-raw="1"]').fill('3');assert.match(await page.locator('#raw-result').innerText(),/14$/);
 await goto('plan');await page.getByRole('button',{name:'Next week'}).click();assert.equal(await page.locator('#plan-date').inputValue(),'2026-12-14');
 await goto('settings');await page.locator('[name="hours"]').fill('4');await page.locator('[name="name"]').fill('Test student');await page.getByRole('button',{name:'Save preferences'}).click();
 s=await state();assert.equal(s.prefs.hours,4);assert.equal(s.prefs.name,'Test student');
 const pending=page.waitForEvent('download');await page.locator('#export').click();const backup=await pending;const backupPath=await backup.path();assert.equal(JSON.parse(await readFile(backupPath,'utf8')).prefs.hours,4);
 page.once('dialog',d=>d.accept());await page.locator('#reset').click();assert.equal((await state()).history.length,0);
 page.once('dialog',d=>d.accept());await page.locator('#import').setInputFiles(backupPath);
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('gate2027-preparation-planner-v1')).prefs.hours===4);
 assert.ok((await state()).finished.db);
 for(const [width,height] of [[1440,960],[1024,768],[768,1024],[393,852],[375,812]]){
   await page.setViewportSize({width,height});
   for(const theme of ['light','dark']){
     if((await state()).prefs.theme!==theme)await page.locator('#theme').click();
     for(const r of routes){
       await goto(r);assert.ok(await page.locator('h1').isVisible());
       assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),r+' overflows '+width+' '+theme);
     }
   }
 }
 await goto('dashboard');await page.locator('#nav-toggle').click();await page.locator('nav a[href="#plan"]').click();assert.equal(await page.locator('h1').innerText(),'My study plan');
 const portable=await context.newPage();portable.on('pageerror',e=>errors.push(e.message));
 await portable.goto(pathToFileURL(path.resolve('dist/GATE-2027-Planner.html')).href);await portable.locator('h1').waitFor();
 await portable.locator('a.navlink[href="#calc"]').click();assert.equal(await portable.locator('h1').innerText(),'Score calculator');
 assert.deepEqual(errors,[]);console.log('Passed desktop workflows, persistence, backup round-trip, portable edition and 90 page/viewport/theme combinations.');
}finally{await browser.close();}

