// Clifton Cathedral — Qualla 2929
export const site={"id":"clifton_cathedral","title":"Clifton Cathedral","anchor":[-2.61638024,51.45971908],"heading":68,"description":"Clifton Cathedral. Interlocking concrete hexagons, low terrace, projecting stairs, layered lead roof and glazed sanctuary fleche with three separate ribbed blades and an open vertical cross.","estimates":["Independent reconstruction of three nested roof stages and spire. Geometric estimates from open plans and section, fitted by rotation and scale to the mapped footprint. Stair risers and glazing subdivisions illustrative."],"sources":[{"url":"https://qualla.com/a/clifton-cathedral-wp","license":"Qualla story overlay, textual facts","date":"2026-12-28","facts":"A hexagonal concrete cathedral in Clifton became the first church anywhere built under the Second Vatican Council's new liturgical rules, and one critic called its spire a spaceship."},{"url":"https://commons.wikimedia.org/wiki/File:Clifton_Cathedral_exterior_plan.png","creator":"NemoHarrison","license":"CC BY-SA 4.0","date":"2026-12-28","facts":"Interlocking concrete hexagons, low terrace, projecting stairs, layered lead roof and glazed sanctuary fleche with three separate ribbed blades and an open vertical cross."},{"url":"https://commons.wikimedia.org/wiki/File:Clifton_Cathedral_section.png","creator":"NemoHarrison","license":"CC BY-SA 4.0","date":"2026-12-28","facts":"Interlocking concrete hexagons, low terrace, projecting stairs, layered lead roof and glazed sanctuary fleche with three separate ribbed blades and an open vertical cross."},{"url":"https://commons.wikimedia.org/wiki/File:Clifton_Cathedral_-_detail_of_spire_(600px).jpg","creator":"Rob Brewer","license":"CC BY-SA 3.0","date":"2026-12-28","facts":"Interlocking concrete hexagons, low terrace, projecting stairs, layered lead roof and glazed sanctuary fleche with three separate ribbed blades and an open vertical cross."},{"url":"https://commons.wikimedia.org/wiki/File:Clifton_Cathedral_spire_-_geograph.org.uk_-_5445812.jpg","creator":"Alan Murray-Rust","license":"CC BY-SA 2.0","date":"2026-12-28","facts":"Interlocking concrete hexagons, low terrace, projecting stairs, layered lead roof and glazed sanctuary fleche with three separate ribbed blades and an open vertical cross."},{"url":"https://commons.wikimedia.org/wiki/File:Clifton_Cathedral_from_north-2.jpg","creator":"Clifton_Cathedral_from_north_(600px).jpg : The original uploader was Rbrwr at English Wikipedia . derivative work: Rabanus Flavus","license":"CC BY-SA 3.0","date":"2026-12-28","facts":"Interlocking concrete hexagons, low terrace, projecting stairs, layered lead roof and glazed sanctuary fleche with three separate ribbed blades and an open vertical cross."},{"url":"https://historicengland.org.uk/listing/the-list/list-entry/1271209","license":"Textual facts only","date":"2026-12-28","facts":"Irregular lead-clad roof with three ribbed uprights and beveled top."},{"url":"https://www.openstreetmap.org/way/4315318","license":"ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.","date":"2026-12-28","facts":"Plan control Clifton Cathedral, major extent 62.0 × 40.9 m. Model center -5.6 m east and -2.1 m south of story coordinate."}],"footprint":[40.864,62.001],"buildingCutout":{"outline":[[-2.548,25.324],[-10.518,21.025],[-9.769,19.171],[-29.418,9.075],[-29.362,-7.08],[8.212,-25.334],[28.966,-12.635],[30.015,6.124]],"minimumCoverage":0.57,"basis":"Generalized map outline used to restrict replacement to overlapping buildings."}}
const design={"kind":"M","form":"","w":40.864,"d":62.001,"h":10,"rise":14,"levels":0,"marks":["-"],"colors":["92918d","4c545e","d3ccc0","45352c","a79469"],"towers":[],"rows":3,"plan":[[-2.548,25.324],[-10.518,21.025],[-9.769,19.171],[-29.418,9.075],[-29.362,-7.08],[8.212,-25.334],[28.966,-12.635],[30.015,6.124]],"holes":[],"caps":[]}
import {outwardRing,abox,facade,wallFace,tri,quad4,fan,lathe,fbox,rgb} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs'
export const surfaces={
 wall:{slot:'wall',graph:'stone_ashlar',roughness:.91,metallic:0},
 roof:{slot:'roof',graph:'metal_painted',roughness:.77,metallic:.1},
 trim:{slot:'trim',graph:'concrete_plain',roughness:.78,metallic:0},
 glass:{slot:'window',graph:'window_grid',roughness:.36,metallic:.19}
}
// Local +Z faces the principal entrance. The skyline pass reserves the silhouette.
// Lower priority ornament is evaluated only after the structure is complete.
export function build(output,level){
 const {kind,form,w,d,h,rise,levels,marks,colors,plan,towers,rows}=design
 const pi=Math.PI,c=Math.cos,s=Math.sin,tau=2*pi,min=Math.min,max=Math.max,abs=Math.abs
 const [base,top,edge,deep,accent]=colors.map(hex=>rgb(hex))
 const shade=(v,k)=>v.map(x=>Math.min(1,x*k))
 const dark=shade(base,.69),light=shade(base,1.15),glass=rgb('273842'),shadow=rgb('191c20'),gold=rgb('cd9c42')
 const S=(a,b,c,d)=>[a,b,c,d][level],n=S(6,10,18,32),maxFaces=S(996,3992,15990,63990),queue=Array.from({length:12},()=>[])
 const has=m=>marks.includes(m),sides=[-1,1]
 const foot=max(-1.7,min(-.44,-h*.054)),mod=min(1.35,max(.31,h*.077))
 let count=0
 const emit=type=>(slot,material,points,...props)=>{count+=points.length-2;output[type](slot,material,points,...props)}
 const out={addTriangle:emit('addTriangle'),addQuad:emit('addQuad'),addConvexPolygon:emit('addConvexPolygon')}
 function later(priority,cost,fn){if(level===0&&priority>1||level===1&&priority>5||level===2&&priority>9)return;queue[priority].push([cost,fn])}
 function block(x,z,w,d,y,H,C=base,m='wall'){if(w>.001&&d>.001&&H>.001)abox(out,m,[x-w/2,y,z-d/2],[x+w/2,y+H,z+d/2],C)}
 function wall(F,x,y,w,h,color=base,thick=.19,offset=-.051,m='trim'){
  if(w>.001&&h>.001&&thick>.001)fbox(out,m,F,x-w/2,x+w/2,y,y+h,offset,offset+thick,color,{bottom:true})
 }
 function rod(F,ax,ay,bx,by,w,p,t,col=edge){
   const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)
   if(L<.001)return
   const u=-dy/L*w/2,v=dx/L*w/2
   const pts=[[ax-u,ay-v],[bx-u,by-v],[bx+u,by+v],[ax+u,ay+v]]
   const Q=pts.map(([x,y])=>F.P(x,y,p+t)),A=pts.map(([x,y])=>F.P(x,y,p))
   quad4(out,'trim',...Q,col);quad4(out,'trim',...A.slice().reverse(),col)
   for(let i=0;i<4;i++){let j=(i+1)%4;quad4(out,'trim',A[i],A[j],Q[j],Q[i],col)}
 }
 function lat(x,z,rings,color=base,N=n,m='wall',rot=0){
   lathe(out,m,[x,z],rings.map(([y,r,a=r])=>[y,r,a]),N,color,{rotation:rot,capBottom:true})
 }

 // Clifton Cathedral. The narthex and the sanctuary occupy different centers.
 // Local Z looks along the nave toward the recessed spire window.
 const ash=rgb('b2b1a9'),lead=rgb('7a898d'),rim=rgb('d6d4cd'),surface=rgb('856655'),shadowGlass=rgb('375160')
 const P=(x,z,y=0)=>[(z-322)*.119,y,(437-x)*.119]
 const feet=(x,z)=>{let p=P(x,z);return [p[0],p[2]]}
 function shell(points,Y,T,col,roof){
   const poly=points.map(([x,z])=>feet(x,z)),ring=outwardRing(poly),F=[]
   for(let i=0;i<ring.length;i++){
     const a=ring[i],b=ring[(i+1)%ring.length],f=wallFace(a,b)
     const b0=f.P(0,Y),b1=f.P(f.length,Y),t0=f.P(0,T),t1=f.P(f.length,T)
     quad4(out,'wall',b0,b1,t1,t0,col)
     F.push(f)
   }
   fan(out,'roof',ring.map(([x,z])=>[x,T,z]),roof)
   fan(out,'wall',ring.slice().reverse().map(([x,z])=>[x,Y,z]),dark)
   return F
 }
 function strip(a,b,width,thick,C,priority){
   later(priority,12,()=>{
     const [x,y,z]=a,[u,v,g]=b,F=facade([x,z],[u-x,g-z])
     rod(F,0,y,Math.hypot(u-x,g-z),v,width,-thick/2,thick,C)
   })
 }
 function blend(a,b,f){return a.map((v,i)=>v*(1-f)+b[i]*f)}
 const terrace=[[217,290],[353,79],[485,79],[660,393],[560,558],[371,558]]
 const hall=[[271,334],[386,135],[478,135],[629,392],[546,531],[387,531]]
 const church=shell(terrace,foot,5.762,surface,lead)
 const lower=shell(hall,5.697,8.174,surface,lead)
 const nave=shell([[291,334],[337,255],[546,255],[591,334],[546,411],[479,512],[397,512]],8.132,10.272,surface,lead)
 const sanctuary=[[409,334],[455,255],[546,255],[591,334],[546,411],[455,411]]
 const drum=shell(sanctuary,9.764,13.55,ash,lead)
 for(let [ring,y,t] of [[church,.51,5.763],[lower,6.103,8.174],[nave,8.381,10.272],[drum,10.545,13.55]]){
   for(let f of ring){
     const L=f.length,K=max(3,Math.round(L/1.34))
     later(1,12,()=>wall(f,L/2,t-.418,L,.463,rim,.341,-.226))
     later(2,12,()=>wall(f,L/2,y,L,.226,deep,.228,-.136))
     if(ring===drum||ring===lower){
       for(let i=0;i<K;i++){
         later(2,12,()=>wall(f,L*(i+.5)/K,y+.16,L/K-.048,t-y-.789,shadowGlass,.114,-.072,'glass'))
         later(5,12,()=>wall(f,L*i/K,y+.071,.1,t-y-.471,ash,.159,-.062))
       }
     }
     if(level>1)for(let i=0;i<K;i++){
       later(6,12,()=>wall(f,L*i/K,y,.029,t-y,deep,.082,-.048))
       for(let j=1;j<Math.ceil((t-y)/.62);j++)later(8,12,()=>wall(f,L*(i+.5)/K,y+j*.61,L/K-.023,.019,deep,.067,-.044))
     }
   }
 }
 // Low ambulatory edge and two portal ensembles.
 for(let [x,z] of [[306,168],[485,81]]){
   let [a,b]=feet(x,z),f=facade([a,b],[x===306?.88:0,x===306?.48:1])
   wall(f,0,.061,8.214,3.879,shadow,.477,-.139)
   wall(f,0,3.741,9.487,.658,ash,3.871,-.641)
   for(let side of sides){
     let [X,,Z]=f.P(side*3.711,0,1.42)
     lat(X,Z,[[foot,1.22],[5.81,1.197]],rim,6)
     later(4,24,()=>{
       wall(f,side*1.267,.124,2.45,3.325,glass,.137,.301,'glass')
       wall(f,side*1.246,.409,.099,2.867,ash,.184,.329)
     })
   }
   for(let i=0;i<5;i++)later(4,12,()=>wall(f,0,-.321+i*.124,8.221,.18,rim,5.273-i*.416,-.289))
 }
 function slope(a,b,t,u,glazed=false,seam=16){
   const order=(b[2]-a[2])*(t[0]-a[0])-(b[0]-a[0])*(t[2]-a[2])
   const material=glazed?rgb('83a1a8'):lead
   if(order>0){tri(out,'roof',a,b,t,material);tri(out,'roof',t,u,a,material)}
   else {tri(out,'roof',a,t,b,material);tri(out,'roof',t,a,u,material)}
   strip(a,b,.216,.277,rim,1)
   strip(a,u,.215,.248,rim,1)
   if(level>0)for(let j=1;j<seam;j++)strip(blend(a,b,j/seam),blend(u,t,j/seam),.113,.084,glazed?shadowGlass:shade(lead,.732),3)
   if(level>1)for(let j=1;j<(glazed?7:13);j++)strip(blend(a,u,j/(glazed?7:13)),blend(b,t,j/(glazed?7:13)),.077,.071,glazed?rim:shade(lead,.839),6)
 }
 // Irregular lead-clad roof with a glazed forward trapezoid and shaded clerestory.
 const pitch=[[328,255],[547,255],[593,334],[547,411],[477,516],[397,516],[289,334]]
 for(let i=0;i<pitch.length;i++){
   const j=(i+1)%pitch.length
   const A=P(...pitch[i],10.274),B=P(...pitch[j],10.274)
   const U=blend(A,P(486,334,16.162),.826),T=blend(B,P(486,334,16.162),.826)
   slope(A,B,T,U,i===4||i===6,24)
 }
 for(let i=0;i<6;i++){
   const j=(i+1)%6
   const A=P(...sanctuary[i],13.55),B=P(...sanctuary[j],13.55)
   const U=blend(A,P(500,334,28.663),.796),T=blend(B,P(500,334,28.663),.796)
   slope(A,B,T,U,i===0||i===5,23)
 }
 lat(...feet(500,334),[[24.526,2.65],[25.84,2.331]],lead,6,'roof')
 const F=facade(feet(500,334),[1,0])
 // Three independent ribbed blades, each with a sloped cut through the top.
 function blade(cx,cz,length,width,Y,H,slant){
   let ring=outwardRing([[cx-width/2,cz+length/2],[cx+width/2,cz+length/2],[cx+width*.45,cz-length*.273],[cx,cz-length/2],[cx-width*.45,cz-length*.273]])
   let A=ring.map(([x,z])=>[x,Y,z]),B=ring.map(([x,z])=>[x,H+slant*(z-cz),z])
   fan(out,'trim',B,rim);fan(out,'trim',A.slice().reverse(),dark)
   for(let i=0;i<ring.length;i++){
    let j=(i+1)%ring.length
    quad4(out,'wall',A[i],A[j],B[j],B[i],ash)
    let f=wallFace(ring[i],ring[j])
    for(let k=0;k<max(2,Math.floor(f.length/.188));k++){
      let u=(k+.5)*f.length/max(2,Math.floor(f.length/.188))
      let y=H+slant*(f.P(u,Y)[2]-cz)
      later(4,12,()=>wall(f,u,Y,.097,y-Y,shade(rim,.851),.114,-.061))
      if(level>1)for(let q=Y;q<y-.688;q+=.751)later(9,12,()=>wall(f,u,q,.139,.061,shade(ash,.842),.164,-.074))
    }
   }
 }
 const [x,z]=feet(500,334)
 blade(x,z-1.41,2.821,1.719,19.172,40.22,1.043)
 for(let side of sides)blade(x+side*1.089,z+.915,2.714,.612,18.037,36.031,-.736)
 wall(F,0,18.441,1.684,6.553,shadowGlass,.701,1.22,'glass')
 wall(F,0,25.226,1.991,.231,rim,.415,1.73)
 wall(F,0,27.075,.183,6.561,rim,.387,1.733)
 wall(F,0,31.458,1.981,.238,rim,.273,1.774)
 for(let j=0;j<8;j++)later(2,12,()=>wall(F,0,18.47+j*.818,1.73,.077,shadow,.112,1.909))
 for(let q of queue)for(let [price,draw] of q)if(count+price<=maxFaces)draw()
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
