import {readFile,mkdir,writeFile,copyFile,cp} from 'node:fs/promises';
import path from 'node:path';
// The deployment uses native modules. The portable edition uses isolated module
// scopes so it can open directly from disk without a server or external assets.
const dist='dist';
await mkdir(dist,{recursive:true});
await cp('src',path.join(dist,'src'),{recursive:true});
for(const file of ['index.html','style.css'])await copyFile(file,path.join(dist,file));
const modules=['data','syllabus','engine','storage','ui','dashboard','analysis-views','study-views','settings','app'];
const chunks=[];
for(const name of modules){
 let code=await readFile('src/'+name+'.js','utf8');
 const exports=[...code.matchAll(/^export (?:const|function) (\w+)/gm)].map(m=>m[1]);
 code=code.replace(/^import\s*\{([^}]+)\}\s*from\s*'\.\/([\w-]+)\.js';/gm,(_,names,dependency)=>'const {'+names+'}=modules['+JSON.stringify(dependency)+'];');
 code=code.replace(/^export /gm,'');
 chunks.push('modules['+JSON.stringify(name)+']=(()=>{\n'+code+'\nreturn {'+exports.join(',')+'};\n})();');
}
const style=await readFile('style.css','utf8'), shell=await readFile('index.html','utf8');
const bundle=shell.replace('<link rel="stylesheet" href="./style.css">',()=>'<style>'+style+'</style>').replace('<script type="module" src="./src/app.js"></script>',()=>'<script>\n"use strict";\nconst modules={};\n'+chunks.join('\n')+'\n</script>');
await writeFile(path.join(dist,'GATE-2027-Planner.html'),bundle);
console.log('Built static website and standalone offline edition.');

