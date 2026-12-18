// One 390 x 846 artboard, drawn once at 2x. Hermes itself is rendered on the glass.
export function homeScreen(c) {
 c.scale(2,2)
 const white='#fff', ink='#101225'
 function gradient(x,y,a,b,...colors){
   const g=c.createLinearGradient(x,y,a,b)
   colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
   return g
 }
 function box(x,y,w,h,r,color){
   c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()
 }
 function circle(x,y,r,color){
   c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill()
 }
 function path(d,color,width){
   const p=new Path2D(d)
   if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke(p)}
   else{c.fillStyle=color;c.fill(p)}
 }
 function text(label,x,y,size,color=white,weight=600){
   c.font=weight+' '+size+'px -apple-system, "Segoe UI", Arial, sans-serif'
   c.fillStyle=color;c.fillText(label,x,y)
 }
 function shadow(size,y,color='#02073388'){
   c.shadowColor=color;c.shadowBlur=size*2;c.shadowOffsetY=y*2
 }
 // Overlapping glass arcs leave a quiet dark area behind the featured app.
 c.lineCap='round';c.lineJoin='round'
 box(0,0,390,846,0,gradient(0,0,365,800,'#589efa','#293ff0','#101491','#030b40'))
 path('M-10 390 Q250 235 260 -10 H400 V780 H-10Z',gradient(290,10,70,435,'#92d9ff','#3361ff','#1219be','#040e62'))
 path('M-10 320 C125 252 348 390 406 119 L400 850 H-10Z',gradient(50,240,265,550,'#88c9ff','#2848f2','#0c16a8','#06105a'))
 path('M-20 353 C167 238 286 416 405 202 V860 H-20Z',gradient(183,287,216,570,'#244bfb','#101dba','#050e68','#050c42'))
 path('M-20 510 C178 664 329 434 404 425 V865 H-20Z',gradient(105,498,228,685,'#7ee4ff','#2758fd','#0917b8','#050741'))
 path('M-10 531 C150 664 352 490 420 442 V860 H-10Z',gradient(80,536,241,807,'#1214b5','#142bde','#428aff','#141dbc'))
 path('M-10 585 C74 682 296 713 409 504 V855 H-10Z',gradient(196,606,105,835,'#98defd','#2e63ff','#0f29c4','#070a55'))
 path('M-10 591 C74 682 296 713 409 504 V855 H-10Z',gradient(201,608,158,812,'#3e84ff','#132dee','#1012aa','#0d115e'))
 function iconLabel(label,x,y){
   c.save();shadow(3,1);text(label,x,y+44,13.4,white,500);c.restore()
 }
 function icon(col,row,label,top,bottom,draw){
   const x=60+90*col, y=[115,220,762][row]
   c.save();c.translate(x-31,y-31)
   shadow(6,3,'#00033b4a')
   box(0,0,62,62,14,gradient(0,0,0,62,top,bottom))
   shadow(0,0,'transparent');c.clip();draw();c.restore()
   if(label)iconLabel(label,x,y)
 }
 const green=['#67fb79','#02bb45']
 icon(0,0,'FaceTime',...green,()=>{
   box(7,17,33,28,6,white)
   path('M43 24 L53 17 Q55 16 55 19 V43 Q55 46 53 45 L43 38Z',white)
 })
 icon(1,0,'Calendar',white,'#f9fafc',()=>{
   text('FRI',31,13,12,'#ee3545',650);text('18',31,37,37,'#151519',400)
 })
 icon(2,0,'Photos',white,'#fafafa',()=>{
   c.translate(31,31);c.globalAlpha=.83
   for(const color of ['#ffad00','#e3ce00','#41bf4f','#03a7b5','#247bff','#9a52ce','#f62766','#ff5820']){
     box(-7,-27,14,25,7,color);c.rotate(Math.PI/4)
   }
 })
 icon(3,0,'Camera','#e9e9ec','#989ba4',()=>{
   box(6,16,50,36,6,'#1b1b20');box(19,10,24,13,4,'#1b1b20')
   circle(31,33,15,'#c3c4c9');circle(31,33,13,'#13131b')
   circle(28,29,3,'#34344b');circle(50,22,2.5,'#ffde76')
 })
 icon(0,1,'Mail','#1172f6','#53d4fe',()=>{
   box(8,15,46,32,4,white)
   path('M7 18 L28 34 Q31 36 34 34 L55 18 M8 45 L24 31 M54 45 L38 31','#208efa',2.2)
 })
 icon(1,1,'Clock','#18181b','#030308',()=>{
   circle(31,31,27,white)
   for(let i=1;i<=12;i++)text(i,31+21*Math.sin(i*Math.PI/6),31-21*Math.cos(i*Math.PI/6),8,ink,700)
   path('M20 24 L31 31 L44 15',ink,2.6)
   path('M31 31 V55','#fa8500',1.6);circle(31,31,2.4,'#fa8500')
 })
 icon(2,1,'Maps','#5ee57a','#4cce67',()=>{
   path('M0 38 L62 11 V62 H0Z','#f5e8da')
   path('M44 -2 V63 H62 V-2Z','#64bbfd')
   path('M16 -2 L37 63 M0 40 L65 12 M46 -2 V62',white,9)
   path('M16 -2 L37 63','#ffd34f',5)
   circle(32,33,19,white);circle(32,33,16,'#237bff')
   path('M32 20 L41 44 L32 40 L23 44Z',white)
 })
 icon(3,1,'Notes',white,'#f7f7f7',()=>{
   box(0,0,62,18,0,gradient(0,0,0,18,'#ffcf10','#ffe053'))
   for(let y=26;y<60;y+=11)box(0,y,62,1.1,0,'#c0c0c2')
 })
 iconLabel('Hermes',195,423-2.7*846/144.7)
 for(let i=0;i<3;i++)circle(179+i*16,678,3.9,i===0?white:'#ffffff77')
 box(13,713,364,98,36,gradient(80,710,338,841,'#d9eeff59','#c0c3ff42'))
 c.strokeStyle='#ffffff35';c.lineWidth=1.25;c.stroke()
 icon(0,2,'',...green,()=>{
   path('M12 13 Q17 8 21 12 L28 22 Q30 26 23 30 Q26 37 33 40 L39 34 Q41 32 45 35 L52 41 Q55 44 50 50 Q44 56 34 51 Q19 44 11 28 Q7 18 12 13Z',white)
 })
 icon(1,2,'',white,'#f2f2f3',()=>{
   circle(31,31,27,gradient(0,5,0,58,'#44dafe','#0450fc'))
   c.save();c.translate(31,31)
   for(let i=0;i<32;i++){box(-.65,-25,1.3,i%2?3:5,1,'#ffffffea');c.rotate(Math.PI/16)}
   c.restore()
   path('M12 50 L27 27 L35 35Z',white);path('M50 12 L27 27 L35 35Z','#ff3232')
 })
 icon(2,2,'',...green,()=>{
   c.beginPath();c.ellipse(31,29,23,19,0,0,2*Math.PI);c.fillStyle=white;c.fill()
   path('M17 40 Q18 48 12 52 Q24 50 28 45Z',white)
 })
 icon(3,2,'','#ff657c','#f41442',()=>{
   path('M23 45 V18 Q23 16 25 16 L46 11 Q48 11 48 13 V40 Q48 48 39 48 C30 48 31 38 38 37 L44 36 V21 L27 25 V44 Q27 53 17 53 C10 53 10 44 17 43 L23 42Z',white)
 })
}

export function systemBars(c){
 c.scale(2,2)
 c.fillStyle=c.strokeStyle='#fff'
 c.font='bold 16px Arial';c.fillText('9:41',60,32)
 for(let i=0;i<4;i++){
   c.beginPath();c.roundRect(282+5*i,36-i*2.7,3.7,3.6+i*2.7,1);c.fill()
 }
 for(const r of [3,8,13]){
   c.beginPath();c.arc(316,40,r,Math.PI*1.25,Math.PI*1.75);c.lineWidth=3.3;c.stroke()
 }
 c.beginPath();c.roundRect(332,27,24,12,3.6);c.lineWidth=1.3;c.stroke()
 c.beginPath();c.roundRect(334,29,19,8,2);c.fill();c.fillRect(357.5,31,1.5,4)
 c.beginPath();c.roundRect(132,829,126,5,3);c.fill()
}
