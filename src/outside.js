import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import meshData from './mesh.json'
const vertex=`
varying vec3 P,N;
varying vec2 V;
void main(){
 P=(modelMatrix*vec4(position,1.)).xyz;
 N=mat3(modelMatrix)*normal;
 V=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const common=`
uniform float prog,time,dotSize,stir;
uniform vec2 res,mouse;
varying vec2 V;
varying vec3 P,N;
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 a){vec3 p=fract(a.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
// Nested Bayer lattices. Old centers survive at each octave. Only the new
// diagonal and axial sites open up as the projected footprint increases.
vec3 ink(vec2 p,vec3 c,float strength){
 vec2 delta=(gl_FragCoord.xy-mouse*res)/min(res.x,res.y);
 float wake=stir*exp(-dot(delta,delta)*48.);
 vec2 dx=dFdx(p),dy=dFdy(p);
 float unit=max(.000001,sqrt(abs(dx.x*dy.y-dx.y*dy.x)));
 float lod=log2(unit*dotSize);
 float f=ceil(lod)-lod;
 float period=exp2(ceil(lod));
 vec2 q=p/period;
 vec2 v=fract(q+.5)-.5;
 vec2 a=abs(v);
 float l=sat(dot(c,vec3(.26,.61,.13)));
 float t=smoothstep(0.,.5,f),u=smoothstep(.5,1.,f);
 
 float r=(.27+.115*sin(l*3.14159)+.105*wake*sin(65.*length(delta)-time*4.))*inversesqrt(1.+t+2.*u);
 float d=min(length(a)-r,min(length(.5-a)-r*sqrt(t),length(vec2(.5-max(a.x,a.y),min(a.x,a.y)))-r*sqrt(u)));
 float aa=.45*unit/period;
 float spot=1.-smoothstep(-aa,aa,d);
 float area=3.14159*r*r*(1.+t+2.*u);
 // Warm glints on stirred sites. Their lattice coordinates stay fixed.
 if(wake>.005){
 vec2 site=floor(q*2.+.5);
 float light=hash(site);
 float dust=smoothstep(.76,1.,light)*(.5+.5*sin(time*4.+light*49.+length(delta)*62.));
 c+=vec3(1.,.82,.45)*spot*dust*wake*1.75;
 }
 return clamp(c+strength*(area-spot)*(vec3(.74)+c*.45)+wake*vec3(.13,.102,.062),0.,1.);
}`
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
function decal(c){const t=new T.CanvasTexture(c.canvas);t.wrapS=t.wrapT=T.RepeatWrapping;return t}
function add(scene,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o}
function skin(){
 const [raw,ids]=meshData.map(s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))), dv=new DataView(raw.buffer)
 const p=new Float32Array(raw.length/3),n=new Float32Array(p.length)
 for(let i=0;i<p.length;i++){const j=Math.floor(i/3)*9,k=i%3;p[i]=dv.getInt16(j+2*k,true)/128;n[i]=dv.getInt8(j+6+k)/127}
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setIndex(new T.BufferAttribute(new Uint16Array(ids.buffer),1));return g
}
function round(w,h,r){
 const shape=new T.Shape(),a=w/2,b=h/2
 for(let i=0;i<4;i++)shape.absarc((i===0||i===3?1:-1)*(a-r),(i<2?1:-1)*(b-r),r,i*Math.PI/2,(i+1)*Math.PI/2)
 shape.closePath();return new T.ShapeGeometry(shape,14)
}
export function object(U,surface){
 const scene=new T.Scene()
 function mat(kind){
 return new T.ShaderMaterial({uniforms:U,vertexShader:vertex,fragmentShader:common+`
 void main(){
 vec3 n=normalize(N);
 vec3 eye=normalize(cameraPosition-P);
 vec3 sun=normalize(vec3(-.75,1.,-.21));
 float side=dot(n,sun);
 float rim=pow(1.-sat(dot(n,eye)),2.);
 float day=1.-smoothstep(.03,.435,prog);
 float dist=max(abs(P.x)-34.,abs(P.y)-73.);
 float glow=exp(-.057*max(0.,dist))*smoothstep(-8.,10.,P.z);
 vec3 c;
 #if ${kind}==0
 float occlusion=smoothstep(-3.,16.,dist);
 float light=sat(.53+.46*side+.06*n.z-.32*(1.-occlusion));
 // soft shadow of the glass and joint folds
 light-=.13*smoothstep(29.,43.,P.x)*(1.-smoothstep(-9.,6.,P.z));
 float y=P.y-.23*(P.x+43.)+.035*pow(abs(P.x+43.),2.);
 float fold=exp(-abs(y-.4)*1.9)*smoothstep(5.,13.,P.z)*(1.-smoothstep(-43.,-37.,P.x));
 float palm=smoothstep(-56.,-46.,P.x)*(1.-smoothstep(-42.,-32.,P.x));
 fold+=palm*exp(-abs(P.y+43.+.52*(P.x+51.))*.9);
 fold+=exp(-abs(P.y+94.-.54*(P.x+35.))*.91)*smoothstep(23.,30.,P.z);
 light-=.10*fold;
 vec3 shade=mix(vec3(.245,.106,.095),vec3(.77,.365,.205),smoothstep(.0,.61,light));
 c=mix(shade,vec3(1.,.788,.51),smoothstep(.52,.93,light));
 c=mix(c,vec3(1.,.966,.78),smoothstep(.85,1.08,light+rim*.23));
 c+=vec3(.29,.148,.062)*rim+vec3(.05,.028,.015)*max(0.,n.z);
 // curved thumbnail set into the pad
 vec2 v=P.xy-vec2(-42.4,10.9);
 v=mat2(.963,-.27,.27,.963)*v;
 vec2 b=abs(v)-vec2(2.05,3.15);
 float nail=length(max(b,0.))+min(max(b.x,b.y),0.)-3.1;
 float face=smoothstep(10.,12.,P.z);
 c*=1.-.18*face*exp(-abs(nail)*2.);
 c=mix(c,c*vec3(.85,.81,.82)+vec3(.19,.19,.17)+.13*smoothstep(4.4,5.,v.y)+.12*exp(-abs(v.x+2.5)*1.55),face*(1.-smoothstep(-.45,.18,nail)));
 vec3 spill=vec3(.135,.227,1.)*glow*sat(.59+.54*dot(n,normalize(vec3(-P.x,-.28*P.y,13.))));
 c=mix(c*vec3(.24,.19,.29)+vec3(.016,.009,.06)+spill,c,day);
 float contrast=mix(.285,.21,day);
 #else
 float h=dot(n,normalize(vec3(-.56,.72,.41)));
 c=vec3(.1,.085,.075)+vec3(.28,.247,.2)*sat(h)+vec3(.84,.73,.54)*pow(sat(h),14.)+rim*.23;
 c+=.23*smoothstep(.7,.95,sin(.098*P.y+.042*P.x))*abs(n.x);
 #if ${kind}==2
 c=vec3(.029,.024,.025)+vec3(.051,.041,.034)*smoothstep(.0,80.,P.y-P.x*.53);
 #endif
 c=mix(c*.18+vec3(.014,.021,.14)*(n.z+.2),c,day);
 float contrast=.075;
 #endif
 gl_FragColor=vec4(ink(mat2(.935,.355,-.355,.935)*(P.xy+P.z*vec2(.036,.018)),c,contrast),1.);
 }`})
 }
 add(scene,skin(),mat(0))
 const metal=mat(1),glass=mat(2)
 const shell=new T.ExtrudeGeometry(round(69,147,10).parameters.shapes,{depth:5.5,bevelThickness:1.5,bevelSize:1.5,bevelSegments:6,curveSegments:14})
 add(scene,shell,metal,0,0,-7.5)
 add(scene,round(70.2,148.2,10.8),glass,0,0,-.36)
 for(const [x,y,h] of [[-36,40,7],[-36,24,11],[-36,9,11],[36,25,19]])add(scene,new RoundedBoxGeometry(1.42,h,3.2,3,.68),metal,x,y,-4.4)
 const screen=add(scene,round(66.7,144.7,9.5),surface)
 screen.renderOrder=10
 add(scene,round(16,4.7,2.35),glass,0,66.9,.08)
 add(scene,round(2.3,2.3,1.15),metal,5.2,66.9,.11)
 return scene
}
export function street(U,renderer){
 const street=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.05,30)
 let seed=89272
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const c=canvas(1024,1024)
 c.fillStyle='#fff';c.fillRect(0,0,1024,1024)
 function branch(x,y,l,a,n){
 const endX=x+Math.cos(a)*l,endY=y+Math.sin(a)*l
 c.strokeStyle='#544c39';c.lineCap='round';c.lineWidth=l*.085;c.beginPath();c.moveTo(x,y);c.lineTo(endX,endY);c.stroke()
 if(n>0){for(let j=-1;j<=1;j++)branch(endX,endY,l*(.57+random()*.3),a+j*.7+random()*.55-.28,n-1)}
 else for(let j=0;j<26;j++){
 c.fillStyle='rgba(48,43,24,'+(.3+random()*.58)+')';c.beginPath();c.ellipse(endX+random()*86-43,endY+random()*78-39,4+random()*11,3+random()*4,random()*4,0,Math.PI*2);c.fill()}
 }
 branch(1030,300,204,2.7,4);branch(250,-10,120,1.13,4);branch(-15,890,145,-.49,3);branch(996,940,128,-2.4,3)
 U.shadowMapArt={value:decal(c)}
 const shader=new T.ShaderMaterial({uniforms:U,vertexColors:true,vertexShader:vertex.replace('void main(){','varying vec3 C;void main(){C=color;'),fragmentShader:`
 varying vec3 C,P,N; uniform sampler2D shadowMapArt;
 void main(){
 vec3 n=normalize(N);
 vec2 coord=(P.xz+P.y*vec2(-.87,-.55))*.235+vec2(.16,.85);
 float leaf=texture2D(shadowMapArt,coord,1.9).r;
 float sun=smoothstep(-1.,-.88,P.x-.24*P.z-.54*P.y-.44);
 sun*=1.-.65*smoothstep(.51,.76,P.x+.29*P.y);
 sun*=.85+.15*max(n.y,0.);
 float f=sun*(.18+.82*leaf);
 vec3 shade=C*vec3(.7,.674,.66)+vec3(.05,.037,.07);
 vec3 bright=C*vec3(1.14,1.09,1.04);
 gl_FragColor=vec4(mix(shade,bright,f),1.);
 }`})
 const solids=[]
 function block(x,y,z,w,h,d,r,g,b){
 const geo=new T.BoxGeometry(w,h,d);geo.translate(x,y,z)
 const pos=geo.getAttribute('position'),norm=geo.getAttribute('normal')
 for(let j=0;j<geo.index.count;j++){
 let k=geo.index.array[j],l=norm.getY(k)===1?1.05:norm.getZ(k)===1?.78:.93
 solids.push(pos.getX(k),pos.getY(k),pos.getZ(k),norm.getX(k),norm.getY(k),norm.getZ(k),r*l,g*l,b*l)
 }
 }
 block(0,-.072,-4,13,.1,11,.64,.49,.33)
 for(let z=0;z<20;z++)for(let x=-5;x<6;x++){
 let t=random()*.048
 block(x*.762+(z%2)*.381,-.038,-.52*z,.756,.075,.515,.97-t,.855-t,.658-t)
 }
 block(-1.62,1.25,-4.5,1.65,3.5,10,.98,.756,.555)
 block(-.811,.132,-4.5,.14,.264,10,.8,.58,.412)
 for(let i=0;i<6;i++){
 block(-.75,1,-1.55-i*1.87,.1,2.45,.85,.99,.875,.66)
 block(-.752,1.05,-1.55-i*1.87,.165,2.48,.065,.96,.82,.61)
 block(-.77,1.04,-1.05-i*1.87,.23,2.57,.14,1,.827,.62)
 }
 block(1.79,.245,-4.5,2,.49,10,.83,.61,.399)
 block(1.8,.5,-4.5,2.13,.092,10,1,.88,.64)
 for(let j=0;j<8;j++)block(0,j*.13,-5.6-j*.4,4,.22,.397,.9,.815,.629)
 block(0,2,-8.45,18,6,.5,1,.84,.66)
 const data=new T.InterleavedBuffer(new Float32Array(solids),9),geo=new T.BufferGeometry()
 for(const [k,i] of [['position',0],['normal',3],['color',6]])geo.setAttribute(k,new T.InterleavedBufferAttribute(data,3,i))
 add(street,geo,shader)
 const points=[],colors=[]
 function bush(x,y,z,w,h,d,n){
 const c=random()
 for(let j=0;j<n;j++){
 const a=random()*6.283,t=2*random()-1,b=Math.sqrt(1-t*t),q=.33+.67*random()
 const X=b*Math.sin(a)*q,Y=t*q,Z=b*Math.cos(a)*q
 points.push(x+w*X,y+h*Y,z+d*Z)
 const l=Math.min(1,Math.max(0,.32+.35*Y-.32*X+.4*(random()-.5)+.23*c))
 const sun=random()>.95&&l>.48?1:0
 colors.push(.105+.61*l*l+sun*.6,.141+.628*l+sun*.35,.055+.26*l+sun*.49)
 }}
 for(let i=0;i<215;i++)bush(.67+random()*.61,.61+random()*1.39,-.85-random()*6,.23+random()*.25,.35,.43,180)
 for(let i=0;i<28;i++)bush(.51+random()*.35,.63+random()*.74,-2.62-random()*2.39,.25+random()*.24,.38,.42,210)
 for(let i=0;i<20;i++)bush(-.69+random()*.43,1.5+random()*.92,-3-random()*4,.4,.37,.53,90)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 street.add(new T.Points(g,new T.ShaderMaterial({uniforms:U,vertexColors:true,vertexShader:`
 varying vec3 C;uniform vec2 bufferSize;
 void main(){C=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 gl_PointSize=bufferSize.y*(.029+.038*color.g)/gl_Position.w;}`,fragmentShader:`
 varying vec3 C;void main(){vec2 d=gl_PointCoord-.5;if(dot(d,d)>.25)discard;gl_FragColor=vec4(C,1.);}`})))
 const rt=new T.WebGLRenderTarget(1,1),mid=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 rt.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
 Object.assign(U,{bufferSize:{value:new T.Vector2()},streetTex:{value:rt.texture},blurTex:{value:mid.texture},zmap:{value:rt.depthTexture},ref:{value:new T.Matrix4()}})
 const plane=new T.PlaneGeometry(2,2),flat=new T.Camera()
 function pass(f){const scene=new T.Scene();add(scene,plane,new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:'varying vec2 V;void main(){V=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:common+`
 uniform vec2 bufferSize;
 uniform sampler2D streetTex,blurTex,zmap;
 uniform float dawn;
 uniform mat4 ref;
 vec3 blur(sampler2D tex,vec2 v){
 return texture2D(tex,V).rgb*.19648255+
 .29690696*(texture2D(tex,V+v*1.41176).rgb+texture2D(tex,V-v*1.41176).rgb)+
 .0944704*(texture2D(tex,V+v*3.29412).rgb+texture2D(tex,V-v*3.29412).rgb)+
 .01038136*(texture2D(tex,V+v*5.17647).rgb+texture2D(tex,V-v*5.17647).rgb);}
 void main(){`+f+'}'}));return scene}
 const blur=pass('gl_FragColor=vec4(blur(streetTex,vec2(1./bufferSize.x,0.)),1.);')
 const final=pass(`
 vec3 c=blur(blurTex,vec2(0.,1./bufferSize.y));
 vec4 anchor=ref*vec4(V*2.-1.,texture2D(zmap,V).r*2.-1.,1.);
 vec2 p=anchor.xy/anchor.w*vec2(res.x/res.y,1.)*300.;
 float day=1.-smoothstep(.035,.415,prog);
 c+=vec3(.093,.072,.043)*(V.y+.08);
 c*=1.0-.19*dot(V-.5,V-.5);
 c=mix(c*vec3(.114,.088,.145)+vec3(.033,.013,.059),c,day);
 c+=dawn*vec3(.29,.235,.14)*(.52+smoothstep(.15,.97,V.y-.22*V.x))*(1.-.65*smoothstep(.40,.91,c.g));
 gl_FragColor=vec4(ink(mat2(.901,.434,-.434,.901)*p,c,.155+.07*(1.-day)),1.);`)
 return (x,y,dist)=>{
 let a=U.res.value.x/U.res.value.y,h=Math.round(Math.min(440,U.res.value.y*.45)),w=Math.round(h*a)
 rt.setSize(w,h);mid.setSize(w,h);U.bufferSize.value.set(w,h)
 camera.aspect=a;camera.updateProjectionMatrix()
 camera.position.set(0,1.38,0);camera.rotation.set(-.555,.042,-.026,'YXZ');camera.updateMatrixWorld()
 const M=U.ref.value.copy(camera.projectionMatrix).multiply(camera.matrixWorldInverse)
 camera.position.x+=x*.002;camera.position.y+=y*.001
 camera.translateZ(dist*.001-.32);camera.rotateY(.002*x);camera.rotateX(.002*y);camera.updateMatrixWorld()
 M.multiply(camera.matrixWorld).multiply(camera.projectionMatrixInverse)
 renderer.setRenderTarget(rt);renderer.clear();renderer.render(street,camera)
 renderer.setRenderTarget(mid);renderer.render(blur,flat)
 renderer.setRenderTarget(null);renderer.render(final,flat)
 }
}
