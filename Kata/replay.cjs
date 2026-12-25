const {spawn}=require('child_process')
const h=spawn(process.env.ComSpec,['/d','/c','start.cmd'],{stdio:['pipe','pipe','inherit']})
let b=Array(121).fill(0),n=0,buf=Buffer.alloc(0)
function test(){
 b=require('./cases.json')[n]
 const msg=Buffer.from(JSON.stringify({board:b,side:1}))
 const len=Buffer.alloc(4);len.writeUInt32LE(msg.length)
 h.stdin.write(Buffer.concat([len,msg]));console.time('move')
}
h.stdout.on('data',d=>{
 buf=Buffer.concat([buf,d]);if(buf.length<4||buf.length<4+buf.readUInt32LE())return
 console.timeEnd('move');const {i}=JSON.parse(buf.slice(4));console.log(i,"ABCDEFGHIJK"[i%11]+(1+Math.floor(i/11)));require("assert")(b[i]===0);buf=Buffer.alloc(0)
 if(++n<3)test();else h.stdin.end()
})
test()



