'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const errors=[];
const ids=[...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m=>m[1]);
const duplicateIds=ids.filter((id,i)=>ids.indexOf(id)!==i);
if(duplicateIds.length)errors.push('Duplicate HTML ids: '+[...new Set(duplicateIds)].join(', '));
if(html.includes('$document.querySelectorAll'))errors.push('Invalid $document selector remains.');
if(/\$\(['"][^'"]+['"]\)\.forEach/.test(html))errors.push('A querySelector result is incorrectly used with .forEach; use querySelectorAll.');
const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>! /\bsrc\s*=/.test(m[1]));
for(let i=0;i<scripts.length;i++){
 try{new vm.Script(scripts[i][2],{filename:'index.html:inline-script-'+(i+1)})}
 catch(e){errors.push('Inline script '+(i+1)+' syntax error: '+e.message)}
}
for(const feature of ['groundByPeg','captureSwimAnchors','cft-editor-history-170','toggleLakeView']){
 if(!html.includes(feature))errors.push('Expected Milestone 1.7 feature missing: '+feature);
}
if(errors.length){console.error(errors.join('\n'));process.exit(1)}
console.log('PASS: '+scripts.length+' inline scripts parse; '+ids.length+' unique IDs; Milestone 1.7 features present.');
