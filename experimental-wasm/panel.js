const el=id=>document.getElementById(id),statusLine=el('status'),auto=el('auto')
let board=Array(121).fill(0),side=localStorage.color==='2'?2:1,worker,version=0,busy=false,key=''
const nameOf=i=>'ABCDEFGHIJK'[i%11]+(1+Math.floor(i/11))
function place(tag,x,y){
 const item=document.createElement(tag)
 item.style.left=x/10.5*100+'%'
 item.style.top=y/16.8*100+'%'
 el('board').append(item)
 return item
}
for(let j=0;j<11;j++){
 place('span',1.05+j*.866,.32+j*.5).textContent='ABCDEFGHIJK'[j]
 place('span',.16,1.18+j).textContent=j+1
}
const cells=board.map((_,i)=>{
 const c=place('button',1.05+i%11*.866,1.18+Math.floor(i/11)+i%11*.5)
 c.onclick=()=>{if(auto.checked)return;manual();board[i]=(board[i]+1)%3;analyze()}
 return c
})
function manual(){stopPlay();
 stopStream();valid=true;version++;auto.checked=false;statusLine.textContent='Manual position · scanning paused'
}
let valid=false
function select(color,fromBadge=false){
 if(!fromBadge&&color!==side)stopPlay();side=color
 localStorage.color=String(side)
 el('label').textContent=(side===1?'PINK':'GREEN')+' · RECOMMENDED MOVE'
 el('pink').setAttribute('aria-pressed',side===1)
 el('green').setAttribute('aria-pressed',side===2)
 if(valid)analyze()
}
let port,receive,unavailableUntil=0
function connect(){
 if(port||Date.now()<unavailableUntil)return
 try{
  port=chrome.runtime.connectNative('com.hexlens.kata')
  el('backend').textContent='Starting Hex Neural…'
  port.onMessage.addListener(msg=>{
   if(!msg.status){el('backend').textContent=msg.error||'Hex Neural · local WASM';return receive?.(msg)}
   el('backend').textContent=msg.status
   if(msg.status!=='Hex Neural ready'){
    unavailableUntil=Date.now()+60000
    port.disconnect();port=null;receive?.({key,i:-1})
   }
  })
  port.onDisconnect.addListener(()=>{
   el('backend').textContent=chrome.runtime.lastError?.message||'Hex Neural disconnected'
   port=null;receive?.({key,i:-1})
  })
 }catch{port=null}
}
connect()
function analyze(){
 const turn=board.filter(v=>v===2).length===board.filter(v=>v===1).length?2:1
 const waiting=match&&turn!==side
 const next=(waiting?'wait':'')+side+board.join('')
 if(next===key)return
 choice=null;key=next
 worker?.terminate()
 el('pink').setAttribute('aria-pressed',side===1)
 el('green').setAttribute('aria-pressed',side===2)
 cells.forEach((c,i)=>{
  c.className='cell t'+board[i];c.textContent=''
  c.title=nameOf(i)+' · '+['Empty','Pink','Green'][board[i]]
  c.setAttribute('aria-label',c.title)
 })
 if(waiting){
  receive=null
  el('move').textContent='—';el('reason').textContent='Waiting for opponent'
  // Analyze the actual side to move; its child positions populate the neural cache.
  connect()
  try{port?.postMessage({board,side:turn,ponder:true})}catch{}
  return
 }
 el('move').textContent='…';el('reason').textContent='Thinking'
 worker=new Worker('engine.js')
 const thisWorker=worker
 let allowed=null,local=null,failed=false,done=false
 function show(i,reason){
  choice=reason.includes('thinking')||reason.includes('Searching')?null:{key:next,i}
  el('reason').textContent=reason
  el('move').textContent=i<0?'—':nameOf(i)
  for(const c of cells){c.classList.remove('pick');c.textContent=''}
  if(i>=0){cells[i].classList.add('pick');cells[i].textContent=nameOf(i)}
 }
 function fallback(){
  failed=true
  if(local)show(local[0],'Local fallback · '+local[1])
 }
 receive=msg=>{
  if(!allowed||done||msg.key!==key||key!==next||worker!==thisWorker)return
  if(!allowed.includes(msg.i))return fallback()
  done=true;thisWorker.terminate()
  show(msg.i,'Neural search · '+msg.visits+' visits · '+(msg.ms/1000).toFixed(1)+' s')
 }
 worker.onmessage=({data:[i,reason,safe]})=>{
  if(key!==next||worker!==thisWorker||done)return
  if(safe){
   allowed=safe;connect()
   show(-1,'Hex Neural · thinking…')
   try{port.postMessage({board,side,allowed})}catch{fallback()}
   setTimeout(()=>{if(!done&&key===next&&worker===thisWorker)fallback()},8500)
   return
  }
  if(!allowed){done=true;show(i,reason);return}
  local=[i,reason]
  if(failed)fallback()
 }
 worker.postMessage([board,side])
}

