import {search} from './search.mjs'
import {evaluate} from './network.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const positions=JSON.parse(fs.readFileSync('cases.json'))
for(const board of positions){
 const result=await search(board,1)
 assert.equal(board[result.i],0);console.log(result,'ABCDEFGHIJK'[result.i%11]+(1+Math.floor(result.i/11)))
}
for(const side of [1,2]){
 const b=Array(121).fill(0)
 for(let j=0;j<11;j++)if(j!==5)b[side===1?55+j:11*j+5]=side
 for(const p of [1,2])assert.equal((await search(b,p)).i,60)
 const {v}=await evaluate(b,side)
 assert(v[0]>v[1])
}
console.log('Passed')
