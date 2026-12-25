const {spawn}=require('child_process')
const h=spawn(process.env.ComSpec,['/d','/c','start.cmd'],{stdio:['pipe','pipe','inherit']})
const msg=Buffer.from(JSON.stringify({board:require('./cases.json')[1],side:1}))
const len=Buffer.alloc(4);len.writeUInt32LE(msg.length)
h.stdin.write(Buffer.concat([len,msg]))
let buf=Buffer.alloc(0)
h.stdout.on('data',d=>{
 buf=Buffer.concat([buf,d]);if(buf.length<4||buf.length<4+buf.readUInt32LE())return
 console.log(JSON.parse(buf.slice(4)));h.stdin.end()
})
