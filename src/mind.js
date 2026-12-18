import * as T from 'three'

// Separate the connected paper around the hair from the whites of the eyes.
// RGB stores the lit areas, silhouette and contour for each glyph to sample.
export function portraitMap(image){
 const n=200,c=document.createElement('canvas')
 c.width=c.height=n
 const ctx=c.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(image,0,0,n,n)
 const rgba=ctx.getImageData(0,0,n,n).data
 const air=new Uint8Array(n*n),queue=[]
 const add=i=>{
   if(!air[i]&&rgba[4*i]>158){air[i]=1;queue.push(i)}
 }
 for(let i=0;i<n;i++){add(i);add(n*(n-1)+i);add(n*i);add(n*i+n-1)}
 for(let k=0;k<queue.length;k++){
   const i=queue[k]
   if(i%n)add(i-1)
   if(i%n<n-1)add(i+1)
   if(i>=n)add(i-n)
   if(i<n*(n-1))add(i+n)
 }
 const map=new Uint8Array(n*n*4)
 for(let i=0;i<n*n;i++){
   const x=i%n,y=Math.floor(i/n)
   if(air[i]||x<2||x>=n-2)continue
   let edge=0
   for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){
     if(air[i+j*n+k])edge=Math.max(edge,1-Math.hypot(k,j)/4.5)
   }
   map[4*i]=rgba[4*i];map[4*i+1]=255
   map[4*i+2]=255*edge;map[4*i+3]=255
 }
 const tex=new T.DataTexture(map,n,n)
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter
 tex.needsUpdate=true
 return tex
}

