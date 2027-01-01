'use strict';
// Rebuild a self-contained HTML from this checkout alone. No downloads.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..','..');
const output=path.join(root,'proryv','index.html');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'day-z-playtest-'));
const candidate=path.join(temp,'Day-Z-Breakthrough.html');
const env={...process.env,GAME:root,OUTKIT:temp};
const run=(name,quiet=false)=>execFileSync(process.execPath,[path.join(__dirname,name)],{
  cwd:root,env,stdio:quiet?['ignore','pipe','inherit']:'inherit',windowsHide:true
});
try{
  run('build.cjs');
  run('bundle.cjs');
  if(process.argv.includes('--test')){
    const tests=[
      "runner-rules.cjs",
      "set-rules.cjs",
      "kick-rules.cjs",
      "beacon-rules.cjs",
      "trophy-rules.cjs",
      "radio-rules.cjs",
      "assist.cjs",
      "carry.cjs",
      "shard-test.cjs",
      "rules.cjs",
      "riposte.cjs",
      "boss-moves.cjs",
      "pressure.cjs",
      "cover-guard.cjs",
      "limits.cjs",
      "chaos.cjs",
      "honor-rules.cjs",
      "armor-step.cjs",
      "contact-rules.cjs",
      "vault-rules.cjs",
      "shield-rules.cjs",
      "footwork-rules.cjs",
      "armory-rules.cjs",
      "blast-rules.cjs",
      "transfer-rules.cjs",
      "range-rules.cjs",
      "dock-rules.cjs",
      "tap-rules.cjs",
      "special-rules.cjs",
      "collection-rules.cjs",
      "convoy-rules.cjs"
    ];
    for(const test of tests){run(test,true);console.log('PASS',test);}
  }
  const bytes=fs.readFileSync(candidate);
  if(process.argv.includes('--write')){
    fs.mkdirSync(path.dirname(output),{recursive:true});
    fs.writeFileSync(output,bytes);
    console.log('Built proryv/index.html');
  }else if(!fs.existsSync(output)||!Buffer.from(fs.readFileSync(output,'utf8').replace(/\r\n/g,'\n')).equals(bytes)){
    throw Error('proryv/index.html differs. Use --write to update it.');
  }else console.log('PASS proryv/index.html matches source');
}finally{
  if(fs.existsSync(candidate))fs.unlinkSync(candidate);
  fs.rmdirSync(temp);
}
