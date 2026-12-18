import * as T from 'three'
import hermesURL from './hermes.jpg'
import {homeScreen,systemBars} from './home'
import {messenger} from './messenger'
import {portraitMap} from './mind'
function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d')
 ctx.fillStyle='white';ctx.textBaseline='middle';ctx.textAlign='center';draw(ctx)
 const tex=new T.CanvasTexture(c);tex.flipY=false;return tex
}
export function type(U){
 U.portrait={value:new T.Texture()}
 U.hermes={value:new T.TextureLoader().load(hermesURL,t=>{U.portrait.value=portraitMap(t.image)})}
 U.desktop={value:texture(780,1692,homeScreen)}
 U.bars={value:texture(780,1692,systemBars)}
 const chars='01$%#&@{}[]<>/+=:;_-.?!~*^|0123456789abcdefxyzHERMESabcdefghijkm'
 U.atlas={value:texture(512,512,c=>{
 c.font='bold 53px Consolas,monospace'
 for(let i=0;i<64;i++)c.fillText(chars[i],(i%8+.5)*64,(Math.floor(i/8)+.5)*64)
 })}
 U.hello={value:texture(1536,512,c=>{c.font='bold 238px Consolas,monospace';c.fillText('> hello',704,256)})}
 // A local, simulated completion banner on the returning glass.
 U.report={value:texture(1200,444,c=>{
   c.beginPath();c.roundRect(4,4,1192,436,92)
   const g=c.createLinearGradient(0,0,160,444)
   g.addColorStop(0,'#ffffff');g.addColorStop(1,'#dce6ff')
   c.fillStyle=g;c.fill()
   c.fillStyle='#0B14C8';c.beginPath();c.arc(100,128,51,0,Math.PI*2);c.fill()
   c.lineWidth=14;c.lineJoin='round';c.lineCap='round';c.strokeStyle='white'
   c.beginPath();c.moveTo(76,128);c.lineTo(94,146);c.lineTo(124,111);c.stroke()
   c.textAlign='left';c.fillStyle='#121633';c.font='bold 108px Arial';c.fillText('Hermes Agent',183,136)
   c.fillStyle='#5a6081';c.font='72px Arial';c.fillText('now',992,142)
   c.fillStyle='#0b1232';c.font='106px Arial';c.fillText('Shipped. Good morning.',55,309,1090)
 })}
 U.seal={value:texture(256,256,c=>{
   // Draw the caduceus explicitly so it also works on systems without ☤.
   c.lineWidth=10;c.strokeStyle='#fff';c.lineCap='round';c.lineJoin='round'
   c.beginPath();c.moveTo(128,32);c.lineTo(128,236);c.stroke()
   c.beginPath();c.arc(128,26,12,0,2*Math.PI);c.fill()
   for(const s of [-1,1]){
     c.save();c.translate(128,0);c.scale(s,1)
     c.fill(new Path2D('M0 61 C27 27 55 58 115 15 Q96 46 56 56 L96 47 Q76 69 37 69 L64 71 Q45 84 0 71Z'))
     c.stroke(new Path2D('M25 90 C87 116 -66 149 -23 176 Q-11 186 13 200 Q24 209 13 221'))
     c.beginPath();c.arc(23,90,9,0,Math.PI*2);c.fill();c.restore()
   }
 })}
}
const glyph=`
 uniform sampler2D atlas;
 float letter(float id, vec2 st){
 vec2 block=vec2(mod(id,8.),floor(mod(id,64.)/8.));
 return texture2D(atlas,(block+clamp(st,.02,.98))*.125).a;
 }
 float noise(vec2 a){vec3 p=fract(a.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
`
export function glass(U){
 return new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
 vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:glyph+`
 varying vec2 v;
 uniform float prog,time,blink,motion;
 uniform vec2 res;
 uniform sampler2D hello,hermes,report,plumes,desktop,bars;
 uniform float receipt;
 float rounded(vec2 p,vec2 size,float radius){
 vec2 q=abs(p)-size+radius;
 return length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
 }
 float cover(float edge){
 float aa=max(.015,.52*fwidth(edge));
 return 1.-smoothstep(-aa,aa,edge);
 }
 vec4 logoBadge(vec2 p,vec2 pos,float size,float radius){
 vec2 offset=p-pos;
 float edge=rounded(offset,vec2(size),radius);
 vec3 logo=texture2D(hermes,offset/(size*2.)+.5,-.4).rgb;
 return vec4(logo,cover(edge));
 }
 float sampleText(vec2 p){
 vec2 t=p/vec2(61.,-20.333)+.5;
 float mask=texture2D(hello,clamp(t,0.,1.),-.44).a;
 vec2 d=abs(p-vec2(19.25,0.))-vec2(2.1,4.36);
 return max(mask,blink*(1.-smoothstep(-.038,.038,max(d.x,d.y))));
 }
 void main(){
 vec2 xy=(gl_FragCoord.xy-.5*res)/length(res);
 float rad=length(xy),e=(prog-.648)*9.7-rad*1.32;
 float ring=exp(-pow(abs(e)*10.,2.))*smoothstep(.645,.671,prog);
 vec2 p=v*(1.+motion*.065*sin(e*33.)*ring);
 float split=smoothstep(.535,.638,prog);
 float cells=smoothstep(.45,.564,prog);
 float pitch=.59;
 vec2 id=floor(p/pitch+.5);
 vec2 center=id*pitch;
 vec2 f=(p-center)/pitch;
 // The icon stays on the glass as its background grows into the open app.
 float launch=smoothstep(.096,.288,prog);
 float liftLogo=smoothstep(.119,.288,prog);
 vec2 icon=vec2(0.,mix(2.7,32.,liftLogo));
 // Match the home screen's 62-unit icons and 14-unit corner radius.
 const float unit=66.7/390.;
 float size=mix(31.*unit,18.,liftLogo)+.51*smoothstep(.015,.113,prog)*(1.-liftLogo);
 float radius=size*mix(14./31.,.39,liftLogo);
 float value=mix(sampleText(p),sampleText(center),cells)*smoothstep(.195,.287,prog);
 vec3 blue=vec3(11.,20.,200.)/255.;
 vec3 color=mix(blue,vec3(1.),value);
 vec4 badge=mix(logoBadge(p,icon,size,radius),logoBadge(center,icon,size,radius),cells);
 if(prog<.53){
   float breath=.5+.5*cos(time*2.24399475);
   vec2 uv=p/vec2(66.7,-144.7)+.5;
   if(prog<.29){
     vec2 fromIcon=p-vec2(0.,2.7);
     vec2 halfPanel=mix(vec2(31.*unit+.51),vec2(34.1,73.1),launch);
     float edge=rounded(fromIcon+vec2(0.,2.7*launch),halfPanel,mix(2.62,9.5,launch));
     float area=cover(edge)*smoothstep(.096,.137,prog);
     vec2 grid=fromIcon/(1.+.18*launch)+vec2(0.,2.7);
     vec3 home=texture2D(desktop,grid/vec2(66.7,-144.7)+.5,-.4+2.7*launch).rgb;
     home*=1.-launch*.55;
     color=mix(home,color,area);
   }
   if(prog<.38){
     float bar=texture2D(bars,uv,-.42).a;
     color=mix(color,vec3(1.),bar*(1.-smoothstep(.305,.375,prog)));
   }
   float distanceToLogo=max(0.,rounded(p-icon,vec2(size),radius));
   color+=vec3(.24,.55,.94)*exp(-distanceToLogo*mix(.39,.22,launch))*(.19+.35*breath)*(1.-cells);
   float reflection=smoothstep(.17,.29,prog)*(1.-smoothstep(.362,.509,prog));
   vec2 spec=(p-vec2(0.,-29.+34.*(prog-.29)))/vec2(67.,-62.)+.5;
   vec2 bend=spec-.5;
   spec.y+=dot(bend,bend)*.105;
   float light=texture2D(plumes,clamp(spec,0.,1.)).r;
   color+=vec3(.35,.59,.92)*light*reflection*smoothstep(4.,12.,-p.y)*(1.-value)*(.73-.55*receipt);
 }
 color=mix(color,badge.rgb,badge.a);
 if(receipt>0.){
   vec2 loc=(p+vec2(0.,28.4+motion*(1.-receipt)*6.))/vec2(60.,-22.2)+.5;
   vec4 msg=texture2D(report,loc,-.52);
   float border=max(abs(loc.x-.5),abs(loc.y-.5));
   color=mix(color,msg.rgb,msg.a*receipt*(1.-smoothstep(.496,.5,border)));
 }
 float seed=noise(id);
 vec2 d=abs(f);
 float box=1.-smoothstep(.433,.49,max(d.x,d.y));
 color*=1.-.48*cells*(1.-box);
 color+=cells*(seed-.5)*.065;
 if(prog>.535){
 float sx=f.x*3.+1.5;
 float col=floor(sx);
 vec3 leds=col<1.?vec3(1.,.025,.08):col<2.?vec3(.04,1.,.24):vec3(.09,.21,1.);
 vec2 q=abs(vec2(fract(sx)-.5,f.y));
 float emit=1.-smoothstep( .202,.316,length(max(q-vec2(.102,.157),vec2(0.))));
 vec3 diodes=leds*(.29+color*1.18)*emit+color*(.072+.17*emit);
 color=mix(color,diodes,split);
 }
 float localE=(prog-.648)*9.7-rad*1.32*length(center)/max(length(v),.0001);
 float turn=smoothstep(-.075,.084,localE+.032*(seed-.5));
 float raised=abs(cos(3.14159265*turn));
 float face=1.-smoothstep(raised*.45,raised*.5+.001,d.y);
 vec2 local=vec2(f.x,-f.y/max(.05,raised));
 float l=letter(floor(seed*64.),local+.5);
 float alpha=1.-smoothstep(.104,.332,e);
 vec3 back=mix(vec3(.017,.025,.13),mix(vec3(.21,.39,1.),vec3(1.),seed),l);
 color=mix(color,back,smoothstep(.4,.6,turn));
 color+=ring*(.19+.35*seed)*vec3(.47,.81,1.)+ring*box*.14;
 float crossing=smoothstep(.57,.685,prog);
 color=mix(color,color*vec3(.58,.95,1.08)+vec3(.008,.07,.114)*exp(-rad*5.),crossing);
 color+=ring*vec3(.11,.21,.28);
 gl_FragColor=vec4(color,alpha*mix(1.,face,4.*turn*(1.-turn)));
 }`})
}
// A damped displacement field sampled by each projected glyph.
export function flow(U){
 const n=48,field=new Float32Array(4*n*n),tex=new T.DataTexture(field,n,n,T.RGBAFormat,T.FloatType)
 U.flow={value:tex};tex.needsUpdate=true
 let moving=0
 return (dt,drag,x,y,aspect)=>{
 if(drag)moving=2
 if(moving<=0)return
 moving-=dt
 if(moving<=0){field.fill(0);tex.needsUpdate=true;return}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
 let k=(i+j*n)*4,dx=((i+.5)/n-x)*aspect,dy=(j+.5)/n-y,r=Math.sqrt(dx*dx+dy*dy)+.0001
 const force=drag?Math.max(0,.25-r)*120/r:0
 for(let a=0;a<2;a++,k++){
 field[k+2]+=dt*((a?dy:dx/aspect)*force-field[k]*86-field[k+2]*12)
 field[k]+=dt*field[k+2]
 }}
 tex.needsUpdate=true
 }
}
export function tunnel(U){
 const scene=new T.Scene()
 const flowShader=`
 uniform sampler2D flow;
 vec2 displacement(vec2 uv){
 vec2 cell=uv*48.-.5;
 vec2 st=(floor(cell)+.5)/48.;
 vec2 frac=fract(cell);
 return mix(mix(texture2D(flow,st).xy,texture2D(flow,st+vec2(1./48.,0.)).xy,frac.x),
 mix(texture2D(flow,st+vec2(0.,1./48.)).xy,texture2D(flow,st+1./48.).xy,frac.x),frac.y);
 }`
 let state=866
 const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const data=[]
 // Radius, azimuth, longitudinal distance and the head/tail of each current.
 for(let j=0;j<320;j++){
 let angle=rnd()*6.28318,z=rnd()*42,r=.95+Math.pow(rnd(),1.65)*6,step=.072+rnd()*.18,len=Math.floor(12+rnd()*55),rate=.58+2.4*rnd(),s=rnd()
 for(let i=0;i<len;i++)data.push(r,angle,z+i*step,i/len,s,rate,rnd(),step)
 }
 for(let j=0;j<5100;j++)data.push(1.05+rnd()*9,rnd()*6.283,rnd()*42,-1,rnd(),.25+rnd()*.8,rnd(),rnd()*.32+.045)
 const g=new T.BufferGeometry(),buf=new T.InterleavedBuffer(new Float32Array(data),8)
 g.setAttribute('position',new T.InterleavedBufferAttribute(buf,3,0))
 g.setAttribute('tail',new T.InterleavedBufferAttribute(buf,1,3))
 g.setAttribute('params',new T.InterleavedBufferAttribute(buf,4,4))
 scene.add(new T.Points(g,new T.ShaderMaterial({uniforms:U,transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,vertexShader:`
 uniform float prog,time,wave,motion,vision,lift;
 uniform vec2 res;
 ${flowShader}
 attribute float tail;
 attribute vec4 params;
 varying vec3 ink;
 varying float id,shine;
 void main(){
 float s=params.x;
 float travel=(prog-.65)*63.;
 float depth=mod(position.z-travel-time*params.y,42.);
 float r=position.x;
 float phi=position.y+.086*depth+.26*sin(.32*depth+s*5.+time*.1)+.06*time;
 float aspect=res.x/res.y;
 float focal=min(res.x,res.y)*.78;
 vec2 tunnel=vec2(.125*sin(depth*.37+time*.28),.11*cos(depth*.31+time*.39));
 vec2 pos=(r*vec2(cos(phi),sin(phi))+tunnel)*focal/max(.01,depth);
 // Leave an open axis through the type.
 pos+=.086*normalize(pos)*min(res.x,res.y);
 vec2 uv=pos/res+.5;
 vec2 off=displacement(uv);
 float dist=length(pos)/min(res.x,res.y);
 float waveDist=length(pos/min(res.x,res.y)+vec2(0.,lift));
 float pulse=wave<0.?0.:exp(-pow(abs(waveDist-wave*.82)*11.,2.));
 pos*=1.+.12*pulse*motion;
 gl_Position=vec4(2.*(pos/res+off),0.,1.);
 float px=focal*params.w*(tail<0.?.92:1.39)/max(depth,.01);
 gl_PointSize=clamp(px+1.,2.,.18*min(res.x,res.y));
 float fog=smoothstep(.65,1.65,depth)*(1.-smoothstep(17.,42.,depth));
 float head=tail<0.?0.:1.-smoothstep(.0,.105,tail);
 float power=tail<0.?(.085+.65*pow(s,5.)):(.135+.65*pow(1.-tail,1.7))*(.28+.9*s);
 float hot=smoothstep(.69,.99,s)*.88;
 vec3 hue=mix(vec3(.062,.155,1.),vec3(.38,.67,1.),params.z*.49+head*.45);
 hue=mix(hue,vec3(.94,.98,1.),max(hot,head*.82));
 shine=fog*(power+head*.36+pulse*.83)*smoothstep(.105,.205,dist);
 float shade=smoothstep(.021,.087,abs(uv.y-.5+lift*focal/.78/res.y))+.84*smoothstep(.19,.32,abs(uv.x-.5));
 shine*=mix(1.,.026+.35*smoothstep(.34,.83,dist),vision);
 vec2 focus=pos/min(res.x,res.y)-vec2(0.,.15);
 float reveal=smoothstep(.871,.954,prog);
 float border=length(focus/vec2(1.84,1.));
 float clear=mix(.028,.29,smoothstep(.125,.213,length(focus)))+.71*smoothstep(.205,.398,border);
 shine*=mix(mix(.055,1.,smoothstep(.087,.166,length(focus))),clear,reveal);
 hue=mix(hue,vec3(.18,.64,1.),.25+.42*vision);
 shine*=mix(.083,1.,min(1.,shade));
 shine*=1.-.76*(1.-smoothstep(.0,.14,1.-uv.y))*(1.-smoothstep(.07,.42,uv.x));
 ink=mix(hue,vec3(1.),pulse*.94)*shine;
 id=floor(fract(params.z+floor(time*(.64+params.z*1.6)+params.z*14.)*.419)*64.);
 }`,fragmentShader:glyph+`
 varying vec3 ink;varying float id,shine;
 void main(){
 float a=letter(id,gl_PointCoord);
 vec2 d=gl_PointCoord-.5;
 float haze=.105*exp(-dot(d,d)*12.);
 gl_FragColor=vec4(ink*(a+haze),1.);
 }`})))
 scene.children[0].frustumCulled=false
 scene.userData.figure=messenger(scene,U,glyph,flowShader)
 return scene
}