export function mind(scene,U,space,glyph,flow){
 let state=57328
 const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 const additive={uniforms:U,depthTest:false,depthWrite:false,transparent:true,blending:T.AdditiveBlending}
 const common=space+flow+`
 float wide(){return smoothstep(.75,1.78,res.x/res.y);}
 float span(){return mix(.46,.369,smoothstep(.68,1.05,res.x/res.y));}
 float rise(){return .16+motion*.003*sin(time*1.64);}
 float showMind(){return smoothstep(.877,.957,prog);}
 float firing(float stage){
   return wave<0.?0.:bell((wave-.065-stage*.58)*10.);
 }
 `
 function add(geometry,material,order){
   const cloud=new T.Points(geometry,new T.ShaderMaterial({...additive,...material}))
   cloud.renderOrder=order;cloud.frustumCulled=false;scene.add(cloud)
 }
 // Heading out of the nave, streams of letters settle into the portrait.
 const face=[],cols=55,rows=46
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   face.push((i+.5)/cols,(j+.5)/rows,rand())
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(face,3))
 add(geo,{
   vertexShader:common+`
   uniform sampler2D portrait;
   varying vec2 sampleAt;
   varying vec4 lighting;
   varying float id;
   void main(){
     vec2 texel=position.xy;
     float s=position.z;
     vec3 data=textureLod(portrait,texel,1.46).rgb;
     float fill=data.g;
     float paper=smoothstep(.082,.92,data.r);
     sampleAt=texel;
     vec2 local=vec2(texel.x-.5,.5-texel.y);
     float enter=showMind();
     float assemble=smoothstep(.0,.64,enter-.34*s);
     float z=.086*bell(length(local)*2.)+.009*paper+.004*s;
     local.x+=motion*.095*sin(time*.59)*(z-.055);
     float t=motion*(1.-assemble);
     local+=t*vec2((s-.5)*1.64+local.y,.61*sin(s*75.)-local.x);
     vec2 pos=local*span()*(.74+.26*enter)+vec2(0.,rise());
     vec2 uv=pos*unit()/res+.5;
     gl_Position=vec4((uv+displacement(uv))*2.-1.,0.,1.);
     gl_PointSize=max(2.,unit()*span()*.028);
     float signal=firing(.91+.27*local.y-.1*local.x);
     float trace=bell((texel.y-fract(time*.18)*1.6+.3)*15.);
     float glimmer=.9+.1*cos(s*74.+time*2.8);
     lighting=vec4(glimmer*enter,s*s,trace*motion,signal);
     id=floor(fract(s*19.+floor(time*(.85+s)+s*16.)*.193)*64.);
     if(fill<.005||enter==0.)gl_Position.x=4.;
   }`,fragmentShader:glyph+`
   uniform sampler2D portrait;
   varying vec2 sampleAt;
   varying vec4 lighting;
   varying float id;
   void main(){
     vec2 p=gl_PointCoord-.5;
     // Sample across the strokes of a glyph, so even thin eyelashes can
     // interrupt a bright letter without flattening the moving point cloud.
     vec3 tone=textureLod(portrait,sampleAt+p*.028,.19).rgb;
     float paper=smoothstep(.21,.86,tone.r);
     float edge=smoothstep(.02,.79,tone.b);
     float eye=1.-smoothstep(.08,.162,distance(sampleAt,vec2(.323,.483)));
     vec3 hair=mix(vec3(.013,.058,.19),vec3(.072,.29,.73),lighting.y)*(1.-.96*eye);
     vec3 tint=mix(hair,vec3(.94,1.29,1.55),paper)+vec3(.22,.79,1.5)*edge;
     tint+=vec3(.12,.38,.69)*(lighting.z*.42+lighting.w*.58)*(1.-eye);
     tint*=lighting.x*(1.+lighting.w*.43)*tone.g;
     float a=letter(id,p*vec2(.83,1.02)+.5);
     gl_FragColor=vec4(tint*(a*1.66+.17*exp(-dot(p,p)*10.)),1.);
   }`
 },5)

 // Two banks of neurons. Each input fans out to several units in the next
 // layer. Each synapse and its endpoints share the same projected motion.
 const nodes=[],links=[]
 for(const side of [-1,1]){
   let previous=[]
   const counts=[5,7,6,4,3]
   for(let k=0;k<counts.length;k++){
     const layer=[],count=counts[k]
     for(let j=0;j<count;j++){
       const h=j/(count-1)-.5
       const node=[side*Math.max(.002,1-k/4+.026*(rand()-.5)),h*[.268,.351,.288,.221,.14][k]+.012*(rand()-.5),rand()-.5,k/4,rand()]
       nodes.push(...node);layer.push(node)
       previous.forEach((from,i)=>{
         const d=Math.abs(h-(i/(previous.length-1)-.5))
         if(d>.53||(d>.28&&rand()<.42))return
         const seed=rand()
         links.push(...from,seed,...node,seed)
       })
     }
     previous=layer
   }
 }
 function netGeometry(data,stride){
   const g=new T.BufferGeometry(),buf=new T.InterleavedBuffer(new Float32Array(data),stride)
   g.setAttribute('position',new T.InterleavedBufferAttribute(buf,3,0))
   g.setAttribute('polar',new T.InterleavedBufferAttribute(buf,2,3))
   if(stride===6)g.setAttribute('pathSeed',new T.InterleavedBufferAttribute(buf,1,5))
   return g
 }
 const neuron=common+`
 attribute vec2 polar;
 varying float phase;
 varying float intensity;
 varying float fade;
 void projectNode(){
   float k=polar.x,seed=polar.y;
   float side=position.x<0.?-1.:1.;
   float width=mix(.39,.638,wide());
   float x=mix(span()*.386,width,abs(position.x));
   vec2 local=vec2(x*side,position.y);
   local.y+=.007*motion*sin(seed*28.+time*.91);
   local.x+=.0045*motion*cos(seed*22.+time*.61);
   float z=position.z*.132;
   local*=1./(1.-z);
   float open=smoothstep(.883,.968,prog);
   local*=.67+open*.33;
   vec2 pos=local+vec2(0.,rise());
   vec2 uv=pos*unit()/res+.5;
   gl_Position=vec4((uv+displacement(uv))*2.-1.,0.,1.);
   phase=k;
   intensity=.67+seed*.33+z;
   fade=open*smoothstep(.0,.1,abs(pos.y+lift)+.11*abs(pos.x));
   fade*=1.-.56*smoothstep(.374,.433,abs(uv.x-.5))*step(.5,uv.x);
   gl_PointSize=clamp(unit()*(.021+.01*seed),8.,58.);
 }`
 const charge=space+`
 varying float phase;
 varying float intensity;
 varying float fade;
 float signal(){
   float firing=wave<0.?0.:bell((wave-.065-phase*.58)*12.);
   float pulse=fract(time*.335+.96)*1.58-.29;
   return firing+.57*bell((phase-pulse)*14.)*motion;
 }`
 const lines=new T.LineSegments(netGeometry(links,6),new T.ShaderMaterial({...additive,
   vertexShader:neuron+`
   attribute float pathSeed;
   varying float strength;
   void main(){projectNode();strength=pathSeed;}`,
   fragmentShader:charge+`
   varying float strength;
   void main(){
     float pulse=signal();
     float flicker=.7+.3*sin(time*1.81+strength*58.);
     vec3 rgb=vec3(.079,.46,1.)*(.16+.51*strength)*flicker;
     rgb+=vec3(.58,.93,1.)*pulse*(.41+.92*strength);
     gl_FragColor=vec4(rgb*intensity*fade,1.);
   }`
 }))
 lines.frustumCulled=false;lines.renderOrder=1;scene.add(lines)
 add(netGeometry(nodes,5),{
   vertexShader:neuron+'void main(){projectNode();}',
   fragmentShader:charge+`
   void main(){
     float pulse=signal();
     float r=length(gl_PointCoord-.5);
     float core=1.-smoothstep(.045,.123,r);
     vec3 color=vec3(.09,.44,1.)*(.86*bell(r*5.)+.38*bell(r*2.65));
     color+=vec3(.53,.84,1.)*(core*1.54+.31*bell((r-.184)*45.));
     color+=vec3(.69,.91,1.)*pulse*bell(r*4.);
     gl_FragColor=vec4(color*intensity*fade*(1.+pulse),1.);
   }`
 },2)
}
