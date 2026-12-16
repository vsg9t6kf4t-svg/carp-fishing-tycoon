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
  await page.locator('#groundChoices [data-ground="grass"]').click();
  if(await page.locator('#groundOverlay').getAttribute('data-material')!=='grass')failures.push(label+' flooring preview failed when no swim is selected');
  const grassStyle=await page.locator('#groundOverlay').evaluate(el=>({image:getComputedStyle(el).backgroundImage,z:getComputedStyle(el).zIndex,display:getComputedStyle(el).display}));
  await page.locator('#groundChoices [data-ground="timber"]').click();
  const timberStyle=await page.locator('#groundOverlay').evaluate(el=>({image:getComputedStyle(el).backgroundImage,z:getComputedStyle(el).zIndex,display:getComputedStyle(el).display}));
  if(!grassStyle.image||!timberStyle.image||grassStyle.image===timberStyle.image)failures.push(label+' selected platform materials did not produce distinct surface textures');
  if(Number(timberStyle.z)<2)failures.push(label+' platform material is behind the scene image');
  if(!await page.locator('body').innerText().then(t=>t.includes('PLAYTEST BUILD 1.8.3')))failures.push(label+' stale build label');
  const swimCount=await page.locator('#pegs .peg').count();
  if(swimCount===0&&await page.locator('#groundOverlay').evaluate(el=>getComputedStyle(el).display==='none'))failures.push(label+' material preview is hidden on an empty lake');
  const required=['home','map','depth','swims','walk','portfolio','operate','stock','newgame'];
  for(const id of required){
   const b=page.locator('.nav [data-go="'+id+'"]');
   if(await b.count())await b.click();
   const visible=await page.locator('#'+id).evaluate(el=>el.classList.contains('active'));
   if(!visible)failures.push(label+' navigation failed: '+id);
  }
  await page.locator('.nav [data-go="map"]').click();
  await page.locator('#toggleLakeView').click();
  if(!await page.locator('#mapArea').evaluate(el=>el.classList.contains('lake-view-mode')))failures.push(label+' finished-lake view did not open');
  await page.locator('#toggleLakeView').click();
  await page.locator('#mapTools [data-tool="shape"]').click();
  await page.locator('#mapTools [data-tool="select"]').click();
  await page.locator('#mapTools [data-tool="peg"]').click();
  const svgBox=await page.locator('#mapSvg').boundingBox();
  const beforePegs=await page.locator('#pegs .peg').count();
  await page.locator('#mapSvg').click({position:{x:Math.max(2,svgBox.width*.06),y:svgBox.height*.53}});
  const afterPegs=await page.locator('#pegs .peg').count();
  if(afterPegs!==beforePegs+1)failures.push(label+' bank-side peg placement was rejected');
  else {
   const transform=await page.locator('#pegs .peg').last().getAttribute('transform');
   const match=transform&&transform.match(/translate\(([-\d.]+)\s+([-\d.]+)\)/);
   if(!match)failures.push(label+' new peg has no valid position');
   else {
    const point={x:+match[1],y:+match[2]};
    const inside=await page.locator('#shoreline').evaluate((el,p)=>{const pts=el.points;let inside=false;for(let i=0,j=pts.numberOfItems-1;i<pts.numberOfItems;j=i++){const a=pts.getItem(i),b=pts.getItem(j);if(((a.y>p.y)!==(b.y>p.y))&&(p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x))inside=!inside}return inside},point);
    if(inside)failures.push(label+' new peg was placed inside the water polygon');
   }
  }
  await page.locator('#mapTools [data-tool="select"]').click();
  const box=await page.locator('#mapArea').boundingBox();
  if(!box||box.width<250)failures.push(label+' map width is unexpectedly narrow');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2);
  if(overflow)failures.push(label+' horizontal page overflow');
  await page.locator('.nav [data-go="swims"]').click();
  await page.locator('#groundChoices [data-ground="grass"]').click();
  const material=await page.locator('#groundOverlay').getAttribute('data-material');
  const pressed=await page.locator('#groundChoices [data-ground="grass"]').getAttribute('aria-pressed');
  if(material!=='grass'||pressed!=='true')failures.push(label+' live flooring state did not update');
  const platform=await page.locator('#groundOverlay').boundingBox();
  const scene=await page.locator('#swims .scene').boundingBox();
  console.log(label+' floor geometry '+JSON.stringify({platform,scene,style:await page.locator('#groundOverlay').evaluate(el=>({rect:el.getBoundingClientRect().toJSON(),parent:el.parentElement.getBoundingClientRect().toJSON(),css:{position:getComputedStyle(el).position,inset:getComputedStyle(el).inset,width:getComputedStyle(el).width,height:getComputedStyle(el).height,display:getComputedStyle(el).display,transform:getComputedStyle(el).transform,transformOrigin:getComputedStyle(el).transformOrigin,scale:getComputedStyle(el).scale,rotate:getComputedStyle(el).rotate,translate:getComputedStyle(el).translate,offset:{top:el.offsetTop,left:el.offsetLeft,width:el.offsetWidth,height:el.offsetHeight},animation:getComputedStyle(el).animation,transition:getComputedStyle(el).transition}}))}));
  if(!platform||!scene||platform.width<scene.width*.98||platform.height<scene.height*.98)failures.push(label+' full-scene floor mask layer does not cover the bank-side footprint');
  const maskStyle=await page.locator('#groundOverlay').evaluate(el=>({mask:getComputedStyle(el).maskImage,webkitMask:getComputedStyle(el).webkitMaskImage,position:getComputedStyle(el).position}));
  if(!maskStyle.mask.includes('swim-floor-mask.svg')&&!maskStyle.webkitMask.includes('swim-floor-mask.svg'))failures.push(label+' bank-side floor mask is not applied');
  if(maskStyle.position!=='absolute')failures.push(label+' floor mask is not aligned to the scene');
  await page.locator('#groundChoices [data-ground="gravel"]').click();
  await context.close();
 }
 try{
  await check('desktop',{viewport:{width:1440,height:900}});
  await check('tablet',{viewport:{width:820,height:1180},hasTouch:true});
  await check('iPhone',{...devices['iPhone 14']});
 }finally{await browser.close();server.close()}
 if(failures.length){console.error(failures.join('\n'));process.exit(1)}
 console.log('PASS: desktop, tablet and iPhone smoke tests; navigation, lake view, editor tools, flooring and overflow checks.');
})().catch(e=>{console.error(e);server.close();process.exit(1)});
