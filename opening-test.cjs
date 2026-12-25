const fs=require('fs'),assert=require('node:assert/strict')
const el=()=>({setAttribute(){}}),cells=[],video={},nameOf=String,auto={},scan=()=>{}
let side=1,board=Array(121).fill(0),key='pink',worker,version=0,calls=[]
const tab={id:1,url:'https://matiks.com/gameV3/test/play?phase=playing'}
const chrome={tabs:{query:async()=>[tab]},scripting:{executeScript:async({args})=>{calls.push(args);return [{result:true}]}}}
const select=c=>{side=c;key=String(c);choice=null}
eval(fs.readFileSync(process.argv[2]||'HexLens/play.js','utf8')+`
;(async()=>{
 await togglePlay();frameTab=tab;board[60]=2;choice={i:80,key}
 const m={x:442,y:257.5,s:42.45,dx:36.7628,w:1920,h:1200,turn:1,player:1,flip:false}
 for(let i=0;i<4;i++)await drive(m)
 assert.equal(calls.length,1)
 assert(Math.abs(calls[0][1]-626)<1&&Math.abs(calls[0][2]-576)<1)
 m.player=0;m.flip=false;m.greenBadge=true
 await drive(m);await drive(m);assert.equal(side,2)
 await drive(m);assert.equal(calls.length,1)
 board[41]=1;m.turn=2;m.player=2;choice={i:61,key}
 await drive(m);await drive(m);assert.equal(calls.length,2)
 stopPlay();await togglePlay();board[41]=0;side=1;m.player=1;m.turn=1;m.greenBadge=false;m.flip=true
 match.opened=true;choice={i:80,key}
 await drive(m);await drive(m);assert.equal(calls.length,3);assert.equal(match.pending.i,80)
 console.log('F6 flip, badge confirmation, next turn and own opening passed')
})()`)

