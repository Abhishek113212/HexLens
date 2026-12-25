const fs=require('fs'),assert=require('node:assert/strict')
const path=process.argv[2]||'HexLens'
const {repair,suggest}=new Function(fs.readFileSync(path+'/engine.js','utf8')+';return {repair,suggest}')()
const b=Array(121).fill(0);b[60]=1;b[61]=2;b[72]=1
assert.equal(repair(b,61,1),71);b[71]=2;assert.equal(repair(b,61,1),-1)
for(const position of require('./cases.json').slice(1)){
 console.time('search');const [i,reason]=suggest(position,1);console.timeEnd('search')
 assert.equal(position[i],0);console.log('ABCDEFGHIJK'[i%11]+(1+Math.floor(i/11)),reason)
}
