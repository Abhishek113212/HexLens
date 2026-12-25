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
function attacks(b,p,legal){
 const result=[]
 for(const i of legal){
  b[i]=p
  const targets=threats(b,p)
  b[i]=0
  if(targets.length)result.push({i,targets})
 }
 return result
}
// Exact win/loss search. A single opposing threat forces the next move.
function solve(b,t,empty){
 const memo=new Map()
 function search(p){
  const key=empty.map(i=>b[i]).join('')
  if(memo.has(key))return memo.get(key)
  const win=threats(b,p)
  if(win.length)return win[0]
  const block=threats(b,3-p)
  if(block.length>1)return -1
  for(const i of block.length?block:empty){
   if(b[i])continue
   b[i]=p
   const wins=search(3-p)===-1
   b[i]=0
   if(wins){memo.set(key,i);return i}
  }
  memo.set(key,-1);return -1
 }
 return search(t)
}
// For every possible cut, record both bridge endpoints and the remaining link.
const bridges=ids.map(i=>{
 const list=[]
 for(const j of neighbors[i]){
  const ends=neighbors[i].filter(k=>neighbors[j].includes(k))
  if(ends.length===2)list.push(ends[0],ends[1],j)
 }
 return list
})
function repair(b,i,p){
 const links=bridges[i]
 for(let k=0;k<links.length;k+=3){
  if(b[links[k]]===p&&b[links[k+1]]===p&&!b[links[k+2]])return links[k+2]
 }
 return -1
}
// An edge or two stones can be joined through either of two shared cells.
// A proof may never assign one empty cell to two different pairs.
const routes=[null,...[1,2].map(t=>{
 const g=neighbors.map(a=>a.slice())
 g.push([],[])
 for(const i of ids){
  const k=t===1?i%11:Math.floor(i/11)
  if(k===0||k===10){
   const edge=k===0?121:122
   g[i].push(edge);g[edge].push(i)
  }
 }
 return g.map((adj,i)=>{
  const edges=adj.map(j=>[j])
  for(let j=0;j<123;j++){
   if(i===j||adj.includes(j))continue
   const shared=adj.filter(k=>k<121&&g[j].includes(k))
   if(shared.length===2)edges.push([j,...shared])
  }
  return edges
 })
})]
function pairedPath(b,t){
 const queue=[[121,[]]],seen=new Uint8Array(123)
 seen[121]=1
 for(let k=0;k<queue.length;k++){
  const [i,pairs]=queue[k]
  for(const [j,x,y] of routes[t][i]){
   if(seen[j]||(j<121&&b[j]!==t))continue
   if(x!==undefined&&(b[x]||b[y]||pairs.includes(x)||pairs.includes(y)))continue
   const path=x===undefined?pairs:pairs.concat(x,y)
   if(j===122)return path
   seen[j]=1;queue.push([j,path])
  }
 }
 return null
}
function pairingMoves(b,t,legal){
 const results=[]
 if(b.filter(v=>v===t).length<4)return results
 for(const i of legal){
  b[i]=t
  const path=pairedPath(b,t)
  b[i]=0
  if(path)results.push({i,path})
 }
 return results
}
function guardBridges(b,t,safe){
 const path=pairedPath(b,t)
 if(path?.length)return {move:[path[0],'Complete a protected bridge']}
 const attack=pairingMoves(b,t,safe)[0]
 if(attack)return {move:[attack.i,'Forced connection through paired cells']}
 const dangers=pairingMoves(b,3-t,ids.filter(i=>!b[i]))
 if(!dangers.length)return {safe}
 const remaining=safe.filter(i=>dangers.every(d=>d.i===i||d.path.includes(i)))
 // Recheck each surviving defense for alternative connections.
 const defended=remaining.filter(i=>{
  b[i]=t
  const survives=dangers.some(d=>{
   if(i===d.i)return false
   b[d.i]=3-t
   const proof=pairedPath(b,3-t)
   b[d.i]=0
   return !!proof
  })
  b[i]=0
  return !survives
 })
 if(defended.length===1)return {move:[defended[0],'Only defense against a bridge connection']}
 return {safe:defended.length?defended:safe}
}

