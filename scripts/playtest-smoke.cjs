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
  await context.addInitScript(()=>{if(document.documentElement)document.documentElement.style.scrollBehavior='auto';const native=window.scrollTo.bind(window);window.scrollTo=(...args)=>{if(args[0]&&typeof args[0]==='object')args[0]={...args[0],behavior:'instant'};return native(...args)};});
  const page=await context.newPage();
  page.on('pageerror',e=>failures.push(label+' page error: '+(e.stack||e.message)));
  page.on('console',m=>{if(m.type()==='error')failures.push(label+' console: '+m.text())});
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  await page.waitForTimeout(700);
  // The authored Day-Ticket preset must create a valid shoreline, ten bank swims and a populated 80 x 64 depth surface.
  const dayTicketBefore=await page.evaluate(()=>{
   const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id;if(!id)return null;
   const key='cft_construction_lake_'+id;return{key,previous:localStorage.getItem(key)};
  });
  if(!dayTicketBefore)failures.push(label+' could not prepare Day-Ticket blueprint fixture');
  else{
   const dayTicket=await page.evaluate(()=>{const applied=window.CFTApplyLakeLayout?.('day-ticket'),state=window.CFTGetConstructionState?.(),grid=state?.depthGrid||[],values=grid.flat().filter(Number.isFinite),island=state?.islands?.[0],cx=island?Math.floor(island.x/12.5):0,cy=island?Math.floor(island.y/(810/64)):0;return{applied,valid:state?.shorelineValid,pegs:state?.pegs?.length||0,rows:grid.length,cols:grid[0]?.length||0,depthCells:values.length,min:values.length?Math.min(...values):null,max:values.length?Math.max(...values):null,islandCount:state?.islands?.length||0,island,waterExcluded:island?window.CFTLakeGeometry?.contains(island.x,island.y)===false:false,islandDepthIsNull:grid[cy]?.[cx]===null,islandShelfDepth:grid[cy]?.[Math.min(79,Math.floor((island.x+island.rx*1.25)/12.5))]??null,savedIslandCount:(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id;return JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}').islands?.length||0})(),islandEdgeWater:island?window.CFTLakeGeometry?.contains(island.x+island.rx+12,island.y)===true:false}});
   if(!dayTicket.applied?.fit||dayTicket.valid!==true||dayTicket.pegs!==10||dayTicket.rows!==64||dayTicket.cols!==80||dayTicket.depthCells<100||dayTicket.min<.6||dayTicket.max>4.8||dayTicket.islandCount!==1||dayTicket.savedIslandCount!==1||!dayTicket.waterExcluded||!dayTicket.islandDepthIsNull||!dayTicket.islandEdgeWater||!(dayTicket.islandShelfDepth>.5&&dayTicket.islandShelfDepth<=1.8))failures.push(label+' authored Day-Ticket layout failed geometry/swim/bathymetry/island acceptance: '+JSON.stringify(dayTicket));
   await page.evaluate(({key,previous})=>{if(previous===null)localStorage.removeItem(key);else localStorage.setItem(key,previous)},dayTicketBefore);
   await page.reload({waitUntil:'domcontentloaded'});await page.waitForTimeout(350);
  }
  // Exercise the visible island tool, then verify the new island survives a full page reload.
  const islandFixture=await page.evaluate(()=>{
   const applied=window.CFTApplyLakeLayout?.('day-ticket'),state=window.CFTGetConstructionState?.();
   if(!applied?.fit||!state?.islands?.length)return null;
   const inside=(x,y)=>window.CFTLakeGeometry?.contains(x,y)===true;
   let point=null;
   for(let y=130;y<700&&!point;y+=12)for(let x=130;x<900&&!point;x+=12){
    if(!inside(x,y))continue;
    const clear=Array.from({length:32},(_,i)=>i*Math.PI/16).every(a=>inside(x+Math.cos(a)*60,y+Math.sin(a)*42));
    const away=state.islands.every(o=>Math.hypot((x-o.x)/110,(y-o.y)/90)>1);
    if(clear&&away)point={x,y};
   }
   return point?{point,before:state.islands.length,id:state.lakeId}:null;
  });
  if(!islandFixture)failures.push(label+' could not find a valid second-island placement point in the Day-Ticket water');
  else{
   await page.locator('.nav [data-go="map"]').click({force:true});
   await page.waitForFunction(()=>document.querySelector('#map')?.classList.contains('active'));
   await page.locator('#islandTool').click({force:true});
   await page.locator('#mapSvg').scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>{const r=document.querySelector('#mapSvg')?.getBoundingClientRect();return !!r&&r.width>0&&r.height>0&&r.top>=0&&r.bottom<=innerHeight});
   const mapBox=await page.locator('#mapSvg').boundingBox();
   if(!mapBox)failures.push(label+' construction map is not visible for island placement');
   else{
    const x=mapBox.x+islandFixture.point.x/1000*mapBox.width,y=mapBox.y+islandFixture.point.y/810*mapBox.height;
    await page.mouse.click(x,y);await page.waitForTimeout(100);
    const placed=await page.evaluate(()=>({count:window.CFTGetConstructionState?.().islands?.length||0,saved:(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id;return JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}').islands?.length||0})()}));
    if(placed.count!==islandFixture.before+1||placed.saved!==placed.count)failures.push(label+' visible Place island interaction did not add and save exactly one island: '+JSON.stringify({islandFixture,placed}));
    // Undo must be tested in the same editor session; history is session-local.
    if(await page.locator('#cftUndo').isDisabled())failures.push(label+' island placement was not recorded for global Undo');
    else await page.locator('#cftUndo').click();
    await page.waitForTimeout(80);
    const undone=await page.evaluate(()=>({count:window.CFTGetConstructionState?.().islands?.length||0,saved:(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id;return JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}').islands?.length||0})()}));
    if(undone.count!==islandFixture.before||undone.saved!==islandFixture.before)failures.push(label+' island placement undo did not restore the original island count and save: '+JSON.stringify({islandFixture,undone}));
    // Re-add, then prove the new state persists across reload.
    const islandMode=await page.locator('#islandTool').evaluate(el=>el.classList.contains('active'));
    if(!islandMode)await page.locator('#islandTool').click({force:true});
    // Undo's control is below the map and may scroll the document. Re-centre the SVG
    // before deriving screen coordinates; otherwise the click can land above the viewport.
    await page.evaluate(()=>document.querySelector('#mapSvg')?.scrollIntoView({block:'center',behavior:'instant'}));
    await page.waitForFunction(()=>{const r=document.querySelector('#mapSvg')?.getBoundingClientRect();return !!r&&r.width>0&&r.height>0&&r.top>=0&&r.bottom<=innerHeight});
    const mapBoxAgain=await page.locator('#mapSvg').boundingBox();
    if(!mapBoxAgain)failures.push(label+' construction map unavailable for island re-placement after undo');
    else{
      const x=mapBoxAgain.x+islandFixture.point.x/1000*mapBoxAgain.width,y=mapBoxAgain.y+islandFixture.point.y/810*mapBoxAgain.height;
      const beforeRePlace=await page.evaluate(()=>({rect:(()=>{const r=document.querySelector('#mapSvg').getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}})(),toolActive:document.querySelector('#islandTool')?.classList.contains('active'),activeTool:window.CFTGetActiveTool?.()||null,hint:document.querySelector('#toolHint')?.textContent||'',pointInside:window.CFTLakeGeometry?.contains(526,166)}));
      await page.mouse.click(x,y);await page.waitForTimeout(100);
      const rePlaced=await page.evaluate(()=>({count:window.CFTGetConstructionState?.().islands?.length||0,saved:(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id;return JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}').islands?.length||0})(),hint:document.querySelector('#toolHint')?.textContent||''}));
      if(rePlaced.count!==islandFixture.before+1||rePlaced.saved!==rePlaced.count)failures.push(label+' island could not be re-added and saved after undo: '+JSON.stringify({islandFixture,beforeRePlace,rePlaced,click:{x,y}}));
      await page.reload({waitUntil:'domcontentloaded'});await page.waitForTimeout(350);
      const restored=await page.evaluate(()=>({count:window.CFTGetConstructionState?.().islands?.length||0,saved:(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id;return JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}').islands?.length||0})()}));
      if(restored.count!==rePlaced.count||restored.saved!==rePlaced.count)failures.push(label+' placed island did not survive save/reload: '+JSON.stringify({rePlaced,restored}));
      const registry=await page.evaluate(()=>{const active=window.CFTSiteLakeRegistry?.getActive();const originalId=active?.lake?.id;const originalSave=originalId?JSON.parse(localStorage.getItem('cft_construction_lake_'+originalId)||'{}'):{};const made=active&&window.CFTSiteLakeRegistry.createLake('Island Isolation Check');const site=active&&window.CFTSiteLakeRegistry.getRegistry()?.sites.find(s=>s.id===active.site.id);return{activeId:originalId,otherId:made?.id||site?.lakes.find(l=>l.id!==active.lake.id)?.id,savedOriginalCount:originalSave.islands?.length||0,activeCount:window.CFTGetConstructionState?.().islands?.length||0}});\n      if(registry.savedOriginalCount!==islandFixture.before+1)failures.push(label+' original lake island save was not retained after creating another lake: '+JSON.stringify(registry));
      if(registry.otherId){
        await page.evaluate(id=>window.CFTSiteLakeRegistry.switchLake(id),registry.otherId);await page.waitForTimeout(120);
        const otherCount=await page.evaluate(()=>window.CFTGetConstructionState?.().islands?.length||0);
        await page.evaluate(id=>window.CFTSiteLakeRegistry.switchLake(id),registry.activeId);await page.waitForTimeout(120);
        const returned=await page.evaluate(()=>({count:window.CFTGetConstructionState?.().islands?.length||0,saved:(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id;return JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}').islands?.length||0})()}));
        if(otherCount!==0)failures.push(label+' a different lake inherited island geometry from the Day-Ticket lake: '+otherCount);
        if(returned.count!==islandFixture.before+1||returned.saved!==returned.count)failures.push(label+' island state was not restored when switching back to its lake: '+JSON.stringify(returned));
      }else failures.push(label+' could not find a second lake for island isolation test');
    }
   }
  }
  // Legacy 40 x 32 lake-bed saves must migrate once to the shared 80 x 64 grid without losing painted cells.
  const materialMigration=await page.evaluate(()=>{
   const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id;if(!id)return null;
   const key='cft_materials_lake_'+id,previous=localStorage.getItem(key),legacy=Array.from({length:32},()=>Array(40).fill(null));
   legacy[10][10]='weed';legacy[11][12]='gravel';localStorage.setItem(key,JSON.stringify(legacy));
   return{key,previous};
  });
  if(!materialMigration)failures.push(label+' could not prepare legacy lake-bed migration fixture');
  else{
   await page.reload({waitUntil:'domcontentloaded'});await page.waitForTimeout(350);
   const migrated=await page.evaluate(key=>{const g=JSON.parse(localStorage.getItem(key)||'null');return{rows:g?.length||0,cols:g?.[0]?.length||0,weed:[g?.[20]?.[20],g?.[20]?.[21],g?.[21]?.[20],g?.[21]?.[21]],gravel:[g?.[22]?.[24],g?.[22]?.[25],g?.[23]?.[24],g?.[23]?.[25]]}},materialMigration.key);
   if(migrated.rows!==64||migrated.cols!==80||migrated.weed.some(v=>v!=='weed')||migrated.gravel.some(v=>v!=='gravel'))failures.push(label+' legacy lake-bed migration did not preserve each source cell across its four destination cells: '+JSON.stringify(migrated));
   await page.evaluate(({key,previous})=>{if(previous===null)localStorage.removeItem(key);else localStorage.setItem(key,previous)},materialMigration);
   await page.reload({waitUntil:'domcontentloaded'});await page.waitForTimeout(350);
  }
  const shorelineFixtures=await page.evaluate(()=>{
   const fixtures={
    narrowCove:[[180,180],[820,180],[820,620],[600,620],[600,360],[400,360],[400,620],[180,620]],
    acutePeninsula:[[180,180],[820,180],[820,620],[530,620],[500,300],[470,620],[180,620]],
    nearTouchingBanks:[[180,180],[820,180],[820,620],[600,620],[600,400],[580,400],[580,620],[180,620]],
    selfCrossing:[[180,180],[820,620],[180,620],[820,180]]
   };
   const intersects=(a,b,c,d)=>{const cross=(p,q,r)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x);const x1=cross(a,b,c),x2=cross(a,b,d),x3=cross(c,d,a),x4=cross(c,d,b);return ((x1>1e-6&&x2< -1e-6)||(x1< -1e-6&&x2>1e-6))&&((x3>1e-6&&x4< -1e-6)||(x3< -1e-6&&x4>1e-6));};
   const curveCrossings=Object.fromEntries(Object.entries(fixtures).filter(([name])=>name!=='selfCrossing').map(([name,points])=>{const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',window.CFTGetShorelinePath?.(points)||'');const length=path.getTotalLength(),samples=512,coords=Array.from({length:samples},(_,i)=>path.getPointAtLength(length*i/samples));let crossing=false;for(let i=0;i<samples&&!crossing;i++)for(let j=i+3;j<samples;j++){if(i===0&&j===samples-1)continue;if(intersects(coords[i],coords[(i+1)%samples],coords[j],coords[(j+1)%samples])){crossing=true;break;}}return [name,crossing];}));
   return {validity:Object.fromEntries(Object.entries(fixtures).map(([name,points])=>[name,window.CFTValidateShoreline?.(points)??null])),curveCrossings};
  });
  if(shorelineFixtures.validity.narrowCove!==true)failures.push(label+' valid narrow-cove shoreline fixture was rejected: '+JSON.stringify(shorelineFixtures));
  if(shorelineFixtures.validity.acutePeninsula!==true)failures.push(label+' valid acute-peninsula shoreline fixture was rejected: '+JSON.stringify(shorelineFixtures));
  if(shorelineFixtures.validity.nearTouchingBanks!==true)failures.push(label+' valid near-touching-bank shoreline fixture was rejected: '+JSON.stringify(shorelineFixtures));
  if(shorelineFixtures.validity.selfCrossing!==false)failures.push(label+' self-crossing shoreline fixture was not rejected: '+JSON.stringify(shorelineFixtures));
  for(const [name,crossing] of Object.entries(shorelineFixtures.curveCrossings||{}))if(crossing)failures.push(label+' generated smoothed shoreline self-intersects for '+name+': '+JSON.stringify(shorelineFixtures));
  const buildLabels=await page.evaluate(()=>({brand:document.querySelector('.brand')?.textContent||'',footer:document.querySelector('.footer-note')?.textContent||'',body:document.body.innerText.slice(0,100),bodyStart:document.body.innerText.trimStart().slice(0,24)}));
  if(/CFT build 1\.7\.5|live swim materials/i.test(buildLabels.body)||!buildLabels.bodyStart.startsWith('✣ CARP FISHING TYCOON')||!buildLabels.brand.includes('1.8.6')||!buildLabels.footer.includes('1.8.6'))failures.push(label+' visible build labels are stale or inconsistent: '+JSON.stringify(buildLabels));
  fs.mkdirSync(path.join(root,'playtest-artifacts'),{recursive:true});
  await page.screenshot({path:path.join(root,'playtest-artifacts',label+'-initial.png'),fullPage:true});
  await page.waitForFunction(()=>[...document.images].every(img=>img.complete),null,{timeout:15000});
  const brokenImages=await page.locator('img').evaluateAll(imgs=>imgs.filter(img=>!img.complete||img.naturalWidth===0).map(img=>img.getAttribute('src')||img.id||'unnamed image'));
  if(brokenImages.length)failures.push(label+' broken imagery: '+brokenImages.join(', '));
  const initialPegAudit=await page.evaluate(()=>{const poly=document.querySelector('#shoreline'),markers=[...document.querySelectorAll('#pegs .peg')];const pts=poly&&poly.getAttribute('d');const inside=(x,y)=>window.CFTLakeGeometry?.contains(x,y)??false;return markers.map(m=>{const t=m.getAttribute('transform').match(/translate\(([-\d.]+)\s+([-\d.]+)\)/);return t?inside(+t[1],+t[2]):true})});
  if(initialPegAudit.some(Boolean))failures.push(label+' default swim markers start in the water');
  // The smooth rendered shoreline is authoritative. Force the SVG hit-test fallback and
  // prove it follows the same curve rather than reverting to the unsmoothed control polygon.
  const curveFallbackAudit=await page.evaluate(()=>{
   const path=document.querySelector('#cftGeometryShoreline'),vertices=window.CFTGetConstructionState?.().vertices||[];
   if(!path||typeof path.isPointInFill!=='function'||typeof path.getTotalLength!=='function'||vertices.length<3)return{supported:false};
   const polygonContains=(x,y)=>{let inside=false;for(let i=0,j=vertices.length-1;i<vertices.length;j=i++){const a=vertices[i],b=vertices[j];if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]))inside=!inside}return inside};
   const total=path.getTotalLength(),samples=[];let mismatch=null;
   for(let y=8;y<810&&!mismatch;y+=4)for(let x=8;x<1000;x+=4){const expected=path.isPointInFill(new DOMPoint(x,y)),polygon=polygonContains(x,y);if(expected!==polygon){mismatch={x,y,expected,polygon};break}}
   if(!mismatch)return{supported:true,foundMismatch:false};
   const descriptor=Object.getOwnPropertyDescriptor(path,'isPointInFill');
   try{
    Object.defineProperty(path,'isPointInFill',{configurable:true,value(){throw new Error('forced fallback coverage')}});
    const actual=window.CFTLakeGeometry.contains(mismatch.x,mismatch.y);
    return{supported:true,foundMismatch:true,...mismatch,actual,passed:actual===mismatch.expected,totalLength:total};
   }finally{if(descriptor)Object.defineProperty(path,'isPointInFill',descriptor);else delete path.isPointInFill}
  });
  if(!curveFallbackAudit.supported||!curveFallbackAudit.foundMismatch||!curveFallbackAudit.passed)failures.push(label+' curved-shoreline fallback diverged from the rendered SVG fill: '+JSON.stringify(curveFallbackAudit));

   // Start depth-editor interaction checks from an intentionally unpainted preset.
   // Use the live editor API rather than editing localStorage and reloading: pagehide
   // saves in-memory editor state and would otherwise overwrite a manually edited fixture.
   const depthFixture=await page.evaluate(()=>{
    const applied=window.CFTApplyLakeLayout?.('parkland'),state=window.CFTGetConstructionState?.(),grid=state?.depthGrid||[];
    return{applied,valid:state?.shorelineValid,rows:grid.length,cols:grid[0]?.length||0,painted:grid.flat().filter(v=>v!==null).length};
   });
   if(!depthFixture?.applied?.fit||depthFixture.valid!==true||depthFixture.rows!==64||depthFixture.cols!==80||depthFixture.painted!==0)failures.push(label+' could not prepare clean depth-editor fixture: '+JSON.stringify(depthFixture));
   const managementOnlyAudit=await page.evaluate(()=>({walkPane:!!document.querySelector('#walk'),walkNavigation:!!document.querySelector('.nav [data-go="walk"]'),playerFishingApi:!!window.CFTStockFishing,managementApi:!!window.CFTStockOperations}));
   if(managementOnlyAudit.walkPane||managementOnlyAudit.walkNavigation||managementOnlyAudit.playerFishingApi||!managementOnlyAudit.managementApi)failures.push(label+' management-only build exposes player fishing or is missing operations: '+JSON.stringify(managementOnlyAudit));
  if(await page.locator('.nav [data-go="swims"]').count()!==0)failures.push(label+' obsolete decorative swims tab remains in navigation');
  if(await page.locator('#groundOverlay').count()!==0)failures.push(label+' obsolete artificial flooring overlay is still present');
  // The Build shortcut must be exercised from the Build pane, not while its controls are hidden.
  await page.locator('.nav [data-go="map"]').click({force:true});
  await page.waitForFunction(()=>document.querySelector('#map')?.classList.contains('active'));
  await page.locator('#mapTools [data-tool="depth"]').click({force:true});
  await page.waitForFunction(()=>document.querySelector('#depth')?.classList.contains('active'));
  if(await page.locator('.nav button[data-go="depth"]').evaluate(b=>!b.classList.contains('active')))failures.push(label+' Build depth tool did not navigate to the Depths tab');
  if(await page.locator('#depthTools [data-depth]').count()!==5)failures.push(label+' exact depth choices are not available after using Build depth tool');
  await page.locator('#depthTools [data-depth="3.5"]').click({force:true});
  const depthSvg=page.locator('#depthSvg');
  await page.evaluate(()=>{const el=document.querySelector('#depthMap'),r=el.getBoundingClientRect();window.scrollTo(0,window.scrollY+r.top-(window.innerHeight-r.height)/2)});
  await page.waitForTimeout(100);
  const depthBox=await depthSvg.boundingBox();
  if(!depthBox)failures.push(label+' depth canvas is not visible');
  else {
   await page.mouse.move(depthBox.x+depthBox.width*.48,depthBox.y+depthBox.height*.48);
   await page.mouse.down();await page.mouse.move(depthBox.x+depthBox.width*.53,depthBox.y+depthBox.height*.52,{steps:8});await page.mouse.up();await page.waitForTimeout(120);
   const paintedCells=await page.locator('#depthPaint rect').count();
   if(paintedCells===0)failures.push(label+' depth painting did not create visible depth cells');
   const depthSurfaceAudit=await page.evaluate(()=>{const group=document.querySelector('#depthPaint > g[filter="url(#depthSurfaceSoftening)"]'),filter=document.querySelector('#depthSvg #depthSurfaceSoftening feGaussianBlur'),surface=group?.querySelector('image');const renderer=[...document.scripts].find(script=>script.textContent.includes('function drawDepth()'))?.textContent||'';return{softened:!!group,blur:filter?.getAttribute('stdDeviation')||null,opacity:group?.getAttribute('opacity')||null,interpolatedSurface:!!surface&&(surface.getAttribute('href')||'').startsWith('data:image/png;base64,'),smoothKernel:renderer.includes('Math.exp(-dist/2.6)')&&renderer.includes('coverage*coverage*(3-2*coverage)'),fractionalKernel:renderer.includes('const dx=gx-ix,dy=gy-iy,dist=dx*dx+dy*dy')&&renderer.includes('Math.floor(gx)'),highResolution:renderer.includes('raster.width=1000;raster.height=810'),transparentGridCells:group?.querySelectorAll('g[opacity="0"] rect').length||0}});
   if(!depthSurfaceAudit.softened||!(Number(depthSurfaceAudit.blur)>0)||Number(depthSurfaceAudit.blur)>1.2||!depthSurfaceAudit.interpolatedSurface||!depthSurfaceAudit.smoothKernel||!depthSurfaceAudit.fractionalKernel||!depthSurfaceAudit.highResolution||depthSurfaceAudit.transparentGridCells===0)failures.push(label+' depth renderer must use a real interpolated raster surface, retain grid-cell diagnostics, and avoid excessive blur: '+JSON.stringify(depthSurfaceAudit));
   const depthAlignment=await page.evaluate(()=>{const edge=document.querySelector('#depthShoreline');return{outline:edge?.getAttribute('d')||'',shore:document.querySelector('#shoreline')?.getAttribute('d')||'',depthImage:document.querySelector('#depthLakeImage')?.getAttribute('src')||'',mapImage:document.querySelector('#constructionLakeImage')?.getAttribute('src')||'',edgeWidth:Number(edge?.getAttribute('stroke-width')||0),edgeDash:edge?.getAttribute('stroke-dasharray')||'',edgeOpacity:Number(edge?.getAttribute('stroke-opacity')||1)}});
   if(!depthAlignment.outline||depthAlignment.outline!==depthAlignment.shore)failures.push(label+' depth shoreline does not exactly match the construction shoreline');
   if(depthAlignment.depthImage!==depthAlignment.mapImage)failures.push(label+' depth map is using a different lake background from the construction map');
   if(depthAlignment.edgeDash||depthAlignment.edgeWidth>2.5||depthAlignment.edgeWidth<=0||depthAlignment.edgeOpacity<.5)failures.push(label+' depth editor shoreline must be a restrained continuous guide, not a heavy dashed construction outline: '+JSON.stringify(depthAlignment));
   const depthLegendAudit=await page.evaluate(()=>{const legend=document.querySelector('#depthLegend'),ramp=legend?.querySelector('.depth-legend-ramp');return{present:!!legend,accessible:legend?.getAttribute('aria-label')||'',labels:legend?.innerText||'',gradient:ramp?getComputedStyle(ramp).backgroundImage:''}});
   if(!depthLegendAudit.present||!depthLegendAudit.accessible.includes('shallow')||!depthLegendAudit.labels.includes('6.5 m+')||!depthLegendAudit.gradient.includes('linear-gradient'))failures.push(label+' depth colour legend is missing, inaccessible or not displaying its shallow-to-deep gradient: '+JSON.stringify(depthLegendAudit));
   await depthSvg.screenshot({path:path.join(root,'playtest-artifacts',label+'-depth-editor.png')});
   await page.locator('.nav [data-go="map"]').click();
   const undo=page.locator('#cftUndo'),redo=page.locator('#cftRedo');
   if(await undo.count()!==1)failures.push(label+' editor undo control is missing');
   else {
    if(await undo.isDisabled())failures.push(label+' depth stroke was not recorded in undo history');
    else {
     const beforeUndo=await page.evaluate(()=>({grid:(JSON.parse(localStorage.getItem('cft_construction_lake_lake_willow_meadow_001')||localStorage.getItem('cft_construction_lake_lake_newgame_001')||'{}').depthGrid||[]).flat().filter(v=>v!==null).length,history:JSON.parse(localStorage.getItem('cft_editor_history_170')||'{"undo":[],"redo":[]}').undo.length}));
     await undo.click();await page.waitForTimeout(120);
     const undoneCells=await page.locator('#depthPaint rect').count();
     const afterUndo=await page.evaluate(()=>({keys:Object.keys(localStorage).filter(k=>k.includes('construction_lake')),history:JSON.parse(localStorage.getItem('cft_editor_history_170')||'{"undo":[],"redo":[]}').undo.length,grids:Object.keys(localStorage).filter(k=>k.includes('construction_lake')).map(k=>({k,n:(JSON.parse(localStorage.getItem(k)||'{}').depthGrid||[]).flat().filter(v=>v!==null).length}))}));
     if(undoneCells>=paintedCells)failures.push(label+' undo did not remove depth stroke in place: '+JSON.stringify({paintedCells,undoneCells,beforeUndo,afterUndo}));
     if(await redo.isDisabled())failures.push(label+' redo was not enabled after undo');
     else {await redo.click();await page.waitForTimeout(120);await page.locator('.nav [data-go="depth"]').click();await page.waitForTimeout(80);if(await page.locator('#depthPaint rect').count()!==paintedCells)failures.push(label+' redo did not restore the depth stroke');}
    }
   }
  }
  // Exercise every selectable depth value through the visible editor and verify water-only storage.
  await page.locator('.nav [data-go="depth"]').click();
  await page.waitForFunction(()=>document.querySelector('#depth')?.classList.contains('active'));
  const depthChoices=['1.0','2.0','5.0','6.5'];
  for(const value of depthChoices){
   await page.locator('#depthTools [data-depth="'+value+'"]').click();
   await page.locator('#depthSvg').scrollIntoViewIfNeeded();
   const target=await page.evaluate(()=>{
    const svg=document.querySelector('#depthSvg'),shore=document.querySelector('#shoreline'),id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id;
    if(!svg||!shore||!id)return null;
    const key='cft_construction_lake_'+id,stored=JSON.parse(localStorage.getItem(key)||'{}'),grid=stored.depthGrid||[],vertices=window.CFTGetConstructionState?.().vertices||[];
    const inside=(x,y)=>window.CFTLakeGeometry?.contains(x,y)??false;
    const candidates=[];
    for(let gy=0;gy<64;gy++)for(let gx=0;gx<80;gx++){
     const x=(gx+.5)*12.5,y=(gy+.5)*(810/64);
     if((grid[gy]?.[gx]??null)===null&&inside(x,y)){
      const pt=svg.createSVGPoint();pt.x=x;pt.y=y;const screen=pt.matrixTransform(svg.getScreenCTM());candidates.push({x:screen.x,y:screen.y,gx,gy});
     }
    }
    return candidates.sort((a,b)=>Math.hypot(a.x-innerWidth/2,a.y-innerHeight/2)-Math.hypot(b.x-innerWidth/2,b.y-innerHeight/2))[0]||null;
   });
   if(!target){failures.push(label+' could not find an unpainted depth cell inside the water for '+value+'m');break;}
   await page.mouse.click(target.x,target.y);
   await page.waitForTimeout(80);
   const stored=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,d=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}');return(d.depthGrid||[]).flat().filter(v=>v!==null)});
   if(!stored.some(v=>Math.abs(Number(v)-Number(value))<0.001))failures.push(label+' selecting '+value+'m did not write that exact depth into the saved grid');
  }
  // Regression: a second overlapping depth stroke must blend toward its target, not overwrite existing bathymetry.
  const blendTarget=await page.evaluate(()=>{
   const svg=document.querySelector('#depthSvg'),id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id;
   const grid=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}').depthGrid||[];
   if(!svg||!window.CFTLakeGeometry?.contains||!window.CFTLakeGeometry?.distance)return null;
   let best=null,bestDistance=-1;
   for(let gy=0;gy<64;gy++)for(let gx=0;gx<80;gx++){
    const x=(gx+.5)*12.5,y=(gy+.5)*(810/64),distance=window.CFTLakeGeometry.distance(x,y);
    if((grid[gy]?.[gx]??null)===null&&window.CFTLakeGeometry.contains(x,y)&&distance>90&&distance>bestDistance){best={x,y,gx,gy};bestDistance=distance;}
   }
   if(!best)return null;
   return{...best};
  });
  if(!blendTarget)failures.push(label+' could not find a clear in-water cell for overlapping depth-brush regression');
  else{
   const screenTarget=async()=>page.evaluate(({x,y})=>{const svg=document.querySelector('#depthSvg'),pt=svg.createSVGPoint();pt.x=x;pt.y=y;const screen=pt.matrixTransform(svg.getScreenCTM());return{x:screen.x,y:screen.y}},blendTarget);
   await page.locator('#depthTools [data-depth="2.0"]').click();
   let screen=await screenTarget();await page.mouse.click(screen.x,screen.y);await page.waitForTimeout(80);
   const firstDepth=await page.evaluate(({gx,gy})=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,g=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}').depthGrid||[];return g[gy]?.[gx]??null;},blendTarget);
   await page.locator('#depthTools [data-depth="6.5"]').click();
   screen=await screenTarget();await page.mouse.click(screen.x,screen.y);await page.waitForTimeout(80);
   const blendedDepth=await page.evaluate(({gx,gy})=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,g=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}').depthGrid||[];return g[gy]?.[gx]??null;},blendTarget);
   if(firstDepth===null||Math.abs(firstDepth-2)>0.15)failures.push(label+' first depth stroke did not establish its selected depth: '+JSON.stringify({firstDepth,blendTarget}));
   if(blendedDepth===null||!(blendedDepth>firstDepth&&blendedDepth<6.5))failures.push(label+' overlapping depth stroke overwrote instead of blending existing bathymetry: '+JSON.stringify({firstDepth,blendedDepth,blendTarget}));
  }
  // On touch-capable profiles, use the actual touchscreen API rather than mouse emulation.
  if(contextOptions.hasTouch){
   const touchTarget=await page.evaluate(()=>{
    const svg=document.querySelector('#depthSvg'),vertices=window.CFTGetConstructionState?.().vertices||[],id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,grid=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}').depthGrid||[];
    if(!svg||vertices.length<3)return null;
    const inside=(x,y)=>window.CFTLakeGeometry?.contains(x,y)??false;
    for(let gy=0;gy<64;gy++)for(let gx=0;gx<80;gx++){const x=(gx+.5)*12.5,y=(gy+.5)*(810/64);if((grid[gy]?.[gx]??null)===null&&inside(x,y)){const r=svg.getBoundingClientRect();return{x:r.left+x/1000*r.width,y:r.top+y/810*r.height,gx,gy}}}
    return null;
   });
   const beforeTouch=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,d=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}');return(d.depthGrid||[]).flat().filter(v=>v!==null).length});
   if(!touchTarget)failures.push(label+' could not find an unpainted in-water cell for a real touchscreen tap');
   else {
    await page.touchscreen.tap(touchTarget.x,touchTarget.y);await page.waitForTimeout(120);
    const afterTouch=await page.evaluate(({gx,gy})=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,d=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}'),grid=d.depthGrid||[];return{count:grid.flat().filter(v=>v!==null).length,target:grid[gy]?.[gx]??null}},touchTarget);
    if(afterTouch.count<=beforeTouch||afterTouch.target===null)failures.push(label+' real touchscreen tap did not paint its intended in-water cell: '+JSON.stringify({beforeTouch,afterTouch,touchTarget}));
   }
  }
  const depthClipAudit=await page.evaluate(()=>{
   const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,grid=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}').depthGrid||[],shore=document.querySelector('#shoreline'),vertices=window.CFTGetConstructionState?.().vertices||[];
   const inside=(x,y)=>window.CFTLakeGeometry?.contains(x,y)??false;
   let painted=0,outside=[];
   for(let gy=0;gy<64;gy++)for(let gx=0;gx<80;gx++)if(grid[gy]?.[gx]!==null&&grid[gy]?.[gx]!==undefined){painted++;const x=(gx+.5)*12.5,y=(gy+.5)*(810/64);if(!inside(x,y))outside.push({gx,gy,value:grid[gy][gx]})}
   const clip=document.querySelector('#depthWaterClip path');
   const canonical=document.querySelector('#cftGeometryShoreline');return{painted,outside,paintClip:document.querySelector('#depthPaint')?.getAttribute('clip-path'),clipMatchesShore:!!clip&&clip.getAttribute('d')===(shore?.getAttribute('d')||''),canonicalMatchesShore:!!canonical&&canonical.getAttribute('d')===(shore?.getAttribute('d')||'')};
  });
  if(!depthClipAudit.painted||depthClipAudit.outside.length||depthClipAudit.paintClip!=='url(#depthWaterClip)'||!depthClipAudit.clipMatchesShore||!depthClipAudit.canonicalMatchesShore)failures.push(label+' depth grid or rendered clip is not constrained to the shoreline: '+JSON.stringify(depthClipAudit));
  // Make the construction SVG measurable before checking its rendered curve bounds (hidden SVGs report a zero box).
  await page.locator('.nav [data-go="map"]').click();
  await page.waitForFunction(()=>document.querySelector('#map')?.classList.contains('active'));
  // Geometry invariant: the editable shoreline polygon and its rendered outline must remain inside the lake canvas.
  const shorelineBoundsAudit=await page.evaluate(()=>{
   const svg=document.querySelector('#mapSvg'),path=document.querySelector('#shoreline'),state=window.CFTGetConstructionState?.()||{},pts=state.vertices||[];
   if(!svg||!path||pts.length<3)return{valid:false,reason:'missing shoreline geometry'};
   const vb=svg.viewBox?.baseVal,box=path.getBBox(),stroke=(parseFloat(getComputedStyle(path).strokeWidth)||0)/2,eps=.75;
   const inCanvas=pts.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>=vb.x+stroke-eps&&y>=vb.y+stroke-eps&&x<=vb.x+vb.width-stroke+eps&&y<=vb.y+vb.height-stroke+eps);
   const outlineInCanvas=box.x-stroke>=vb.x-eps&&box.y-stroke>=vb.y-eps&&box.x+box.width+stroke<=vb.x+vb.width+eps&&box.y+box.height+stroke<=vb.y+vb.height+eps;
   const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
   const intersects=(a,b,c,d)=>{const ab1=cross(a,b,c),ab2=cross(a,b,d),cd1=cross(c,d,a),cd2=cross(c,d,b);return ab1*ab2< -1e-7&&cd1*cd2< -1e-7};
   let selfIntersections=0;for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){if(j===i||j===(i+1)%pts.length||i===(j+1)%pts.length)continue;if(intersects(pts[i],pts[(i+1)%pts.length],pts[j],pts[(j+1)%pts.length]))selfIntersections++}
   let area=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];area+=a[0]*b[1]-b[0]*a[1]}area=Math.abs(area/2);
   return{valid:true,vertexCount:pts.length,inCanvas,outlineInCanvas,selfIntersections,area,viewBox:{x:vb.x,y:vb.y,width:vb.width,height:vb.height},bounds:{x:box.x,y:box.y,width:box.width,height:box.height},stroke};
  });
  if(!shorelineBoundsAudit.valid||!shorelineBoundsAudit.inCanvas||!shorelineBoundsAudit.outlineInCanvas||shorelineBoundsAudit.selfIntersections||shorelineBoundsAudit.area<1000)failures.push(label+' shoreline outline escaped the lake canvas or has invalid/self-intersecting geometry: '+JSON.stringify(shorelineBoundsAudit));
  await page.locator('.nav [data-go="map"]').click();
  // Seed isolated saved-layer data before auditing the finished-scene renderer.
  // The real editor paint/persistence workflows are exercised immediately afterwards.
  const finishedLayerFixture=await page.evaluate(()=>{
   const applied=window.CFTApplyLakeLayout?.('day-ticket'),id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,geometry=window.CFTLakeGeometry,state=window.CFTGetConstructionState?.()||{},island=state.islands?.[0];
   if(!applied?.fit||!id||!geometry?.contains||!geometry?.distance||!island)return null;
   const bankKey='cft_bankaccess_lake_'+id,bedKey='cft_materials_lake_'+id,landscapeKey='cft_landscape_lake_'+id;
   const previousBank=localStorage.getItem(bankKey),previousBed=localStorage.getItem(bedKey),previousLandscape=localStorage.getItem(landscapeKey);
   const bank=Array.from({length:32},()=>Array(40).fill(null)),bed=Array.from({length:64},()=>Array(80).fill(null));
   let bankCell=null,bedCell=null,lilyPoint=null,reedPoint=null;
   for(let y=0;y<32;y++)for(let x=0;x<40;x++){
    const px=(x+.5)*25,py=(y+.5)*(810/32);
    if(!bankCell&&!geometry.contains(px,py)&&geometry.distance(px,py)<=48)bankCell={x,y};
    if(!lilyPoint&&geometry.contains(px,py))lilyPoint={x:px,y:py};
    if(!reedPoint&&!geometry.contains(px,py)&&geometry.distance(px,py)<=48)reedPoint={x:px,y:py};
   }
   for(let y=0;y<64&&!bedCell;y++)for(let x=0;x<80;x++){const px=(x+.5)*12.5,py=(y+.5)*(810/64);if(geometry.contains(px,py)){bedCell={x,y};break}}
   if(!bankCell||!bedCell||!lilyPoint||!reedPoint||typeof window.CFTSetLandscapeObjects!=='function')return null;
   bank[bankCell.y][bankCell.x]='grass';bed[bedCell.y][bedCell.x]='weed';
   const habitat=[{type:'lilies',x:lilyPoint.x,y:lilyPoint.y,rotation:0},{type:'reeds',x:reedPoint.x,y:reedPoint.y,rotation:0},{type:'oak',x:island.x,y:island.y,rotation:0}];
   localStorage.setItem(bankKey,JSON.stringify({bank,paths:[[[120,120],[180,160]]]}));
   localStorage.setItem(bedKey,JSON.stringify(bed));
   window.CFTSetLandscapeObjects(habitat);
   return{id,bankKey,bedKey,landscapeKey,previousBank,previousBed,previousLandscape,bankCell,bedCell,lilyPoint,reedPoint};
  });
  if(!finishedLayerFixture)failures.push(label+' could not prepare isolated saved-layer renderer fixture');
  const view=page.locator('#toggleLakeView');
  if(await view.count()!==1)failures.push(label+' finished-lake view control is missing');
  else {await view.click();const finishedAudit=await page.locator('#mapArea').evaluate(el=>({active:el.classList.contains('lake-view-mode'),newGameLand:el.classList.contains('newgame-land'),overlays:['#shoreline','#pegs','#depthLayer','#landscapeObjects','#lakeBedLayer','#bankAccessLayer'].filter(sel=>{const node=el.querySelector(sel);return node&&getComputedStyle(node).display!=='none'}),notice:document.querySelector('#finishedViewNotice')?.textContent||'',button:document.querySelector('#toggleLakeView')?.textContent||''}));if(!finishedAudit.active)failures.push(label+' finished-lake view did not activate');if(!finishedAudit.newGameLand){const sceneAudit=await page.locator('#cftPlayerFinishedScene').evaluate(el=>({visible:!!el&&getComputedStyle(el).display!=='none'&&el.querySelector('path')!==null,waterRaster:!!el?.querySelector('image'),depthSurface:!!el?.querySelector('image[data-render-layer="depth-bathymetry"]'),pegMarkers:el?.querySelectorAll('circle').length||0,bank:!!el?.querySelector('[data-render-layer="bank-finishes"]'),paths:!!el?.querySelector('[data-render-layer="bank-access-paths"]'),bed:!!el?.querySelector('[data-render-layer="lake-bed-materials"]'),habitat:!!el?.querySelector('[data-render-layer="aquatic-habitat"]'),lilies:el?.querySelectorAll('[data-habitat-kind="lilies"]').length||0,reeds:el?.querySelectorAll('[data-habitat-kind="reeds"]').length||0,islandVegetation:el?.querySelectorAll('[data-island-vegetation="true"]').length||0,bedIndex:[...(el?.children||[])].findIndex(n=>n.getAttribute?.('data-render-layer')==='lake-bed-materials'),depthIndex:[...(el?.children||[])].findIndex(n=>n.tagName?.toLowerCase()==='image'),finalEdgeIndex:[...(el?.children||[])].map(n=>n.tagName?.toLowerCase()==='path'&&n.getAttribute('stroke')==='#e0d6a8'?1:0).lastIndexOf(1),finalEdgeFill:[...(el?.children||[])].filter(n=>n.tagName?.toLowerCase()==='path'&&n.getAttribute('stroke')==='#e0d6a8').at(-1)?.getAttribute('fill')||null})).catch(()=>({visible:false,waterRaster:false,pegMarkers:0,bank:false,paths:false,bed:false,habitat:false,lilies:0,reeds:0}));if(!sceneAudit.visible||!sceneAudit.bank||!sceneAudit.paths||!sceneAudit.bed||!sceneAudit.depthSurface||!sceneAudit.habitat||sceneAudit.lilies!==1||sceneAudit.reeds!==1||sceneAudit.islandVegetation!==1||sceneAudit.finalEdgeFill!=='none'||sceneAudit.bedIndex<0||sceneAudit.depthIndex<0||sceneAudit.finalEdgeIndex<=sceneAudit.depthIndex||!finishedAudit.notice.includes('saved shoreline, bank finishes, access paths, habitat and lake-bed materials')||finishedAudit.button!=='Return to editor')failures.push(label+' custom finished-lake scene is missing or its limitation notice/control is incorrect: '+JSON.stringify({finishedAudit,sceneAudit}));}if(await page.locator('#mapTools').isVisible())failures.push(label+' editor tools remain visible in finished-lake view');await page.locator('#mapArea').screenshot({path:path.join(root,'playtest-artifacts',label+'-finished-lake.png')});await view.click();if(await page.locator('#mapArea').evaluate(el=>el.classList.contains('lake-view-mode')))failures.push(label+' finished-lake view did not return to editor');
  // Remove only the temporary renderer fixture, then reload to rehydrate the real editor state.
  if(finishedLayerFixture){await page.evaluate(f=>{if(f.previousBank===null)localStorage.removeItem(f.bankKey);else localStorage.setItem(f.bankKey,f.previousBank);if(f.previousBed===null)localStorage.removeItem(f.bedKey);else localStorage.setItem(f.bedKey,f.previousBed);if(f.previousLandscape===null)localStorage.removeItem(f.landscapeKey);else localStorage.setItem(f.landscapeKey,f.previousLandscape)},finishedLayerFixture);await page.reload({waitUntil:'domcontentloaded'});await page.waitForTimeout(650);await page.locator('.nav [data-go="map"]').click();await page.waitForTimeout(100);}}
  // Bank finishes must paint against the same editable shoreline geometry on touch and desktop.
  await page.locator('#bankAccessPanel [data-finish="grass"]').click();
  await page.locator('#bankPaintEnable').click();
  await page.locator('#mapSvg').scrollIntoViewIfNeeded();
   await page.waitForTimeout(80);
  const bankTargets=await page.evaluate(()=>{const state=window.CFTGetConstructionState?.(),pts=state?.vertices||[],svg=document.querySelector('#mapSvg');if(pts.length<3||!svg)return null;const p=pts[0],q=pts[1],cx=pts.reduce((n,v)=>n+v[0],0)/pts.length,cy=pts.reduce((n,v)=>n+v[1],0)/pts.length,dx=q[0]-p[0],dy=q[1]-p[1],n=Math.hypot(dx,dy)||1,mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;let nx=-dy/n,ny=dx/n;if(nx*(mx-cx)+ny*(my-cy)<0){nx=-nx;ny=-ny}const screenAt=d=>{const pt=svg.createSVGPoint();pt.x=mx+nx*d;pt.y=my+ny*d;const screen=pt.matrixTransform(svg.getScreenCTM());return{x:screen.x,y:screen.y}};return{near:screenAt(18),far:screenAt(110)}});
  if(contextOptions.hasTouch)await page.touchscreen.tap(bankTargets.near.x,bankTargets.near.y);else await page.mouse.click(bankTargets.near.x,bankTargets.near.y);
  if(await page.locator('#bankAccessLayer rect').count()===0)failures.push(label+' bank finishing did not paint any bank cells');
  const bankPaintedBeforeUndo=await page.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('cft_bankaccess_lake_')),d=k?JSON.parse(localStorage.getItem(k)||'{}'):{bank:[]};return(d.bank||[]).flat().filter(Boolean).length});
  const bankGeometryAudit=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,d=JSON.parse(localStorage.getItem('cft_bankaccess_lake_'+id)||'{}'),geometry=window.CFTLakeGeometry;let invalid=0,eligible=0;for(let y=0;y<32;y++)for(let x=0;x<40;x++)if(d.bank?.[y]?.[x]){const cx=(x+.5)*25,cy=(y+.5)*(810/32);if(geometry.contains(cx,cy)||geometry.distance(cx,cy)>48)invalid++;else eligible++}return{invalid,eligible,visible:document.querySelectorAll('#bankAccessLayer rect').length}});
  if(bankGeometryAudit.invalid||bankGeometryAudit.visible!==bankGeometryAudit.eligible)failures.push(label+' bank finishes are not constrained to the current outside-bank margin: '+JSON.stringify(bankGeometryAudit));
  if(await page.locator('#cftUndo').isDisabled())failures.push(label+' bank finish paint was not recorded for undo');
  else{
   await page.locator('#cftUndo').click();await page.waitForTimeout(100);
   const bankAfterUndo=await page.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('cft_bankaccess_lake_')),d=k?JSON.parse(localStorage.getItem(k)||'{}'):{bank:[]};return{cells:(d.bank||[]).flat().filter(Boolean).length,visible:document.querySelectorAll('#bankAccessLayer rect').length}});
   if(bankAfterUndo.cells!==0||bankAfterUndo.visible!==0)failures.push(label+' bank finish Undo did not restore the empty layer: '+JSON.stringify(bankAfterUndo));
   if(await page.locator('#cftRedo').isDisabled())failures.push(label+' bank finish Undo did not enable Redo');
   else{await page.locator('#cftRedo').click();await page.waitForTimeout(100);const bankAfterRedo=await page.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('cft_bankaccess_lake_')),d=k?JSON.parse(localStorage.getItem(k)||'{}'):{bank:[]};return{cells:(d.bank||[]).flat().filter(Boolean).length,visible:document.querySelectorAll('#bankAccessLayer rect').length}});if(bankAfterRedo.cells!==bankPaintedBeforeUndo||bankAfterRedo.visible!==bankPaintedBeforeUndo)failures.push(label+' bank finish Redo did not restore the painted layer: '+JSON.stringify({bankPaintedBeforeUndo,bankAfterRedo}));}
  }
  // Access paths are a separate workflow: trace from near the shoreline out onto land.
  await page.locator('#bankPathMode').click();
  // Clicking the tool button may scroll the page; recompute screen coordinates afterwards.
  await page.locator('#mapSvg').scrollIntoViewIfNeeded();
  await page.waitForTimeout(80);
  const pathTargets=await page.evaluate(()=>{const state=window.CFTGetConstructionState?.(),pts=state?.vertices||[],svg=document.querySelector('#mapSvg');if(pts.length<3||!svg)return null;const p=pts[0],q=pts[1],cx=pts.reduce((n,v)=>n+v[0],0)/pts.length,cy=pts.reduce((n,v)=>n+v[1],0)/pts.length,dx=q[0]-p[0],dy=q[1]-p[1],n=Math.hypot(dx,dy)||1,mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;let nx=-dy/n,ny=dx/n;if(nx*(mx-cx)+ny*(my-cy)<0){nx=-nx;ny=-ny}const screenAt=d=>{const pt=svg.createSVGPoint();pt.x=mx+nx*d;pt.y=my+ny*d;const screen=pt.matrixTransform(svg.getScreenCTM());return{x:screen.x,y:screen.y}};return{near:screenAt(18),far:screenAt(110)}});
  await page.mouse.click(pathTargets.near.x,pathTargets.near.y);
  await page.mouse.click(pathTargets.far.x,pathTargets.far.y);
  await page.locator('#bankPathFinish').click();
  const savedBankPaths=await page.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('cft_bankaccess_lake_'));return k?JSON.parse(localStorage.getItem(k)||'{}').paths||[]:[]});
  if(savedBankPaths.length!==1||await page.locator('#bankAccessLayer polyline').count()<2){const bankDebug=await page.evaluate(()=>({status:document.querySelector('#bankAccessStatus')?.textContent,mode:document.querySelector('#bankAccessPanel')?.dataset.enabled,rects:document.querySelectorAll('#bankAccessLayer rect').length,polylines:document.querySelectorAll('#bankAccessLayer polyline').length,save:Object.keys(localStorage).filter(k=>k.includes('bankaccess')).map(k=>({k,value:localStorage.getItem(k)}))}));failures.push(label+' bank access path did not complete and persist: '+JSON.stringify({savedBankPaths,bankDebug,bankTargets}));}
  // Reload must restore a completed path from the active lake's saved state.
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForTimeout(650);
  await page.locator('.nav [data-go="map"]').click();
  await page.waitForTimeout(100);
  const reloadedBank=await page.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('cft_bankaccess_lake_'));return k?JSON.parse(localStorage.getItem(k)||'{}'):{bank:[],paths:[]}});
  const reloadedBankCells=(reloadedBank.bank||[]).flat().filter(Boolean).length;
  if(reloadedBank.paths?.length!==1||await page.locator('#bankAccessLayer polyline').count()<2)failures.push(label+' completed bank path did not survive reload');
  if(reloadedBankCells<1||await page.locator('#bankAccessLayer rect').count()<1)failures.push(label+' bank finish did not survive reload in both saved data and visible rendering');
  // Erase must remove a painted bank cell and persist that removal, not merely change the tool label.
  await page.locator('#bankAccessErase').click();
  const eraseButton=page.locator('#bankAccessErase');
  if(await eraseButton.getAttribute('aria-pressed')!=='true'||!(await eraseButton.textContent()).includes('Exit erase mode'))failures.push(label+' Erase mode does not expose its active state to the player');
  await eraseButton.click();
  if(await eraseButton.getAttribute('aria-pressed')!=='false'||!(await eraseButton.textContent()).includes('Erase mode'))failures.push(label+' player cannot clearly exit Erase mode');
  await eraseButton.click();
  // The erase control sits below the map. Return the map to the visible viewport before
  // deriving screen coordinates; otherwise the SVG CTM can point above the viewport.
  await page.locator('#mapSvg').scrollIntoViewIfNeeded();
  await page.waitForTimeout(80);
  const eraseTarget=await page.evaluate(()=>{const svg=document.querySelector('#mapSvg'),r=document.querySelector('#bankAccessLayer rect');if(!svg||!r)return null;const x=Number(r.getAttribute('x'))+Number(r.getAttribute('width'))/2,y=Number(r.getAttribute('y'))+Number(r.getAttribute('height'))/2,p=svg.createSVGPoint();p.x=x;p.y=y;const q=p.matrixTransform(svg.getScreenCTM());return{x:q.x,y:q.y}});
  if(!eraseTarget)failures.push(label+' could not locate a rendered bank cell for erase regression');
  else await page.mouse.click(eraseTarget.x,eraseTarget.y);
  const afterBankErase=await page.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('cft_bankaccess_lake_')),d=k?JSON.parse(localStorage.getItem(k)||'{}'):{bank:[]};return{cells:(d.bank||[]).flat().filter(Boolean).length,visible:document.querySelectorAll('#bankAccessLayer rect').length}});
  if(afterBankErase.cells>=reloadedBankCells||afterBankErase.visible>=reloadedBankCells)failures.push(label+' bank erase did not remove the selected painted cell: '+JSON.stringify({reloadedBankCells,afterBankErase}));
  if(await page.locator('#cftUndo').isDisabled())failures.push(label+' bank Erase action was not recorded for undo');
  else{await page.locator('#cftUndo').click();await page.waitForTimeout(100);const bankEraseUndo=await page.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('cft_bankaccess_lake_')),d=k?JSON.parse(localStorage.getItem(k)||'{}'):{bank:[]};return{cells:(d.bank||[]).flat().filter(Boolean).length,visible:document.querySelectorAll('#bankAccessLayer rect').length}});if(bankEraseUndo.cells!==reloadedBankCells||bankEraseUndo.visible!==reloadedBankCells)failures.push(label+' Undo did not restore the erased bank cell: '+JSON.stringify(bankEraseUndo));if(await page.locator('#cftRedo').isDisabled())failures.push(label+' bank Erase Undo did not enable Redo');else{await page.locator('#cftRedo').click();await page.waitForTimeout(100);const bankEraseRedo=await page.evaluate(()=>({cells:(JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('cft_bankaccess_lake_')))||'{}').bank||[]).flat().filter(Boolean).length,visible:document.querySelectorAll('#bankAccessLayer rect').length}));if(bankEraseRedo.cells!==afterBankErase.cells||bankEraseRedo.visible!==afterBankErase.visible)failures.push(label+' Redo did not reapply bank Erase: '+JSON.stringify(bankEraseRedo));}}
  // Clear must remove both painted bank cells and completed paths, and persist the empty state.
  await page.locator('#bankAccessClear').click();
  const clearedBank=await page.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('cft_bankaccess_lake_'));return k?JSON.parse(localStorage.getItem(k)||'{}'):{bank:[],paths:[]}});
  if(await page.locator('#bankAccessLayer rect').count()!==0||await page.locator('#bankAccessLayer polyline').count()!==0)failures.push(label+' clear bank & paths left visible bank objects behind');
  if(await page.locator('#bankAccessErase').getAttribute('aria-pressed')!=='false')failures.push(label+' Clear did not reset the visible Erase mode state');
  if(clearedBank.paths?.length!==0||clearedBank.bank?.some(row=>row.some(Boolean)))failures.push(label+' clear bank & paths did not persist an empty bank save');
  if(await page.locator('#cftUndo').isDisabled())failures.push(label+' bank Clear was not recorded for undo');
  else{await page.locator('#cftUndo').click();await page.waitForTimeout(100);const bankClearUndo=await page.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('cft_bankaccess_lake_')),d=k?JSON.parse(localStorage.getItem(k)||'{}'):{bank:[],paths:[]};return{cells:(d.bank||[]).flat().filter(Boolean).length,paths:(d.paths||[]).length,visibleCells:document.querySelectorAll('#bankAccessLayer rect').length,visiblePaths:document.querySelectorAll('#bankAccessLayer polyline').length}});if(bankClearUndo.paths!==1||bankClearUndo.visiblePaths<2)failures.push(label+' Undo did not restore bank access paths after Clear: '+JSON.stringify(bankClearUndo));if(await page.locator('#cftRedo').isDisabled())failures.push(label+' bank Clear Undo did not enable Redo');else{await page.locator('#cftRedo').click();await page.waitForTimeout(100);const bankClearRedo=await page.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('cft_bankaccess_lake_')),d=k?JSON.parse(localStorage.getItem(k)||'{}'):{bank:[],paths:[]};return{cells:(d.bank||[]).flat().filter(Boolean).length,paths:(d.paths||[]).length,visible:document.querySelectorAll('#bankAccessLayer rect,#bankAccessLayer polyline').length}});if(bankClearRedo.cells||bankClearRedo.paths||bankClearRedo.visible)failures.push(label+' Redo did not reapply bank Clear: '+JSON.stringify(bankClearRedo));}}
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForTimeout(650);
  await page.locator('.nav [data-go="map"]').click();await page.waitForTimeout(100);
  const afterClearReload=await page.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('cft_bankaccess_lake_'));return k?JSON.parse(localStorage.getItem(k)||'{}'):{bank:[],paths:[]}});
  if(afterClearReload.paths?.length!==0||afterClearReload.bank?.some(row=>row.some(Boolean))||await page.locator('#bankAccessLayer rect').count()!==0||await page.locator('#bankAccessLayer polyline').count()!==0)failures.push(label+' cleared bank objects reappeared after reload');
  // Lake-bed editing must support direct erase even after painting has been disabled.
  await page.locator('#lakeBedEnable').click();
  await page.locator('#lakeBedChoices [data-material="weed"]').click();
  await page.locator('#mapSvg').scrollIntoViewIfNeeded();
  await page.waitForTimeout(80);
  const materialStrokeTargets=await page.evaluate(()=>{
   const svg=document.querySelector('#mapSvg'),r=svg?.getBoundingClientRect();if(!svg||!r)return null;
   const inside=(x,y)=>window.CFTLakeGeometry?.contains(x,y)??false;let best=null;
   for(let y=4;y<60;y++){let run=[];for(let x=0;x<80;x++){if(inside((x+.5)*12.5,(y+.5)*(810/64)))run.push(x);else{if(run.length>(best?.xs.length||0))best={y,xs:run.slice()};run=[]}}if(run.length>(best?.xs.length||0))best={y,xs:run.slice()}}
   if(!best||best.xs.length<12)return null;const screen=x=>({x:r.left+((x+.5)*12.5)/1000*r.width,y:r.top+((best.y+.5)*(810/64))/810*r.height});
   return{start:screen(best.xs[1]),end:screen(best.xs[best.xs.length-2]),row:best.y,first:best.xs[1],last:best.xs[best.xs.length-2]};
  });
  if(!materialStrokeTargets)failures.push(label+' could not find a long interior lake-bed brush path');
  else{await page.mouse.move(materialStrokeTargets.start.x,materialStrokeTargets.start.y);await page.mouse.down();await page.mouse.move(materialStrokeTargets.end.x,materialStrokeTargets.end.y,{steps:1});await page.mouse.up();}

  const materialPainted=await page.evaluate((path)=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,key='cft_materials_lake_'+id,g=JSON.parse(localStorage.getItem(key)||'[]'),row=path?g[path.row]||[]:[],segment=path?row.slice(path.first,path.last+1):[];return{cells:g.flat().filter(Boolean).length,visible:document.querySelectorAll('#lakeBedLayer rect').length,key,strokeCells:segment.filter(v=>v==='weed').length,expectedStrokeCells:segment.length,row:path?.row??-1,first:path?.first??-1,last:path?.last??-1}},materialStrokeTargets);
  if(materialPainted.cells<1||materialPainted.visible<1)failures.push(label+' lake-bed material did not paint and persist: '+JSON.stringify(materialPainted));
  if(materialPainted.expectedStrokeCells<5||materialPainted.strokeCells!==materialPainted.expectedStrokeCells)failures.push(label+' lake-bed drag left gaps between pointer events instead of interpolating a continuous brush stroke: '+JSON.stringify(materialPainted));
  if(await page.locator('#cftUndo').isDisabled())failures.push(label+' lake-bed paint was not recorded for undo');
  else{await page.locator('#cftUndo').click();await page.waitForTimeout(100);const materialUndo=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,g=JSON.parse(localStorage.getItem('cft_materials_lake_'+id)||'[]');return{cells:g.flat().filter(Boolean).length,visible:document.querySelectorAll('#lakeBedLayer rect').length}});if(materialUndo.cells!==0||materialUndo.visible!==0)failures.push(label+' lake-bed Undo did not remove painted material: '+JSON.stringify(materialUndo));if(await page.locator('#cftRedo').isDisabled())failures.push(label+' lake-bed Undo did not enable Redo');else{await page.locator('#cftRedo').click();await page.waitForTimeout(100);const materialRedo=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,g=JSON.parse(localStorage.getItem('cft_materials_lake_'+id)||'[]');return{cells:g.flat().filter(Boolean).length,visible:document.querySelectorAll('#lakeBedLayer rect').length}});if(materialRedo.cells!==materialPainted.cells||materialRedo.visible!==materialPainted.visible)failures.push(label+' lake-bed Redo did not restore painted material: '+JSON.stringify({materialPainted,materialRedo}));}}
  const materialClipAudit=await page.evaluate(()=>{const clip=document.querySelector('#lakeBedClipPath'),d=clip?.getAttribute('d')||'',shore=document.querySelector('#shoreline')?.getAttribute('d')||'',islands=(window.CFTGetConstructionState?.()?.islands||[]).filter(o=>o&&[o.x,o.y,o.rx,o.ry].every(Number.isFinite)&&o.rx>=18&&o.ry>=14);const suffix=d.startsWith(shore)?d.slice(shore.length).trim():'';return{clip:d,shore,units:document.querySelector('#lakeBedClip')?.getAttribute('clipPathUnits'),islandCount:islands.length,subpaths:suffix?suffix.split(/\\s+M/).length:0,startsWithShore:d.startsWith(shore)}});
  if(!materialClipAudit.clip||!materialClipAudit.startsWithShore||materialClipAudit.subpaths<materialClipAudit.islandCount||materialClipAudit.units!=='userSpaceOnUse')failures.push(label+' lake-bed material clip does not retain the curved shoreline and island cut-outs: '+JSON.stringify(materialClipAudit));
  // Material influence must be measured against the whole in-water grid, not only painted cells.
  const lakeBedAreaAudit=await page.evaluate(()=>{
    const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,key='cft_materials_lake_'+id,original=localStorage.getItem(key),rows=64,cols=80,inside=(x,y)=>window.CFTLakeGeometry?.contains(x,y)??false,valid=[];
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(inside((x+.5)*12.5,(y+.5)*(810/64)))valid.push([x,y]);
    const sparse=Array.from({length:rows},()=>Array(cols).fill(null));if(valid[0])sparse[valid[0][1]][valid[0][0]]='weed';
    localStorage.setItem(key,JSON.stringify(sparse));const sparseStats=window.CFTGetLakeBedSummary?.();
    const full=Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x)=>inside((x+.5)*12.5,(y+.5)*(810/64))?'weed':null));
    localStorage.setItem(key,JSON.stringify(full));const fullStats=window.CFTGetLakeBedSummary?.();
    if(original===null)localStorage.removeItem(key);else localStorage.setItem(key,original);
    return{interiorCells:valid.length,sparseStats,fullStats};
  });
  if(lakeBedAreaAudit.interiorCells<20||lakeBedAreaAudit.sparseStats?.areaCells!==lakeBedAreaAudit.interiorCells)failures.push(label+' lake-bed area denominator did not match valid in-water grid cells: '+JSON.stringify(lakeBedAreaAudit));
  if(lakeBedAreaAudit.sparseStats?.mappedCells!==1||Math.abs((lakeBedAreaAudit.sparseStats?.coverage||0)-(1/lakeBedAreaAudit.interiorCells))>1e-8||Math.abs((lakeBedAreaAudit.sparseStats?.foraging||0)-(.9/lakeBedAreaAudit.interiorCells))>1e-8)failures.push(label+' a single weed cell was incorrectly treated as the whole lake bed: '+JSON.stringify(lakeBedAreaAudit));
  if(lakeBedAreaAudit.fullStats?.mappedCells!==lakeBedAreaAudit.interiorCells||Math.abs((lakeBedAreaAudit.fullStats?.coverage||0)-1)>1e-8||Math.abs((lakeBedAreaAudit.fullStats?.ratio?.weed||0)-1)>1e-8||Math.abs((lakeBedAreaAudit.fullStats?.foraging||0)-.9)>1e-8)failures.push(label+' fully mapped weed bed did not produce the expected whole-area foraging value: '+JSON.stringify(lakeBedAreaAudit));
  // Controlled longitudinal ecology comparison: identical stock/water state, no husbandry,
  // and the same 12 day sequence; only lake-bed coverage differs.
  const ecologyFixture=await page.evaluate(()=>{
    const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id;
    if(!id)return null;
    const cols=80,rows=64,inside=(x,y)=>window.CFTLakeGeometry?.contains(x,y)??false;
    return{id,opsKey:'cft_ops_lake_'+id,materialKey:'cft_materials_lake_'+id,stockKey:'cft_stock_lake_'+id,
      empty: Array.from({length:rows},()=>Array(cols).fill(null)),
      weed: Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x)=>inside((x+.5)*12.5,(y+.5)*(810/64))?'weed':null)),
      gravel: Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x)=>inside((x+.5)*12.5,(y+.5)*(810/64))?'gravel':null)),
      silt: Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x)=>inside((x+.5)*12.5,(y+.5)*(810/64))?'silt':null)),
      clay: Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x)=>inside((x+.5)*12.5,(y+.5)*(810/64))?'clay':null)),
      mixed: (()=>{let n=0;return Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x)=>inside((x+.5)*12.5,(y+.5)*(810/64))?['gravel','silt','clay','weed'][n++%4]:null))})(),
      initial:{day:1,cash:8500,carp:180,avg:8,oxygen:8.2,waterQuality:82,nutrientLoad:18,temp:10.5,reputation:55,feedToday:false,tested:false,aerated:false,stocked:false,last:'Controlled ecology fixture',lastNet:0},
      originalOps:localStorage.getItem('cft_ops_lake_'+id),
      originalMaterials:localStorage.getItem('cft_materials_lake_'+id),
      originalStock:localStorage.getItem('cft_stock_lake_'+id)};
  });
  let ecologyTrial=null;
  if(!ecologyFixture)failures.push(label+' multi-day ecology comparison has no active lake fixture');
  else{
    const runEcologyScenario=async(materials)=>{
      await page.evaluate(({opsKey,materialKey,initial,materials})=>{
        localStorage.setItem(opsKey,JSON.stringify(initial));
        localStorage.setItem(materialKey,JSON.stringify(materials));
      },{opsKey:ecologyFixture.opsKey,materialKey:ecologyFixture.materialKey,initial:ecologyFixture.initial,materials});
      await page.reload({waitUntil:'domcontentloaded'});
      await page.waitForSelector('.nav [data-go="operate"]');
      await page.locator('.nav [data-go="operate"]').click();
      for(let day=0;day<12;day++){await page.locator('#opsAdvance').click();await page.waitForTimeout(20);}
      return page.evaluate(key=>JSON.parse(localStorage.getItem(key)||'null'),ecologyFixture.opsKey);
    };
    try{
      const baseline=await runEcologyScenario(ecologyFixture.empty);
      const scenarios={};
      for(const material of ['weed','gravel','silt','clay','mixed'])scenarios[material]=await runEcologyScenario(ecologyFixture[material]);
      ecologyTrial={baseline,...scenarios};
    }finally{
      await page.evaluate(({opsKey,materialKey,originalOps,originalMaterials})=>{
        if(originalOps===null)localStorage.removeItem(opsKey);else localStorage.setItem(opsKey,originalOps);
        if(originalMaterials===null)localStorage.removeItem(materialKey);else localStorage.setItem(materialKey,originalMaterials);
      },ecologyFixture);
      await page.reload({waitUntil:'domcontentloaded'});
      await page.waitForSelector('.nav [data-go="map"]');
      await page.locator('.nav [data-go="map"]').click();
      await page.waitForFunction(()=>document.querySelector('#map')?.classList.contains('active'));
    }
  }
  if(ecologyTrial){
    const b=ecologyTrial.baseline,order=['clay','silt','mixed','gravel','weed'];
    if(!b||order.some(name=>!ecologyTrial[name]))failures.push(label+' multi-material ecology comparison returned incomplete saved state');
    else{
      const metrics=value=>({day:value.day,averageCarpWeight:value.avg,nutrientLoad:value.nutrientLoad,waterQuality:value.waterQuality});
      for(const [name,value] of Object.entries(ecologyTrial)){
        if(value.day!==13)failures.push(label+' '+name+' ecology fixture did not advance exactly 12 days: '+JSON.stringify(metrics(value)));
      }
      let previous=b;
      for(const name of order){
        const value=ecologyTrial[name];
        if(!(value.avg>previous.avg))failures.push(label+' expected natural growth to increase with mapped-bed foraging potential from '+(previous===b?'unmapped':order[order.indexOf(name)-1])+' to '+name+': '+JSON.stringify({previous:metrics(previous),current:metrics(value)}));
        if(!(value.nutrientLoad<previous.nutrientLoad))failures.push(label+' expected nutrient load to fall as mapped-bed foraging potential rises from '+name+': '+JSON.stringify({previous:metrics(previous),current:metrics(value)}));
        if(!(value.waterQuality>previous.waterQuality))failures.push(label+' expected water quality to improve as mapped-bed foraging potential rises to '+name+': '+JSON.stringify({previous:metrics(previous),current:metrics(value)}));
        previous=value;
      }
      console.log(label+' 12-day multi-material ecology comparison '+JSON.stringify(Object.fromEntries(Object.entries(ecologyTrial).map(([name,value])=>[name,metrics(value)]))));
    }
  }
  // Full-year climate and oxygen-balance regression: seasonal continuity must coexist with sustainable baseline water.
  if(ecologyFixture){
    const runAnnualScenario=async(carp)=>{
      const initial={...ecologyFixture.initial,carp};
      await page.evaluate(({key,materialKey,initial,materials})=>{localStorage.setItem(key,JSON.stringify(initial));localStorage.setItem(materialKey,JSON.stringify(materials));},{key:ecologyFixture.opsKey,materialKey:ecologyFixture.materialKey,initial,materials:ecologyFixture.empty});
      await page.reload({waitUntil:'domcontentloaded'});
      await page.waitForSelector('.nav [data-go="operate"]');
      await page.locator('.nav [data-go="operate"]').click();
      const trace=[];
      for(let day=0;day<120;day++){
        await page.locator('#opsAdvance').click();
        await page.waitForTimeout(10);
        trace.push(await page.evaluate(key=>{const s=JSON.parse(localStorage.getItem(key)||'{}');return{day:s.day,temp:s.temp,oxygen:s.oxygen,waterQuality:s.waterQuality,nutrientLoad:s.nutrientLoad,avg:s.avg,carp:s.carp};},ecologyFixture.opsKey));
      }
      return trace;
    };
    try{
      const scenarios={
        empty:await runAnnualScenario(0),
        lowStock:await runAnnualScenario(20),
        baseline:await runAnnualScenario(180),
        overstocked:await runAnnualScenario(400)
      };
      const stats=trace=>({days:trace.length,finalDay:trace.at(-1)?.day,minOxygen:+Math.min(...trace.map(v=>v.oxygen)).toFixed(2),finalOxygen:+trace.at(-1)?.oxygen.toFixed(2),finalQuality:+trace.at(-1)?.waterQuality.toFixed(2),finalNutrients:+trace.at(-1)?.nutrientLoad.toFixed(2),minTemp:+Math.min(...trace.map(v=>v.temp)).toFixed(2),maxTemp:+Math.max(...trace.map(v=>v.temp)).toFixed(2)});
      for(const [name,trace] of Object.entries(scenarios)){
        const bad=trace.filter((v,i)=>!Number.isFinite(v.temp)||v.temp<10.4||v.temp>21.1||(i>0&&Math.abs(v.temp-trace[i-1].temp)>.6)||![v.oxygen,v.waterQuality,v.nutrientLoad,v.avg].every(Number.isFinite));
        if(trace.length!==120||trace[119]?.day!==121)failures.push(label+' '+name+' annual ecology scenario did not complete 120 days: '+JSON.stringify(stats(trace)));
        if(bad.length)failures.push(label+' '+name+' seasonal/ecology values became discontinuous or invalid: '+JSON.stringify(bad.slice(0,5)));
      }
      const emptyStats=stats(scenarios.empty),lowStats=stats(scenarios.lowStock),baseStats=stats(scenarios.baseline),highStats=stats(scenarios.overstocked);
      if(emptyStats.minOxygen<7||emptyStats.finalOxygen<8.5)failures.push(label+' zero-stock open water failed to recover naturally across the annual cycle: '+JSON.stringify(emptyStats));
      if(lowStats.minOxygen<7||lowStats.finalOxygen<8.5)failures.push(label+' low-stock open water failed to remain naturally oxygenated: '+JSON.stringify(lowStats));
      if(baseStats.minOxygen<5.5||baseStats.finalOxygen<7)failures.push(label+' baseline 180-carp fishery suffered chronic annual oxygen drift: '+JSON.stringify(baseStats));
      if(!(highStats.minOxygen<baseStats.minOxygen-1)||!(highStats.finalQuality<baseStats.finalQuality-8))failures.push(label+' overstocked fishery did not retain a meaningful oxygen/water-quality penalty versus baseline: '+JSON.stringify({baseline:baseStats,overstocked:highStats}));
      const boundaryDays=[30,31,60,61,90,91,120];
      console.log(label+' annual oxygen/seasonal ecology scenarios '+JSON.stringify({empty:emptyStats,lowStock:lowStats,baseline:baseStats,overstocked:highStats,boundarySamples:scenarios.baseline.filter((_,i)=>boundaryDays.includes(i)).map(v=>({day:v.day,temp:+v.temp.toFixed(2),oxygen:+v.oxygen.toFixed(2)}))}));
    }finally{
      await page.evaluate(({key,materialKey,stockKey,original,originalMaterials,originalStock})=>{if(original===null)localStorage.removeItem(key);else localStorage.setItem(key,original);if(originalMaterials===null)localStorage.removeItem(materialKey);else localStorage.setItem(materialKey,originalMaterials);if(originalStock===null)localStorage.removeItem(stockKey);else localStorage.setItem(stockKey,originalStock);}, {key:ecologyFixture.opsKey,materialKey:ecologyFixture.materialKey,stockKey:ecologyFixture.stockKey,original:ecologyFixture.originalOps,originalMaterials:ecologyFixture.originalMaterials,originalStock:ecologyFixture.originalStock});
      await page.reload({waitUntil:'domcontentloaded'});
      const restoredStock=await page.evaluate(key=>localStorage.getItem(key),ecologyFixture.stockKey);
      if(restoredStock!==ecologyFixture.originalStock)failures.push(label+' annual ecology fixtures did not restore the original per-lake carp records');
      await page.waitForSelector('.nav [data-go="map"]');
      await page.locator('.nav [data-go="map"]').click();
      await page.waitForFunction(()=>document.querySelector('#map')?.classList.contains('active'));
    }
  }
  // Clear must also be undoable and redoable, with the rendered layer reloaded from restored storage.
  await page.locator('#lakeBedClear').click();
  const clearedMaterialBeforeUndo=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,g=JSON.parse(localStorage.getItem('cft_materials_lake_'+id)||'[]');return{cells:g.flat().filter(Boolean).length,visible:document.querySelectorAll('#lakeBedLayer rect').length}});
  if(clearedMaterialBeforeUndo.cells||clearedMaterialBeforeUndo.visible)failures.push(label+' lake-bed Clear left material behind: '+JSON.stringify(clearedMaterialBeforeUndo));
  if(await page.locator('#cftUndo').isDisabled())failures.push(label+' lake-bed Clear was not recorded for undo');
  else{await page.locator('#cftUndo').click();await page.waitForTimeout(100);const clearUndo=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,g=JSON.parse(localStorage.getItem('cft_materials_lake_'+id)||'[]');return{cells:g.flat().filter(Boolean).length,visible:document.querySelectorAll('#lakeBedLayer rect').length}});if(clearUndo.cells!==materialPainted.cells||clearUndo.visible!==materialPainted.visible)failures.push(label+' Undo did not restore lake-bed material after Clear: '+JSON.stringify(clearUndo));if(await page.locator('#cftRedo').isDisabled())failures.push(label+' lake-bed Clear Undo did not enable Redo');else{await page.locator('#cftRedo').click();await page.waitForTimeout(100);const clearRedo=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,g=JSON.parse(localStorage.getItem('cft_materials_lake_'+id)||'[]');return{cells:g.flat().filter(Boolean).length,visible:document.querySelectorAll('#lakeBedLayer rect').length}});if(clearRedo.cells||clearRedo.visible)failures.push(label+' Redo did not reapply lake-bed Clear: '+JSON.stringify(clearRedo));}}
  // Repaint one cell so the direct Erase-with-painting-disabled path is independently exercised.
  await page.locator('#lakeBedEnable').click();
  await page.locator('#lakeBedChoices [data-material="weed"]').click();
  await page.locator('#mapSvg').evaluate(el=>{const r=el.getBoundingClientRect(),top=Math.max(0,window.scrollY+r.top-(window.innerHeight-r.height)/2);window.scrollTo({top,behavior:'instant'})});await page.waitForFunction(()=>{const r=document.querySelector('#mapSvg')?.getBoundingClientRect();return !!r&&r.top>=0&&r.bottom<=innerHeight});
  const repaintTarget=await page.evaluate(()=>{const svg=document.querySelector('#mapSvg'),vertices=window.CFTGetConstructionState?.().vertices||[];if(!svg||vertices.length<3)return null;const inside=(x,y)=>window.CFTLakeGeometry?.contains(x,y)??false;for(let y=0;y<64;y++)for(let x=0;x<80;x++){const px=(x+.5)*12.5,py=(y+.5)*(810/64);if(inside(px,py)){const r=svg.getBoundingClientRect();return{x:r.left+px/1000*r.width,y:r.top+py/810*r.height}}}return null});
  if(repaintTarget)await page.mouse.click(repaintTarget.x,repaintTarget.y);
  const repaintState=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,g=JSON.parse(localStorage.getItem('cft_materials_lake_'+id)||'[]');return{cells:g.flat().filter(Boolean).length,visible:document.querySelectorAll('#lakeBedLayer rect').length}});
  if(!repaintState.cells||!repaintState.visible)failures.push(label+' could not repaint lake-bed material after Clear undo/redo coverage');
  await page.locator('#lakeBedEnable').click(); // Disable ordinary painting before testing direct Erase activation.
  await page.locator('#lakeBedErase').click();
  if(await page.locator('#lakeBedErase').getAttribute('aria-pressed')!=='true'||!((await page.locator('#lakeBedErase').textContent()).includes('Exit erase mode')))failures.push(label+' lake-bed Erase mode did not expose an active state');
  await page.locator('#mapSvg').scrollIntoViewIfNeeded();
  await page.waitForTimeout(80);
  const materialEraseTarget=await page.evaluate(()=>{const svg=document.querySelector('#mapSvg'),r=document.querySelector('#lakeBedLayer rect');if(!svg||!r)return null;const p=svg.createSVGPoint();p.x=Number(r.getAttribute('x'))+Number(r.getAttribute('width'))/2;p.y=Number(r.getAttribute('y'))+Number(r.getAttribute('height'))/2;const q=p.matrixTransform(svg.getScreenCTM());return{x:q.x,y:q.y}});
  if(materialEraseTarget)await page.mouse.click(materialEraseTarget.x,materialEraseTarget.y);
  const materialErased=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,g=JSON.parse(localStorage.getItem('cft_materials_lake_'+id)||'[]');return{cells:g.flat().filter(Boolean).length,visible:document.querySelectorAll('#lakeBedLayer rect').length}});
  if(materialErased.cells>=materialPainted.cells||materialErased.visible>=materialPainted.visible)failures.push(label+' lake-bed Erase did not remove the saved/rendered cell: '+JSON.stringify({materialPainted,materialErased}));
  await page.locator('#lakeBedErase').click();
  if(await page.locator('#lakeBedErase').getAttribute('aria-pressed')!=='false')failures.push(label+' lake-bed Erase mode did not exit');
  await page.locator('#lakeBedClear').click();
  const materialCleared=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,g=JSON.parse(localStorage.getItem('cft_materials_lake_'+id)||'[]');return{cells:g.flat().filter(Boolean).length,visible:document.querySelectorAll('#lakeBedLayer rect').length}});
  if(materialCleared.cells!==0||materialCleared.visible!==0)failures.push(label+' lake-bed Clear did not remove all saved/rendered cells: '+JSON.stringify(materialCleared));
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForTimeout(650);await page.locator('.nav [data-go="map"]').click();await page.waitForTimeout(100);
  const materialReload=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,g=JSON.parse(localStorage.getItem('cft_materials_lake_'+id)||'[]');return{cells:g.flat().filter(Boolean).length,visible:document.querySelectorAll('#lakeBedLayer rect').length}});
  if(materialReload.cells!==0||materialReload.visible!==0)failures.push(label+' cleared lake-bed materials reappeared after reload');
  // Shoreline Clear must remove dependent bank and lake-bed data, and Shoreline Undo must restore it.
  await page.locator('#lakeBedEnable').click();
  await page.locator('#lakeBedChoices [data-material="weed"]').click();
  await page.locator('#mapSvg').evaluate(el=>{el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});const r=el.getBoundingClientRect(),target=Math.max(0,window.scrollY+r.top-(window.innerHeight-r.height)/2);window.scrollTo({top:target,behavior:'instant'})});await page.waitForTimeout(100);
  const crossLayerTargets=await page.evaluate(()=>{const svg=document.querySelector('#mapSvg'),pts=window.CFTGetConstructionState?.().vertices||[];if(!svg||pts.length<3)return null;const inside=(x,y)=>window.CFTLakeGeometry?.contains(x,y)??false;let material=null;for(let y=0;y<64&&!material;y++)for(let x=0;x<80&&!material;x++){const wx=(x+.5)*12.5,wy=(y+.5)*(810/64);if(inside(wx,wy)){const r=svg.getBoundingClientRect();material={x:r.left+wx/1000*r.width,y:r.top+wy/810*r.height}}}const a=pts[0],b=pts[1],cx=pts.reduce((n,v)=>n+v[0],0)/pts.length,cy=pts.reduce((n,v)=>n+v[1],0)/pts.length,dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;let nx=-dy/len,ny=dx/len;if(nx*(a[0]-cx)+ny*(a[1]-cy)<0){nx=-nx;ny=-ny}const p=svg.createSVGPoint();p.x=a[0]+nx*18;p.y=a[1]+ny*18;const q=p.matrixTransform(svg.getScreenCTM());return{material,bank:{x:q.x,y:q.y}}});
  if(!crossLayerTargets?.material)failures.push(label+' could not find an interior point for cross-layer clear regression');
  else await page.mouse.click(crossLayerTargets.material.x,crossLayerTargets.material.y);
  await page.locator('#bankAccessPanel [data-finish="grass"]').click();
  await page.locator('#bankPaintEnable').click();
  await page.locator('#mapSvg').evaluate(el=>{const r=el.getBoundingClientRect(),top=Math.max(0,window.scrollY+r.top-(window.innerHeight-r.height)/2);window.scrollTo({top,behavior:'instant'})});await page.waitForFunction(()=>{const r=document.querySelector('#mapSvg')?.getBoundingClientRect();return !!r&&r.top>=0&&r.bottom<=innerHeight});
  const bankClearTarget=await page.evaluate(()=>{const svg=document.querySelector('#mapSvg'),pts=window.CFTGetConstructionState?.().vertices||[];if(!svg||pts.length<3)return null;const a=pts[0],b=pts[1],cx=pts.reduce((n,v)=>n+v[0],0)/pts.length,cy=pts.reduce((n,v)=>n+v[1],0)/pts.length,dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;let nx=-dy/len,ny=dx/len;if(nx*(a[0]-cx)+ny*(a[1]-cy)<0){nx=-nx;ny=-ny}const p=svg.createSVGPoint();p.x=a[0]+nx*18;p.y=a[1]+ny*18;const q=p.matrixTransform(svg.getScreenCTM());return{x:q.x,y:q.y}});
  if(bankClearTarget)await page.mouse.click(bankClearTarget.x,bankClearTarget.y);
  const beforeShoreClear=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,m=JSON.parse(localStorage.getItem('cft_materials_lake_'+id)||'[]'),b=JSON.parse(localStorage.getItem('cft_bankaccess_lake_'+id)||'{}');const c=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}');return{materials:m.flat().filter(Boolean).length,bank:(b.bank||[]).flat().filter(Boolean).length,vertices:window.CFTGetConstructionState?.().vertices.length||0,depthMarks:(c.depthMarks||[]).length}});
  if(!beforeShoreClear.materials||!beforeShoreClear.bank||beforeShoreClear.vertices<3)failures.push(label+' cross-layer clear fixture did not contain shoreline, lake-bed and bank data: '+JSON.stringify(beforeShoreClear));
  page.once('dialog',dialog=>dialog.accept());await page.locator('#shoreClear').click();await page.waitForTimeout(100);
  const afterShoreClear=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,m=JSON.parse(localStorage.getItem('cft_materials_lake_'+id)||'[]'),b=JSON.parse(localStorage.getItem('cft_bankaccess_lake_'+id)||'{}');const c=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}');return{materials:m.flat().filter(Boolean).length,materialVisible:document.querySelectorAll('#lakeBedLayer rect').length,bank:(b.bank||[]).flat().filter(Boolean).length,paths:(b.paths||[]).length,bankVisible:document.querySelectorAll('#bankAccessLayer rect,#bankAccessLayer polyline').length,vertices:window.CFTGetConstructionState?.().vertices.length||0,depthMarks:(c.depthMarks||[]).length}});
  if(afterShoreClear.materials||afterShoreClear.materialVisible||afterShoreClear.bank||afterShoreClear.paths||afterShoreClear.bankVisible||afterShoreClear.vertices||afterShoreClear.depthMarks)failures.push(label+' Shoreline Clear left dependent objects or saved data behind: '+JSON.stringify(afterShoreClear));
  if(await page.locator('#cftUndo').isDisabled())failures.push(label+' Shoreline Clear was not recorded in global Undo history');
  else await page.locator('#cftUndo').click();
  await page.waitForTimeout(120);
  const afterShoreUndo=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,m=JSON.parse(localStorage.getItem('cft_materials_lake_'+id)||'[]'),b=JSON.parse(localStorage.getItem('cft_bankaccess_lake_'+id)||'{}'),c=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}');return{materials:m.flat().filter(Boolean).length,materialVisible:document.querySelectorAll('#lakeBedLayer rect').length,bank:(b.bank||[]).flat().filter(Boolean).length,bankVisible:document.querySelectorAll('#bankAccessLayer rect').length,vertices:window.CFTGetConstructionState?.().vertices.length||0,depthMarks:(c.depthMarks||[]).length}});
  if(afterShoreUndo.materials!==beforeShoreClear.materials||afterShoreUndo.materialVisible!==beforeShoreClear.materials||afterShoreUndo.bank!==beforeShoreClear.bank||afterShoreUndo.bankVisible!==beforeShoreClear.bank||afterShoreUndo.vertices!==beforeShoreClear.vertices||afterShoreUndo.depthMarks!==beforeShoreClear.depthMarks)failures.push(label+' global Undo did not restore all shoreline-dependent layers: '+JSON.stringify({beforeShoreClear,afterShoreUndo}));
  if(await page.locator('#cftRedo').isDisabled())failures.push(label+' global Undo of Shoreline Clear did not enable Redo');
  else{await page.locator('#cftRedo').click();await page.waitForTimeout(100);const afterShoreRedo=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,m=JSON.parse(localStorage.getItem('cft_materials_lake_'+id)||'[]'),b=JSON.parse(localStorage.getItem('cft_bankaccess_lake_'+id)||'{}');const c=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}');return{materials:m.flat().filter(Boolean).length,materialVisible:document.querySelectorAll('#lakeBedLayer rect').length,bank:(b.bank||[]).flat().filter(Boolean).length,paths:(b.paths||[]).length,bankVisible:document.querySelectorAll('#bankAccessLayer rect,#bankAccessLayer polyline').length,vertices:window.CFTGetConstructionState?.().vertices.length||0,depthMarks:(c.depthMarks||[]).length}});if(afterShoreRedo.materials||afterShoreRedo.materialVisible||afterShoreRedo.bank||afterShoreRedo.paths||afterShoreRedo.bankVisible||afterShoreRedo.vertices||afterShoreRedo.depthMarks)failures.push(label+' global Redo did not reapply Shoreline Clear to every dependent layer: '+JSON.stringify(afterShoreRedo));await page.locator('#cftUndo').click();await page.waitForTimeout(100);}
  await page.locator('#bankAccessClear').click();await page.locator('#lakeBedClear').click();await page.waitForTimeout(60);
  // Aquatic lilies belong in water; bank reeds and trees must not be planted in water.
  const landscapeBefore=await page.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('cft_landscape_lake_'));return k?JSON.parse(localStorage.getItem(k)||'[]').length:0});
  await page.locator('#landscapeTools [data-landscape="lilies"]').click();
  const mapBox=await page.locator('#mapSvg').boundingBox();
  if(contextOptions.hasTouch)await page.touchscreen.tap(mapBox.x+mapBox.width*.04,mapBox.y+mapBox.height*.05);else await page.mouse.click(mapBox.x+mapBox.width*.04,mapBox.y+mapBox.height*.05);
  const afterInvalidLilies=await page.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('cft_landscape_lake_'));return k?JSON.parse(localStorage.getItem(k)||'[]').length:0});
  if(afterInvalidLilies!==landscapeBefore)failures.push(label+' allowed aquatic lilies to be placed on dry land');
  await page.locator('#landscapeTools [data-landscape="reeds"]').click();
  if(contextOptions.hasTouch)await page.touchscreen.tap(mapBox.x+mapBox.width*.5,mapBox.y+mapBox.height*.5);else await page.mouse.click(mapBox.x+mapBox.width*.5,mapBox.y+mapBox.height*.5);
  const afterInvalidReeds=await page.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('cft_landscape_lake_'));return k?JSON.parse(localStorage.getItem(k)||'[]').length:0});
  if(afterInvalidReeds!==landscapeBefore)failures.push(label+' allowed bank reeds to be placed in deep water');
  // Positive placement checks: aquatic plants must be accepted inside the canonical water shape and reeds on its outside bank margin.
  const validHabitatTargets=await page.evaluate(()=>{const g=window.CFTLakeGeometry;if(!g)return null;let lily=null,reed=null;for(let y=100;y<=710&&(!lily||!reed);y+=12)for(let x=100;x<=900&&(!lily||!reed);x+=12){const inside=g.contains(x,y);if(!lily&&inside&&g.distance(x,y)>28)lily={x,y};else if(!reed&&!inside){const distance=g.distance(x,y);if(distance>=18&&distance<=70)reed={x,y}}}return{lily,reed}});
  if(!validHabitatTargets?.lily||!validHabitatTargets?.reed)failures.push(label+' could not identify valid water and bank habitat targets from the canonical shoreline');
  else{
   await page.locator('#landscapeTools [data-landscape="lilies"]').click();
   const lilyToolActive=await page.locator('#landscapeTools [data-landscape="lilies"]').evaluate(b=>b.classList.contains('active'));
   // Tool selection can scroll the document. Reposition the map and recompute the target
   // only after the last UI action so the pointer lands on the intended world coordinate.
   await page.locator('#mapSvg').evaluate(el=>{el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});const r=el.getBoundingClientRect(),target=Math.max(0,window.scrollY+r.top-(window.innerHeight-r.height)/2);window.scrollTo({top:target,behavior:'instant'})});
   await page.waitForTimeout(100);
   const lilyScreen=await page.evaluate(p=>{const svg=document.querySelector('#mapSvg'),pt=svg.createSVGPoint();pt.x=p.x;pt.y=p.y;const q=pt.matrixTransform(svg.getScreenCTM()),g=window.CFTLakeGeometry;return{x:q.x,y:q.y,world:p,inside:g.contains(p.x,p.y),distance:g.distance(p.x,p.y),viewport:{width:innerWidth,height:innerHeight},scrollY:window.scrollY,svgRect:(()=>{const r=svg.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}})()}},validHabitatTargets.lily);
   await page.evaluate(()=>{window.__landscapePointerCount=0;window.addEventListener('pointerdown',()=>window.__landscapePointerCount++,true)});
   if(contextOptions.hasTouch)await page.touchscreen.tap(lilyScreen.x,lilyScreen.y);else await page.mouse.click(lilyScreen.x,lilyScreen.y);
   const validLily=await page.evaluate(()=>({object:window.CFTGetLandscapeObjects?.().slice(-1)[0]||null,count:window.CFTGetLandscapeObjects?.().length||0,status:document.querySelector('#landscapeEditStatus')?.textContent||'',toast:document.querySelector('#toast')?.textContent||'',pointerCount:window.__landscapePointerCount}));
   if(!lilyToolActive||!lilyScreen.inside||lilyScreen.y<0||lilyScreen.y>lilyScreen.viewport.height||!validLily.pointerCount||validLily.object?.type!=='lilies')failures.push(label+' valid aquatic lily placement failed: '+JSON.stringify({lilyToolActive,lilyScreen,validLily}));
   await page.locator('#landscapeTools [data-landscape="reeds"]').click();
   const reedToolActive=await page.locator('#landscapeTools [data-landscape="reeds"]').evaluate(b=>b.classList.contains('active'));
   await page.locator('#mapSvg').evaluate(el=>{el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});const r=el.getBoundingClientRect(),target=Math.max(0,window.scrollY+r.top-(window.innerHeight-r.height)/2);window.scrollTo({top:target,behavior:'instant'})});
   await page.waitForTimeout(100);
   const reedScreen=await page.evaluate(p=>{const svg=document.querySelector('#mapSvg'),pt=svg.createSVGPoint();pt.x=p.x;pt.y=p.y;const q=pt.matrixTransform(svg.getScreenCTM()),g=window.CFTLakeGeometry;return{x:q.x,y:q.y,world:p,inside:g.contains(p.x,p.y),distance:g.distance(p.x,p.y),viewport:{width:innerWidth,height:innerHeight}}},validHabitatTargets.reed);
   const pointerCountBeforeReed=validLily.pointerCount;
   if(contextOptions.hasTouch)await page.touchscreen.tap(reedScreen.x,reedScreen.y);else await page.mouse.click(reedScreen.x,reedScreen.y);
   const validReed=await page.evaluate(()=>({object:window.CFTGetLandscapeObjects?.().slice(-1)[0]||null,count:window.CFTGetLandscapeObjects?.().length||0,status:document.querySelector('#landscapeEditStatus')?.textContent||'',toast:document.querySelector('#toast')?.textContent||'',pointerCount:window.__landscapePointerCount}));
   if(!reedToolActive||reedScreen.inside||reedScreen.distance>90||reedScreen.y<0||reedScreen.y>reedScreen.viewport.height||validReed.pointerCount<=pointerCountBeforeReed||validReed.object?.type!=='reeds')failures.push(label+' valid bank reed placement failed: '+JSON.stringify({reedToolActive,reedScreen,validReed}));
  }
  await page.locator('#mapTools [data-tool="peg"]').click();
  const hint=(await page.locator('#toolHint').textContent())||'';
  if(!hint.toLowerCase().includes('outside the water'))failures.push(label+' swim placement guidance is incorrect');
  await page.locator('.nav [data-go="stock"]').click();
  const beforeStock=Number((await page.locator('#stockCount').textContent()).replace(/[^0-9]/g,''));
  const ecologyBeforeStock=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive?.()?.lake?.id;const k=id?'cft_ops_lake_'+id:(Object.keys(localStorage).find(x=>x==='cft_ops_v1_newgame'||x==='cft_ops_v1'));try{return k?JSON.parse(localStorage.getItem(k)):null}catch(_){return null}});
  const cashText=await page.locator('#opsCash').textContent().catch(()=> '£8,500');
  const beforeCash=Number(cashText.replace(/[^0-9.]/g,''));
  await page.locator('#stockAddCount').fill('3');
  await page.locator('#stockAddWeight').fill('10');
  const stockPreview=await page.locator('#stockAddPreview').textContent();
  const costMatch=stockPreview.match(/£([0-9,]+)/);
  const orderCost=costMatch?Number(costMatch[1].replace(/,/g,'')):NaN;
  if(!stockPreview.includes('3 carp')||!stockPreview.includes('Estimated cost')||!Number.isFinite(orderCost))failures.push(label+' stocking preview does not calculate quantity, biomass and cost');
  await page.locator('#stockAddSubmit').click();
  await page.waitForTimeout(180);
  const afterStock=Number((await page.locator('#stockCount').textContent()).replace(/[^0-9]/g,''));
  if(afterStock!==beforeStock+3)failures.push(label+' stocking quantity did not add exactly three individual carp');
  if(!(await page.locator('#stockBiomass').textContent()).trim())failures.push(label+' total biomass is missing after stocking');
  const ecologyAfterStock=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive?.()?.lake?.id;const k=id?'cft_ops_lake_'+id:(Object.keys(localStorage).find(x=>x==='cft_ops_v1_newgame'||x==='cft_ops_v1'));try{return k?JSON.parse(localStorage.getItem(k)):null}catch(_){return null}});
  if(ecologyBeforeStock&&ecologyAfterStock&&!(ecologyAfterStock.nutrientLoad>ecologyBeforeStock.nutrientLoad))failures.push(label+' stocking did not increase the persistent organic load');
  if(ecologyBeforeStock&&ecologyAfterStock&&!(ecologyAfterStock.oxygen<ecologyBeforeStock.oxygen))failures.push(label+' stocking did not increase immediate oxygen demand');
  const afterCash=Number((await page.locator('#opsCash').textContent()).replace(/[^0-9.]/g,''));
  if(Number.isFinite(orderCost)&&Math.abs((beforeCash-afterCash)-orderCost)>0.01)failures.push(label+' stocking cost was not deducted correctly from fishery cash');
  await page.locator('#stockSearch').fill('Carp 181');
  const fishRows=await page.locator('#stockList').textContent();
  if(!fishRows.includes('10lb'))failures.push(label+' individual fish record does not retain the selected 10lb starting weight');
  const stockOpsAfterPurchase=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive?.()?.lake?.id,k=id?'cft_stock_lake_'+id:'cft_stock_v1_newgame',o=id?'cft_ops_lake_'+id:'cft_ops_v1_newgame',stock=JSON.parse(localStorage.getItem(k)||'null'),ops=JSON.parse(localStorage.getItem(o)||'null'),live=(stock?.fish||[]).filter(f=>f.alive),biomass=live.reduce((sum,f)=>sum+f.weight/2.2046226218,0);return{fishCount:live.length,opsCount:ops?.carp,fishAverage:live.length?biomass/live.length:0,opsAverage:ops?.avg}});if(stockOpsAfterPurchase.fishCount!==stockOpsAfterPurchase.opsCount||Math.abs(stockOpsAfterPurchase.fishAverage-stockOpsAfterPurchase.opsAverage)>.015)failures.push(label+' stocking did not reconcile individual carp and operations aggregates: '+JSON.stringify(stockOpsAfterPurchase));
  await page.locator('.nav [data-go="operate"]').click();
  const dayBefore=(await page.locator('#opsDay').textContent()).trim();
  const organicBefore=Number((await page.locator('#opsNutrientLoad').textContent()).match(/\d+/)?.[0]||0);
  await page.locator('#opsFeed').click();
  const organicAfterFeed=Number((await page.locator('#opsNutrientLoad').textContent()).match(/\d+/)?.[0]||0);
  if(organicAfterFeed<=organicBefore)failures.push(label+' feeding did not increase the organic load');
  const stockBeforeGrowth=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive?.()?.lake?.id;const key=id?'cft_stock_lake_'+id:'cft_stock_v1_newgame';const d=JSON.parse(localStorage.getItem(key)||'null');return d?.fish?.[0]?{key,weight:d.fish[0].weight,growth:d.fish[0].growth}:null;});
  await page.locator('#opsAdvance').click();
  await page.waitForTimeout(120);
  if((await page.locator('#opsDay').textContent()).trim()===dayBefore)failures.push(label+' end-day action did not advance the management simulation');
  if(!(await page.locator('#opsLog').textContent()).includes('Average carp weight'))failures.push(label+' daily closeout did not tell the player how carp growth changed');
  const stockAfterGrowth=await page.evaluate(key=>{const d=JSON.parse(localStorage.getItem(key)||'null');return d?.fish?.[0]?{weight:d.fish[0].weight,previous:d.fish[0].previous,growth:d.fish[0].growth}:null;},stockBeforeGrowth?.key);
  if(stockBeforeGrowth&&(!stockAfterGrowth||!(stockAfterGrowth.weight>stockBeforeGrowth.weight)||Math.abs(stockAfterGrowth.previous-stockBeforeGrowth.weight)>.011))failures.push(label+' individual carp record did not retain its daily weight gain and previous weigh-in');
  if(stockBeforeGrowth&&stockAfterGrowth&&Math.abs((stockAfterGrowth.growth-stockBeforeGrowth.growth)-(stockAfterGrowth.weight-stockBeforeGrowth.weight))>.021)failures.push(label+' individual carp lifetime growth was not updated exactly once for the simulated day');
  const reconciledStock=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive?.()?.lake?.id,stockKey=id?'cft_stock_lake_'+id:'cft_stock_v1_newgame',opsKey=id?'cft_ops_lake_'+id:'cft_ops_v1_newgame',stock=JSON.parse(localStorage.getItem(stockKey)||'null'),ops=JSON.parse(localStorage.getItem(opsKey)||'null'),live=(stock?.fish||[]).filter(f=>f.alive),biomass=live.reduce((sum,f)=>sum+f.weight/2.2046226218,0);return{fishCount:live.length,opsCount:ops?.carp,fishAverage:live.length?biomass/live.length:0,opsAverage:ops?.avg,fishBiomass:biomass,opsBiomass:(ops?.carp||0)*(ops?.avg||0)}});if(reconciledStock.fishCount!==reconciledStock.opsCount||Math.abs(reconciledStock.fishAverage-reconciledStock.opsAverage)>.015||Math.abs(reconciledStock.fishBiomass-reconciledStock.opsBiomass)>.05)failures.push(label+' individual carp records and operations aggregates diverged after daily growth: '+JSON.stringify(reconciledStock));
   const legacyStockFields=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive?.()?.lake?.id,key=id?'cft_stock_lake_'+id:'cft_stock_v1_newgame',d=JSON.parse(localStorage.getItem(key)||'null');return(d?.fish||[]).filter(f=>['caught','lastCaughtDay','lastCaughtWeight','lastWeighedAt','pendingWeigh'].some(k=>Object.prototype.hasOwnProperty.call(f,k))).length});
   if(legacyStockFields!==0)failures.push(label+' migrated stock still contains obsolete player catch/weigh fields: '+legacyStockFields);

  if(!/^\d+(\.\d+)? mg\/L$/.test((await page.locator('#opsOxygen').textContent()).trim()))failures.push(label+' dissolved oxygen display is not numeric');
  // Test-water and aeration actions must charge correctly, update the player log and enforce one use per day.
  // Management-only build: verify fishery operations directly, with no player fishing mode.
  await page.locator('.nav [data-go="operate"]').click();
  const cashBeforeWaterTest=Number((await page.locator('#opsCash').textContent()).replace(/[^0-9.]/g,''));
  await page.locator('#opsTest').click();
  const cashAfterWaterTest=Number((await page.locator('#opsCash').textContent()).replace(/[^0-9.]/g,''));
  if(Math.abs((cashBeforeWaterTest-cashAfterWaterTest)-12)>0.01)failures.push(label+' water test did not deduct its £12 cost');
  if(!(await page.locator('#opsLog').textContent()).includes('Water test complete'))failures.push(label+' water test did not report its result to the player');
  if(!await page.locator('#opsTest').isDisabled())failures.push(label+' water test remained available for a second use on the same day');
  const oxygenBeforeAeration=Number((await page.locator('#opsOxygen').textContent()).match(/[0-9.]+/)?.[0]||0);
  const cashBeforeAeration=Number((await page.locator('#opsCash').textContent()).replace(/[^0-9.]/g,''));
  await page.locator('#opsAerate').click();
  const oxygenAfterAeration=Number((await page.locator('#opsOxygen').textContent()).match(/[0-9.]+/)?.[0]||0);
  const cashAfterAeration=Number((await page.locator('#opsCash').textContent()).replace(/[^0-9.]/g,''));
  if(Math.abs((cashBeforeAeration-cashAfterAeration)-35)>0.01)failures.push(label+' aeration did not deduct its £35 cost');
  if(!(oxygenAfterAeration>oxygenBeforeAeration))failures.push(label+' aeration did not increase dissolved oxygen');
  if(!await page.locator('#opsAerate').isDisabled())failures.push(label+' aeration remained available for a second use on the same day');
  await page.locator('#opsAdvance').click();await page.waitForTimeout(100);
  if(await page.locator('#opsTest').isDisabled()||await page.locator('#opsAerate').isDisabled())failures.push(label+' daily water-test/aeration actions did not reset after advancing the day');
  // Verify the seasonal boundary is reflected in the player-facing season label.
  await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive?.()?.lake?.id;const key=id?'cft_ops_lake_'+id:'cft_ops_v1_newgame';const state=JSON.parse(localStorage.getItem(key)||'{}');state.day=30;localStorage.setItem(key,JSON.stringify(state));});
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForTimeout(180);
  await page.locator('.nav [data-go="operate"]').click();
  await page.locator('#opsAdvance').click();await page.waitForTimeout(100);
  if((await page.locator('#opsDay').textContent()).trim()!=='Day 31'||(await page.locator('#opsSeason').textContent()).trim()!=='Early summer')failures.push(label+' seasonal progression did not transition correctly from spring to early summer');
  const ecologyState=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive?.()?.lake?.id;const k=id?'cft_ops_lake_'+id:(Object.keys(localStorage).find(x=>x==='cft_ops_v1_newgame'||x==='cft_ops_v1'));try{return k?JSON.parse(localStorage.getItem(k)):null}catch(_){return null}});
  if(!ecologyState||!(ecologyState.waterQuality>=5&&ecologyState.waterQuality<=100)||!(ecologyState.nutrientLoad>=0&&ecologyState.nutrientLoad<=100))failures.push(label+' ecology state did not persist within valid ranges');
  const stockState=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive?.()?.lake?.id;const k=id?'cft_stock_lake_'+id:(Object.keys(localStorage).find(x=>x==='cft_stock_v1_newgame'||x==='cft_stock_v1'));try{return k?JSON.parse(localStorage.getItem(k)):null}catch(_){return null}});
  if(!stockState||!Array.isArray(stockState.fish)||!stockState.fish.some(f=>f.growth>0))failures.push(label+' individual carp growth was not recorded after a simulated day');
  if(!stockState||!stockState.fish.length||stockState.fish.some(f=>!Number.isFinite(f.condition)||f.condition<0||f.condition>100))failures.push(label+' individual carp condition was not persisted within 0–100');
  const conditionBefore=stockState?.fish?.[0]?.condition??null;
  if(conditionBefore===null)failures.push(label+' first carp condition is missing');
  // Force a controlled poor-water day, then verify individual condition deteriorates.
  await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive?.()?.lake?.id,k=id?'cft_ops_lake_'+id:'cft_ops_v1_newgame';const o=JSON.parse(localStorage.getItem(k)||'{}');o.oxygen=3.2;o.waterQuality=25;o.nutrientLoad=90;localStorage.setItem(k,JSON.stringify(o));});
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForTimeout(250);
  await page.locator('.nav [data-go="operate"]').click();
  await page.locator('#opsAdvance').click();await page.waitForTimeout(180);
  const stressedStock=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive?.()?.lake?.id,k=id?'cft_stock_lake_'+id:'cft_stock_v1_newgame';try{return JSON.parse(localStorage.getItem(k)||'null')}catch(_){return null}});
  if(!stressedStock?.fish?.length||!(stressedStock.fish[0].condition<conditionBefore))failures.push(label+' poor oxygen and water quality did not reduce individual carp condition');
  // Restore healthy conditions and verify condition can recover rather than only decline.
  await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive?.()?.lake?.id,k=id?'cft_ops_lake_'+id:'cft_ops_v1_newgame';const o=JSON.parse(localStorage.getItem(k)||'{}');o.oxygen=8.2;o.waterQuality=85;o.nutrientLoad=10;localStorage.setItem(k,JSON.stringify(o));});
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForTimeout(250);
  await page.locator('.nav [data-go="operate"]').click();
  await page.locator('#opsAdvance').click();await page.waitForTimeout(180);
  const recoveredStock=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive?.()?.lake?.id,k=id?'cft_stock_lake_'+id:'cft_stock_v1_newgame';try{return JSON.parse(localStorage.getItem(k)||'null')}catch(_){return null}});
  if(!recoveredStock?.fish?.length||!(recoveredStock.fish[0].condition>stressedStock?.fish?.[0]?.condition))failures.push(label+' healthy water did not improve individual carp condition');
  await page.locator('.nav [data-go="stock"]').click();
  await page.locator('#stockSearch').fill(recoveredStock?.fish?.[0]?.name||'');
  if(!(await page.locator('#stockList').textContent()).includes('Condition'))failures.push(label+' stock list does not display individual carp condition');
  if(!/^\d+ \/ 100$/.test((await page.locator('#opsWaterQuality').textContent()).trim()))failures.push(label+' water quality display is missing or non-numeric');
  if(!/^Organic load: \d+ \/ 100$/.test((await page.locator('#opsNutrientLoad').textContent()).trim()))failures.push(label+' organic load display is missing or non-numeric');
  await page.locator('.nav [data-go="newgame"]').click();
  if(await page.locator('#plotChoices [data-plot]').count()!==3)failures.push(label+' new-game flow does not offer all three land sizes');
  await page.locator('#plotChoices [data-plot="medium"]').click();
  await page.locator('#startPlot').click();
  await page.waitForTimeout(180);
  if(!await page.locator('#mapArea').evaluate(el=>el.classList.contains('newgame-land')))failures.push(label+' new fishery did not open on an empty field');
  await page.locator('.nav [data-go="map"]').click();
  await page.locator('#shoreClear').scrollIntoViewIfNeeded();
  // Clear must also work on a blank plot when only landscape objects exist.
  await page.evaluate(()=>window.CFTSetLandscapeObjects?.([{type:'oak',x:50,y:50,rotation:0}]));
  const blankLandscapeBefore=await page.evaluate(()=>window.CFTGetLandscapeObjects?.().length||0);
  if(blankLandscapeBefore!==1)failures.push(label+' could not place a landscape object on an empty starting plot');
  page.once('dialog',dialog=>dialog.accept());await page.locator('#shoreClear').click();await page.waitForTimeout(60);
  if(await page.evaluate(()=>window.CFTGetLandscapeObjects?.().length||0)!==0)failures.push(label+' clear did not remove landscape objects when shoreline had zero points');
  await page.locator('#shoreUndo').click();await page.waitForTimeout(60);
  if(await page.evaluate(()=>window.CFTGetLandscapeObjects?.().length||0)!==blankLandscapeBefore)failures.push(label+' undo did not restore landscape objects cleared from an empty shoreline');
  await page.locator('.nav [data-go="stock"]').click();
  if((await page.locator('#stockCount').textContent()).trim()!=='0')failures.push(label+' newly created lake should begin with zero carp');
  if((await page.locator('#stockBiomass').textContent()).trim()!=='0kg')failures.push(label+' newly created lake should begin with zero carp biomass');
  const starterLakeOptions=await page.locator('#lakeSelect option').evaluateAll(opts=>opts.map(o=>o.textContent));
  if(starterLakeOptions.length!==3)failures.push(label+' new fishery should start with exactly three lakes');
  if(!starterLakeOptions.some(n=>n.includes('Specimen'))||!starterLakeOptions.some(n=>n.includes('Match')))failures.push(label+' starter lakes do not include specimen and match waters');
  const firstLakeId=await page.locator('#lakeSelect').inputValue();
  // The three starter lakes must have genuinely different booking economics, not just different names.
  await page.locator('.nav [data-go="operate"]').click();
  const roleCases=[{value:firstLakeId,name:'main day-ticket water',role:'day-ticket',booked:3,price:18,income:54,copy:'Public day-ticket bookings',schedule:''},{label:'The Specimen Lake',name:'specimen water',role:'specimen',booked:2,price:30,income:60,copy:'Specialist specimen bookings',schedule:''},{label:'The Match Lake',name:'match water',role:'match',booked:3,price:12,income:36,copy:'Match practice bookings',schedule:'Match event in 6 days'}];
  for(const roleCase of roleCases){await page.locator('#lakeSelect').selectOption(roleCase.value||{label:roleCase.label});await page.waitForTimeout(100);const forecast=await page.evaluate(()=>window.CFTGetBookingForecast?.(4));const subtitle=await page.locator('#opsBookingSub').textContent();if(!forecast||forecast.role!==roleCase.role||forecast.booked!==roleCase.booked||forecast.ticketPrice!==roleCase.price||forecast.income!==roleCase.income)failures.push(label+' '+roleCase.name+' booking forecast is not differentiated correctly: '+JSON.stringify(forecast));if(!subtitle?.includes(roleCase.copy)||!subtitle.includes('£'+roleCase.price)||(roleCase.schedule&&!subtitle.includes(roleCase.schedule)))failures.push(label+' '+roleCase.name+' booking explanation is missing from the player UI: '+subtitle);}
  const matchEventForecast=await page.evaluate(()=>window.CFTGetBookingForecast?.(4,7));
  if(!matchEventForecast||!matchEventForecast.isMatchDay||matchEventForecast.bookingLabel!=='Match event entries'||matchEventForecast.booked!==4||matchEventForecast.ticketPrice!==18||matchEventForecast.income!==72||matchEventForecast.scheduleText!=='Match event today')failures.push(label+' scheduled match-day forecast is incorrect: '+JSON.stringify(matchEventForecast));
  const matchBoundaryForecasts=await page.evaluate(()=>[6,8,13,14].map(day=>window.CFTGetBookingForecast?.(4,day)));
  const matchBoundaryExpected=[{day:6,event:false,days:1,price:12},{day:8,event:false,days:6,price:12},{day:13,event:false,days:1,price:12},{day:14,event:true,days:0,price:18}];
  if(matchBoundaryForecasts.some((f,i)=>!f||f.isMatchDay!==matchBoundaryExpected[i].event||f.ticketPrice!==matchBoundaryExpected[i].price||!f.scheduleText.includes(matchBoundaryExpected[i].event?'today':matchBoundaryExpected[i].days+' day')))failures.push(label+' weekly match schedule boundary is inconsistent: '+JSON.stringify(matchBoundaryForecasts));

  // Resolve a real match day against individual fish, persist its result, and account for the prize payout exactly once.
  await page.locator('#lakeSelect').selectOption({label:'The Match Lake'});await page.waitForTimeout(120);
  const matchFixture=await page.evaluate(()=>{
    const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id;
    const opsKey='cft_ops_lake_'+id,stockKey='cft_stock_lake_'+id,constructionKey='cft_construction_lake_'+id,financeKey='cft_site_finance_'+(window.CFTSiteLakeRegistry?.getActive()?.site?.id||'default_site');
    const originalOps=localStorage.getItem(opsKey),originalStock=localStorage.getItem(stockKey),originalConstruction=localStorage.getItem(constructionKey),originalFinance=localStorage.getItem(financeKey);
    const ops=JSON.parse(originalOps||'{}');ops.day=7;ops.carp=4;ops.avg=20;ops.feedToday=false;ops.cash=1000;localStorage.setItem(opsKey,JSON.stringify(ops));
    const fish=[30,24,20,15].map((weight,i)=>({id:'MATCH-TEST-'+i,name:'Match test carp '+i,type:i===0?'Mirror':'Common',weight,previous:weight,growth:0,condition:90,alive:true,matchAppearances:0}));
    localStorage.setItem(stockKey,JSON.stringify({version:1,region:'uk',fish,matchEvents:[]}));
    localStorage.setItem(constructionKey,JSON.stringify({version:2,lakeId:id,pegs:[{id:1,x:245,y:190},{id:2,x:485,y:125},{id:3,x:750,y:280},{id:4,x:785,y:590}],vertices:[[180,210],[320,110],[570,120],[760,240],[820,440],[720,640],[460,700],[220,630],[100,430]],depthGrid:Array.from({length:64},()=>Array(80).fill(null)),depthMarks:[],ground:'gravel',groundByPeg:{},selected:1,fisheryCount:1,catchCount:0,fisheryName:'Match test lake'}));
    localStorage.setItem(financeKey,JSON.stringify({version:1,cash:1000,lifetimeIncome:0,lifetimeCosts:0,lastTransaction:'Test opening balance'}));
    return{id,opsKey,stockKey,constructionKey,financeKey,originalOps,originalStock,originalConstruction,originalFinance};
  });
  // The fixture is injected into localStorage while the app is already open. The
  // construction editor saves its in-memory state on pagehide, so a direct reload
  // would overwrite the injected fixture with the stale pre-fixture model.
  // Load the fixture through the app's normal restore path before testing reload.
  await page.evaluate(()=>window.dispatchEvent(new CustomEvent('cft:history-restored')));
  await page.waitForTimeout(100);
  const seededMatch=await page.evaluate(({id})=>{const active=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,state=window.CFTGetConstructionState?.();return{expectedLakeId:id,activeLakeId:active,loadedLakeId:state?.lakeId,savedSwims:JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'null')?.pegs?.length||0,loadedSwims:state?.pegs?.length||0,visibleSwims:document.querySelectorAll('#pegs .peg').length};},matchFixture);
  if(seededMatch.activeLakeId!==matchFixture.id||seededMatch.savedSwims!==4||seededMatch.loadedSwims!==4||seededMatch.visibleSwims!==4)failures.push(label+' seeded match fixture did not load before persistence reload: '+JSON.stringify(seededMatch));
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForSelector('.nav [data-go="operate"]');
  await page.locator('#lakeSelect').selectOption({label:'The Match Lake'});await page.waitForTimeout(120);
  const matchPreflight=await page.evaluate(({id})=>{const active=window.CFTSiteLakeRegistry?.getActive()?.lake?.id;const stock=JSON.parse(localStorage.getItem('cft_stock_lake_'+active)||'null');const forecast=window.CFTGetBookingForecast?.(document.querySelectorAll('#pegs .peg').length,7);const constructionKey='cft_construction_lake_'+active,rawConstruction=JSON.parse(localStorage.getItem(constructionKey)||'null'),state=window.CFTGetConstructionState?.();return{expectedLakeId:id,activeLakeId:active,stockKey:'cft_stock_lake_'+active,fishCount:stock?.fish?.length||0,liveFish:stock?.fish?.filter(f=>f.alive).length||0,matchEvents:stock?.matchEvents?.length||0,savedSwims:rawConstruction?.pegs?.length||0,loadedSwims:state?.pegs?.length||0,loadedLakeId:state?.lakeId,visibleSwims:document.querySelectorAll('#pegs .peg').length,pegStatus:document.querySelector('#pegstat')?.textContent,forecast};},matchFixture);
  if(matchPreflight.activeLakeId!==matchFixture.id||matchPreflight.fishCount!==4||matchPreflight.liveFish!==4||matchPreflight.visibleSwims!==4||matchPreflight.forecast?.booked!==4)failures.push(label+' match fixture was not active and ready before event advance: '+JSON.stringify(matchPreflight));
  await page.locator('.nav [data-go="operate"]').click();
  await page.locator('#opsAdvance').click();await page.waitForTimeout(80);
  const matchOutcome=await page.evaluate(({stockKey})=>{const stock=JSON.parse(localStorage.getItem(stockKey)||'null');return{events:stock?.matchEvents||[],matchAppearances:stock?.fish?.map(f=>f.matchAppearances)||[],day:JSON.parse(localStorage.getItem('cft_ops_lake_'+window.CFTSiteLakeRegistry.getActive().lake.id)||'{}').day,finance:window.CFTSiteFinance?.getSummary(),log:document.querySelector('#opsLog')?.textContent,results:document.querySelector('#matchResults')?.textContent};},matchFixture);
  if(matchOutcome.events.length!==1||matchOutcome.events[0].day!==7||matchOutcome.events[0].entrants!==4||matchOutcome.events[0].payout!==25)failures.push(label+' match event did not resolve the expected four-angler, £25 prize pool: '+JSON.stringify(matchOutcome));
  if(matchOutcome.matchAppearances.filter(n=>n===1).length!==4||matchOutcome.matchAppearances.some(n=>n!==1))failures.push(label+' simulated match did not record exactly one appearance for each competing carp: '+JSON.stringify(matchOutcome.matchAppearances));
  if(matchOutcome.day!==8||!matchOutcome.log?.includes('Winner:')||!matchOutcome.results?.includes('Recent match results')||matchOutcome.finance?.lifetimeIncome!==72||Math.abs(matchOutcome.finance?.lifetimeCosts-80.2)>.01)failures.push(label+' match result was not shown or its income/prize/operating costs did not reconcile: '+JSON.stringify(matchOutcome));
  const duplicateMatch=await page.evaluate(()=>window.CFTStockOperations?.resolveMatch({day:7,entrants:4,prizePool:25}));
  if(duplicateMatch?.ok||!duplicateMatch?.duplicate)failures.push(label+' match event could be resolved twice: '+JSON.stringify(duplicateMatch));
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForSelector('.nav [data-go="operate"]');
  // A reload returns to the default active water. Re-select the Match Lake as a
  // player would before checking its lake-scoped results and catch records.
  await page.locator('#lakeSelect').selectOption({label:'The Match Lake'});await page.waitForTimeout(120);
  const persistedMatch=await page.evaluate(stockKey=>{const stock=JSON.parse(localStorage.getItem(stockKey)||'null');return{events:stock?.matchEvents||[],matchAppearances:stock?.fish?.map(f=>f.matchAppearances)||[],results:document.querySelector('#matchResults')?.textContent,activeLakeId:window.CFTSiteLakeRegistry?.getActive()?.lake?.id};},matchFixture.stockKey);
  if(persistedMatch.events.length!==1||persistedMatch.matchAppearances.filter(n=>n===1).length!==4||!persistedMatch.results?.includes('Recent match results'))failures.push(label+' match result or fish catch records did not survive reload: '+JSON.stringify(persistedMatch));
  await page.evaluate(f=>{for(const [k,v] of [[f.opsKey,f.originalOps],[f.stockKey,f.originalStock],[f.constructionKey,f.originalConstruction],[f.financeKey,f.originalFinance]]){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}},matchFixture);
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForSelector('.nav [data-go="map"]');

  await page.locator('#lakeSelect').selectOption(firstLakeId);await page.waitForTimeout(100);
  await page.locator('.nav [data-go="stock"]').click();
  const stockRoleCases=[{value:firstLakeId,label:'Day-ticket water',target:'1,600kg recommended biomass'},{label:'The Specimen Lake',target:'900kg recommended biomass'},{label:'The Match Lake',target:'2,000kg recommended biomass'}];
  for(const stockRole of stockRoleCases){await page.locator('#lakeSelect').selectOption(stockRole.value||{label:stockRole.label});await page.waitForTimeout(120);const guide=await page.locator('#stockCapacityGuide').textContent();if(!guide?.includes(stockRole.target))failures.push(label+' '+stockRole.label+' stock capacity guidance is incorrect: '+guide);}
  await page.locator('#stockAddCount').fill('10');await page.locator('#stockAddWeight').fill('20');await page.waitForTimeout(50);
  const stockingPreview=await page.locator('#stockAddPreview').textContent();
  if(!stockingPreview?.includes('90.7kg added')||!stockingPreview.includes('Estimated cost £330'))failures.push(label+' stocking preview does not calculate added biomass and cost correctly: '+stockingPreview);
  await page.locator('#stockAddCount').fill('1');await page.locator('#stockAddWeight').fill('5');await page.waitForTimeout(50);
  for(const regionCase of [{value:'uk',max:'60'},{value:'eu',max:'100'},{value:'international',max:'200'}]){await page.locator('#stockRegion').selectOption(regionCase.value);await page.waitForTimeout(40);const max=await page.locator('#stockAddWeight').getAttribute('max');if(max!==regionCase.max)failures.push(label+' '+regionCase.value+' carp weight limit should be '+regionCase.max+'lb, got '+max);}
  await page.locator('#stockAddWeight').fill('150');await page.locator('#stockRegion').selectOption('uk');await page.waitForTimeout(40);const clampedWeight=await page.locator('#stockAddWeight').inputValue();if(clampedWeight!=='60')failures.push(label+' changing back to UK should clamp an international 150lb input to 60lb, got '+clampedWeight);
  await page.locator('#stockRegion').selectOption('uk');await page.locator('#lakeSelect').selectOption({label:'The Specimen Lake'});
  await page.waitForTimeout(100);
  if((await page.locator('#stockCount').textContent()).trim()!=='0')failures.push(label+' specimen lake should have an independent empty stock record');
  await page.locator('#lakeSelect').selectOption(firstLakeId);
  await page.waitForTimeout(100);
  await page.locator('.nav [data-go="map"]').click();
  const buildCanvas=page.locator('#mapSvg');
  await page.locator('#mapTools [data-tool="shape"]').click();
  await page.evaluate(()=>{document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,0)});
  await page.waitForFunction(()=>{const r=document.querySelector('#mapSvg').getBoundingClientRect();return r.width>100&&r.height>100&&r.top>=0&&r.top<window.innerHeight&&r.bottom>window.innerHeight*.55;});
  const buildBox=await buildCanvas.boundingBox();
  if(!buildBox)failures.push(label+' new-lake shoreline canvas is not visible');
  else {
   for(const [x,y] of [[.28,.28],[.72,.30],[.68,.72],[.30,.70]]){
    await page.mouse.click(buildBox.x+buildBox.width*x,buildBox.y+buildBox.height*y);
   }
   const pointsBeforeUndo=await page.evaluate(()=>window.CFTGetConstructionState?.().vertices.length||0);
   await page.locator('#shoreUndo').click();
   await page.waitForTimeout(80);
   const pointsAfterUndo=await page.evaluate(()=>window.CFTGetConstructionState?.().vertices.length||0);
   if(pointsAfterUndo!==pointsBeforeUndo-1)failures.push(label+' shoreline undo did not revert the last complete drawing action ('+pointsBeforeUndo+' -> '+pointsAfterUndo+')');
   if(!(await page.locator('#mapTools [data-tool="shape"]').evaluate(el=>el.classList.contains('active'))))failures.push(label+' Shoreline Undo unexpectedly exited the active shape-editing mode');
   const mapSurface=page.locator('#mapSvg');
   await mapSurface.scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>{const r=document.querySelector('#mapSvg').getBoundingClientRect();return r.width>100&&r.height>100&&r.top>=0&&r.bottom<=window.innerHeight;});
   const undoBox=await mapSurface.boundingBox();
   if(undoBox)await page.mouse.click(undoBox.x+undoBox.width*.30,undoBox.y+undoBox.height*.70);
   await page.waitForTimeout(120);
   const beforeFingerStroke=await page.evaluate(()=>window.CFTGetConstructionState?.().vertices.length||0);
   // Clicking the Undo button can scroll the long editor section. Reposition the map
   // before calculating mouse coordinates, otherwise the simulated drag starts off-screen.
   await mapSurface.scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>{const r=document.querySelector('#mapSvg').getBoundingClientRect();return r.width>100&&r.height>100&&r.top>=0&&r.bottom<=window.innerHeight;});
   const strokeBox=await mapSurface.boundingBox();
   if(strokeBox){const sx=strokeBox.x+strokeBox.width*.36,sy=strokeBox.y+strokeBox.height*.42;await page.mouse.move(sx,sy);await page.mouse.down();await page.mouse.move(sx+strokeBox.width*.25,sy+strokeBox.height*.08,{steps:12});await page.mouse.up();await page.waitForTimeout(80);}
   const afterFingerStroke=await page.evaluate(()=>window.CFTGetConstructionState?.().vertices.length||0);
   if(afterFingerStroke<=beforeFingerStroke+1)failures.push(label+' shoreline drag did not create a continuous multi-point stroke');
   await page.locator('#shoreUndo').click();
   await page.waitForTimeout(80);
   const afterFingerUndo=await page.evaluate(()=>window.CFTGetConstructionState?.().vertices.length||0);
   if(afterFingerUndo!==beforeFingerStroke)failures.push(label+' one undo did not reverse the entire shoreline drag gesture ('+beforeFingerStroke+' -> '+afterFingerStroke+' -> '+afterFingerUndo+')');
   const verticesBeforeLakeSwitch=await page.evaluate(()=>window.CFTGetConstructionState?.().vertices.length||0);
   await page.locator('#lakeSelect').selectOption({label:'The Specimen Lake'});
   await page.waitForTimeout(100);
   await page.locator('#shoreUndo').click();
   const undoAfterSwitch=(await page.locator('#toast').textContent()).trim();
   if(!undoAfterSwitch.includes('Nothing to undo'))failures.push(label+' shoreline undo history leaked into a different lake: '+undoAfterSwitch);
   await page.locator('#lakeSelect').selectOption(firstLakeId);
   await page.waitForTimeout(100);
   const verticesAfterLakeReturn=await page.evaluate(()=>window.CFTGetConstructionState?.().vertices.length||0);
   if(verticesAfterLakeReturn!==verticesBeforeLakeSwitch)failures.push(label+' shoreline was not preserved after switching lakes');
   const shorePath=await page.locator('#shoreline').getAttribute('d');if(!shorePath||!/[CQ]/.test(shorePath))failures.push(label+' new-lake shoreline was not rendered as a smooth curve');if(await page.locator('#shoreUndo').count()!==1||await page.locator('#shoreFinish').count()!==1||await page.locator('#shoreClear').count()!==1)failures.push(label+' shoreline editing controls are incomplete');
   const finish=page.locator('#finishLakeOutline');
   if(await finish.count()!==1)failures.push(label+' new-lake outline completion control is missing');
   else {const debug=await page.evaluate(()=>({state:window.CFTGetConstructionState?.(),active:window.CFTSiteLakeRegistry?.getActive()?.lake?.id,toolHint:document.querySelector('#toolHint')?.textContent,toolActive:document.querySelector('#mapTools [data-tool="shape"]')?.className,svgPointerEvents:getComputedStyle(document.querySelector('#mapSvg')).pointerEvents,svgRect:(()=>{const r=document.querySelector('#mapSvg').getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}})(),hit:(()=>{const r=document.querySelector('#mapSvg').getBoundingClientRect();return document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5)?.outerHTML?.slice(0,220)})()}));console.log(label+' shoreline diagnostic '+JSON.stringify(debug));if(await finish.isDisabled())failures.push(label+' shoreline input failed: '+JSON.stringify(debug));else {await finish.click();await page.waitForTimeout(120);}}
   await page.locator('.nav [data-go="depth"]').click();
   await page.evaluate(()=>{document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,0)});
   await page.waitForTimeout(80);
   const outline=page.locator('#depthShoreline');
   if(await outline.count()!==1)failures.push(label+' depth editor does not show the lake shoreline');
   else {
    const pathData=await outline.getAttribute('d');
    if(!pathData||!/[CQ]/.test(pathData)||!pathData.endsWith('Z'))failures.push(label+' depth shoreline boundary is empty or incomplete');
    const depthArea=await page.locator('#depthSvg').boundingBox();
    await page.locator('#depthTools [data-depth="3.5"]').click();
    if(depthArea){await page.mouse.move(depthArea.x+depthArea.width*.5,depthArea.y+depthArea.height*.5);await page.mouse.down();await page.mouse.move(depthArea.x+depthArea.width*.53,depthArea.y+depthArea.height*.52,{steps:5});await page.mouse.up();await page.waitForTimeout(120);if(await page.locator('#depthPaint rect').count()===0)failures.push(label+' depth painting failed on a newly created lake with a finished shoreline');}
   }
   const mainState=await page.evaluate(()=>window.CFTGetConstructionState?.());
   // A swim placed through the map tool must be globally undoable and redoable.
   await page.locator('.nav [data-go="map"]').click();
   const pegsBeforePlacement=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,d=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}');return{saved:(d.pegs||[]).length,visible:document.querySelectorAll('#pegs .peg').length}});
   await page.locator('#mapTools [data-tool="peg"]').click();
   await page.locator('#mapSvg').scrollIntoViewIfNeeded();
   // The map is taller than a phone viewport; scroll to its upper portion so the
   // chosen bank coordinate is actually on-screen, then derive a fresh SVG transform.
   await page.evaluate(()=>{document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,0)});
   await page.waitForTimeout(80);
   const swimTarget=await page.evaluate(()=>{const svg=document.querySelector('#mapSvg'),v=window.CFTGetConstructionState?.().vertices||[];if(!svg||v.length<3)return null;const a=v[0],b=v[1],cx=v.reduce((n,p)=>n+p[0],0)/v.length,cy=v.reduce((n,p)=>n+p[1],0)/v.length,dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;let nx=-dy/len,ny=dx/len;if(nx*(a[0]-cx)+ny*(a[1]-cy)<0){nx=-nx;ny=-ny}const p=svg.createSVGPoint();p.x=a[0]+nx*18;p.y=a[1]+ny*18;const q=p.matrixTransform(svg.getScreenCTM());return{x:q.x,y:q.y}});
   if(swimTarget){if(contextOptions.hasTouch)await page.touchscreen.tap(swimTarget.x,swimTarget.y);else await page.mouse.click(swimTarget.x,swimTarget.y);}
   const pegsAfterPlacement=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,d=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}'),p=(d.pegs||[]).slice(-1)[0],shore=document.querySelector('#shoreline'),inside=!!(p&&window.CFTLakeGeometry?.contains(p.x,p.y));return{saved:(d.pegs||[]).length,visible:document.querySelectorAll('#pegs .peg').length,insideWater:inside}});
   if(pegsAfterPlacement.saved!==pegsBeforePlacement.saved+1||pegsAfterPlacement.visible!==pegsBeforePlacement.visible+1||pegsAfterPlacement.insideWater)failures.push(label+' swim placement did not add one visible/saved peg outside the water: '+JSON.stringify({pegsBeforePlacement,pegsAfterPlacement}));
   if(await page.locator('#cftUndo').isDisabled())failures.push(label+' swim placement was not recorded for global Undo');
   else{await page.locator('#cftUndo').click();await page.waitForTimeout(100);const swimUndo=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,d=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}');return{saved:(d.pegs||[]).length,visible:document.querySelectorAll('#pegs .peg').length}});if(swimUndo.saved!==pegsBeforePlacement.saved||swimUndo.visible!==pegsBeforePlacement.visible)failures.push(label+' global Undo did not restore pre-placement swim state: '+JSON.stringify({pegsBeforePlacement,swimUndo}));if(await page.locator('#cftRedo').isDisabled())failures.push(label+' swim Undo did not enable Redo');else{await page.locator('#cftRedo').click();await page.waitForTimeout(100);const swimRedo=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,d=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}'),p=(d.pegs||[]).slice(-1)[0],node=p?[...document.querySelectorAll('#pegs .peg')].find(el=>el.dataset.id===String(p.id)):null,m=node?.getAttribute('transform')?.match(/translate\(([-0-9.]+)\s+([-0-9.]+)\)/);return{saved:(d.pegs||[]).length,visible:document.querySelectorAll('#pegs .peg').length,stored:p?{x:p.x,y:p.y}:null,rendered:m?{x:+m[1],y:+m[2]}:null}});if(swimRedo.saved!==pegsAfterPlacement.saved||swimRedo.visible!==pegsAfterPlacement.visible)failures.push(label+' global Redo did not restore the placed swim: '+JSON.stringify({pegsAfterPlacement,swimRedo}));if(!swimRedo.stored||!swimRedo.rendered||Math.hypot(swimRedo.stored.x-swimRedo.rendered.x,swimRedo.stored.y-swimRedo.rendered.y)>1)failures.push(label+' saved swim coordinates do not match the visible bank-normalised position after Redo: '+JSON.stringify(swimRedo));}}
   // Capture a populated depth grid before changing the shoreline; matching
   // clip paths alone do not prove that player-painted depth survives the edit.
   const depthBeforeShoreEdit=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,d=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}'),grid=d.depthGrid||[];return{cells:grid.flat().filter(v=>v!==null).length,values:grid.flat().filter(v=>v!==null)}});
   if(!depthBeforeShoreEdit.cells)failures.push(label+' shoreline-edit depth regression has no player-painted depth cells to preserve');
   // Seed a real bank-finish cell immediately before the shoreline edit so the
   // post-edit bank audit cannot pass vacuously on an empty layer.
   await page.locator('#bankAccessPanel [data-finish="grass"]').click();
   if(await page.locator('#bankAccessPanel').getAttribute('data-enabled')!=='true')await page.locator('#bankPaintEnable').click();
   await page.locator('#mapSvg').scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>{const r=document.querySelector('#mapSvg').getBoundingClientRect();return r.width>100&&r.height>100&&r.top>=0&&r.bottom<=innerHeight});
   const editedBankSeedTargets=await page.evaluate(()=>{const svg=document.querySelector('#mapSvg'),g=window.CFTLakeGeometry;if(!svg||!g?.contains||!g?.distance)return[];const candidates=[];for(let y=0;y<32;y++)for(let x=0;x<40;x++){const cx=(x+.5)*25,cy=(y+.5)*(810/32),d=g.distance(cx,cy);if(!g.contains(cx,cy)&&d>2&&d<=48){const p=svg.createSVGPoint();p.x=cx;p.y=cy;const q=p.matrixTransform(svg.getScreenCTM());candidates.push({x:q.x,y:q.y,cell:{x,y,cx,cy,d}})}}if(!candidates.length)return[];const chosen=[candidates[0]];while(chosen.length<Math.min(12,candidates.length)){let best=null,bestScore=-1;for(const c of candidates){if(chosen.includes(c))continue;const score=Math.min(...chosen.map(v=>Math.hypot(c.cell.cx-v.cell.cx,c.cell.cy-v.cell.cy)));if(score>bestScore){best=c;bestScore=score}}if(!best)break;chosen.push(best)}return chosen});
   for(const target of editedBankSeedTargets){if(contextOptions.hasTouch)await page.touchscreen.tap(target.x,target.y);else await page.mouse.click(target.x,target.y);}
   const editedBankSeed=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,d=JSON.parse(localStorage.getItem('cft_bankaccess_lake_'+id)||'{}');return{saved:(d.bank||[]).flat().filter(Boolean).length,visible:document.querySelectorAll('#bankAccessLayer rect').length}});
   if(!editedBankSeed.saved||!editedBankSeed.visible)failures.push(label+' could not seed a non-empty bank-finish layer for the shoreline-edit regression: '+JSON.stringify(editedBankSeed));
   // Moving a shoreline handle must keep existing swims anchored to the new bank.
   const pegAnchorBefore=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,d=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}'),p=(d.pegs||[]).slice(-1)[0];return p?{...p,bankDistance:window.CFTLakeGeometry?.distance(p.x,p.y)??null}:null});
   const verticesBeforePegAnchor=await page.evaluate(()=>window.CFTGetConstructionState?.().vertices||[]);
   // Trace every editor-mode owner during the handle interaction. A silent tool reset
   // otherwise turns a supposed handle drag into a shoreline drawing gesture.
   await page.evaluate(()=>{window.__cftEditorModeTrace=[];window.addEventListener('cft:editor-mode',e=>window.__cftEditorModeTrace.push({owner:e.detail?.owner||null,label:e.detail?.label||'',tool:window.CFTGetEditorTool?.()||null,active:document.querySelector('#mapTools [data-tool="shape"]')?.classList.contains('active')||false}));});
   await page.locator('#mapTools [data-tool="shape"]').click();
   const shapeModeAfterClick=await page.evaluate(()=>({active:document.querySelector('#mapTools [data-tool="shape"]')?.classList.contains('active')||false,hint:document.querySelector('#toolHint')?.textContent||'',trace:window.__cftEditorModeTrace||[]}));
   if(!shapeModeAfterClick.active)failures.push(label+' selecting Edit shoreline did not activate Shape mode: '+JSON.stringify(shapeModeAfterClick));
   await page.evaluate(()=>{document.documentElement.style.scrollBehavior='auto'});
   await page.locator('#mapSvg').scrollIntoViewIfNeeded();
   const shapeModeBeforeDrag=await page.evaluate(()=>({active:document.querySelector('#mapTools [data-tool="shape"]')?.classList.contains('active')||false,hint:document.querySelector('#toolHint')?.textContent||'',trace:window.__cftEditorModeTrace||[]}));
   console.log(label+' shape-mode trace '+JSON.stringify({afterClick:shapeModeAfterClick,beforeDrag:shapeModeBeforeDrag}));
   if(!shapeModeBeforeDrag.active)failures.push(label+' Shape mode was lost before the first shoreline handle drag: '+JSON.stringify(shapeModeBeforeDrag));
   // Do not reset the page to scrollTop 0 after bringing the map into view.
   await page.waitForFunction(()=>{const r=document.querySelector('#mapSvg').getBoundingClientRect();return r.width>100&&r.height>100&&r.top>=0&&r.bottom<=window.innerHeight});
   const vertexDragTarget=await page.locator('#vertices .vertex').first().boundingBox();
   const vertexMapBox=await page.locator('#mapSvg').boundingBox();
   const vertexHit=vertexDragTarget?await page.evaluate(({x,y})=>{const el=document.elementFromPoint(x,y);return{tag:el?.tagName||null,id:el?.id||null,className:el?.getAttribute?.('class')||null,index:el?.getAttribute?.('data-index')||null}}, {x:vertexDragTarget.x+vertexDragTarget.width/2,y:vertexDragTarget.y+vertexDragTarget.height/2}):null;
   console.log(label+' shoreline-handle hit-test '+JSON.stringify({vertexDragTarget,vertexMapBox,vertexHit}));
   if(vertexDragTarget&&vertexMapBox&&vertexHit?.className?.split(/\\s+/).includes('vertex')){const start={x:vertexDragTarget.x+vertexDragTarget.width/2,y:vertexDragTarget.y+vertexDragTarget.height/2},end={x:start.x-vertexMapBox.width*.06,y:start.y-vertexMapBox.height*.055};await page.mouse.move(start.x,start.y);await page.mouse.down();await page.mouse.move(end.x,end.y,{steps:8});await page.mouse.up();await page.waitForTimeout(100);}else failures.push(label+' shoreline handle did not receive pointer hit-testing: '+JSON.stringify({vertexHit,vertexDragTarget}));
   // Every shoreline-dependent clip must follow the same edited curve after a handle drag.
   const dependentClipAudit=await page.evaluate(()=>{
    const shore=document.querySelector('#shoreline')?.getAttribute('d')||'';
    const depthOutline=document.querySelector('#depthShoreline')?.getAttribute('d')||'';
    const depthClip=document.querySelector('#depthWaterClip path')?.getAttribute('d')||'';
    const bedClip=document.querySelector('#lakeBedClipPath')?.getAttribute('d')||'';
    const islands=window.CFTGetConstructionState?.()?.islands||[];
    const validIslands=islands.filter(o=>o&&[o.x,o.y,o.rx,o.ry].every(Number.isFinite)&&o.rx>=18&&o.ry>=14);
    const hasIslandHoles=d=>validIslands.length===0||d.startsWith(shore)&&d.slice(shore.length).trim().split(/\s+M/).length>=validIslands.length;
    return{shore,depthOutline,depthClip,bedClip,islandCount:validIslands.length,depthHasIslandHoles:hasIslandHoles(depthClip),bedHasIslandHoles:hasIslandHoles(bedClip)};
   });
   if(!dependentClipAudit.shore||dependentClipAudit.depthOutline!==dependentClipAudit.shore||!dependentClipAudit.depthClip.startsWith(dependentClipAudit.shore)||!dependentClipAudit.bedClip.startsWith(dependentClipAudit.shore)||!dependentClipAudit.depthHasIslandHoles||!dependentClipAudit.bedHasIslandHoles)failures.push(label+' depth or lake-bed clipping did not follow the edited canonical shoreline and island cut-outs: '+JSON.stringify(dependentClipAudit));
   const depthAfterShoreEdit=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,d=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}'),grid=d.depthGrid||[];return{cells:grid.flat().filter(v=>v!==null).length,values:grid.flat().filter(v=>v!==null)}});
   if(depthAfterShoreEdit.cells!==depthBeforeShoreEdit.cells||JSON.stringify(depthAfterShoreEdit.values)!==JSON.stringify(depthBeforeShoreEdit.values))failures.push(label+' shoreline edit changed or discarded player-painted depth values: '+JSON.stringify({before:depthBeforeShoreEdit,after:depthAfterShoreEdit}));
   // Re-audit bank-finish cells against the edited shoreline, not only the original one.
   const editedBankAudit=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,d=JSON.parse(localStorage.getItem('cft_bankaccess_lake_'+id)||'{}'),geometry=window.CFTLakeGeometry;let invalid=0,eligible=0;for(let y=0;y<32;y++)for(let x=0;x<40;x++)if(d.bank?.[y]?.[x]){const cx=(x+.5)*25,cy=(y+.5)*(810/32);if(geometry.contains(cx,cy)||geometry.distance(cx,cy)>48)invalid++;else eligible++;}return{invalid,eligible,saved:d.bank?.flat().filter(Boolean).length||0,visible:document.querySelectorAll('#bankAccessLayer rect').length};});
   // Saved finishes outside the edited shoreline's 48px bank band are intentionally hidden by the renderer. They are not a failure while every eligible cell is rendered.
   if(!editedBankAudit.eligible||!editedBankAudit.saved||editedBankAudit.visible!==editedBankAudit.eligible)failures.push(label+' eligible bank finishes were lost or did not redraw against the edited shoreline: '+JSON.stringify(editedBankAudit));
   const pegAnchorAfter=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,d=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}'),p=(d.pegs||[]).slice(-1)[0],shore=document.querySelector('#shoreline'),inside=!!(p&&window.CFTLakeGeometry?.contains(p.x,p.y));return p?{...p,inside,bankDistance:window.CFTLakeGeometry?.distance(p.x,p.y)??null}:null});
   if(!pegAnchorBefore||!pegAnchorAfter||Math.hypot(pegAnchorAfter.x-pegAnchorBefore.x,pegAnchorAfter.y-pegAnchorBefore.y)<5||pegAnchorAfter.inside)failures.push(label+' moving a shoreline handle did not reposition the existing swim safely: '+JSON.stringify({pegAnchorBefore,pegAnchorAfter}));
   if(pegAnchorBefore?.bankDistance!==null&&pegAnchorAfter?.bankDistance!==null&&Math.abs(pegAnchorAfter.bankDistance-pegAnchorBefore.bankDistance)>18)failures.push(label+' shoreline edit changed the swim-to-bank offset excessively: '+JSON.stringify({before:pegAnchorBefore.bankDistance,after:pegAnchorAfter.bankDistance}));
   // A handle must not be allowed to collapse an edge or create a self-crossing outline.
   const beforeInvalidShoreDrag=await page.evaluate(()=>{const s=window.CFTGetConstructionState?.();return{vertices:s?.vertices||[],valid:s?.shorelineValid}});
   const invalidStart=await page.locator('#vertices .vertex').first().boundingBox();
   const invalidEnd=await page.locator('#vertices .vertex').nth(2).boundingBox();
   if(invalidStart&&invalidEnd){const start={x:invalidStart.x+invalidStart.width/2,y:invalidStart.y+invalidStart.height/2},end={x:invalidEnd.x+invalidEnd.width/2,y:invalidEnd.y+invalidEnd.height/2};await page.mouse.move(start.x,start.y);await page.mouse.down();await page.mouse.move(end.x,end.y,{steps:1});await page.mouse.up();await page.waitForTimeout(80);}
   const afterInvalidShoreDrag=await page.evaluate(()=>{const s=window.CFTGetConstructionState?.();return{vertices:s?.vertices||[],valid:s?.shorelineValid}});
   if(beforeInvalidShoreDrag.valid!==true||afterInvalidShoreDrag.valid!==true||JSON.stringify(beforeInvalidShoreDrag.vertices)!==JSON.stringify(afterInvalidShoreDrag.vertices))failures.push(label+' invalid shoreline handle movement was not rejected cleanly: '+JSON.stringify({beforeInvalidShoreDrag,afterInvalidShoreDrag}));
   await page.locator('#shoreUndo').click();await page.waitForTimeout(100);
   const pegAnchorRestored=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,d=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}'),p=(d.pegs||[]).slice(-1)[0];return p?{...p}:null});
   const verticesAfterPegUndo=await page.evaluate(()=>window.CFTGetConstructionState?.().vertices||[]);
   if(!pegAnchorRestored||Math.hypot(pegAnchorRestored.x-pegAnchorBefore.x,pegAnchorRestored.y-pegAnchorBefore.y)>1||JSON.stringify(verticesAfterPegUndo)!==JSON.stringify(verticesBeforePegAnchor))failures.push(label+' Shoreline Undo did not restore the original swim and shoreline geometry: '+JSON.stringify({pegAnchorBefore,pegAnchorAfter,pegAnchorRestored,verticesBeforePegAnchor,verticesAfterPegUndo,undoToast:(await page.locator('#toast').textContent().catch(()=>''))}));
   if(!(await page.locator('#mapTools [data-tool="shape"]').evaluate(el=>el.classList.contains('active'))))failures.push(label+' Shoreline Undo exited Shape mode after restoring swim anchors');
   // Landscaping objects must remain owned by the lake where the player placed them.
   const landscapeLakeBaseline=await page.evaluate(()=>window.CFTGetLandscapeObjects?.().length||0);
   await page.locator('#lakeSelect').selectOption({label:'The Specimen Lake'});await page.waitForTimeout(120);
   const specimenLandscapeBaseline=await page.evaluate(()=>window.CFTGetLandscapeObjects?.().length||0);
   await page.locator('#lakeSelect').selectOption(firstLakeId);await page.waitForTimeout(120);
   await page.locator('#vegetationPalette [data-landscape="oak"]').click();
   await page.locator('#mapSvg').scrollIntoViewIfNeeded();await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(80);
   const landscapeLakeTarget=await page.evaluate(()=>{const svg=document.querySelector('#mapSvg'),p=svg.createSVGPoint();p.x=120;p.y=120;const q=p.matrixTransform(svg.getScreenCTM());return{x:q.x,y:q.y}});
   await page.mouse.click(landscapeLakeTarget.x,landscapeLakeTarget.y);
   const landscapeLakePlaced=await page.evaluate(()=>window.CFTGetLandscapeObjects?.().length||0);
   if(landscapeLakePlaced!==landscapeLakeBaseline+1)failures.push(label+' did not place one landscape object on the first lake: '+JSON.stringify({landscapeLakeBaseline,landscapeLakePlaced}));
   await page.locator('#lakeSelect').selectOption({label:'The Specimen Lake'});await page.waitForTimeout(120);
   const specimenLandscapeAfter=await page.evaluate(()=>window.CFTGetLandscapeObjects?.().length||0);
   if(specimenLandscapeAfter!==specimenLandscapeBaseline)failures.push(label+' landscape objects leaked into or disappeared from the specimen lake: '+JSON.stringify({specimenLandscapeBaseline,specimenLandscapeAfter}));
   await page.locator('#lakeSelect').selectOption(firstLakeId);await page.waitForTimeout(120);
   const landscapeLakeRestored=await page.evaluate(()=>window.CFTGetLandscapeObjects?.().length||0);
   if(landscapeLakeRestored!==landscapeLakePlaced)failures.push(label+' first lake did not restore its own landscaping: '+JSON.stringify({landscapeLakePlaced,landscapeLakeRestored}));
   if(await page.locator('#cftUndo').isDisabled())failures.push(label+' landscape placement was not recorded for global Undo after lake switching');
   else{await page.locator('#cftUndo').click();await page.waitForTimeout(100);const landscapeLakeUndo=await page.evaluate(()=>window.CFTGetLandscapeObjects?.().length||0);if(landscapeLakeUndo!==landscapeLakeBaseline)failures.push(label+' global Undo did not restore first-lake landscaping baseline: '+JSON.stringify({landscapeLakeBaseline,landscapeLakeUndo}));if(await page.locator('#cftRedo').isDisabled())failures.push(label+' landscape Undo after lake switching did not enable Redo');else{await page.locator('#cftRedo').click();await page.waitForTimeout(100);const landscapeLakeRedo=await page.evaluate(()=>window.CFTGetLandscapeObjects?.().length||0);if(landscapeLakeRedo!==landscapeLakePlaced)failures.push(label+' global Redo did not restore first-lake landscaping after lake switching: '+JSON.stringify({landscapeLakePlaced,landscapeLakeRedo}));await page.locator('#cftUndo').click();await page.waitForTimeout(100);}}
   // Bank finishes must be isolated per lake and restored when switching back.
   if(await page.locator('#bankAccessPanel').getAttribute('data-enabled')!=='true')await page.locator('#bankPaintEnable').click();
   await page.locator('#bankFinishChoices [data-finish="grass"]').click();
   await page.locator('#mapSvg').scrollIntoViewIfNeeded();await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(80);
   const perLakeBankTarget=await page.evaluate(()=>{const svg=document.querySelector('#mapSvg'),v=window.CFTGetConstructionState?.().vertices||[];if(!svg||v.length<3)return null;const a=v[0],b=v[1],cx=v.reduce((n,p)=>n+p[0],0)/v.length,cy=v.reduce((n,p)=>n+p[1],0)/v.length,dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;let nx=-dy/len,ny=dx/len;if(nx*(a[0]-cx)+ny*(a[1]-cy)<0){nx=-nx;ny=-ny}const p=svg.createSVGPoint();p.x=a[0]+nx*18;p.y=a[1]+ny*18;const q=p.matrixTransform(svg.getScreenCTM());return{x:q.x,y:q.y}});
   if(perLakeBankTarget)await page.mouse.click(perLakeBankTarget.x,perLakeBankTarget.y);
   const firstLakeBank=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,k='cft_bankaccess_lake_'+id,d=JSON.parse(localStorage.getItem(k)||'{}');return{lakeId:id,cells:(d.bank||[]).flat().filter(Boolean).length,visible:document.querySelectorAll('#bankAccessLayer rect').length}});
   if(!firstLakeBank.cells||!firstLakeBank.visible)failures.push(label+' could not save bank finishing in the first lake');
   await page.locator('#lakeSelect').selectOption({label:'The Specimen Lake'});await page.waitForTimeout(120);
   const specimenBank=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,d=JSON.parse(localStorage.getItem('cft_bankaccess_lake_'+id)||'{}');return{lakeId:id,cells:(d.bank||[]).flat().filter(Boolean).length,visible:document.querySelectorAll('#bankAccessLayer rect').length}});
   if(specimenBank.cells||specimenBank.visible)failures.push(label+' bank finishes leaked into the specimen lake: '+JSON.stringify(specimenBank));
   await page.locator('#lakeSelect').selectOption(firstLakeId);await page.waitForTimeout(120);
   const restoredBank=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,d=JSON.parse(localStorage.getItem('cft_bankaccess_lake_'+id)||'{}');return{lakeId:id,cells:(d.bank||[]).flat().filter(Boolean).length,visible:document.querySelectorAll('#bankAccessLayer rect').length}});
   if(restoredBank.cells!==firstLakeBank.cells||restoredBank.visible!==firstLakeBank.visible)failures.push(label+' first lake did not restore its bank finishes: '+JSON.stringify({firstLakeBank,restoredBank}));
   await page.locator('#bankAccessClear').click();
   // Lake-bed materials must be isolated per lake and restored when switching back.
   await page.locator('.nav [data-go="map"]').click();
   if(await page.locator('#lakeBedPanel').getAttribute('data-enabled')!=='true')await page.locator('#lakeBedEnable').click();
   await page.locator('#lakeBedChoices [data-material="gravel"]').click();
   await page.locator('#mapSvg').scrollIntoViewIfNeeded();await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(80);
   const perLakeMaterialTarget=await page.evaluate(()=>{
    const svg=document.querySelector('#mapSvg'),vertices=window.CFTGetConstructionState?.().vertices||[];
    if(!svg||vertices.length<3)return null;
    const inside=(x,y)=>window.CFTLakeGeometry?.contains(x,y)??false;
    for(let y=0;y<64;y++)for(let x=0;x<80;x++){const px=(x+.5)*12.5,py=(y+.5)*(810/64);if(inside(px,py)){const r=svg.getBoundingClientRect();return{x:r.left+px/1000*r.width,y:r.top+py/810*r.height}}}
    return null;
   });
   if(perLakeMaterialTarget)await page.mouse.click(perLakeMaterialTarget.x,perLakeMaterialTarget.y);
   const firstLakeMaterials=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,g=JSON.parse(localStorage.getItem('cft_materials_lake_'+id)||'[]');return{lakeId:id,cells:g.flat().filter(Boolean).length,visible:document.querySelectorAll('#lakeBedLayer rect').length}});
   if(firstLakeMaterials.cells<1||firstLakeMaterials.visible<1)failures.push(label+' could not save a lake-bed material on the first lake');
   await page.locator('#lakeSelect').selectOption({label:'The Specimen Lake'});await page.waitForTimeout(120);
   const specimenMaterials=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,g=JSON.parse(localStorage.getItem('cft_materials_lake_'+id)||'[]');return{lakeId:id,cells:g.flat().filter(Boolean).length,visible:document.querySelectorAll('#lakeBedLayer rect').length}});
   if(specimenMaterials.cells||specimenMaterials.visible)failures.push(label+' lake-bed materials leaked into the specimen lake: '+JSON.stringify(specimenMaterials));
   await page.locator('#lakeSelect').selectOption(firstLakeId);await page.waitForTimeout(120);
   const restoredMaterials=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,g=JSON.parse(localStorage.getItem('cft_materials_lake_'+id)||'[]');return{lakeId:id,cells:g.flat().filter(Boolean).length,visible:document.querySelectorAll('#lakeBedLayer rect').length}});
   if(restoredMaterials.cells!==firstLakeMaterials.cells||restoredMaterials.visible!==firstLakeMaterials.visible)failures.push(label+' first lake did not restore its own lake-bed materials: '+JSON.stringify({firstLakeMaterials,restoredMaterials}));
   await page.locator('#lakeBedClear').click();
   await page.locator('.nav [data-go="stock"]').click();
   await page.locator('#lakeSelect').selectOption({label:'The Specimen Lake'});await page.waitForTimeout(120);
   const specimenState=await page.evaluate(()=>window.CFTGetConstructionState?.());
   if((specimenState?.vertices||[]).length!==0)failures.push(label+' specimen lake inherited the main lake shoreline');
   await page.locator('#lakeSelect').selectOption(firstLakeId);await page.waitForTimeout(120);
   const restoredMain=await page.evaluate(()=>window.CFTGetConstructionState?.());
   if((restoredMain?.vertices||[]).length!==(mainState?.vertices||[]).length||!(restoredMain?.vertices||[]).length)failures.push(label+' main lake shoreline was not preserved after switching lakes');
   const restoredDepth=await page.evaluate(()=>{const a=window.CFTSiteLakeRegistry?.getActive()?.lake?.id;const d=JSON.parse(localStorage.getItem('cft_construction_lake_'+a)||'{}');return(d.depthGrid||[]).flat().filter(v=>v!==null).length});
   if(restoredDepth===0)failures.push(label+' main lake depth map was not preserved after switching lakes');
  }
  // Clearing a shoreline must be reversible, including swims and depth painting.
  await page.locator('.nav [data-go="map"]').click();
  await page.locator('#vegetationPalette [data-landscape="oak"]').click();
  await page.locator('#mapSvg').scrollIntoViewIfNeeded();
  const landscapeBeforePlacement=await page.evaluate(()=>window.CFTGetLandscapeObjects?.().length||0);
  const landscapeBox=await page.locator('#mapSvg').boundingBox();
  await page.mouse.click(landscapeBox.x+landscapeBox.width*.05,landscapeBox.y+landscapeBox.height*.05);
  const placedLandscape=await page.evaluate(()=>window.CFTGetLandscapeObjects?.().length||0);
  if(placedLandscape!==landscapeBeforePlacement+1)failures.push(label+' landscape placement did not add exactly one object: '+JSON.stringify({landscapeBeforePlacement,placedLandscape}));
  if(await page.locator('#cftUndo').isDisabled())failures.push(label+' landscape placement was not recorded for undo');
  else{await page.locator('#cftUndo').click();await page.waitForTimeout(100);const landscapeUndo=await page.evaluate(()=>({saved:window.CFTGetLandscapeObjects?.().length||0,visible:document.querySelectorAll('#landscapeObjects .landscape-object').length}));if(landscapeUndo.saved!==landscapeBeforePlacement||landscapeUndo.visible!==landscapeBeforePlacement)failures.push(label+' landscape Undo did not restore the pre-placement state: '+JSON.stringify({landscapeBeforePlacement,landscapeUndo}));if(await page.locator('#cftRedo').isDisabled())failures.push(label+' landscape Undo did not enable Redo');else{await page.locator('#cftRedo').click();await page.waitForTimeout(100);const landscapeRedo=await page.evaluate(()=>({saved:window.CFTGetLandscapeObjects?.().length||0,visible:document.querySelectorAll('#landscapeObjects .landscape-object').length}));if(landscapeRedo.saved!==placedLandscape||landscapeRedo.visible!==placedLandscape)failures.push(label+' landscape Redo did not restore the post-placement state: '+JSON.stringify({placedLandscape,landscapeRedo}));}}
  const clearSnapshot=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id;const d=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}');return{vertices:d.vertices||[],pegs:d.pegs||[],depthCells:(d.depthGrid||[]).flat().filter(v=>v!==null).length,landscape:window.CFTGetLandscapeObjects?.()||[]}});
  page.once('dialog',dialog=>dialog.accept());
  await page.locator('#shoreClear').click();
  await page.waitForTimeout(80);
  const cleared=await page.evaluate(()=>({vertices:window.CFTGetConstructionState?.().vertices.length||0,landscape:window.CFTGetLandscapeObjects?.().length||0}));
  if(cleared.vertices!==0)failures.push(label+' clear shoreline action did not clear the outline');
  if(cleared.landscape!==0)failures.push(label+' clear shoreline action left landscape objects visible');
  await page.locator('#shoreUndo').click();
  await page.waitForTimeout(100);
  const afterClearUndo=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id;const d=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}');return{vertices:d.vertices||[],pegs:d.pegs||[],depthCells:(d.depthGrid||[]).flat().filter(v=>v!==null).length,landscape:window.CFTGetLandscapeObjects?.()||[]}});
  if(JSON.stringify(afterClearUndo)!==JSON.stringify(clearSnapshot))failures.push(label+' undo did not fully restore shoreline, swims and depth painting after clear');
  // A second clear must remain cleared after a full reload; stale scenery must not reappear on opening.
  page.once('dialog',dialog=>dialog.accept());
  await page.locator('#shoreClear').scrollIntoViewIfNeeded();
  await page.locator('#shoreClear').click();
  await page.waitForTimeout(100);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForTimeout(650);
  await page.locator('.nav [data-go="map"]').click();
  await page.waitForTimeout(120);
  const clearReloadAudit=await page.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id;const d=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}');return{vertices:d.vertices||[],pegs:d.pegs||[],depthCells:(d.depthGrid||[]).flat().filter(v=>v!==null).length,landscape:window.CFTGetLandscapeObjects?.()||[]}}); 
  if(clearReloadAudit.vertices.length||clearReloadAudit.pegs.length||clearReloadAudit.depthCells||clearReloadAudit.landscape.length)failures.push(label+' cleared construction objects reappeared after reload: '+JSON.stringify({vertices:clearReloadAudit.vertices.length,pegs:clearReloadAudit.pegs.length,depthCells:clearReloadAudit.depthCells,landscape:clearReloadAudit.landscape.length}));
  // Each terrain preset must create its own editable shoreline and valid bank-side swims.
  await page.locator('.nav [data-go="map"]').evaluate(el=>el.click());
  await page.waitForFunction(()=>document.querySelector("#map")?.classList.contains("active"));
  const presetToggle=page.locator('#map .cft-preset-toggle');
  if(await presetToggle.count()!==1)failures.push(label+' terrain preset disclosure control is missing');
  else {await presetToggle.click();await page.waitForFunction(()=>!document.querySelector("#lakeStyleLab")?.classList.contains("cft-collapsed"));}
  await page.locator("#lakeStyleLab").waitFor({state:"visible"});
  const presetSignatures=[];
  for(const style of ['parkland','woodland','quarry','twin']){
   const button=page.locator('[data-lake-style="'+style+'"]');
   if(await button.count()!==1){failures.push(label+' missing '+style+' terrain preset button');continue}
   await button.click();
   if(await button.getAttribute('aria-pressed')!=='true')failures.push(label+' '+style+' preset button did not retain selected state');
   const visiblePreview=await page.evaluate(()=>['woodland','parkland','quarry','twin'].filter(s=>{const el=document.querySelector('#lakeStyle'+s[0].toUpperCase()+s.slice(1));return el&&getComputedStyle(el).display!=='none'}));
   if(visiblePreview.length!==1||visiblePreview[0]!==style)failures.push(label+' '+style+' selection shows the wrong concept preview: '+visiblePreview.join(','));
   page.once('dialog',dialog=>dialog.accept());
   await page.locator('#applyLakeLayout').click();
   await page.waitForTimeout(180);
   const applyDiagnostic=await page.evaluate(()=>({status:document.querySelector('#lakeLayoutStatus')?.textContent||'',fit:document.querySelector('#lakeLayoutStatus')?.dataset.fit||'',applyType:typeof window.CFTApplyLakeLayout,plotPoints:document.querySelector('#plotBoundary')?.getAttribute('points')||'',vertices:window.CFTGetConstructionState?.().vertices?.length||0}));
   if(!applyDiagnostic.status.includes('applied:')||applyDiagnostic.fit!=='true'){failures.push(label+' '+style+' layout application did not complete with a confirmed safe fit: '+JSON.stringify(applyDiagnostic));continue;}
   const plotFitAudit=await page.evaluate(()=>{const plot=document.querySelector('#plotBoundary'),shore=document.querySelector('#shoreline'),points=plot?.getAttribute('points')||'',length=shore?.getTotalLength?.()||0;if(!plot||!points.trim()||!length)return{hasPlot:false,outside:0,samples:0};let outside=0,samples=0;for(let d=0;d<length;d+=8){const p=shore.getPointAtLength(d);samples++;if(!plot.isPointInFill(new DOMPoint(p.x,p.y)))outside++}const pegs=[...document.querySelectorAll('#pegs .peg')].map(m=>{const t=m.getAttribute('transform')?.match(/translate\(([-0-9.]+)\s+([-0-9.]+)\)/);return t?{x:+t[1],y:+t[2]}:null}).filter(Boolean),pegsOutside=pegs.filter(p=>!plot.isPointInFill(new DOMPoint(p.x,p.y))).length;return{hasPlot:true,outside,samples,pegsOutside,plotPoints:points.trim().split(/\s+/).length}});
   if(!plotFitAudit.hasPlot||plotFitAudit.outside||plotFitAudit.pegsOutside)failures.push(label+' '+style+' lake outline is not fully inside the selected land boundary: '+JSON.stringify(plotFitAudit));
   const presetClip=await page.evaluate(()=>{const d=document.querySelector('#lakeBedClipPath')?.getAttribute('d')||'',shore=document.querySelector('#shoreline')?.getAttribute('d')||'',islands=(window.CFTGetConstructionState?.()?.islands||[]).filter(o=>o&&[o.x,o.y,o.rx,o.ry].every(Number.isFinite)&&o.rx>=18&&o.ry>=14),suffix=d.startsWith(shore)?d.slice(shore.length).trim():'';return{clip:d,shore,startsWithShore:d.startsWith(shore),islandCount:islands.length,subpaths:suffix?suffix.split(/\\s+M/).length:0}});
   if(!presetClip.clip||!presetClip.startsWithShore||presetClip.subpaths<presetClip.islandCount)failures.push(label+' lake-bed clip did not retain shoreline and island cut-outs after terrain preset change: '+style);
   const previewGeometry=await page.evaluate(()=>{const p=document.querySelector('#newLakePolygon');return{tag:p?.tagName||'',d:p?.getAttribute('d')||'',points:p?.getAttribute('points')||''}});
   const previewExpected=await page.evaluate(()=>window.CFTGetShorelinePath?.(window.CFTGetConstructionState?.().vertices||[])||'');
   if(previewGeometry.tag.toLowerCase()!=='path'||!previewGeometry.d.endsWith('Z')||!previewGeometry.d.includes('Q')||previewGeometry.d!==previewExpected||previewGeometry.points)failures.push(label+' new-lake preview does not exactly reuse the canonical controlled-quadratic shoreline: '+JSON.stringify({previewGeometry,previewExpected}));
   const result=await page.evaluate(style=>{const state=window.CFTGetConstructionState?.()||{};return{style,swims:document.querySelectorAll('#pegs .peg').length,vertices:state.vertices?.length||0}},style);
   const audit=await page.evaluate(()=>{
    const state=window.CFTGetConstructionState?.()||{};
    const path=document.querySelector('#shoreline');
    const d=path?.getAttribute('d')||'';
    const inside=(x,y)=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);return p.isPointInFill(new DOMPoint(x,y))};
    const pegs=[...document.querySelectorAll('#pegs .peg')].map(m=>{const t=m.getAttribute('transform')?.match(/translate\(([-0-9.]+)\s+([-0-9.]+)\)/);return t?inside(+t[1],+t[2]):true});
    return{vertices:state.vertices||[],pegs,depth:(state.depthGrid||[]).flat().filter(v=>v!==null).length};
   });
   presetSignatures.push(JSON.stringify(audit.vertices));
   if(result?.swims<5||result?.vertices<12||audit.vertices.length<12)failures.push(label+' '+style+' preset generated incomplete geometry or too few swims');
   if(audit.pegs.some(Boolean))failures.push(label+' '+style+' preset placed a swim inside the water');
   if(audit.depth!==0)failures.push(label+' '+style+' preset did not clear old depth painting');
   await page.locator('#mapArea').screenshot({path:path.join(root,'playtest-artifacts',label+'-preset-'+style+'.png')});
  }
  // Force an impossible plot fit and prove the UI does not claim success or mutate the saved lake.
  await page.locator('[data-lake-style="woodland"]').click();
  const rejectedFit=await page.evaluate(()=>{
   const plot=document.querySelector('#plotBoundary'),status=document.querySelector('#lakeLayoutStatus');
   const originalPoints=plot?.getAttribute('points')||'';
   const before=window.CFTGetConstructionState?.()||{};
   const beforeVertices=JSON.stringify(before.vertices||[]);
   plot?.setAttribute('points','500,400 520,400 510,420');
   const savedKeys=()=>Object.keys(localStorage).filter(key=>/^cft_(construction|materials|bankaccess|landscape|stock|ops|site_registry|newgame|finance)/.test(key)).sort();
   const beforeStorage=JSON.stringify(savedKeys().map(key=>[key,localStorage.getItem(key)]));
   const beforeHistory=localStorage.getItem('cft_editor_history_170');
   return{originalPoints,beforeVertices,beforeStorage,beforeHistory,hasPlot:!!plot,hasStatus:!!status};
  });
  if(!rejectedFit.hasPlot||!rejectedFit.hasStatus)failures.push(label+' rejected-fit test could not find plot boundary or status');
  else{
   page.once('dialog',dialog=>dialog.accept());
   await page.locator('#applyLakeLayout').click();
   const rejectedAudit=await page.evaluate(()=>{const savedKeys=()=>Object.keys(localStorage).filter(key=>/^cft_(construction|materials|bankaccess|landscape|stock|ops|site_registry|newgame|finance)/.test(key)).sort();return{fit:document.querySelector('#lakeLayoutStatus')?.dataset.fit||'',status:document.querySelector('#lakeLayoutStatus')?.textContent||'',vertices:JSON.stringify(window.CFTGetConstructionState?.().vertices||[]),storageAfter:JSON.stringify(savedKeys().map(key=>[key,localStorage.getItem(key)])),historyAfter:localStorage.getItem('cft_editor_history_170'),plotAfter:document.querySelector('#plotBoundary')?.getAttribute('points')||''}});
   const verticesUnchanged=rejectedAudit.vertices===rejectedFit.beforeVertices;
   const savedStateUnchanged=rejectedAudit.storageAfter===rejectedFit.beforeStorage;
   const undoHistoryUnchanged=rejectedAudit.historyAfter===rejectedFit.beforeHistory;
   const beforeSaved=JSON.parse(rejectedFit.beforeStorage),afterSaved=JSON.parse(rejectedAudit.storageAfter),beforeMap=new Map(beforeSaved),afterMap=new Map(afterSaved);
   const changedSavedKeys=[...new Set([...beforeMap.keys(),...afterMap.keys()])].filter(key=>beforeMap.get(key)!==afterMap.get(key));
   if(rejectedAudit.fit!=='false'||rejectedAudit.status.startsWith('Layout applied:')||!verticesUnchanged||!savedStateUnchanged||!undoHistoryUnchanged)failures.push(label+' impossible lake layout was not safely rejected without changing the saved fishery or undo history: '+JSON.stringify({fit:rejectedAudit.fit,status:rejectedAudit.status,verticesUnchanged,savedStateUnchanged,undoHistoryUnchanged,changedSavedKeys,plotBefore:rejectedFit.originalPoints,plotAfter:rejectedAudit.plotAfter}));
   await page.evaluate(points=>document.querySelector('#plotBoundary')?.setAttribute('points',points),rejectedFit.originalPoints);
  }
  if(new Set(presetSignatures).size!==4)failures.push(label+' terrain presets do not all produce distinct shoreline geometry');
  await context.close();
 }
 try{
  await check('desktop',{viewport:{width:1440,height:900}});
  await check('tablet',{viewport:{width:820,height:1180},hasTouch:true});
  await check('iPhone',{...devices['iPhone 14']});
  // Keep the legacy migration scenario isolated from the main device profiles.
  const migrationContext=await browser.newContext({...devices['iPhone 14']});
  await migrationContext.addInitScript(()=>{if(!localStorage.getItem('cft_newgame')){localStorage.setItem('cft_newgame',JSON.stringify({version:2,plot:'small',name:'Meadow field',cash:6000,stage:'land'}));localStorage.setItem('cft_landscape_lake_lake_newgame_001',JSON.stringify([{type:'oak',x:100,y:100,rotation:0},{type:'reeds',x:140,y:140,rotation:0}]));const legacyGrid=Array.from({length:32},(_,y)=>Array.from({length:40},(_,x)=>2+x*.1+y*.05));localStorage.setItem('cft_newgame_construction',JSON.stringify({version:2,pegs:[],vertices:[],depthMarks:[],depthGrid:legacyGrid}));}});
  const migrationPage=await migrationContext.newPage();
  migrationPage.on('pageerror',e=>failures.push('migration page error: '+(e.stack||e.message)));
  await migrationPage.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});await migrationPage.waitForTimeout(300);
  const migration=await migrationPage.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id,stored=JSON.parse(localStorage.getItem('cft_construction_lake_'+id)||'{}'),grid=stored.depthGrid||[];return{count:window.CFTGetLandscapeObjects?.().length??-1,version:JSON.parse(localStorage.getItem('cft_newgame')||'{}').landscapeVersion,rows:grid.length,columns:grid[0]?.length||0,painted:grid.flat().filter(v=>v!==null).length,centre:grid[32]?.[40]??null,currentStored:!!localStorage.getItem('cft_construction_lake_'+id),legacyPresent:!!localStorage.getItem('cft_newgame_construction')}});
  if(migration.count!==0||migration.version!==1)failures.push('legacy demo landscape was not cleared on first opening: '+JSON.stringify(migration));
  if(migration.rows!==64||migration.columns!==80||migration.painted!==5120||Math.abs(Number(migration.centre)-4.8)>.11||!migration.currentStored||!migration.legacyPresent)failures.push('legacy 40 × 32 depth save did not migrate to a preserved 80 × 64 grid: '+JSON.stringify(migration));
  const setAudit=await migrationPage.evaluate(()=>{window.CFTSetLandscapeObjects?.([{type:'oak',x:120,y:120,rotation:0}]);const active=window.CFTSiteLakeRegistry?.getActive()?.lake?.id;return{count:window.CFTGetLandscapeObjects?.().length||0,key:'cft_landscape_lake_'+active,stored:localStorage.getItem('cft_landscape_lake_'+active)}});
  if(setAudit.count!==1||!setAudit.stored)failures.push('migration object did not save before reload: '+JSON.stringify(setAudit));
  await migrationPage.reload({waitUntil:'domcontentloaded'});await migrationPage.waitForTimeout(200);
  const reloadAudit=await migrationPage.evaluate(()=>{const id=window.CFTSiteLakeRegistry?.getActive()?.lake?.id||null,key=id?'cft_landscape_lake_'+id:null;return{count:window.CFTGetLandscapeObjects?.().length||0,activeLakeId:id,key,stored:key?localStorage.getItem(key):null,legacy:localStorage.getItem('cft_landscape_newgame'),newgame:JSON.parse(localStorage.getItem('cft_newgame')||'null'),newgameLand:document.querySelector('#mapArea')?.classList.contains('newgame-land')}});
  if(reloadAudit.count!==1)failures.push('migrated landscape save did not preserve newly placed objects on subsequent opening: '+JSON.stringify(reloadAudit));
  await migrationContext.close();
 }finally{await browser.close();server.close()}
 if(failures.length){console.error(failures.join('\n'));process.exit(1)}
 console.log('PASS: desktop, tablet and iPhone smoke tests; navigation, touch depth painting, smooth shoreline rendering and editing controls, finished-lake toggle, swim placement and single-fish stocking, fishery cashflow, day progression, three starting plots and an empty new-lake start.');
})().catch(e=>{console.error(e);server.close();process.exit(1)});
