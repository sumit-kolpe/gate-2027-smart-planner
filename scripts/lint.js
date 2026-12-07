import {readdirSync,readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
for(const folder of ['src','scripts','tests']){
 for(const file of readdirSync(folder).filter(f=>f.endsWith('.js'))){
 const path=folder+'/'+file;
 execFileSync(process.execPath,['--check',path],{stdio:'inherit'});
 const code=readFileSync(path,'utf8');
 if(/^(<<<<<<<|=======|>>>>>>>)/m.test(code)||/debugger\s*;/.test(code))throw Error('Unresolved development marker in '+path);
 }
}
console.log('JavaScript syntax and source checks passed.');

