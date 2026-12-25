const assert=require('node:assert/strict'),fs=require('fs')
eval(fs.readFileSync('HexLens/engine.js','utf8')+';global.pick=suggest;global.win=won')
for(const color of [1,2])for(let line=0;line<11;line++){
 const b=Array(121).fill(0),ix=j=>color===1?11*line+j:j*11+line
 for(let j=0;j<11;j++)if(j!==5)b[ix(j)]=color
 for(const side of [1,2])assert.equal(pick(b,side)[0],ix(5))
 b[ix(5)]=color;assert(win(b,color))
}
console.log('44 forced moves and 22 wins verified')
