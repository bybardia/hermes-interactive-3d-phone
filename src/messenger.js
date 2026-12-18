import * as T from 'three'
import {temple} from './temple'
import {mind} from './mind'

// Build a cloud of type in local 3D coordinates. The feathers have their
// own camber, quills and vanes. The figure is sampled in horizontal sections.
function sculpture(U){
 let state=739148
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const {sin,cos,PI,pow,abs,sqrt}=Math, points=[]
 let feather=0,along=0
 function dot(x,y,z,brightness,size,part){
   points.push(x,y,z,brightness,size,part,rand(),rand(),feather,along)
 }
 for(const side of [-1,1]){
   for(let layer=0;layer<3;layer++){
     const n=[15,14,10][layer]
     for(let i=0;i<n;i++){
       const v=i/(n-1),span=[1,.69,.42][layer]
       const x0=42+34*(1-v),y0=26+22*(1-v)
       const x1=110+55*(1-v),y1=60+110*(1-v)
       const x3=80+span*(390*pow(1-v,.72)+32*v)+rand()*9
       const y3=39+span*(283*pow(1-v,2.6)-196*pow(v,1.3))+7*rand()
       const x2=x3*.68+34,y2=y3*.18+174*(1-v)+21
       const len=Math.hypot(x3-x0,y3-y0)+60
       const width=(layer===0?19:14)*(1-.38*v)
       const b0=.4+.6*rand()
       feather=i*.54+layer*2.3+side*.24
       for(let j=0;j<len;j+=2.35){
         const t=j/len,h=1-t
         along=t
         const x=x0*h**3+3*x1*h*h*t+3*x2*h*t*t+x3*t**3
         const y=y0*h**3+3*y1*h*h*t+3*y2*h*t*t+y3*t**3
         const z=-30-116*sin(PI*t)+53*t+layer*22+v*53
         let dx=(x1-x0)*h*h+2*(x2-x1)*t*h+(x3-x2)*t*t
         let dy=(y1-y0)*h*h+2*(y2-y1)*t*h+(y3-y2)*t*t
         const d=Math.hypot(dx,dy)||1
         dx/=d;dy/=d
         const w=width*pow(sin(t*PI),.74)*(.55+.76*t)
         const hue=(.25+.75*t)*b0
         const trim=layer===0&&i===0
         for(let k=-w;k<=w;k+=2.22){
           let u=k/(w+.02),edge=abs(u)
           if(rand()<.065+.11*edge&&k<0) continue
           const barb=.51+.49*sin(j*.88-abs(k)*1.25)
           const light=hue*(.048+.43*barb+.56*pow(Math.max(0,u),3))+(trim&&u>.55?.77:0)
           dot(side*(x-k*dy+rand()),y+k*dx+rand(),z-8*edge,light,4.4+rand()*1.6,1)
         }
         dot(side*x,y,z+1,hue*(trim?2:1.26),4+rand()*2,1)
         if(layer===0&&t>.62&&j%4.7<2.36){
           for(let lag=1;lag<=3;lag++){
             dot(side*(x+lag*t*t*6),y-w-lag*(2+t*3),z-lag*8,
                 hue*.57*t/lag,5.3+lag,1+lag*.1)
           }
         }
         if(rand()<.39)dot(side*(x+rand()*34),y-67*rand(),z+rand()*60,hue*rand()*.65,3+rand()*6,1)
       }
     }
   }
 }

 // The profile of the head, neck and draped tunic. The top of each
 // shoulder catches the light. Deep folds stream down into the mist.
 const profile=[
  [176,3,0],[174,13,-1],[169,24,-2],[158,32,-3],[143,35,-3],
  [132,34,-2],[119,31,-1],[110,26,1],[102,20,1],[94,20,1],
  [89,26,1],[83,46,0],[78,65,0],[71,74,0],[60,77,0],[44,71,0],
  [23,61,0],[0,52,0],[-27,43,-1],[-43,43,-2],[-52,48,-2],
  [-65,44,-2],[-88,55,-4],[-110,59,-1],[-145,64,3],[-193,77,9],
  [-242,89,11],[-287,98,13],[-333,115,20]
 ]
 let idx=1
 for(let y=175;y>-333;y-=1.91){
   while(y<profile[idx][0])idx++
   const [ya,ra,xa]=profile[idx-1],[yb,rb,xb]=profile[idx]
   const t=(y-ya)/(yb-ya),r=ra+(rb-ra)*t,x0=xa+(xb-xa)*t
   for(let q=-r;q<=r;q+=1.97){
     const u=q/r,edge=abs(u),face=y>95
     const fold=sin(18*u+.7*sin(y*.036)+y*.014)+.34*sin(39*u+y*.031)
     const drape=sin(.17*y+8*u-2.6*u*u)
     const rim=pow(edge,9)*(.58+.85*Math.max(u,0))
     const top=pow(Math.max(0,(y-141)/35),2)
     const hem=Math.min(1,Math.max(0,(-y-82)/250))
     const fade=1-Math.min(1,Math.max(0,(-y-195+28*fold+24*u)/126))
     if(rand()>fade)continue
     const x=x0+q+hem*(12*sin(5*u+y*.027)+11*fold)+rand()*.7
     let light=.026+.68*rim+1.32*top
     if(!face){
       light+=.42*pow(Math.max(0,y>-56?drape:fold*.74),4)*(.35+edge)
       light+=.56*Math.exp(-Math.abs(y+54+8*u)*.47)
       light+=.77*Math.exp(-Math.abs(y-87+20*edge)*.4)
       light+=.54*Math.exp(-Math.abs(y-70+24*u+16*edge)*.23)
     }else{
       light+=.35*Math.exp(-Math.abs(y-142+9*edge)*.48)
       light+=.14*pow(Math.max(0,sin(q*.41+y*.31)),4)*Math.max(0,(y-131)/45)
     }
     dot(x,y+rand(),sqrt(1-u*u)*r*.72+23+fold*hem*9,light*(.71+.39*rand()),4.35+rand(),0)
   }
 }
 for(const s of [-1,1]){
   const joints=[[61,65,15],[71,54,18],[82,27,14],[91,-5,11],[103,-21,12],[116,-43,9],[130,-61,6],[137,-72,8],[141,-82,5]]
   function segment([x,y,r],[a,b,R]){
     const len=Math.hypot(x-a,y-b)
     for(let j=0;j<len;j+=1.66){
       const t=j/len,w=r+t*(R-r)
       for(let k=-w;k<=w;k+=1.8){
         const u=k/w
         dot(s*(x+t*(a-x)+k),y+t*(b-y)+rand(),19+w*sqrt(1-u*u),
         (.049+1.24*pow(abs(u),5)+.19*Math.max(0,u))*(.74+.41*rand()),4.25,0)
       }
     }
   }
   for(let j=1;j<joints.length;j++)segment(joints[j-1],joints[j])
   for(let i=0;i<4;i++)segment([136+3*i,-79,1.45],[138+4*i,-94+abs(i-1)*3,.45])
   segment([132,-73,1.8],[130,-84,1])
 }
 // Inclined orbits, with differential rotation and an interrupted outer arc.
 for(let j=0;j<5;j++){
   const r=[102,109,131,160,192][j],m=[.29,.29,.33,.45,.4][j]
   for(let i=0;i<r*4;i++){
     const a=i*2*PI/(r*4)
     if(j>=2&&sin(a*3+j)<-.24)continue
     const x=r*cos(a)
     dot(x,241+r*m*sin(a)+x*(j===4?.29:-.105)+rand()*2,r*sin(a),
       (.5+.5*rand())*[1.33,.62,.78,.34,.21][j],4+rand()*1.8,2)
   }
 }
 // Render a soft specular imprint from the same feather geometry.
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=768
 const c=canvas.getContext('2d')
 c.fillStyle='black';c.fillRect(0,0,768,768);c.fillStyle='white';c.globalCompositeOperation='lighter'
 for(let k=0;k<points.length;k+=10){
   const kind=points[k+5]
   if(kind<1||kind>=2)continue
   c.globalAlpha=Math.min(1,points[k+3]*.65)
   c.fillRect(384+points[k]*.768,384-points[k+1]*.768,2.5,2.5)
 }
 c.globalAlpha=.48;c.filter='blur(7px)';c.drawImage(canvas,0,0)
 const tex=new T.CanvasTexture(canvas);tex.flipY=false;U.plumes={value:tex}
 const geo=new T.BufferGeometry(),buf=new T.InterleavedBuffer(new Float32Array(points),10)
 geo.setAttribute('position',new T.InterleavedBufferAttribute(buf,3,0))
 geo.setAttribute('brush',new T.InterleavedBufferAttribute(buf,3,3))
 geo.setAttribute('dice',new T.InterleavedBufferAttribute(buf,2,6))
 geo.setAttribute('pinion',new T.InterleavedBufferAttribute(buf,2,8))
 return geo
}

