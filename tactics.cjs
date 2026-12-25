const fs=require('fs'),assert=require('node:assert/strict')
const ix=s=>9*(Number(s[1])-1)+s.charCodeAt(0)-65
const board=Array(81).fill(0)
for(const [i,line] of ['D4 F3 G2 F4 F5 D7 E7 E8 F8 G8 H8 I7 B8 A9','A8 B7 D8 E5 F6 F7 G3 G4 G5 G7 H2 H7 I1 I8'].entries())for(const s of line.split(' '))board[ix(s)]=i+1
eval(fs.readFileSync('HexLens/engine.js','utf8')+';global.pick=suggest;global.win=won;global.detect=threats;global.exact=solve')
function wins(b,p){return b.flatMap((v,i)=>{if(v)return [];b[i]=p;const w=win(b,p);b[i]=0;return w?['ABCDEFGHI'[i%9]+(1+Math.floor(i/9))]:[]})}
console.log(wins(board,1),wins(board,2),pick(board,2))
board[ix('A9')]=0
console.log('Before A9',pick(board,1))
assert.equal(pick(board,1)[0],ix('A9'))
board[ix('A9')]=1
assert.equal(pick(board,2)[0],-1)
for(const s of ['C7','C8']){
 const b=board.slice();b[ix(s)]=2
 assert.equal(wins(b,1).length,1)
}
function brute(b,p){
 if(win(b,3-p))return false
 return b.some((v,i)=>{
  if(v)return false
  b[i]=p;const w=!brute(b,3-p);b[i]=0
  return w
 })
}
let seed=42,count=0
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
for(let k=0;k<200;k++){
 const b=Array.from({length:81},()=>rand()<.5?1:2)
 const empty=[]
 while(empty.length<6){const i=Math.floor(rand()*81);if(b[i]){b[i]=0;empty.push(i)}}
 if(win(b,1)||win(b,2))continue
 for(const p of [1,2]){
  assert.deepEqual(detect(b,p).map(i=>'ABCDEFGHI'[i%9]+(1+Math.floor(i/9))),wins(b,p))
  const move=exact(b,p,empty)
  assert.equal(move>=0,brute(b,p))
  if(move>=0){b[move]=p;assert.equal(brute(b,3-p),false);b[move]=0}
  count++
 }
}
console.log(count,'endgame checks passed')