const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
const video=document.createElement('video')
video.muted=true
let lastCapture=-Infinity
function stopStream(){
 video.srcObject?.getTracks().forEach(track=>track.stop())
 video.srcObject=null
 el('share').textContent='Share tab'
}
function unavailable(message){
 valid=false;key='';worker?.terminate()
 statusLine.textContent=message
 el('move').textContent='—';el('reason').textContent='Waiting for a board'
 for(const c of cells){c.classList.remove('pick');c.textContent=''}
}
async function capture(){
 if(video.srcObject){
  if(video.readyState<2)throw Error('Waiting for video…')
  return video
 }
 const win=await chrome.windows.getCurrent()
 async function active(){
  const [tab]=await chrome.tabs.query({active:true,windowId:win.id})
  if(!/^https:\/\/(www\.)?matiks\.com\//i.test(tab?.url||''))throw Error('On Matiks, click the Hex Lens toolbar icon or choose Share tab here.')
  frameTab=tab;return tab.id
 }
 const id=await active()
 if(performance.now()-lastCapture<530)return
 lastCapture=performance.now()
 let src
 try{src=await chrome.tabs.captureVisibleTab(win.id,{format:'png'})}
 catch{throw Error('Chrome blocked capture. Click Share tab and select the Matiks tab.')}
 if(await active()!==id)throw Error('Tab changed. Return to Matiks.')
 const img=new Image();img.src=src;await img.decode()
 return img
}
async function scan(){
 if(busy||document.hidden)return
 busy=true
 const token=version
 try{
  if(match&&navigator.onLine===false){pauseForBoard('Offline · waiting for connection…');return}
  const img=await capture()
  if(!img||token!==version)return
  const w=img.videoWidth||img.width,h=img.videoHeight||img.height
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  ctx.drawImage(img,0,0)
  const frame=ctx.getImageData(0,0,w,h)
  if(match&&await handleResult(frame))return
  if(token!==version)return
  const meta={},found=readBoard(frame,meta)
  if(match&&!found){pauseForBoard('Waiting for the board or game result…');return}
  if(found&&match&&!synchronized(found,meta))return
  if(!found)throw Error('Show the entire dark 11×11 board. Retrying while Auto scan is on.')
  valid=true;board=found;if(!match?.flipping)analyze();await drive(meta)
  statusLine.textContent=(auto.checked?'Live':'Snapshot')+' · '+board.filter(Boolean).length+' stones · '+new Date().toLocaleTimeString()
 }catch(e){if(token===version){if(match)pauseForBoard(e.message);else unavailable(e.message)}}
 finally{busy=false}
}
el('share').onclick=async()=>{stopPlay();
 version++
 if(video.srcObject){stopStream();auto.checked=false;statusLine.textContent='Sharing stopped';return}
 try{
  const stream=await navigator.mediaDevices.getDisplayMedia({video:{displaySurface:'browser',frameRate:5},audio:false})
  const track=stream.getVideoTracks()[0]
  if(track.getSettings().displaySurface!=='browser'){
   track.stop();throw Error('Choose Chrome Tab, then select Matiks.')
  }
  version++;video.srcObject=stream
  track.onended=()=>{version++;stopStream();auto.checked=false;unavailable('Sharing ended. Choose Share tab to reconnect.')}
  el('share').textContent='Stop sharing'
  await video.play();auto.checked=true;scan()
 }catch(e){stopStream();statusLine.textContent=e.message}
}
el('scan').onclick=scan
auto.onchange=()=>{stopPlay();version++;if(auto.checked)scan();else{stopStream();statusLine.textContent='Scanning paused'}}
function poll(){
 if(auto.checked)scan()
 setTimeout(poll,video.srcObject?250:600)
}
el('pink').onclick=()=>select(1)
el('green').onclick=()=>select(2)
el('clear').onclick=()=>{manual();board.fill(0);analyze()}
el('sample').onclick=()=>{
 manual()
 board=Array(121).fill(0);for(const i of [48,49,50])board[i]=1;for(const i of [59,60,40])board[i]=2
 analyze()
}
window.addEventListener('offline',()=>{
 if(match){version++;pauseForBoard('Offline · waiting for connection…')}
})
window.addEventListener('online',()=>{if(match)scan()})
chrome.tabs.onUpdated.addListener((id,change)=>{
 if(match?.id===id&&change.status==='loading'){
  version++;pauseForBoard('Matiks is loading…')
 }
})
el('play').onclick=togglePlay
el('nextDuel').onchange=()=>{
 if(!el('nextDuel').checked&&match?.resultAt)stopPlay('New duel automation stopped')
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPlay()})
chrome.tabs.onActivated.addListener(({tabId})=>{if(match&&match.id!==tabId)stopPlay('Stopped · tab changed')})
select(side)
unavailable('Looking for Matiks…')
poll()













