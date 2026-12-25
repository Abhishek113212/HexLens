const {spawn}=require('child_process')
const h=spawn(process.env.ComSpec,['/d','/c','start.cmd'],{stdio:['pipe','pipe','inherit']})
let b=Array(121).fill(0),n=0,buf=Buffer.alloc(0)
function test(){
 b.fill(0)
 if(n<2)for(let j=0;j<11;j++)if(j!==5)b[n?55+j:j*11+5]=n?1:2
 else {}
 if(n===2){for(const i of [48,49,50])b[i]=1;for(const i of [59,60,40])b[i]=2;b[120]=0}
 const msg=Buffer.from(JSON.stringify({board:b,side:n===1?1:2}))
 const len=Buffer.alloc(4);len.writeUInt32LE(msg.length)
 h.stdin.write(Buffer.concat([len,msg]));console.time('move')
}
h.stdout.on('data',d=>{
 buf=Buffer.concat([buf,d]);if(buf.length<4||buf.length<4+buf.readUInt32LE())return
 console.timeEnd('move');const {i}=JSON.parse(buf.slice(4));console.log(i);require("assert")(n<2?i===60:b[i]===0);buf=Buffer.alloc(0)
 if(++n<3)test();else h.stdin.end()
})
test()