const space=`
uniform float time,prog,motion,wave,vision,lift;
uniform vec2 res;
float unit(){return min(res.x,res.y);}
float mag(){return (.42+.53*smoothstep(.666,.795,prog)+.59*smoothstep(.816,.966,prog))*mix(.92,1.,smoothstep(.64,1.3,res.x/res.y));}
float height(){return (.055+.009*sin(time*1.16)*motion)*vision;}
float bell(float x){return exp(-x*x);}
`

export function messenger(scene,U,glyph,flowShader){
 temple(scene,U,space,glyph,flowShader)
 mind(scene,U,space,glyph,flowShader)
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms:U,transparent:true,depthWrite:false,depthTest:false,
   vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:space+glyph+`
   uniform sampler2D seal,plumes;
   float valueNoise(vec2 p){
     vec2 i=floor(p),f=fract(p);
     f=f*f*(3.-2.*f);
     return mix(mix(noise(i),noise(i+vec2(1,0)),f.x),mix(noise(i+vec2(0,1)),noise(i+1.),f.x),f.y);
   }
   float fog(vec2 uv){
     float sum=0.;
     mat2 rot=mat2(1.73,1.12,-1.12,1.73);
     float amp=.53;
     for(int i=0;i<4;i++){
       sum+=valueNoise(uv)*amp;
       uv=rot*uv+vec2(3.8,-.03*time);
       amp*=.5;
     }
     return sum;
   }
   void main(){
     float S=unit();
     vec2 screen=(gl_FragCoord.xy-.5*res)/S;
     vec2 p=(screen-vec2(0.,height()))/mag();
     float cell=max(4.,S*.006);
     vec2 b=gl_FragCoord.xy/cell;
     vec2 row=floor(b);
     float seed=noise(row);
     float id=floor(noise(row+floor(time*.75+seed)) *64.);
     float ink=letter(id,vec2(fract(b.x),1.-fract(b.y)));
     float sky=fog(vec2(p.x*4.4,p.y*3.4-time*.06));
     float streak=valueNoise(vec2(p.x*122.,p.y*1.1-time*.26));
     float haze=fog(vec2(p.x*3.+.09*time,p.y*14.+time*.14));
     float light=bell(p.x*5.)*(.4+.85*sky+.36*streak);
     float cloud=bell((p.y+.31+(haze-.48)*.135)*11.)*bell(p.x*1.97);
     float path=bell(p.x*4.)*bell((p.y+.37)*17.);
     float beam=bell(p.x*18.)*(.15+streak)*smoothstep(-.3,.55,p.y);
     float m=length(p-vec2(0.,.107));
     float corona=bell((m-.131)*21.);
     float arc=bell((m-.131)*295.);
     float aura=bell(m*4.1);
     float crown=bell(p.x*4.3)*bell((p.y-.27)*6.);
     float broad=light*(.065+.46*sky)+1.21*cloud*haze+.54*path;
     float shine=.37*corona+.61*arc+.35*beam+.54*aura+.37*crown;
     float dust=pow(seed,14.)*ink;
     float line=bell((p.y+.353)*410.)*bell(p.x*3.7);
     float film=.76+.17*noise(gl_FragCoord.xy)+.12*seed;
     vec3 ice=vec3(.17,.53,1.);
     vec3 mist=(broad*ice+shine*vec3(.23,.62,1.)+line*vec3(.49,.89,1.))*(film*.53+.69*ink);
     float rayX=p.x/max(.12,.84-p.y*.48);
     float rays=pow(valueNoise(vec2(rayX*50.,time*.13)),4.);
     float shaft=bell((abs(p.x)-.245)*6.)*bell((p.y-.32)*2.7);
     float halo=bell((length(vec2(p.x,(p.y-.241+.1*p.x)*3.))-.104)*32.);
     float feathers=bell((p.y-.02-.51*abs(p.x))*9.)*bell((abs(p.x)-.17)*5.);
     float rim=bell((p.y+.35)*56.)*bell(p.x*4.);
     mist+=vec3(.16,.49,.98)*(.23*halo+.31*feathers+.34*rays*shaft+.57*rim)*film;
     mist+=vec3(.51,.74,.99)*(pow(max(0.,shine-.57),2.)*.7+rim*haze*.44);
     mist+=dust*vec3(.47,.79,1.)*(.22+.4*light);
     // The staff is nestled in the inner orbit.
     vec2 signUV=(p-vec2(0.,.241+.008*sin(time*1.47)*motion))/vec2(.067,-.067)+.5;
     float sigil=texture2D(seal,clamp(signUV,0.,1.),-.35).a;
     float core=bell(length(signUV-.5)*2.25);
     mist=mix(mist,vec3(.014,.062,.19),core*.94)+sigil*vec3(.81,.97,1.);
     // Integrate shafts through a changing density of mist behind the nave.
     float scatter=0.;
     for(int k=0;k<7;k++){
       float z=.62+float(k)*.123;
       vec2 ray=vec2(p.x*z,.85+(p.y-.85)*z);
       float occlusion=valueNoise(vec2(ray.x*28./max(.14,1.18-ray.y),.065*time));
       float density=valueNoise(vec2(ray.x*12.+z*4.,ray.y*6.+time*.12));
       scatter+=pow(occlusion,3.)*density*bell((abs(ray.x)-.34)*3.9);
     }
     mist+=vec3(.042,.155,.279)*scatter*film*(.74+ink)*smoothstep(-.38,.12,p.y);
     // Mirror the light on the water, perturbing each scanline by depth.
     float water=-p.y-.353;
     float ripple=valueNoise(vec2(p.x*22.,water*106.-time*1.26));
     float shoal=valueNoise(vec2(p.x*6.-time*.27,water*247.));
     float rip=(ripple-.5)*.063+(shoal-.5)*.035;
     vec2 mirror=vec2(p.x*(1.-water*.3)+rip, .5-(-.353+water*2.3+rip));
     float reflection=texture2D(plumes,clamp(mirror+vec2(.5,0.),0.,1.)).r;
     float shimmer=(.16+.84*shoal)*smoothstep(0.,.018,water)*(1.-smoothstep(.14,.54,water));
     float pool=bell((p.x+rip)*4.)*(.24+.48*ripple)+reflection*.66;
     mist+=vec3(.21,.59,.99)*shimmer*pool*(.75+ink);
     mist*=1.-.72*bell((screen.y+lift)*27.)*bell(screen.x*3.);
     vec2 q=screen-vec2(0.,.155);
     float backlight=bell(q.x*4.2)*bell(q.y*5.2);
     vec3 deep=vec3(.046,.27,.78)*backlight*(.17+.23*sky+.32*ink+.09*streak);
     deep+=vec3(.1,.35,.96)*bell(q.x*2.2)*bell(q.y*8.5)*(.024+.25*dust);
     float surge=wave<0.?0.:bell((length(screen+vec2(0.,lift))-wave*.82)*29.);
     deep+=vec3(.18,.54,.93)*surge*(.16+.65*ink)*(.45+.55*motion);
     gl_FragColor=vec4(vec3(.0157,.0196,.102)+mix(deep,mist,vision),1.);
   }`
 }))
 sky.renderOrder=-10;sky.frustumCulled=false
 scene.add(sky)
 const angel=new T.Points(sculpture(U),new T.ShaderMaterial({
   uniforms:U,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,depthWrite:false,depthTest:false,
   vertexShader:space+flowShader+`
   attribute vec3 brush;
   attribute vec2 dice;
   attribute vec2 pinion;
   varying vec3 colorInk;
   varying float cover;
   varying float letterId;
   void main(){
     vec3 p=position*.001;
     float kind=brush.z;
     float recall=wave<0.?0.:smoothstep(.04,.27,wave)*(1.-smoothstep(.76,1.56,wave))*smoothstep(.948,.997,prog);
     bool plume=kind>=1.&&kind<2.;
     bool echo=plume&&prog>=.948;
     float opening=echo?mix(1.,smoothstep(.04,.66,wave),motion):smoothstep(.675,.773,prog);
     float disperse=smoothstep(.828,.958,prog);
     float loose=smoothstep(.015,.55,disperse-.43*dice.x+.18*abs(p.x));
     float turn=.08*sin(.79*time)*motion+.11*(prog-.79);
     if(echo)loose=.33*smoothstep(.78,1.56,wave)*dice.y*motion;
     if(plume){
       float lag=(kind-1.)*1.23;
       float beat=time*2.18-lag-pinion.y*.9;
       float flex=sin(beat)*.081+sin(beat*1.48+pinion.x)*.043;
       float reaction=wave<0.?0.:bell((wave-.4-pinion.y*.24)*5.1);
       float flap=(flex*motion-.71*(1.-opening)+.21*reaction*motion)*abs(p.x);
       p.z+=flap;
       p.y+=flap*.57+.006*sin(beat+pinion.x)*pinion.y*motion;
       p.x*=(echo?.22+.78*opening:.76+.24*opening);
       if(echo)p.y=p.y*.73+.11*(1.-opening)*pinion.y;
     }
     if(kind==2.)p.y+=.008*sin(time*1.47+position.x*.006)*motion;
     p.xz=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*p.xz;
     float theta=loose*(1.5+2.*dice.y);
     p.xy=mat2(cos(theta),sin(theta),-sin(theta),cos(theta))*p.xy;
     p.xy+=loose*(.35+1.38*dice.y)*normalize(p.xy+vec2(.003,.001));
     p.z+=loose*.74;
     float scale=(echo?.87:mag())/(1.-p.z*.54);
     vec2 pos=p.xy*scale+vec2(0.,echo?.119:height());
     vec2 uv=pos*unit()/res+.5;
     float pulse=wave<0.?0.:bell((length(pos+vec2(0.,lift))-wave*.82)*11.);
     gl_Position=vec4((uv+displacement(uv))*2.-1.,0.,1.);
     gl_PointSize=clamp(brush.y*scale*.001*unit()*(1.+loose*3.),2.,50.);
     float brightness=brush.x*(.86+.19*sin(time*2.3+dice.x*23.));
     float twinkle=.84+.16*sin(time*2.7+dice.y*32.);
     vec3 hue=mix(vec3(.065,.33,1.),vec3(.75,.966,1.),smoothstep(.09,.86,brightness));
     float energy=(echo?recall:vision)*twinkle*(1.-.78*loose)*(.75+.25*smoothstep(.0,.14,abs(pos.y+lift)));
     if(echo)energy*=smoothstep(.117,.211,abs(pos.x))*smoothstep(.019,.086,pos.y);
     if(plume)energy*=1.+.38*bell((pinion.y-fract(time*.46-pinion.x*.02))*7.);
     float hem=kind==0.?1.-smoothstep(-321.,-185.,position.y):0.;
     colorInk=(hue*brightness+vec3(.63,.89,1.)*.54*pulse+vec3(.13,.44,1.)*(.27*hem+.18*loose)*dice.x)*energy;
     cover=kind==0.?vision*(1.-smoothstep(0.,.105,loose))*(1.-hem)*.78:0.;
     letterId=floor(64.*fract(dice.y+floor(time*1.33+dice.x)*.137));
   }`,fragmentShader:glyph+`
   varying float letterId;
   varying vec3 colorInk;
   varying float cover;
   void main(){
     float mark=letter(letterId,gl_PointCoord);
     vec2 d=gl_PointCoord-.5;
     float shadow=cover*exp(-dot(d,d)*6.);
     gl_FragColor=vec4((mark*1.85+.22*exp(-dot(d,d)*11.))*colorInk+shadow*vec3(.012,.032,.104),shadow);
   }`
 }))
 angel.frustumCulled=false;angel.renderOrder=3;scene.add(angel)
 return angel
}
