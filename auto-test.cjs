const fs=require('fs'),assert=require('node:assert/strict')
const nameOf=String,el=()=>({setAttribute(){}}),video={},side=2,auto={},scan=()=>{},board=Array(121).fill(0)
let version=0,key='x',calls=0
const tab={id:1,url:'https://matiks.com/gameV3/test/play?phase=playing'}
const chrome={tabs:{query:async()=>[tab]},scripting:{executeScript:async({args})=>{calls++;assert.equal(args[1],325);return [{result:true}]}}}
eval(fs.readFileSync('HexLens/play.js','utf8')+`
;(async()=>{
 await togglePlay();frameTab=tab;choice={i:60,key}
 const m={x:100,y:100,s:52,dx:45,w:1200,h:800,turn:1,player:2}
 await drive(m);await drive(m);assert.equal(calls,0)
 m.turn=2;await drive(m);await drive(m);await drive(m);assert.equal(calls,1)
 board[60]=2;await drive(m);await drive(m);assert.equal(calls,1)
 m.turn=1;await drive(m);board[10]=1;m.turn=2;choice={i:71,key}
 await drive(m);await drive(m);assert.equal(calls,2)
 frameTab={...tab,id:2};await drive(m);assert.equal(match,null)
 console.log('Auto Play turn, duplicate and tab checks passed')
})()`)


