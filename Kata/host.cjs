const {pathToFileURL}=require('node:url')
const {join}=require('node:path')
function send(message){
 const body=Buffer.from(JSON.stringify(message)),prefix=Buffer.alloc(4)
 prefix.writeUInt32LE(body.length)
 process.stdout.write(Buffer.concat([prefix,body]))
}
let input=Buffer.alloc(0),pending,running=false,search
async function pump(){
 if(!search||running)return
 running=true
 try{
  while(pending){
   const {board,side,allowed}=pending;pending=null
   const key=side+board.join('')
   try{
    const move=await search(board,side,allowed,()=>!!pending)
    if(move&&!pending)send({key,...move})
   }catch(e){send({key,i:-1,error:e.message})}
  }
 }finally{running=false}
}
process.stdin.on('data',chunk=>{
 input=Buffer.concat([input,chunk])
 while(input.length>=4){
  const n=input.readUInt32LE()
  if(n>4096)process.exit(1)
  if(input.length<n+4)return
  const msg=JSON.parse(input.subarray(4,n+4));input=input.subarray(n+4)
  if(!Array.isArray(msg.board)||msg.board.length!==121||!msg.board.every(x=>[0,1,2].includes(x))||![1,2].includes(msg.side))continue
  pending=msg;pump()
 }
})
process.stdin.on('end',()=>process.exit())
import(pathToFileURL(join(__dirname,'search.mjs')).href).then(module=>{
 search=module.search;send({status:'Hex Neural ready'});pump()
}).catch(e=>send({status:'Neural model unavailable: '+e.message.slice(0,120)}))

