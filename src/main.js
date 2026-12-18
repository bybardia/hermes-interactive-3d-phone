import * as T from 'three'
import {street,object} from './outside'
import {flow,tunnel,glass,type} from './inside'
const $=s=>document.querySelector(s),body=document.body
const canvas=$('canvas'),slider=$('#slider'),play=$('#play'),out=$('output'),thumb=$('#thumb'),sceneName=$('#scene'),input=$('input'),form=$('form'),prompt=$('#prompt'),flight=$('#flight'),title=$('h1')
const context=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
if(!context){$('#alert').style.display='block';$('header').style.display=$('#rail').style.display=play.style.display='none'}
else init()
function init(){
const renderer=new T.WebGLRenderer({canvas,context,alpha:false})
renderer.autoClear=false;renderer.setClearColor(0x04051a)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const U={vision:{value:0},lift:{value:0},receipt:{value:0},dawn:{value:0}}
for(const [k,v] of Object.entries({time:0,prog:0,blink:1,stir:0,wave:-1,motion:1,dotSize:3,res:new T.Vector2(),mouse:new T.Vector2(.5,.5)}))U[k]={value:v}
type(U)
const sim=flow(U),outside=street(U,renderer),surface=glass(U),hand=object(U,surface),space=tunnel(U)
const cam=new T.PerspectiveCamera(43,1,1.5,1200),flat=new T.Camera()
let w,h,aspect
function resize(){
 w=innerWidth;h=innerHeight;aspect=w/h
 const dpr=Math.min(devicePixelRatio,2,Math.sqrt(2650000/(w*h)))
 const rw=Math.round(w*dpr),rh=Math.round(h*dpr)
 renderer.setSize(rw,rh,false);U.res.value.set(rw,rh)
 cam.aspect=aspect;cam.updateProjectionMatrix()
}
function keyboardInset(){
 const v=window.visualViewport
 form.style.top=v&&document.activeElement===input&&v.height<innerHeight*.83? (v.offsetTop+v.height*.5)+'px':'var(--entry,50%)'
}
window.visualViewport?.addEventListener('resize',keyboardInset)
window.visualViewport?.addEventListener('scroll',keyboardInset)
input.addEventListener('blur',keyboardInset)
resize();addEventListener('resize',resize)
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),mix=(a,b,c)=>a+(b-a)*c
let x=.5,y=.5,mx=.5,my=.5,drag=false,sliding=false,stir=0
let prog=0,target=0,vel=0,playing=false,start=0,clock=0,prev=performance.now(),base=0
let phrase='',sent=-1,auto='ship it while i sleep'
let returnCue=null
const original=title.innerHTML,name=title.textContent
for(let i=0;i<=40;i++){
 const b=document.createElement('b');b.style.width=(i%10===0?12:i%5===0?8:4)+'px';b.style.top=i*2.5+'%';$('#scale').append(b)
}
function restore(){if(!playing)body.classList.remove('clean')}
for(const type of ['pointermove','pointerdown','keydown','wheel'])addEventListener(type,restore,{capture:true,passive:true})
function set(v){if(!playing)target=clamp(v)}
function slide(e){
 const r=slider.getBoundingClientRect();set(1-(e.clientY-r.top)/r.height)
}
slider.onpointerdown=e=>{sliding=true;slider.setPointerCapture(e.pointerId);slide(e)}
slider.onpointermove=e=>{if(sliding)slide(e)}
slider.onlostpointercapture=()=>sliding=false
const pointerRay=new T.Raycaster(),glassPoint=new T.Vector3(),glassPlane=new T.Plane(new T.Vector3(0,0,1),0)
let press=null
function appHit(e){
 if(playing||prog>.34)return ''
 pointerRay.setFromCamera({x:2*e.clientX/w-1,y:1-2*e.clientY/h},cam)
 if(!pointerRay.ray.intersectPlane(glassPlane,glassPoint))return ''
 const {x,y}=glassPoint
 if(prog<.12&&Math.abs(x)<10&&Math.abs(y-2.7)<10)return 'hermes'
 if(prog>.255&&Math.abs(x)<16&&Math.abs(y+70)<4.5)return 'home'
 return ''
}
addEventListener('pointermove',e=>{
 if(playing||sliding)return
 mx=e.clientX/w;my=1-e.clientY/h;stir=1
 canvas.style.cursor=appHit(e)?'pointer':''
})
canvas.onpointerdown=e=>{
 if(playing)return
 press={hit:appHit(e),x:e.clientX,y:e.clientY}
 mx=e.clientX/w;my=1-e.clientY/h;drag=true;stir=1;canvas.setPointerCapture(e.pointerId)
}
canvas.onpointerup=e=>{
 if(press?.hit&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<10){
   set(press.hit==='hermes'?.3:0);canvas.style.cursor=''
 }
}
canvas.onlostpointercapture=()=>{drag=false;press=null}
document.documentElement.onpointerleave=()=>{mx=my=.5}
addEventListener('wheel',e=>{if(!e.ctrlKey){e.preventDefault();set(target+e.deltaY*(e.deltaMode? .026:.00072))}},{passive:false})
function clearMessage(){prompt.textContent='';phrase='';input.value='';flight.textContent='';sent=-1}
function stop(){
 playing=false;body.classList.remove('playing');vel=0;target=prog;clearMessage();mx=my=.5
}
play.onclick=()=>{
 returnCue=null
 input.blur();play.blur();clearMessage();drag=sliding=false;stir=0;x=y=mx=my=.5
 base=clock;start=performance.now();playing=true;body.classList.add('playing')
}
addEventListener('keydown',e=>{
 if(playing){if(e.key==='Escape')stop();return}
 if(e.metaKey||e.ctrlKey||e.altKey)return
 if(e.key==='Escape'){input.blur();slider.focus({preventScroll:true});return}
 if(e.target===input&&!['ArrowUp','ArrowDown','PageUp','PageDown'].includes(e.key))return
 if(e.key==='Enter'&&e.target!==play&&prog<.12){set(.3);e.preventDefault();return}
 const move={ArrowUp:.025,ArrowRight:.025,ArrowDown:-.025,ArrowLeft:-.025,PageUp:.1,PageDown:-.1}
 if(Object.hasOwn(move,e.key)){set(target+move[e.key]);e.preventDefault()}
 else if(e.key==='Home'||e.key==='End'){set(e.key==='End'?1:0);e.preventDefault()}
 else if(e.target!==play&&prog>.755&&sent<0&&e.key.length===1){input.focus({preventScroll:true})}
 else if(e.code==='Space'&&e.target!==play){e.preventDefault();play.click()}
})
form.onsubmit=e=>{
 e.preventDefault()
 if(playing||sent>=0||!input.value.trim())return
 phrase=input.value.slice(0,40);input.value='';input.blur();sent=performance.now()*.001
 returnCue=-1
}
addEventListener('pagehide',()=>{returnCue=null;clearMessage()})
function drawUI(p,t,now){
 const ascii=p>.696
 body.classList.toggle('dark',p>.214)
 body.classList.toggle('ascii',ascii)
 const k=clamp((p-.637)/.119)
 if(k>0&&k<1){
 title.textContent=Array.from(name,(ch,i)=>ch===' '?ch:Math.abs(i/name.length-k)<Math.sin(k*3.14159)*.53?'%01/#<>+*'[(i*19+Math.floor(k*51))%9]:ch).join('')
 }else if(ascii){if(title.textContent!==name||title.children.length)title.textContent=name}
 else if(!title.children.length)title.innerHTML=original
 if(!playing){
 const str=p.toFixed(2)
 if(out.value!==str)out.value=str
 thumb.style.bottom=(sliding?target:p)*100+'%'
 slider.setAttribute('aria-valuenow',Math.round(100*p))
 const state=p<.165?'DAY':p<.45?'DUSK':p<.65?'RGB':p<.75?'GLASS':'ASCII'
 if(sceneName.textContent!==state)sceneName.textContent=state
 }
 const visible=smooth((p-.746)/.047)
 if(!visible){if(document.activeElement===input)input.blur();if(sent>=0)clearMessage();form.style.display='none';flight.style.display='none';U.wave.value=-1;return}
 let age=sent<0?-1:Math.max(0,now*.001-sent),txt=input.value
 if(playing){
 txt=t<7.34?'':auto.slice(0,Math.floor((t-7.34)*12.8)+1)
 age=t-9.14
 if(age>=0)phrase=auto
 }else if(age>2.35){clearMessage();age=-1}
 U.wave.value=age>=0&&age<2?age:-1
 let answer=age>=0
 const label=answer?'> delivered':'> '+(txt||'say something to hermes')
 if(prompt.textContent!==label)prompt.textContent=label
 form.style.display='flex';form.style.pointerEvents=answer||playing?'none':'auto'
 input.disabled=playing||answer;form.classList.toggle('sent',answer)
 const size=Math.min(Math.max(17,Math.min(36,w*.021)),(w-Math.min(135,w*.245))/(Math.max(label.length,25)*.59))
 form.style.minWidth=answer?"0":"13.5em";form.style.fontSize=size+'px';form.style.opacity=visible*(answer?smooth((age-.57)/.17):1)
 form.style.setProperty('--blink',U.blink.value)
 if(answer&&age<.65){
 if(flight.textContent!==phrase)flight.textContent=phrase
 const f=smooth(age/.65)
 flight.style.display='block';flight.style.fontSize=Math.min(Math.max(16,w*.021),w*.8/(phrase.length*.6))+'px'
 flight.style.transform='translate(-50%,-50%) scale('+(reduced.matches?1:1-.97*f)+')'
 flight.style.opacity=visible*(1-f)
 }else flight.style.display='none'
}
function render(p,t,now,dt){
 const reducedMotion=reduced.matches, motion=reducedMotion?0:1
 const phase=clock*Math.PI*2/14
 const sway=motion*(1-smooth(p/.434))
 const dx=sway*(Math.sin(phase*3)*.91+Math.sin(phase)*.82+(x-.5)*15)
 const dy=sway*(Math.cos(phase*4)*.8+Math.sin(phase*2)*.63+(y-.5)*12)
 U.prog.value=p;U.time.value=clock*motion;U.motion.value=motion
 U.receipt.value=playing?smooth((t-12.06)/.24)*(1-smooth((t-13.68)/.30)):0
 U.dawn.value=playing?smooth((t-11.85)/.75)*(1-smooth((t-13.4)/.6)):0
 if(!playing&&returnCue!==null){
   if(p<.32&&returnCue===-1)returnCue=now
   if(returnCue>=0){
     const age=(now-returnCue)*.001
     U.receipt.value=smooth(age/.23)*(1-smooth((age-2.32)/.42))*(1-smooth((p-.32)/.075))
     U.dawn.value=U.receipt.value*motion
     if(age>2.74||p>.4)returnCue=null
   }
 }
 U.vision.value=smooth((p-.644)/.044)*(1-smooth((p-.839)/.112))
 U.lift.value=mix(.397,aspect<.8?.131:.082,smooth((p-.841)/.12))
 body.style.setProperty('--entry',(h*.5+Math.min(w,h)*U.lift.value)+'px')
 U.blink.value=reducedMotion?1:1-smooth((Math.sin(phase*14)-.49)*9)
 U.mouse.value.set(x,y);U.stir.value=motion*stir
 U.dotSize.value=Math.max(2.74,Math.min(4.1,U.res.value.y/294))*(1+1.66*smooth(p/.43))
 drawUI(p,t,now)
 renderer.clear()
 if(p>.633){
 space.userData.figure.visible=U.vision.value>0||U.wave.value>=0
 sim(dt,drag&&!playing&&p>.744,x,y,aspect)
 renderer.render(space,flat)
 }
 if(p<.76){
 const startH=Math.max(260,154/aspect),midH=Math.max(174,130/aspect),endH=Math.min(135,63/aspect)
 let height
 if(p<.3)height=mix(startH,midH,Math.pow(p/.3,1.57))
 else if(p<.45){
 const f=(p-.3)/.15
 height=midH+(endH-midH)*smooth(f)-.785*(startH-midH)*f*(1-f)*(1-f)+.135*endH*f*f*(1-f)
 }else{
 const u=p-.45
 height=endH*Math.exp(-.9*u-10*u*u-36*u*u*u)
 }
 const dist=height/(2*Math.tan(43*Math.PI/360))
 const tilt=1-smooth(p/.434),cx=-.095*tilt+dx*.0026,cy=.16*tilt+dy*.0026
 const tx=-.53*dx+2.4*(1-smooth((aspect-.55)/.45))*(1-smooth((p-.3)/.115)),ty=tilt*6.1-.61*dy
 cam.position.set(tx+dist*cx,ty+dist*cy,dist)
 cam.up.set(.087*tilt+.005*dx,1,0);cam.lookAt(tx,ty,0)
 if(p<.45)outside(dx,dy,dist)
 for(const mesh of hand.children)mesh.visible=mesh.material===surface||p<.49
 renderer.render(hand,cam)
 }
}
// Warm up the glyph stream before the first journey.
renderer.compile(space,flat)
function frame(now){
 const dt=Math.min(.041,Math.max(0,(now-prev)*.001));prev=now
 let t=0
 if(playing){
 t=Math.max(0,Math.min(14,(now-start)*.001))
 // Ease through the gate, then let the wings open before the command flies.
 if(t<6)prog=smooth((t-1.5)/7.13)
 else if(t<8){
   const f=(t-6)/2
   prog=mix(smooth(4.5/7.13),.849,smooth(f))+.392*f*(1-f)**2-.172*f*f*(1-f)
 }else if(t<9.14){
   const f=(t-8)/1.14
   prog=mix(.849,1,smooth(f))+.098*f*(1-f)**2
 }else if(t<10.9)prog=1
 else if(t<12.25){
   const f=(t-10.9)/1.35
   prog=mix(1,.246,smooth(f))+.29*f*f*(1-f)
 }else{
   const f=(t-12.25)/1.75
   prog=.246*(1-smooth(f))-.376*f*(1-f)**2
 }
 clock=base+t
 if(t>=14){prog=0;stop();body.classList.add("clean")}
 }else{
 clock+=dt
 // Exact critically damped spring, including abrupt reversals.
 const omega=reduced.matches?54:13.4,r=prog-target,j=vel+omega*r,q=Math.exp(-omega*dt)
 prog=clamp(target+(r+j*dt)*q);vel=(vel-omega*j*dt)*q
 if(Math.abs(prog-target)<.00004&&Math.abs(vel)<.001){prog=target;vel=0}
 }
 x+=(mx-x)*(1-Math.exp(-dt*11));y+=(my-y)*(1-Math.exp(-dt*11));stir*=Math.exp(-dt*3.3)
 render(prog,t,now,dt)
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
}
