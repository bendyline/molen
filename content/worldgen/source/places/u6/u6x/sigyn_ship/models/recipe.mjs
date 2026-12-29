export const site={"id":"sigyn_ship","title":"Sigyn (ship)","description":"Sigyn (ship) in Turku, Finland. Long wooden barque at its mapped berth with three bare masts, bowsprit, spars and stays.","estimates":["Use mapped berth and beam with waterline at sea level. Hull sections, mast heights, rigging and deck equipment estimated from the open photo."],"sources":[{"url":"https://www.openstreetmap.org/way/178289988","date":"2026-12-28","license":"ODbL 1.0 © OpenStreetMap contributors. Protomaps z15 sequence 123645, 2026-10-21. Element versions unavailable.","facts":"Footprint, alignment and plan centre. Mapped bounds 45 × 8 m, label Sigyn."},{"url":"https://qualla.com/a/sigyn-ship-wp","date":"2026-12-28","license":"Qualla story, textual facts only","facts":"Sigyn (ship) in Turku, Finland. Story reference point 22.237222222222222, 60.43611111111111."},{"url":"https://commons.wikimedia.org/wiki/File:Sigyn_on_the_River_Aura_in_Turku_in_July_2024.jpg","creator":"JIP","license":"CC BY-SA 4.0","date":"2026-12-28","facts":"Long wooden barque at its mapped berth with three bare masts, bowsprit, spars and stays."},{"url":"https://www.openstreetmap.org/way/178289988","date":"2026-12-28","license":"ODbL 1.0 © OpenStreetMap contributors. Protomaps z15 sequence 123645, 2026-10-21. Element versions unavailable.","facts":"Corrected location using the mapped Sigyn point."}],"anchor":[22.24211006,60.43849775],"heading":-45,"camera":[0.41,0.3],"elevation":0}
export const surfaces={"shell":{"slot":"wall","graph":"wood_weatherboard","roughness":0.82,"metallic":0},"cap":{"slot":"roof","graph":"shingle_cedar","roughness":0.69,"metallic":0.1},"stone":{"slot":"trim","graph":"stone_limestone","roughness":0.78,"metallic":0},"light":{"slot":"window","graph":"window_punched","roughness":0.35,"metallic":0.05},"joinery":{"slot":"door","graph":"wood_plain","roughness":0.67,"metallic":0},"sill":{"slot":"foundation","graph":"concrete_plain","roughness":0.82,"metallic":0}}
const layout={"rank":3509,"rings":[[[-22.627,0],[-20.506,2.121],[-17.678,3.536],[-14.142,4.243],[20.506,2.121],[22.627,1.414],[22.627,-2.828],[19.799,-4.243],[-14.142,-4.243],[-21.213,-1.414]]],"faces":[1,0,9,1,9,8,1,8,7,1,7,6,1,6,5,1,5,4,1,4,3,1,3,2],"w":45.255,"d":8.485,"H":33,"floors":1,"flags":"Q","roofType":"f","roofN":1,"boxes":[[1.697,-0.848,32.81,6.788],[-17.536,0.283,5.657,4.525],[20.365,-0.848,4.526,4.525]],"blocks":[],"modules":[],"tone":"9f6b48","roofTone":"654a3b","trimTone":"413d3a"}
import {abox,facade,fbox,rgb,quad4,tri,lathe,fan} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs'
export function build(sink,level){
 const rank=layout.rank
 const {PI,sin,cos,sqrt,hypot,abs,max,min,round}=Math
 const stone=rgb('dadbd3'),black=rgb('26313b'),metal=rgb('909a9c'),gold=rgb('d89226'),glass=rgb('314f61'),wood=rgb('8d613d')
 const limit=1000*4**level,queue=[]
 let count=0,tmp=[],used=0
 function collect(op,args){count+=args[2].length-2;tmp.push([op,args])}
 const out={addTriangle(...a){collect('addTriangle',a)},addQuad(...a){collect('addQuad',a)},addConvexPolygon(...a){collect('addConvexPolygon',a)}}
 const add=(p,fn)=>queue.push([p,fn])
 const box=(x,y,z,W,T,D,c=stone,k='stone')=>abox(out,k,[x-W/2,y,z-D/2],[x+W/2,y+T,z+D/2],c)
 const vert=(x,y,z,r,h,c,n,k='stone',top=r)=>lathe(out,k,[x,z],[[y,r,r],[y+h,top,top]],n,c,{capBottom:true})
 const rod=(A,B,r,c,n=[4,6,9,14][level],k='stone')=>{
  let diff=B.map((b,i)=>b-A[i]),axis=diff.map(x=>x/hypot(...diff))
  if(!axis.every(Number.isFinite))return
  let right=abs(axis[1])>.99?[1,-axis[0]/axis[1],0]:[axis[2],0,-axis[0]]
  let u=right.map(x=>x/hypot(...right)),v=[axis[1]*u[2]-axis[2]*u[1],axis[2]*u[0]-axis[0]*u[2],axis[0]*u[1]-axis[1]*u[0]]
  const ring=P=>Array.from({length:n},(_,i)=>P.map((s,j)=>s+r*(u[j]*cos(2*PI*i/n)+v[j]*sin(2*PI*i/n))))
  let a=ring(A),b=ring(B)
  for(let i=0;i<n;i++){let j=(i+1)%n;quad4(out,k,a[i],a[j],b[j],b[i],c)}
  fan(out,k,a.reverse(),c);fan(out,k,b,c)
 }
 if(rank===3413){
  const n=[10,18,34,64][level],steps=[3,6,12,23][level]
  // A cylindrical white pressure hull, dished ends, observation ports and four pod drives.
  add(0,()=>{
   let rings=[]
   for(let s of [-1,1])for(let i=0;i<=steps;i++){
    let a=(s<0?steps-i:i)*PI/(2*(steps+1)),r=2.24*cos(a)
    rings.push(Array.from({length:n},(_,j)=>[s*(5.14+2.29*sin(a)),2.92+r*cos(j*2*PI/n),r*sin(j*2*PI/n)]))
   }
   for(let i=1;i<rings.length;i++)for(let j=0;j<n;j++){
    let k=(j+1)%n,A=rings[i-1],B=rings[i];quad4(out,'shell',A[j],A[k],B[k],B[j],stone)
   }
   fan(out,'shell',rings[0].reverse(),stone);fan(out,'shell',rings.at(-1),stone)
   vert(-4.7,4.47,0,1.51,1.9,gold,n,'cap',1.25)
   box(-5,-.22,0,1.46,1.61,1.9,stone);box(5,-.22,0,1.46,1.61,1.9,stone)
  })
  for(let s of [-1,1])for(let q of [-1,1]){
   let x=q*4.44,z=2.86*s
   add(1,()=>{rod([x-.72,2.7,z],[x+.79,2.7,z],.29,gold);box(x,2.58,s*2.25,1.6,.14,1.05,metal)})
   add(3,()=>{
    for(let i=0,m=[6,10,16,26][level];i<m;i++){
      let p=j=>[x+.84,2.7+.44*sin(j*PI*2/m),z+.44*cos(j*PI*2/m)]
      rod(p(i),p(i+1),.058,gold,6)
    }
    for(let i=0;i<4;i++)rod([x+.84,2.7,z],[x+.85,2.7+.39*sin(i*PI/2),z+.39*cos(i*PI/2)],.069,gold)
   })
  }
  for(let s of [-1,1])for(let j=0;j<8;j++){
   let a=2*PI*j/8
   add(2,()=>{
    let p=u=>[s*(5.14+u*.78),2.92+sin(a)*u*.65,cos(a)*u*.65]
    rod(p(2.06),p(2.31),.26,metal,n);rod(p(2.3),p(2.337),.158,black,n)
   })
  }
  for(let q of [-1,1]){
   add(4,()=>{rod([-6.8,1.21,q*1.53],[6.8,1.21,q*1.53],.071,metal);rod([-6.5,3.51,q*2.22],[6.5,3.51,q*2.22],.04,metal)})
   for(let i=-4;i<=4;i++)add(6+.03*i,()=>{
    rod([i,1.75,q*1.86],[i,1.75,q*2.031],.169,metal,n)
    rod([i,1.75,q*2],[i,1.75,q*2.07],.105,black,n)
   })
  }
  for(let i=0;i<16;i++)add(5,()=>{
   let a=i*PI/8,p=r=>[-4.7+r*sin(a),6,r*cos(a)]
   rod(p(1.26),p(1.39),.073,black)
  })
 }else if(rank===3495){
  // Helical black and white daymark runs continuously around the shaft.
  const n=[12,24,48,88][level],steps=[20,36,80,132][level]
  add(0,()=>{
   const p=(i,j)=>{let a=i*2*PI/n-j*4.12*PI/steps;return [2.53*cos(a),j*46.7/steps,2.53*sin(a)]}
   for(let j=0;j<steps;j++)for(let i=0;i<n;i++){
    let q=i<n/2?black:stone
    tri(out,'shell',p(i,j),p(i,j+1),p(i+1,j+1),q);tri(out,'shell',p(i,j),p(i+1,j+1),p(i+1,j),q)
   }
   vert(0,-.67,0,2.82,1.26,black,n)
   vert(0,46.6,0,3.32,.83,stone,n)
   vert(0,47.3,0,2.24,1.4,black,n)
   vert(0,48.64,0,1.83,1.89,glass,n)
   vert(0,50.5,0,2.07,1.46,metal,n,'cap',.3)
  })
  for(let i=0;i<n;i++)add(1,()=>{
   let p=(j,y,R)=>[R*cos(j*2*PI/n),y,R*sin(j*2*PI/n)]
   rod(p(i,47.4,3.2),p(i,48.58,3.2),.044,black)
   for(let h of [47.93,48.57])rod(p(i,h,3.2),p(i+1,h,3.2),.042,black)
   if(!(i%3))rod(p(i,48.55,1.87),p(i,50.61,1.87),.064,metal)
  })
  add(2,()=>{box(0,.14,2.44,1.22,2.35,.29,black);vert(0,51.86,0,.084,1.7,black,10)})
  if(level>=2)for(let j=0;j<steps;j++)for(let i=0;i<2;i++)add(4,()=>{
   const y=j*46.6/steps,a=-j*4.12*PI/steps+i*PI
   let p=(t,s)=>[2.534*cos(a-t*4.12*PI/steps+s),y+46.6*t/steps,2.534*sin(a-t*4.12*PI/steps+s)]
   tri(out,'stone',p(0,0),p(1,0),p(1,.016),metal);tri(out,'stone',p(0,0),p(1,.016),p(0,.016),metal)
  })
 }else if(rank===3511){
   // Continuous crescent truss and modular dark photovoltaic cells.
   let n=[22,50,114,225][level],m=[2,4,9,17][level]
   let p=(i,j,s)=>{let u=2*i/n-1,v=j/m,t=u*u
    return [u*(149+8.5*v),5+t*10+22*v,s*(4.2-2*v)-4*v]}
   add(0,()=>{
    for(let i=0;i<n;i++){
      for(let s of [-1,1]){
       let a=p(i,0,s),b=p(i+1,0,s),c=p(i+1,m,s),d=p(i,m,s)
       let col=s>0?glass:metal
       tri(out,'shell',...(s>0?[a,b,c]:[a,c,b]),col);tri(out,'shell',...(s>0?[a,c,d]:[a,d,c]),col)
      }
      for(let j of [0,m]){
       let a=p(i,j,1),b=p(i+1,j,1),c=p(i+1,j,-1),d=p(i,j,-1)
       quad4(out,'stone',...(j?[a,b,c,d]:[a,d,c,b]),stone)
      }
    }
    for(let i of [0,n]){
     let a=p(i,0,1),b=p(i,0,-1),c=p(i,m,-1),d=p(i,m,1)
     quad4(out,'stone',...(i?[a,b,c,d]:[a,d,c,b]),metal)
    }
    for(let i of [-96,-32,32,96])box(i,-.7,0,8,10,6,stone)
   })
   for(let i=0;i<n;i++)for(let j=0;j<m;j++)add(2+.05*j,()=>{
     let q=(a,b)=>{let x=p(i+a,j+b,1);x[2]+=.158;return x}
     let A=q(.026,.023),B=q(.974,.023),C=q(.974,.977),D=q(.026,.977),col=rgb((j+i)%3?'354552':'394e58')
     tri(out,'light',A,B,C,col);tri(out,'light',A,C,D,col)
   })
   for(let i=0;i<n;i++)add(3.8+i*.0001,()=>{
    rod(p(i,m,1),p(i+1,m,1),.17,stone,6);rod(p(i,0,-1),p(i,m,-1),.15,metal,6)
    rod(p(i,0,-1),p(i+1,m,-1),.12,black,6)
   })
 }else {
   // Sigyn. Cross-sections follow the narrow mapped berth, with sheer and a rounded bilge.
   const n=[14,28,46,74][level],hull=rgb('432e27'),cream=rgb('cfbc95')
   const p=(i,j,s)=>{let t=2*i/n-1,g=max(.024,1-abs(t)**3.24)
    return [t*22.31,[-.87,.39,2.72,3.09][j]+t*t*.86,g*[1.42,3.66,4.13,4.02][j]*s]}
   add(0,()=>{
    for(let i=0;i<n;i++){
     for(let s of [-1,1])for(let j=0;j<3;j++){
      let a=p(i,j,s),b=p(i+1,j,s),c=p(i+1,j+1,s),d=p(i,j+1,s),q=j===2?cream:hull
      tri(out,'shell',...(s>0?[a,b,c]:[a,c,b]),q);tri(out,'shell',...(s>0?[a,c,d]:[a,d,c]),q)
     }
     for(let j of [0,3])quad4(out,'cap',...(j?[p(i,j,1),p(i+1,j,1),p(i+1,j,-1),p(i,j,-1)]:[p(i,j,-1),p(i+1,j,-1),p(i+1,j,1),p(i,j,1)]),wood)
    }
    box(-13,3.18,0,7.2,1.91,4.35,cream);box(-13,5,0,7.43,.27,4.51,wood)
    box(3,3.02,0,5,1.55,3.39,cream)
    rod([18,3.35,0],[29,6.26,0],.204,wood)
   })
   for(let [i,x] of [-14,-1,12].entries()){
    let T=[25,33,29][i]
    add(.22,()=>{vert(x,3,0,.36,T-3,wood,[6,10,16,26][level],'stone',.096);vert(x,T*.55,0,1.11,.216,black,10)})
    for(let j=0;j<(i?4:2);j++)add(.8+j*.19,()=>{
     let y=T*(.42+.151*j),r=(i?8:4)-j*.94
     rod([x,y,-r],[x,y,r],.111,wood)
     for(let s of [-1,1])rod([x,y,r*s],[x,y+T*.12,0],.027,black,4)
    })
    for(let z of [-3.15,3.15])for(let j=0;j<6;j++)add(3+.04*j,()=>{
     let u=x-3.7+j*.69
     rod([u,3.42,z],[x,T*.55,0],.033,black,4)
     if(level>1)for(let k=0;k<18;k++){
      let t=k/20
      rod([u+(x-u)*t,3.42+(T*.55-3.42)*t,z*(1-t)],[u+(x-u)*t+.61*(1-t),3.42+(T*.55-3.42)*t,z*(1-t)],.022,black,4)
     }
    })
    add(1.52,()=>{rod([x,T,0],[x+13,i===2?5.45:18,0],.056,black);rod([x,T-4,0],[x-7,4,0],.047,black)})
   }
   for(let s of [-1,1])for(let i=0;i<n;i++)add(5,()=>{
     let a=p(i,3,s),b=p(i+1,3,s),lift=(v,h)=>[v[0],v[1]+h,v[2]]
     rod(a,lift(a,.78),.043,black);rod(lift(a,.76),lift(b,.76),.06,wood)
     if(level>=2)rod(lift(a,.35),lift(b,.35),.037,cream)
   })
 }
 queue.sort((a,b)=>a[0]-b[0])
 for(let [,fn] of queue){
  tmp=[];count=0;fn()
  if(count+used>limit)continue
  for(let [op,args] of tmp)sink[op](...args)
  used+=count
 }
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
