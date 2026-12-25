// Convert the data-only b18c384 network to a fixed 11x11 ONNX opset 12 graph.
const fs=require('fs'),assert=require('assert')
const raw=require('zlib').gunzipSync(fs.readFileSync(process.argv[2]))
let pos=0
function word(){
 while(raw[pos]<=32)pos++
 const end=raw.indexOf(10,pos);assert(end>pos)
 const s=raw.toString('ascii',pos,end).trim();pos=end+1;return s
}
function num(){const n=Number(word());assert(Number.isFinite(n));return n}
function floats(n){
 while(raw[pos]<=32)pos++
 assert.equal(raw.toString('ascii',pos,pos+5),'@BIN@');pos+=5
 const a=new Float32Array(raw.buffer.slice(raw.byteOffset+pos,raw.byteOffset+pos+n*4));pos+=4*n;return a
}
function vint(n){const a=[];while(n>=128){a.push((n%128)|128);n=Math.floor(n/128)}a.push(n);return Buffer.from(a)}
const cat=(...items)=>Buffer.concat(items.flat())
function f(i,x){
 if(typeof x==='number')return cat(vint(i*8),vint(x))
 const b=Buffer.from(x);return cat(vint(i*8+2),vint(b.length),b)
}
const nodes=[],weights=[]
function tensor(d,a){
 const id='w'+weights.length
 assert.equal(d.reduce((x,y)=>x*y,1),a.length)
 weights.push(f(5,cat(d.map(n=>f(1,n)),f(2,1),f(8,id),f(9,Buffer.from(a.buffer,a.byteOffset,a.byteLength)))))
 return id
}
function op(t,inputs,attrs={}){
 const out='v'+nodes.length
 const at=Object.entries(attrs).map(([k,v])=>f(5,cat(f(1,k),Array.isArray(v)?cat(f(20,7),v.map(i=>f(8,i))):cat(f(20,2),f(3,v)))))
 nodes.push(f(1,cat(inputs.map(i=>f(1,i)),f(2,out),f(4,t),at)))
 return out
}
const add=(x,y)=>op('Add',[x,y]),mul=(x,y)=>op('Mul',[x,y])
function conv(x){
 word();const h=num(),w=num(),i=num(),o=num();assert(num()===1&&num()===1)
 const a=floats(h*w*i*o),b=new Float32Array(a.length)
 for(let k=0;k<h*w;k++)for(let c=0;c<i;c++)for(let j=0;j<o;j++)b[(j*i+c)*w*h+k]=a[(k*i+c)*o+j]
 return op('Conv',[x,tensor([o,i,h,w],b)],{pads:[h>>1,w>>1,h>>1,w>>1]})
}
function linear(x){
 word();const i=num(),o=num(),a=floats(i*o)
 return op('MatMul',[x,tensor([i,o],a)])
}
function bias(x){word();const n=num();return add(x,tensor([n],floats(n)))}
function act(x){
 word();const a=word();assert.equal(a,'ACTIVATION_MISH')
 return mul(x,op('Tanh',[op('Softplus',[x])]))
}
function norm(x){
 word();const n=num(),eps=num(),scale=num(),offset=num()
 const mean=floats(n),v=floats(n),s=scale?floats(n):new Float32Array(n).fill(1),b=offset?floats(n):new Float32Array(n)
 for(let i=0;i<n;i++){s[i]/=Math.sqrt(v[i]+eps);b[i]-=mean[i]*s[i]}
 return act(add(mul(x,tensor([1,n,1,1],s)),tensor([1,n,1,1],b)))
}
function pool(x,value=false){
 const avg=op('GlobalAveragePool',[x])
 const scaled=v=>mul(avg,tensor([1],Float32Array.of(v)))
 return op('Flatten',[op('Concat',[avg,scaled(-.3),value?scaled(-.01):op('GlobalMaxPool',[x])],{axis:1})])
}
function broadcast(x){return op('Unsqueeze',[x],{axes:[2,3]})}
function block(x){
 const kind=word();word()
 if(kind==='nested_bottleneck_block'){
  const n=num();let z=conv(norm(x))
  for(let i=0;i<n;i++)z=block(z)
  return add(x,conv(norm(z)))
 }
 const pre=norm(x);let z=conv(pre)
 if(kind==='gpool_block')z=add(z,broadcast(linear(pool(norm(conv(pre))))))
 else assert.equal(kind,'ordinary_block')
 return add(x,conv(norm(z)))
}
function io(k,name,dims){
 const shape=cat(dims.map(n=>f(1,f(1,n))))
 return f(k,cat(f(1,name),f(2,f(1,cat(f(1,1),f(2,shape))))))
}
console.log(word());assert.equal(num(),11);assert.equal(num(),22);assert.equal(num(),19);assert.equal(word(),'trunk')
const blocks=num();for(let j=0;j<5;j++)num()
let x=add(conv('stones'),broadcast(linear('side')))
for(let j=0;j<blocks;j++)x=block(x)
x=norm(x);assert.equal(word(),'model.policy_head')
const local=conv(x),globalBias=linear(pool(norm(conv(x))))
const policy=conv(norm(add(local,broadcast(globalBias))))
word();floats(num()*num())
assert.equal(word(),'model.value_head')
const value=bias(linear(act(bias(linear(pool(norm(conv(x)),true))))))
const graph=cat(nodes,f(2,'HexLens'),weights,io(11,'stones',[1,22,11,11]),io(11,'side',[1,19]),io(12,policy,[1,1,11,11]),io(12,value,[1,3]))
fs.writeFileSync('hex.onnx',cat(f(1,7),f(7,graph),f(8,f(2,12))))

