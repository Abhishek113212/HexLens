const fs=require('fs'),assert=require('node:assert/strict')
let side=2,board=Array(121).fill(0),key='green',calls=[],version=0
const auto={},video={},el=()=>({setAttribute(){}}),scan=()=>{},nameOf=String
const tab={id:1,url:'https://matiks.com/gameV3/test/play?phase=playing'}
const chrome={tabs:{query:async()=>[tab]},scripting:{executeScript:async({args})=>{calls.push(args);return [{result:true}]}}}
const select=c=>{side=c;key='pink';choice=null}
eval(fs.readFileSync(process.argv[2]||'HexLens/play.js','utf8')+`
;(async()=>{
 await togglePlay();frameTab=tab;choice={i:101,key}
 const m={x:442,y:257.5,s:42.45,dx:36.7628,w:1920,h:1200,turn:2,player:2}
 await drive(m);await drive(m);await drive(m);assert.equal(calls.length,1)
 board[101]=2;m.turn=1;m.player=0
 await drive(m);await drive(m);assert.equal(calls.length,1)
 m.player=1;await drive(m);await drive(m);assert.equal(side,1)
 choice={i:37,key};await drive(m);await drive(m);assert.equal(calls.length,2)
 assert(Math.abs(calls[1][1]-589)<1&&Math.abs(calls[1][2]-470)<1)
 board[37]=1;m.turn=2;m.player=0;await drive(m);await drive(m);assert.equal(calls.length,2)
 frameTab={...tab,id:2};await drive(m);assert.equal(match,null)
 console.log('Green opening, opponent swap, E4, duplicate and tab checks passed')
})()`)