function suggest(b,t){
 for(const p of [1,2])if(won(b,p))return [-1,p===1?'Pink connected':'Green connected']
 let moves=ids.filter(i=>!b[i])
 if(moves.length===121)return [58,'D6 · off-center opening']
 const own=threats(b,t),enemy=threats(b,3-t)
 if(own.length)return [own[0],'Win in one']
 if(enemy.length>1)return [enemy[0],'Partial block · multiple winning threats']
 if(moves.length<=10){
  const best=solve(b,t,moves)
  return best<0?[enemy[0]??moves[0],'Playing on · losing against perfect play']:[best,'Solved: forced win']
 }
 const forced=enemy.length===1
 if(forced)moves=enemy
 const mine=attacks(b,t,moves)
 const fork=mine.find(a=>a.targets.length>1)
 if(fork)return [fork.i,'Forced win: threatens '+fork.targets.map(coord).join(' and ')]
 // An opponent fork survives unless we occupy its origin or enough targets.
 // Our own single threat forces them to play at that exact target.
 const forks=attacks(b,3-t,ids.filter(i=>!b[i])).filter(a=>a.targets.length>1)
 let safe=moves.filter(i=>{
  const reply=mine.find(a=>a.i===i)?.targets[0]
  return !forks.some(a=>a.i!==i&&(reply===undefined||reply===a.i)&&
   a.targets.length-Number(a.targets.includes(i))>=2)
 })
 if(!safe.length){
  const block=enemy[0]??mine[0]?.i??forks[0].i
  if(!forced)globalThis.postMessage?.([-1,'neural',moves])
  return [block,'Playing on · double threat unavoidable']
 }
 if(forced)return [enemy[0],'Only block against an immediate win']
 if(safe.length===1)return [safe[0],'Only defense against a double threat']
 const guard=guardBridges(b,t,safe)
 if(guard.move)return guard.move
 safe=guard.safe
 const defending=safe.length<moves.length
 const allowed=new Set(safe)
 // Test a forced exchange followed by another double threat.
 for(const {i,targets:[j]} of mine){
  if(!allowed.has(i))continue
  b[i]=t;b[j]=3-t
  const replies=threats(b,3-t)
  const finish=replies.length>1?null:attacks(b,t,replies.length?replies:ids.filter(k=>!b[k])).find(a=>a.targets.length>1)
  b[i]=b[j]=0
  if(finish)return [i,'Forced win: after '+coord(j)+' play '+coord(finish.i)]
 }
 globalThis.postMessage?.([-1,'neural',safe])
 // Monte Carlo tree search. Each child records wins for the player who chose it.
 const node=i=>({i,n:0,w:0,kids:null})
 const stats=[null,new Float64Array(121),new Float64Array(121)]
 const totals=new Float64Array(121)
 // Share rollout evidence across root moves (RAVE), fading as direct visits grow.
 const root=node(-1),board=new Uint8Array(121)
 let seed=b.reduce((s,v)=>Math.imul(s,31)+v|0,17)
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(let round=0;round<45000;round++){
  if(round===800||round===4000||round===16000)globalThis.postMessage?.([root.kids.reduce((x,y)=>x.n>y.n?x:y).i,'Searching... '+round+' games'])
  board.set(b)
  let a=root,p=t
  const path=[]
  while(true){
   if(!a.kids)a.kids=a===root?safe.map(node):moves.filter(i=>!board[i]).map(node)
   if(!a.kids.length)break
   const k=1.25*Math.log(a.n+1)
   let top=-1,next
   for(const child of a.kids){
    let value=child.n?0:10+random()
    if(child.n){
     const beta=a===root?240/(240+child.n):0
     value=(1-beta)*child.w/child.n+beta*stats[t][child.i]/(totals[child.i]||1)+Math.sqrt(k/child.n)
    }
    if(value>top){top=value;next=child}
   }
   a=next;path.push(a);board[a.i]=p;p=3-p
   if(a.n<6)break
  }
  // Reply to bridge cuts before sampling an unrelated move.
  let reply=repair(board,a.i,p)
  while(reply>=0){board[reply]=p;p=3-p;reply=repair(board,reply,p)}
  for(let j=moves.length-1;j>=0;j--){
   const r=Math.floor(random()*(j+1)),i=moves[r]
   moves[r]=moves[j];moves[j]=i
   if(!board[i]){
    board[i]=p;p=3-p
    reply=repair(board,i,p)
    while(reply>=0){board[reply]=p;p=3-p;reply=repair(board,reply,p)}
   }
  }
  const winner=won(board,1)?1:2
  for(const i of moves)if(board[i]===t){totals[i]++;stats[t][i]+=Number(winner===t)}
  root.n++;p=t
  for(const child of path){child.n++;child.w+=Number(winner===p);p=3-p}
 }
 return [root.kids.sort((a,b)=>b.n-a.n)[0].i,defending?'Defends a connection threat':'45,000 simulations with bridge replies']
}
onmessage=({data})=>postMessage(suggest(...data))









