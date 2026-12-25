import * as ort from './runtime-web/ort.wasm.min.mjs'
import fs from 'node:fs'
ort.env.wasm.numThreads=1
ort.env.wasm.wasmBinary=fs.readFileSync(new URL('./runtime-web/ort-wasm-simd-threaded.wasm',import.meta.url))
const session=await ort.InferenceSession.create(fs.readFileSync(new URL('./hex.onnx',import.meta.url)),{executionProviders:['wasm']})
export async function evaluate(board,t){
 const stones=new Float32Array(22*121),side=new Float32Array(19)
 side[0]=t===1?1:0;stones.fill(1,0,121)
 for(let i=0;i<121;i++)if(board[i])stones[i+(board[i]===t?121:242)]=1
 const out=await session.run({stones:new ort.Tensor('float32',stones,[1,22,11,11]),side:new ort.Tensor('float32',side,[1,19])})
 const [p,v]=session.outputNames.map(n=>out[n].data)
 return {p,v}
}


