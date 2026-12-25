const {spawn}=require('child_process')
const cells=require('./gpu-cells.json')
const p=spawn('./engine/hex13x_opencl.exe',['gtp','-config','live.cfg','-model','weights/hex27x3.bin.gz'],{cwd:__dirname,windowsHide:true,stdio:['pipe','pipe','inherit']})
let buf=Buffer.alloc(0),out='',pending,busy=true,count=1,bad=false,key,board
p.on('error',()=>process.exit(1))
p.on('exit',()=>process.exit())
p.stdin.on('error',()=>process.exit(1))
process.stdin.on('end',()=>p.kill())
p.stdin.write('boardsize 11\n')
function run(){
 if(busy||!pending)return
 busy=true
 const {side,board:b}=pending
 pending=null;board=b;key=side+b.join('')
 const cmds=['clear_board']
 b.forEach((v,i)=>{if(v)cmds.push('play '+(v===1?'W ':'B ')+cells[i])})
 cmds.push('genmove '+(side===1?'W':'B'))
 count=cmds.length;bad=false
 p.stdin.write(cmds.join('\n')+'\n')
}
p.stdout.on('data',d=>{
 out+=d.toString().replaceAll('\r','')
 while(out.includes('\n\n')){
  const end=out.indexOf('\n\n'),r=out.slice(0,end).trim()
  out=out.slice(end+2)
  if(!r.startsWith('='))bad=true
  if(--count)continue
  if(!board&&bad)return p.kill()
  if(board){
   const i=cells.indexOf(r.slice(1).trim().toUpperCase())
   const msg=Buffer.from(JSON.stringify({key,i:bad||board[i]!==0?-1:i}))
   const h=Buffer.alloc(4);h.writeUInt32LE(msg.length);process.stdout.write(Buffer.concat([h,msg]))
  }
  busy=false;run()
 }
})
process.stdin.on('data',d=>{
 buf=Buffer.concat([buf,d])
 while(buf.length>=4){
  const n=buf.readUInt32LE()
  if(n>65536)return p.kill()
  if(buf.length<4+n)return
  const m=JSON.parse(buf.subarray(4,4+n));buf=buf.subarray(4+n)
  if([1,2].includes(m.side)&&Array.isArray(m.board)&&m.board.length===121&&m.board.every(x=>[0,1,2].includes(x)))pending=m
  run()
 }
})

