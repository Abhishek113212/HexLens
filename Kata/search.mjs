const ids=Array.from({length:121},(_,i)=>i)
const neighbors=ids.map(i=>[i-11,i+11,...(i%11?[i-1,i+10]:[]),...(i%11<10?[i+1,i-10]:[])].filter(j=>j>=0&&j<121))
const stack=new Uint8Array(121),seen=new Uint8Array(121)
function won(b,t){
 seen.fill(0)
 let n=0
 for(let j=0;j<11;j++){
  const i=t===1?11*j:j
  if(b[i]===t){stack[n++]=i;seen[i]=1}
 }
 while(n){
  const i=stack[--n]
  if(t===1?i%11===10:i>=110)return true
  for(const j of neighbors[i])if(!seen[j]&&b[j]===t){seen[j]=1;stack[n++]=j}
 }
 return false
}
const coord=i=>'ABCDEFGHIJK'[i%11]+(1+Math.floor(i/11))
// A winning cell touches both edge-connected regions, including virtual edges.
function threats(b,p){
 const flags=new Uint8Array(121)
 for(const bit of [1,2]){
  let n=0
  function visit(i){
   if(flags[i]&bit)return
   flags[i]|=bit
   if(b[i]===p)stack[n++]=i
  }
  for(let j=0;j<11;j++)visit(p===1?11*j+(bit===1?0:10):j+(bit===1?0:110))
  while(n)for(const i of neighbors[stack[--n]])visit(i)
 }
 return ids.filter(i=>!b[i]&&flags[i]===3)
}
// Each attack creates one compulsory reply or two independent winning cells.

import {evaluate} from './network.mjs'
// Keep a small transposition cache of neural outputs, never screenshots.
const cache=new Map()
async function scores(b,t){
 const key=t+b.join('')
 if(!cache.has(key)){
  const {p,v}=await evaluate(b,t)
  if(!p.every(Number.isFinite)||!v.every(Number.isFinite))throw Error('Invalid model output')
  if(cache.size>=384)cache.delete(cache.keys().next().value)
  cache.set(key,{p:p.slice(),q:Math.tanh((v[0]-v[1])/2)})
 }
 return cache.get(key)
}
function node(i,prior){return {i,prior,n:0,sum:0,children:null}}
async function expand(a,b,t,legal){
 if(won(b,3-t))return -1
 const wins=threats(b,t),blocks=threats(b,3-t)
 if(wins.length)return 1
 if(blocks.length>=2)return -1
 const candidates=legal??(blocks.length?blocks:ids.filter(i=>!b[i]))
 const {p,q}=await scores(b,t)
 const peak=Math.max(...candidates.map(i=>p[i]))
 const priors=candidates.map(i=>Math.exp((p[i]-peak)/1.1))
 const total=priors.reduce((x,y)=>x+y,0)
 a.children=candidates.map((i,j)=>node(i,priors[j]/total))
 a.q=q
 return q
}
export async function search(board,side,allowed,cancelled=()=>false){
 const legal=ids.filter(i=>!board[i]&&(!allowed||allowed.includes(i)))
 if(!legal.length||won(board,1)||won(board,2))return {i:-1}
 const win=threats(board,side).find(i=>legal.includes(i))
 if(win!==undefined)return {i:win}
 const blocks=threats(board,3-side).filter(i=>legal.includes(i))
 if(blocks.length)return {i:blocks[0]}
 const start=performance.now(),root=node(-1,1)
 await expand(root,board,side,legal)
 let visits=0
 while(visits<32&&(visits<2||performance.now()-start<1750)){
  if(cancelled())return null
  const b=board.slice(),path=[root]
  let a=root,t=side
  while(a.children?.length){
   let best=-Infinity,next
   for(const c of a.children){
    const value=c.n?-c.sum/c.n:a.q-.23
    const score=value+1.4*c.prior*Math.sqrt(1+a.n)/(1+c.n)
    if(score>best){best=score;next=c}
   }
   a=next;path.push(a);b[a.i]=t;t=3-t
  }
  let result=await expand(a,b,t)
  for(let j=path.length-1;j>=0;j--){
   path[j].n++;path[j].sum+=result;result=-result
  }
  visits++
 }
 const choice=root.children.sort((a,b)=>b.n-a.n||a.sum/a.n-b.sum/b.n||b.prior-a.prior)[0]
 return {i:choice.i,visits,ms:Math.round(performance.now()-start)}
}
