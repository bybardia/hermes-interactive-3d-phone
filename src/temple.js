import * as T from 'three'

// Twin colonnades sampled in perspective. The stepped bases, fluting and
// capitals use the same live alphabet and displacement field as the tunnel.
function colonnade(){
 const a=[]
 let seed=6508
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let j=0;j<6;j++)for(const s of [-1,1]){
   const z=1.68+j*1.24,x=2.25*s
   const point=(dx,y,dz,l,size=1)=>a.push(x+dx,y,z+dz,l,size,rand())
   for(let k=0;k<32;k++){
     const u=k/31,t=(u-.5)*Math.PI,r=.225
     const l=(.13+.67*(1-u)**2+.28*Math.sin(u*29)**6)*(.58+.48*rand())
     for(let i=0;i<167;i++){
       const y=-1.42+i*.025
       const rad=r*(1-.095*i/167+.065*Math.sin(Math.PI*i/167))
       if(rand()<.13)continue
       point(s*Math.sin(t)*rad,y,-Math.cos(t)*rad,l,.94)
     }
   }
   for(const [y,w] of [[-1.68,.365],[-1.635,.36],[-1.59,.315],[-1.52,.294],[-1.46,.26],[2.72,.213],[2.78,.244],[2.86,.28],[2.89,.331],[2.99,.35],[3.03,.38]]){
     for(let i=0;i<28;i++){
       let d=(i/27*2-1)*w
       point(d,y,-w,.44+rand()*.22)
       point(-s*w,y,d,.58+rand()*.27)
     }
   }
   for(let k=0;k<82;k++){
     const d=k*.015
     for(let l=0;l<3;l++){
       point(-s*(.32+l*.057),3.03+l*.06,d,.48)
       point(-s*(.44+l*.05),-1.68-l*.036,d,.54)
     }
   }
   for(let k=0;k<78;k++){
     const theta=(k/77)*Math.PI*.5
     for(let m=0;m<3;m++){
       const r=2.26-m*.072
       point(s*(r*Math.cos(theta)-2.25),3.11+r*Math.sin(theta),0,.59-.1*m)
     }
   }
 }
 const geo=new T.BufferGeometry(),buf=new T.InterleavedBuffer(new Float32Array(a),6)
 geo.setAttribute('position',new T.InterleavedBufferAttribute(buf,3,0))
 geo.setAttribute('attr',new T.InterleavedBufferAttribute(buf,3,3))
 return geo
}

