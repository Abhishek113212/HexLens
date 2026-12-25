let match=null,choice=null,frameTab=null
function stopPlay(note=''){
 if(!match&&!note)return
 match=null
 el('play').textContent='Auto Play · Off'
 el('play').setAttribute('aria-pressed','false')
 el('playInfo').textContent=note
}
function playing(url){
 const u=new URL(url)
 return u.protocol==='https:'&&['matiks.com','www.matiks.com'].includes(u.hostname)&&
 /^\/gameV3\/[^/]+\/play\/?$/.test(u.pathname)&&u.searchParams.get('phase')==='playing'
}
function isResult(url){
 const u=new URL(url)
 if(u.searchParams.get('phase')!=='result')return false
 u.searchParams.set('phase','playing')
 return playing(u.href)
}
async function togglePlay(){
 if(match)return stopPlay()
 if(video.srcObject)return stopPlay('Stop sharing and open Hex Lens from the Matiks toolbar first.')
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true})
 if(!tab?.url||(!playing(tab.url)&&!(isResult(tab.url)&&el("nextDuel").checked)))return stopPlay('Open the active duel and click the Hex Lens toolbar icon.')
 match={id:tab.id,url:tab.url,side,previous:null,pending:null}
 auto.checked=true;version++
 el('play').textContent='Auto Play · On — Stop'
 el('play').setAttribute('aria-pressed','true')
 el('playInfo').textContent='Checking board and turn…'
 scan()
}
// Resolve the hit again after pointer events, since a hover can replace the cell.
async function pressCell(url,x,y,w,h,s){
 const clientX=x*innerWidth/w,clientY=y*innerHeight/h,unit=s*innerHeight/h
 function hit(){
  if(location.href!==url||document.hidden||navigator.onLine===false)return 'tab changed'
  if(Math.abs(innerWidth*h/innerHeight-w)>w*.025)return 'viewport resized'
  let node=document.elementFromPoint(clientX,clientY)
  for(let depth=0;node&&depth<8;depth++){
   if(node.closest('a,input,textarea,select,dialog,[role=dialog],[contenteditable=true],iframe'))return 'overlay or control'
   const button=node.closest('button,[role=button]')
   if(button){
    const r=button.getBoundingClientRect()
    if(button.disabled||r.width>unit*1.65||r.height>unit*1.65||r.width<unit*.45||r.height<unit*.45||
     Math.abs(clientX-r.left-r.width/2)>unit*.32||Math.abs(clientY-r.top-r.height/2)>unit*.32)return 'non-cell button'
   }
   const inner=node.shadowRoot?.elementFromPoint?.(clientX,clientY)
   if(!inner||inner===node)break
   node=inner
  }
  if(!node||['HTML','BODY'].includes(node.tagName))return 'no board element'
  return node
 }
 for(const type of ['pointermove','mousemove','pointerdown','mousedown','pointerup','mouseup','click']){
  const target=hit()
  if(typeof target==='string')return target
  const EventType=type.startsWith('pointer')?PointerEvent:MouseEvent
  target.dispatchEvent(new EventType(type,{clientX,clientY,bubbles:true,cancelable:true,composed:true,
   view:window,button:0,buttons:type.endsWith('down')?1:0,pointerId:1,pointerType:'mouse',isPrimary:true,detail:1}))
  if(type==='mousemove'||type==='mousedown')await new Promise(resolve=>setTimeout(resolve,35))
 }
 return true
}
async function drive(m){
 const a=match
 if(!a)return
 const info=el('playInfo')
 if(frameTab?.id!==a.id||frameTab.url!==a.url||video.srcObject)return stopPlay('Stopped · game changed')
 const green=board.filter(v=>v===2).length,pink=board.filter(v=>v===1).length
 const count=green+pink
 const turn=green===pink?2:green===pink+1?1:0
 const stable=a.previous?.join('')===board.join('')&&a.turn===m.turn&&a.badge===m.player
 if(a.flipping){a.previous=board.slice();a.turn=m.turn;a.badge=m.player
  if(stable&&(m.player===2||m.greenBadge)&&board[60]===2){
   a.flipping=false;a.owner=2;a.locked=true;a.lastCount=null
   select(2,true)
   info.textContent='Swapped to Green · waiting for Pink'
  }else if(performance.now()-a.flipTime>5000&&m.player===1&&stable){
   if(a.flipAttempts<2&&count===1&&board[60]===2&&m.turn===1){
    a.flipping=false;info.textContent='Retrying F6 swap';return
   }
   return stopPlay('Stopped · F6 flip not confirmed')
  }else info.textContent='Confirming F6 flip…'
  return
 }
 a.previous=board.slice();a.turn=m.turn;a.badge=m.player
 if(a.pending){
  if(board[a.pending.i]===a.pending.side){
   if(a.pending.count===0)a.opened=true; a.lastCount=a.pending.count;a.pending=null
  }else if(performance.now()-a.pending.time>3500)return retryAfterInterruption(a)
  else return
 }
 if(!stable||!turn||m.turn!==turn){info.textContent='Verifying turn…';return}
 if(!m.player){info.textContent='Waiting for your badge to light up';return}
 if(!a.owner||a.owner!==m.player){
  // A swap changes the players, leaving the single green stone in place.
  if(a.owner&&a.locked)return stopPlay('Stopped · unexpected color change')
  a.owner=m.player
  if(side!==a.owner)select(a.owner,true)
  if(count===1&&a.owner===1)a.lastCount=null
 }
 if(count>=2)a.locked=true
 if(turn!==side){info.textContent='Waiting for opponent';return}
 if(a.lastCount!=null&&count<a.lastCount+2){info.textContent='Waiting for opponent';return}
 if(count===1&&side===1&&board[60]===2&&!a.opened&&!a.locked){
  a.flipAttempts=(a.flipAttempts||0)+1
  a.flipping=true;a.flipTime=performance.now()
  worker?.terminate();choice=null;key='flip'
  el('move').textContent='F6';el('reason').textContent='Flip to Green'
  for(const c of cells){c.classList.remove('pick');c.textContent=''}
  info.textContent='Taking the center · flipping to Green'
  try{
   const [r]=await chrome.scripting.executeScript({target:{tabId:a.id},func:pressCell,
    args:[a.url,m.x+5*m.dx+(a.flipAttempts===2 ? .14*m.s:0),m.y+7.5*m.s,m.w,m.h,m.s]})
   if(match===a&&r?.result!==true)stopPlay('Stopped · flip unavailable')
  }catch(e){if(match===a)retryAfterInterruption(a)}
  return
 }
 if(!choice||choice.key!==key){info.textContent='Waiting for engine';return}
 const i=choice.i
 if(i<0){
  if(el('nextDuel').checked){info.textContent='No move · waiting for result';return}
  return stopPlay('Stopped · no recommended move')
 }
 if(board[i]!==0||!Number.isInteger(i))return stopPlay('Stopped · invalid move')
 const x=m.x+(i%11)*m.dx,y=m.y+m.s*(Math.floor(i/11)+(i%11)/2)
 a.pending={i,time:performance.now(),count,side}
 info.textContent='Confirming '+nameOf(i)+'…'
 try{
  const [result]=await chrome.scripting.executeScript({target:{tabId:a.id},func:pressCell,args:[a.url,x,y,m.w,m.h,m.s]})
  if(match===a&&result?.result==='tab changed')return retryAfterInterruption(a)
  if(match===a&&result?.result!==true)stopPlay('Stopped · '+(result?.result||'page changed'))
 }catch(e){if(match===a)retryAfterInterruption(a)}
}






