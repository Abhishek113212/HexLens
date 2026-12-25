const {spawn}=require('child_process')
const h=spawn(process.execPath,['host.cjs'],{stdio:['pipe','pipe','inherit']})
let b=Array(81).fill(0),n=0,buf=Buffer.alloc(0)
function test(){
 b.fill(0)
 if(n<2)for(let j=0;j<9;j++)if(j!==4)b[n?36+j:j*9+4]=n?1:2
 else {}
 if(n===2)b[40]=1
 const msg=Buffer.from(JSON.stringify({board:b,side:n===1?1:2}))
 const len=Buffer.alloc(4);len.writeUInt32LE(msg.length)
 h.stdin.write(Buffer.concat([len,msg]));console.time('move')
}
h.stdout.on('data',d=>{
 buf=Buffer.concat([buf,d]);if(buf.length<4||buf.length<4+buf.readUInt32LE())return
 console.timeEnd('move');console.log(buf.slice(4).toString());buf=Buffer.alloc(0)
 if(++n<3)test();else h.stdin.end()
})
test()