export function temple(scene,U,space,glyph,flowShader){
 const arcade=new T.Points(colonnade(),new T.ShaderMaterial({
   uniforms:U,transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:space+flowShader+`
   attribute vec3 attr;
   varying float id;
   varying vec3 tint;
   void main(){
     float z=position.z-(prog-.77)*17.;
     float k=.79/max(.35,z);
     float h=position.y+height()*.47;
     float stretch=mix(.79,1.1,smoothstep(.58,1.52,res.x/res.y));
     vec2 pos=vec2(position.x*stretch,h)*k;
     vec2 uv=.5+pos*unit()/res;
     float drop=fract(attr.z*.036+position.x*32.+position.z*.73+time*.20+h*.21);
     float intensity=attr.x*(.54+.68*attr.z)*(1.+1.46*pow(drop,10.));
     float fog=smoothstep(.4,1.88,z)*(1.-smoothstep(4.3,8.45,z));
     float border=smoothstep(.15,.44,abs(pos.x));
     float pulse=wave<0.?0.:bell((length(pos+vec2(0.,lift))-wave*.82)*10.);
     float energy=vision*intensity*fog*border*(.64+.55*bell(h+1.45)+pulse);
     energy*=1.-.72*bell((pos.y+lift)*22.)*bell(pos.x*3.);
     energy*=1.-.85*(1.-smoothstep(.04,.18,1.-uv.y))*(1.-smoothstep(.11,.45,uv.x));
     tint=mix(vec3(.071,.34,.97),vec3(.46,.86,1.),smoothstep(.6,1.3,intensity))*energy;
     gl_Position=vec4((uv+displacement(uv))*2.-1.,0.,1.);
     gl_PointSize=clamp(k*.042*unit()*attr.y,1.6,23.);
     id=floor(64.*fract(attr.z+floor(time*.84+position.x*13.+h*.36)*.387));
   }`,fragmentShader:glyph+`
   varying float id; varying vec3 tint;
   void main(){
     vec2 d=gl_PointCoord-.5;
     float mark=letter(id,gl_PointCoord);
     gl_FragColor=vec4(tint*(mark+.136*exp(-10.*dot(d,d))),1.);
   }`
 }))
 arcade.frustumCulled=false;arcade.renderOrder=-4;scene.add(arcade)

 // Short pieces of illustrative pseudocode travelling on separate planes.
 const lines=['memory.recall()','skills.create()','agent.spawn()','cron.schedule()','session.resume()']
 const atlas=document.createElement('canvas')
 atlas.width=1024;atlas.height=640
 const c=atlas.getContext('2d')
 c.textAlign='center';c.textBaseline='middle';c.font='bold 93px Consolas,monospace'
 c.fillStyle='white';c.shadowColor='#1a87ff';c.shadowBlur=10
 lines.forEach((s,i)=>c.fillText(s,512,128*i+64))
 const map=new T.CanvasTexture(atlas);map.flipY=false;U.words={value:map}
 const geo=new T.PlaneGeometry(1,1,32,3)
 for(let i=0;i<lines.length;i++){
   const pane=new T.Mesh(geo,new T.ShaderMaterial({
     uniforms:{...U,index:{value:i}},transparent:true,depthTest:false,depthWrite:false,
     vertexShader:space+flowShader+`
     uniform float index;
     varying vec2 st; varying float power;
     void main(){
       float i=index;
       float seed=i*.703;
       float wide=smoothstep(.86,1.5,res.x/res.y);
       float side=mod(i,2.)<1.?-1.:1.;
       float pass=clamp((prog-(.65+i*.056))/.149,0.,1.);
       float z=1.35-.7*pass+.048*sin(time*.71+seed*5.);
       float top=i==1.||i==3.?1.:-1.;
       float y=top*mix(.53,.272,wide)+.034*sin(time*.77+i*4.);
       if(i==4.){side=1.;y=-mix(.50,.255,wide);}
       if(i==2.)y=-mix(.584,.177,wide);
       if(i==0.)y=mix(.41,-.19,wide);
       float mx=min(.535,.5*res.x/unit()-.215);
       vec2 anchor=vec2(side*mix(.218,mx,wide),y);
       if(i==4.)z=max(.905,z);
       float scale=mix(.302,.31,wide);
       vec2 p=anchor+position.xy*vec2(scale,scale*.125);
       p.y+=side*position.x*.018;
       p/=z+side*position.x*.063;
       float limit=.5*res.x/unit()-.072;
       p.x-=side*max(0.,(abs(anchor.x)+scale*.51)/z-limit);
       float constrain=.5*res.y/unit()-.098;
       p.y-=sign(y)*max(0.,(abs(y)+.04)/z-constrain);
       vec2 uvScreen=p*unit()/res+.5;
       gl_Position=vec4(2.*(uvScreen+displacement(uvScreen))-1.,0.,1.);
       st=vec2(uv.x,(1.-uv.y+i)*.2);
       float fade=smoothstep(.01,.33,pass)*(1.-smoothstep(.68,1.,pass));
       if(i==4.)fade=mix(fade,.72,smoothstep(.5,.92,pass));
       float read=smoothstep(.046,.106,abs(clamp(y/z,-constrain,constrain)+lift))+.9*smoothstep(.32,.49,abs(anchor.x)/z);
       power=fade*(.78+.12*cos(i+time*1.91))*(1.-smoothstep(.0,.82,wave))*min(1.,read);
     }`,fragmentShader:`
     uniform sampler2D words;
     varying vec2 st; varying float power;
     void main(){
       float a=texture2D(words,st,-.4).a;
       gl_FragColor=vec4(vec3(.51,.816,1.),a*power);
     }`
   }))
   pane.renderOrder=4;pane.frustumCulled=false;scene.add(pane)
 }
}
