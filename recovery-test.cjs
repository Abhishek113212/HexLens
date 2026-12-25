const fs=require('fs'),assert=require('node:assert/strict')
const dir=process.argv[2]||'HexLens'
const el=()=>({setAttribute(){}}),video={},auto={},nameOf=String
const url='https://matiks.com/gameV3/abc/play?phase=playing'
let valid=true,receive,side=2,key='old',board=Array(121).fill(0),calls=0
const chrome={scripting:{executeScript:async()=>{calls++;return [{result:true}]}}}
const unavailable=()=>{key='';valid=false}
const select=c=>{side=c}
const network={onLine:true}
const source=['play','recovery'].map(n=>fs.readFileSync(dir+'/'+n+'.js','utf8')).join('\n')
new Function('assert','el','video','auto','nameOf','url','chrome','navigator',`
let valid=true,receive,side=2,key='old',board=Array(121).fill(0)
const unavailable=()=>{key='';valid=false}
const select=c=>{side=c}
`+source+`
return (async()=>{
 const old=board.slice();old[60]=2;old[61]=1
 frameTab={id:3,url};match={id:3,url,owner:2,locked:true,previous:old,pending:{i:70,side:2}}
 choice={i:70,key}
 const m={turn:1,player:1,x:442,y:257,s:42,dx:36,w:1232,h:1021}
 board[40]=2
 assert(!synchronized(board,m));assert.equal(choice,null)
 navigator.onLine=false
 for(let i=0;i<20;i++)assert(!synchronized(board,m))
 assert(match);navigator.onLine=true
 assert(!synchronized(board,m));assert(!synchronized(board,m));assert(synchronized(board,m))
 assert.equal(side,1);assert.equal(match.pending,null)
 key='new';choice={i:41,key}
 await drive(m);await drive(m);assert(match.pending)
 pauseForBoard('Lost connection')
 board[41]=1;m.turn=2;m.player=0
 for(let i=0;i<10;i++)assert(!synchronized(board,m))
 board[33]=2;m.turn=1;m.player=1
 assert(!synchronized(board,m));assert(!synchronized(board,m));assert(synchronized(board,m))
 assert.equal(match.pending,null);assert.equal(choice,null)
 pauseForBoard('disconnect');stopPlay();assert.equal(match,null)
})()`)(assert,el,video,auto,nameOf,url,chrome,network).then(()=>{assert.equal(calls,1);console.log('Reset, offline, badge change, accepted move and manual stop passed')})

