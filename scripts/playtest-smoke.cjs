'use strict';
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const {chromium,devices}=require('playwright');
const root=process.cwd();
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.b64':'text/plain'};
const server=http.createServer((req,res)=>{
 let pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 if(pathname==='/')pathname='/index.html';
 const file=path.join(root,pathname);
 if(!file.startsWith(root)){res.writeHead(403);return res.end()}
 fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end('Not found')}res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'});res.end(data)});
});
(async()=>{
 await new Promise(resolve=>server.listen(4173,'127.0.0.1',resolve));
 const browser=await chromium.launch({headless:true});
 const failures=[];
 async function check(label,contextOptions){
  const context=await browser.newContext(contextOptions);
  const page=await context.newPage();
  page.on('pageerror',e=>failures.push(label+' page error: '+e.message));
  page.on('console',m=>{if(m.type()==='error')failures.push(label+' console: '+m.text())});
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  await page.waitForTimeout(700);
  await page.waitForFunction(()=>[...document.images].every(img=>img.complete),null,{timeout:15000});
  const brokenImages=await page.locator('img').evaluateAll(imgs=>imgs.filter(img=>!img.complete||img.naturalWidth===0).map(img=>img.getAttribute('src')||img.id||'unnamed image'));
  if(brokenImages.length)failures.push(label+' broken imagery: '+brokenImages.join(', '));
  const initialPegAudit=await page.evaluate(()=>{const poly=document.querySelector('#shoreline'),markers=[...document.querySelectorAll('#pegs .peg')];const inside=(x,y)=>{const pts=poly.points;let v=false;for(let i=0,j=pts.numberOfItems-1;i<pts.numberOfItems;j=i++){const a=pts.getItem(i),b=pts.getItem(j);if(((a.y>y)!==(b.y>y))&&(x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x))v=!v}return v};return markers.map(m=>{const t=m.getAttribute('transform').match(/translate\(([-\d.]+)\s+([-\d.]+)\)/);return t?inside(+t[1],+t[2]):true})});
  if(initialPegAudit.some(Boolean))failures.push(label+' default swim markers start in the water');
  await page.locator('.nav [data-go="swims"]').click();
  if(await page.locator('#swims .scene img').count()!==1)failures.push(label+' natural swim photograph is missing');
  if(await page.locator('#groundOverlay').count()!==0)failures.push(label+' obsolete artificial flooring overlay is still present');
  await page.locator('.nav [data-go="map"]').click();
  const view=page.locator('#toggleLakeView');
  if(await view.count()!==1)failures.push(label+' finished-lake view control is missing');
  else {await view.click();if(!(await page.locator('#mapArea').evaluate(el=>el.classList.contains('lake-view-mode'))))failures.push(label+' finished-lake view did not activate');if(await page.locator('#mapTools').isVisible())failures.push(label+' editor tools remain visible in finished-lake view');await view.click();if(await page.locator('#mapArea').evaluate(el=>el.classList.contains('lake-view-mode')))failures.push(label+' finished-lake view did not return to editor');}
  await page.locator('#mapTools [data-tool="peg"]').click();
  const hint=(await page.locator('#toolHint').textContent())||'';
  if(!hint.toLowerCase().includes('outside the water'))failures.push(label+' swim placement guidance is incorrect');
  await page.locator('.nav [data-go="stock"]').click();
  const beforeStock=Number((await page.locator('#stockCount').textContent()).replace(/[^0-9]/g,''));
  await page.locator('#stockAddCount').fill('3');
  await page.locator('#stockAddWeight').fill('10');
  const stockPreview=await page.locator('#stockAddPreview').textContent();
  if(!stockPreview.includes('3 carp')||!stockPreview.includes('Estimated cost'))failures.push(label+' stocking preview does not calculate quantity, biomass and cost');
  await page.locator('#stockAddSubmit').click();
  await page.waitForTimeout(150);
  const afterStock=Number((await page.locator('#stockCount').textContent()).replace(/[^0-9]/g,''));
  if(afterStock!==beforeStock+3)failures.push(label+' stocking quantity did not add exactly three individual carp');
  if(!(await page.locator('#stockBiomass').textContent()).trim())failures.push(label+' total biomass is missing after stocking');
  await context.close();
 }
 try{
  await check('desktop',{viewport:{width:1440,height:900}});
  await check('tablet',{viewport:{width:820,height:1180},hasTouch:true});
  await check('iPhone',{...devices['iPhone 14']});
 }finally{await browser.close();server.close()}
 if(failures.length){console.error(failures.join('\n'));process.exit(1)}
 console.log('PASS: desktop, tablet and iPhone smoke tests; navigation, finished-lake toggle, swim placement, flooring removal and single-fish stocking with variable weight.');
})().catch(e=>{console.error(e);server.close();process.exit(1)});
