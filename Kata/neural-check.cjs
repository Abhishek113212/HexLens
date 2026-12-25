const fs=require('fs'),assert=require('assert'),{spawn}=require('child_process')
const h=spawn(process.env.ComSpec,['/d','/c','start.cmd'],{cwd:__dirname,stdio:['pipe','pipe','inherit']})
let buf=Buffer.alloc(0),n=0,tests=require('./cases.json').map(board=>({board,side:1}))
for(let side of [1,2]){
 const board=Array(121).fill(0)
 for(let j=0;j<11;j++)if(j!==5)board[side===1?55+j:j*11+5]=side
 tests.push({side,board})
}
function send(){
 const msg=Buffer.from(JSON.stringify(tests[n])),head=Buffer.alloc(4)
 head.writeUInt32LE(msg.length)
 h.stdin.write(Buffer.concat([head,msg]))
}
h.stdout.on('data',chunk=>{
 buf=Buffer.concat([buf,chunk])
 while(buf.length>=4&&buf.length>=4+buf.readUInt32LE()){
  const end=4+buf.readUInt32LE(),m=JSON.parse(buf.subarray(4,end));buf=buf.subarray(end)
  if(m.status){console.log(m.status);assert.equal(m.status,'Hex Neural ready');continue}
  const {board,side}=tests[n]
  assert.equal(m.key,side+board.join(''));assert.equal(board[m.i],0)
  if(n>=3)assert.equal(m.i,60)
  console.log('ABCDEFGHIJK'[m.i%11]+(1+Math.floor(m.i/11)),m.visits||'forced',m.ms||0)
  if(++n===tests.length)h.stdin.end();else send()
 }
})
h.on('exit',()=>assert.equal(n,tests.length))
send()
