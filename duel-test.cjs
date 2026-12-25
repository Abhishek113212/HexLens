const fs=require('fs'),assert=require('node:assert/strict')
const url='https://matiks.com/gameV3/old/play?phase=playing',video={},side=2,statusLine={},el=()=>({checked:true})
let match={url,id:7},frameTab={id:7,url:url.replace('playing','result')},worker,choice,key,valid,clicks=0
function stopPlay(){match=null}
const chrome={scripting:{executeScript:async({args})=>{clicks++;assert.equal(args[0],frameTab.url);return [{result:true}]}}}
const location={href:frameTab.url},innerWidth=1232,innerHeight=1021
const target={isConnected:true,innerText:'NEW HEX DUEL',closest:s=>s.startsWith('button')?target:null,dispatchEvent:e=>{if(e.type==='click')clicks++}}
const window={},document={elementFromPoint:()=>target},PointerEvent=class{constructor(type){this.type=type}},MouseEvent=PointerEvent
const playing=u=>u.endsWith('playing'),isResult=u=>u.endsWith('result')
eval(fs.readFileSync(process.argv[2]||'HexLens/duel.js','utf8')+`
;(async()=>{
 const pt={x:705,y:837,w:1232,h:1021}
 assert(await clickDuel(location.href,pt));assert.equal(clicks,1)
 target.innerText='REMATCH';assert.equal(await clickDuel(location.href,pt),'rematch blocked');assert.equal(clicks,1)
 duelButton=()=>pt
 for(let i=0;i<10;i++)await handleResult({})
 assert.equal(clicks,2)
 frameTab.url=url.replace('old','new')
 assert.equal(await handleResult({}),false)
 assert.equal(match.url,frameTab.url);assert.equal(match.pending,null)
 match={id:7,url,resultAt:Date.now()-8000};frameTab.url=location.href;duelButton=()=>null
 await handleResult({});assert(match);assert.equal(clicks,2)
 duelButton=()=>pt
 await handleResult({});await handleResult({});await handleResult({})
 assert.equal(clicks,3)
 match.queued=Date.now()-5000
 for(let i=0;i<3;i++)await handleResult({})
 assert.equal(clicks,4)
 duelButton=()=>null;await handleResult({})
 match.queued=Date.now()-5000;duelButton=()=>pt
 for(let i=0;i<4;i++)await handleResult({})
 assert.equal(clicks,4)
 duelButton=()=>({...pt,centered:true,x:616})
 for(const id of ['abort1','abort2']){
  const before=clicks
  frameTab.url=location.href.replace('old',id)
  for(let i=0;i<6;i++)await handleResult({})
  assert.equal(clicks,before+1)
  assert.equal(match.url,frameTab.url)
 }
 stopPlay();await handleResult({});assert.equal(clicks,6)
 console.log('Win click, rematch rejection, duplicate prevention, new game and loss tests passed')
})()`)




