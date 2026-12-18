import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js'
import fs from 'node:fs'
const N=176,s=1.32,c=new MarchingCubes(N,{},false,false,185000)
c.isolation=0
c.field.fill(-1000)
const ox=-26,oy=-72,oz=-2
const coord=(i,o)=>(i-N/2)*s+o, index=(v,o)=>Math.round((v-o)/s+N/2)
function tube(k,ratio,...pts){
 for(let i=1;i<pts.length;i++){
 const [a,b,z0,r]=pts[i-1],[A,B,Z,R]=pts[i],dx=A-a,dy=B-b,dz=(Z-z0)/ratio,D=dx*dx+dy*dy+dz*dz||1,m=Math.max(r,R)*Math.max(1,ratio)+k+6
 for(let h=Math.max(1,index(Math.min(z0,Z)-m,oz));h<Math.min(N-1,index(Math.max(z0,Z)+m,oz));h++)
 for(let j=Math.max(1,index(Math.min(b,B)-m,oy));j<Math.min(N-1,index(Math.max(b,B)+m,oy));j++)
 for(let l=Math.max(1,index(Math.min(a,A)-m,ox));l<Math.min(N-1,index(Math.max(a,A)+m,ox));l++){
 const x=coord(l,ox)-a,y=coord(j,oy)-b,z=(coord(h,oz)-z0)/ratio,t=Math.max(0,Math.min(1,(x*dx+y*dy+z*dz)/D)),d=r+(R-r)*t-Math.sqrt((x-dx*t)**2+(y-dy*t)**2+(z-dz*t)**2),ii=l+N*(j+N*h),u=c.field[ii]
 c.field[ii]=Math.max(d,u)+Math.max(0,k-Math.abs(d-u))**2/(4*k)
 }
 }
}
// wrist, carpal arch, heel and broad palm
tube(6,.78,[-122,-200,38,39],[-72,-143,21,32],[-45,-105,-2,26],[-31,-89,-16,27],[-22,-70,-26,30])
tube(10,.51,[-32,-70,-23,28],[-10,-62,-23,34],[-2,-46,-25,36],[-3,-20,-27,36],[-10,-9,-25,25])
tube(8,.72,[-42,-69,-15,19],[-46,-52,-6,18],[-48,-36,-1,15])
tube(7,.7,[-21,-76,-18,19],[1,-66,-19,20],[17,-46,-21,16])
// thenar eminence, thumb joints and pad
tube(6,1,[-51,-41,1,13],[-53,-27,3,11.7],[-48,-10,5,10.4],[-43,2,7,9.5])
tube(3,1.07,[-44,0,7,9.6],[-41,9,7.5,8.9],[-39.8,13,7,7.5])
// proximal, middle and distal phalanges
tube(4,1,[0,9,-23,10],[20,12,-20,9.8],[31,10,-17,9],[36,9,-12,8.4],[36,8,-7,7.7])
tube(4,1,[2,-12,-23,10],[22,-12,-19,10],[37,-11,-15,9.5],[46,-13,-10,9],[46,-14,-4,8.9],[43,-15,1,8.35])
tube(4,1,[6,-32,-24,10],[23,-34,-18,9.8],[37,-34,-14,9.6],[44,-36,-8,9.2],[44,-37,-2,8.6],[42,-38,1,7.9])
tube(3,.99,[6,-51,-22,8.5],[21,-54,-16,8.3],[35,-56,-12,8.2],[40,-57,-7,8.1],[40,-58,-2,7.4],[39,-58,1,6.9])
// flatten the parts pressed against the sides and back
for(let h=1;h<N-1;h++)for(let j=1;j<N-1;j++)for(let l=1;l<N-1;l++){
 const i=l+N*(j+N*h),x=coord(l,ox),y=coord(j,oy),z=coord(h,oz)
 if(c.field[i]<-7)continue
 const a=Math.abs(x)-31.5,b=Math.abs(y)-70.5,sd=Math.sqrt(Math.max(0,a)**2+Math.max(0,b)**2)+Math.min(Math.max(a,b),0)-4.2
 const d=Math.max(sd,-8.8-z,z-.2)
 const u=c.field[i]
 c.field[i]=Math.min(d,u)-Math.max(0,3-Math.abs(d-u))**2/12
}
c.update()
const map=new Map(),vs=[],ids=[]
for(let i=0;i<c.count;i++){
 const p=i*3, v=Array.from(c.positionArray.slice(p,p+3),(a,j)=>Math.round((a*s*N/2+[ox,oy,oz][j])*128))
 const key=v.join()
 if(!map.has(key)){
 const n=c.normalArray.slice(p,p+3),len=Math.hypot(...n)||1
 map.set(key,vs.length/9)
 for(const x of v)vs.push(x&255,(x>>8)&255)
 for(const x of n)vs.push(Math.round(x*127/len)&255)
 }
 ids.push(map.get(key))
}
console.log(vs.length/9,ids.length)
if(map.size>65535)throw Error()
fs.writeFileSync('mesh.json',JSON.stringify([Buffer.from(vs).toString('base64'),Buffer.from(new Uint16Array(ids).buffer).toString('base64')]))

