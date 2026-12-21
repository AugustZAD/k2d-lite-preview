import {startStory} from './story.js'
const $=id=>document.getElementById(id)
const title=s=>s.replaceAll('_',' ').replace(/\b\w/g,x=>x.toUpperCase())
const labels={hand_half_raised:'半举手',hand_pressed_to_mouth:'捂嘴',wiping_tears:'擦泪',stand:'站立',hand_to_forehead:'扶额',rubbing_neck:'摸脖子',head_tilted:'歪头',fist_clenched:'握拳',hanging_head:'低头',palm_to_chest:'手放胸前',chin_raised:'抬下巴',palm_out:'摊手',hands_clasped:'双手交握',arms_folded:'抱臂',small_shrug:'耸肩'}
async function read(path){
 const r=await fetch(k2dAsset(path+'.json'))
 if(!r.ok)throw Error(r.status+' '+r.statusText+' '+r.url)
 try{return await r.json()}catch(e){throw Error(path+'.json '+e.message)}
}
function fitCanvas(){
 const canvas=$('cv')
 const dpr=Math.min(window.devicePixelRatio||1,2)
 const w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr)
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
}
new ResizeObserver(([entry]) => {
  fitCanvas()
  $('screen').style.transform = 'scale(' + entry.contentRect.width / 786 + ')';
}).observe($('stage'));
$('toggle').onclick = () => {
  const hidden = $('panel').hidden = !$('panel').hidden;
  $('toggle').textContent = hidden ? '调试' : '收起';
  $('toggle').setAttribute('aria-expanded', String(!hidden));
};
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('panel').hidden) $('toggle').click();
});
const book=await read('manifest')
const query=new URLSearchParams(location.search)
let player,rig,id,data,current,cache,expression,who,lines,tick,busy=false
let animatePoses=query.get('trans')!=='cut'
const state={
 muted:false,
 setOutfit:load,
 setPose:p=>data.poses[p]?change(p):undefined,
 nod:()=>player.play('nod'),
 setExpr(key){
   expression=key
   player.setExpression(key)
   mark('expr',key)
 }
}
function mark(attr,key){
 for(const b of document.querySelectorAll('[data-'+attr+']'))
   b.classList.toggle('on',b.dataset[attr]===key)
}
function buttons(row,attr,keys,action){
 $(row).replaceChildren(...keys.map(key=>{
   const b=document.createElement('button')
   b.dataset[attr]=key
   b.textContent=attr==='pose'?labels[key]||title(key):title(key)
   b.onclick=()=>action(key)
   return b
 }))
}
function controls(){
 document.body.setAttribute('aria-busy',String(busy))
 for(const b of document.querySelectorAll('#screen button,#panel button')){
   b.disabled=busy||(!player&&!b.dataset.char&&!b.dataset.outfit)
 }
}
async function run(fn){
 if(busy)return
 busy=true
 $('err').textContent=''
 controls()
 try{await fn()}
 catch(e){fail(e)}
 finally{busy=false;controls()}
}
function stop(){
 state.silentLeft=state.silentT=0
 state.voice?.audio.pause()
 state.voice=null
 player?.speak(null,()=>null)
 $('b-talk').classList.remove('on')
 $('b-voice').textContent='▶ 试听英文配音（真口型）'
}
function show(line){$('dlgtxt').textContent=line.text}
function play(line,silent=false){
 stop()
 const audio=new Audio(k2dAsset('../'+line.src))
 audio.muted=silent||state.muted
 state.voice={audio,silent}
 if(silent)$('b-talk').classList.add('on')
 else{
   show(line)
   $('b-voice').textContent='■ 停止配音'
 }
 player.speak(line,()=>audio.paused?null:audio.currentTime)
 audio.onended=()=>{if(state.voice?.audio===audio)stop()}
 function error(e){
   if(state.voice?.audio!==audio)return
   stop()
   fail(Error(line.src+' '+e.message))
 }
 audio.onerror=()=>error(audio.error)
 audio.play().catch(e=>{
   if(state.voice?.audio!==audio)return
   if(e.name!=='NotAllowedError')return error(e)
   // 浏览器要求先点击才能出声，首句仍按原录音时间轴做口型。
   stop()
   state.silentLeft=line.duration
   player.speak(line,()=>line.duration-state.silentLeft)
 })
}
async function change(p){
 if(p===current)return
 const pair=data.pairs.find(a=>a.includes(p)&&a.includes(current))
 const animate=animatePoses&&pair
 const motion=animate?await read(id+'-'+pair.join('-')):{}
 const bodies={}
 const required=new Set(animate?[current,p]:[p])
 if(motion.template?.split){
   const extra=motion.supplement||{}
   const refs=[motion.states.stand.fill?.src,...Object.values(motion.states).flatMap(s=>s.parts||[]).concat(extra.partsA||[],extra.partsB||[]).map(part=>part.art)]
   for(const ref of refs.filter(Boolean)){
     const key=Object.keys(data.poses).find(k=>data.poses[k]===ref)
     if(!key)throw Error(id+' missing pose art '+ref)
     required.add(key)
   }
 }
 for(const key of required){
 if(key!=='stand')bodies[data.poses[key]]=cache[key]??await read(id+'-'+key)
 }
 cache=p==='stand'?{}:{[p]:bodies[data.poses[p]]}
 await player.changePose({...rig,...motion,bodies,pose:data.poses[p],from:animate?data.poses[current]:undefined,expression:expression},new AbortController().signal)
 current=p;mark('pose',p)
}
async function load(outfit){
 if(!Object.hasOwn(book[who].outfits,outfit))return
 stop()
 player?.destroy()
 player=null
 cache={}
 const x=book[who]
 data=x.outfits[outfit]
 state.outfit=outfit
 id=who+'-'+outfit
 current='stand'
 expression=x.expressions[0]
 const canvas=document.createElement('canvas')
 canvas.id='cv'
 Object.assign(canvas.dataset,$('cv').dataset)
 $('cv').replaceWith(canvas)
 fitCanvas()
 $('b-tilt').classList.remove('on')
 mark('outfit',outfit)
 buttons('pose-btns','pose',Object.keys(data.poses),p=>run(()=>change(p)))
 mark('pose',current)
 mark('expr',expression)
 $('trans-row').style.display=data.pairs.length?'':'none'
 $('pose-note').textContent=[
   Object.keys(data.poses).length===1?'仅站立。':'',
   data.pairs.length?data.pairs.length+' 对过渡。':'没有过渡。',
   !x.mouth.length?'缺口型。':'',...data.errors
 ].join('')
 controls()
 rig=await read(id)
 const face=await read(who)
 const stand=await read(id+'-stand')
 let error
 player=await K.loadPortrait(canvas,{...face,...rig,pose:current,bodies:{stand},expression},e=>{
   error=e
   if(player){stop();player=null;controls();fail(e)}
 })
 if(!player)throw error||Error(id+' 没有画出首帧')
}
async function select(c,o){
 if(busy)return
 tick=null
 stop()
 who=c
 const outfits=Object.keys(book[c].outfits)
 const outfit=outfits.includes(o)?o:outfits[0]
 const own=["jasper_calder", "milo_bennett", "nadia_thorne", "toby_vale"].includes(c)
 const key=own?c:c==='callum_raine'?'callum':/^(iris_|lily_|hannah_|nadia_|mother|mud_|nurse_)/.test(c)?'lyra':'owen'
 state.gesture=c==='callum_raine'?'arms_folded':'head_tilted'
 state.secondLook={callum_raine:'drenched_battle_attire',owen_mercer:'highway_rain_shirt'}[c]
 buttons('outfit-row','outfit',outfits,k=>select(c,k))
 mark('char',c)
 document.querySelector('#dialog .name').textContent=title(c).split(' ')[0]
 $('sample').textContent=(own?'角色原声 · ':'借用 '+title(key)+' 示范音频 · ')+book[c].mouth.length+' 种口型'
 $('screen').classList.remove('ready')
 let storyLines
 await run(async()=>{
   await load(outfit)
   lines=(await read((own?'':'../audio/')+key+'_visemes')).lines
   storyLines=(await read('../audio/'+(own?(c==='nadia_thorne'?'lyra':'owen'):key)+'_story_visemes')).lines
 })
 if(!storyLines)return
 let n=0
 $('b-voice').onclick=()=>state.voice?stop():play(lines[n++%lines.length])
 $('b-talk').onclick=()=>state.voice?.silent?stop():play(lines[0],true)
 tick=startStory({key:own?(c==='nadia_thorne'?'lyra':'owen'):key,state,lines,storyLines,play,stop,show,run})
}
buttons('chars','char',Object.keys(book).sort(),c=>select(c))
for(const b of document.querySelectorAll('[data-expr]'))b.onclick=()=>state.setExpr(b.dataset.expr)
for(const b of document.querySelectorAll('[data-trans]'))b.onclick=()=>{
 animatePoses=b.dataset.trans==='astra'
 mark('trans',b.dataset.trans)
}
mark('trans',animatePoses?'astra':'cut')
$('b-nod').onclick=state.nod
$('b-tilt').onclick=()=>{player.play('tilt');$('b-tilt').classList.toggle('on')}
for(const b of document.querySelectorAll('[data-bg]'))b.onclick=()=>{
 document.body.classList.remove('bg-dark','bg-light','bg-game')
 document.body.classList.add('bg-'+b.dataset.bg)
 mark('bg',b.dataset.bg)
}
mark('bg','game')
function frame(key){
 $('cv').dataset.frame=key
 for(const k of ['half','full'])$('b-'+k).classList.toggle('on',k===key)
}
$('b-half').onclick=()=>frame('half')
$('b-full').onclick=()=>frame('full')
frame(query.get('frame')==='half'?'half':'full')
$('b-wire').onclick=()=>{$('cv').dataset.wire=$('b-wire').classList.toggle('on')}
$('b-dlg').classList.add('on')
$('b-dlg').onclick=()=>$('b-dlg').classList.toggle('on',document.body.classList.toggle('dlg'))
let last=performance.now()
function update(now){
 if(!busy&&player)tick?.((now-last)/1000)
 last=now
 requestAnimationFrame(update)
}
requestAnimationFrame(update)
const requested=query.get('who')
await select(Object.hasOwn(book,requested)?requested:'iris_vance',query.get('outfit'))

if(requested&&!Object.hasOwn(book,requested))$('pose-note').prepend('该角色未就绪，暂显示 Iris。')
