const fs=require('fs'),assert=require('node:assert/strict')
const games=require('./games.json')
const {suggest,pairedPath,won,guardBridges}=new Function(fs.readFileSync((process.argv[2]||'HexLens')+'/engine.js','utf8')+';return {suggest,pairedPath,won,guardBridges}')()
for(const [n,b] of games.entries()){
 const x=b.slice()
 const [i]=suggest(x,2)
 for(const move of new Set([i,...(n?[90]:[])])){
  x[move]=2
  const pairs=pairedPath(x,2)
  assert(pairs&&new Set(pairs).size===pairs.length)
  for(let m=0;m<2**(pairs.length/2);m++){
   const copy=x.slice()
   pairs.forEach((p,k)=>{assert(!copy[p]);copy[p]=1+((k%2)^((m>>(k>>1))&1))})
   assert(won(copy,2))
  }
  x[move]=0
 }
 const last=n?49:103
 x[last]=0
 const guard=guardBridges(x,1,x.flatMap((v,j)=>v?[]:[j]))
 const legal=guard.safe||[guard.move[0]]
 console.log(n,legal)
 assert(!legal.includes(last))
 assert(legal.includes(90))
 assert.deepStrictEqual(x,b.map((v,i)=>i===last?0:v))
}
