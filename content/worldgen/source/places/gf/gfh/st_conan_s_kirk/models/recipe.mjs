// St Conan's Kirk — Qualla 3681
export const site={"id":"st_conan_s_kirk","title":"St Conan's Kirk","anchor":[-5.05417868,56.39527894],"heading":53.13010235,"description":"St Conan's Kirk. Grey masonry church with varied roof planes and round arched bays, apse facing the loch. Door and tower profile inferred through trees.","estimates":["Mapped building used as site and axis control. Entrance direction, principal volumes and roof profiles interpreted from available evidence.","Exterior study only. Heights, fenestration, repeated ornament, unseen elevations and colors approximate. Ancillary structures and site furniture omitted."],"sources":[{"url":"https://qualla.com/a/st-conan-s-kirk-wp","license":"Qualla story overlay, textual facts","date":"2026-12-28","facts":"A lochside Scottish kirk built and rebuilt by one obsessive amateur architect, blending Roman, Norman, and Celtic styles, and housing what's said to be a fragment of Robert the Bruce."},{"url":"https://commons.wikimedia.org/wiki/File:St_Conan%27s_Kirk_View_From_Road.jpg","creator":"Diane Snider","license":"CC0","date":"2026-12-28","facts":"Grey masonry church with varied roof planes and round arched bays, apse facing the loch. Door and tower profile inferred through trees."},{"url":"https://www.openstreetmap.org/relation/5286559","license":"ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.","date":"2026-12-28","facts":"Plan control St. Conan's Kirk, major extent 49.8 × 22.2 m. Model center -1.1 m east and -1.0 m south of story coordinate."}],"footprint":[22.2,49.8],"buildingCutout":{"outline":[[-9.3,24.1],[-7.9,8.9],[-4.9,9.9],[-4.5,2.7],[-10.3,2.1],[-10.5,-4.3],[-9.1,-4.5],[-8.5,-5.3],[-7.7,-4.7],[-7.5,-8.3],[-11.1,-8.5],[-11.1,-13.5],[-8.3,-13.9],[-7.5,-18.3],[-7.7,-19.7],[-5.3,-22.9],[-1.3,-24.9],[3.1,-24.1],[6.3,-21.7],[7.5,-13.3],[9.7,-12.9],[10.7,-10.9],[11.1,-8.1],[10.7,-5.9],[4.7,2.1],[4.9,3.5],[8.5,3.7],[7.9,14.5],[6.5,14.7],[6.1,16.9],[9.7,17.1],[8.9,21.5],[8.3,22.3],[6.3,23.3],[5.1,24.9]],"minimumCoverage":0.57,"basis":"Generalized map outline used to restrict replacement to overlapping buildings."}}
const design={"kind":"a","form":"xa","w":22.2,"d":49.8,"h":8.734,"rise":4.222,"levels":6,"marks":["plain"],"colors":["92918d","4c545e","d3ccc0","45352c","a79469"],"towers":[["c","q",18.37,6.156]],"rows":3,"plan":[[-9.3,24.1],[-7.9,8.9],[-4.9,9.9],[-4.5,2.7],[-10.3,2.1],[-10.5,-4.3],[-9.1,-4.5],[-8.5,-5.3],[-7.7,-4.7],[-7.5,-8.3],[-11.1,-8.5],[-11.1,-13.5],[-8.3,-13.9],[-7.5,-18.3],[-7.7,-19.7],[-5.3,-22.9],[-1.3,-24.9],[3.1,-24.1],[6.3,-21.7],[7.5,-13.3],[9.7,-12.9],[10.7,-10.9],[11.1,-8.1],[10.7,-5.9],[4.7,2.1],[4.9,3.5],[8.5,3.7],[7.9,14.5],[6.5,14.7],[6.1,16.9],[9.7,17.1],[8.9,21.5],[8.3,22.3],[6.3,23.3],[5.1,24.9]],"holes":[],"caps":[]}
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
 function arc(F,x,y,r,kind,v,C=edge,N=S(4,6,10,16),width=.139*mod,stretch=1){
   const pt=i=>{const u=i/N*2-1;return [x+r*s(u*pi/2),y+r*stretch*(kind==='g'?1.44*Math.sqrt(max(0,(1-abs(s(u*pi/2))**.93))):c(u*pi/2))]}
   for(let i=0;i<N;i++)rod(F,...pt(i),...pt(i+1),width,v,width,C)
 }
 function opening(F,x,y,W,H,style='a',trim=edge,glaze=glass,priority=3,offset=.036*mod){
   if(W<.09||H<.1)return
   const r=W/2,g=style==='g',isFlat=style==='f',N=isFlat?1:S(2,4,8,16)
   const fw=min(.21*mod,W*.108,H*.084),k=g?1.44:1,stretch=min(1,H*.62/(r*k))
   const ht=isFlat?0:r*k*stretch,Y=y+H-ht
   const rim=(i,R)=>{
     let u=s((i/N*2-1)*pi/2),v=isFlat?0:g?k*Math.sqrt(max(0,1-abs(u)**.93)):Math.sqrt(max(0,1-u*u))
     return [x+u*R,Y+R*stretch*v]
   }
   later(priority,N+2,()=>{
     let pts=[F.P(x-r,y,offset),F.P(x+r,y,offset)]
     for(let i=N;i>=0;i--)pts.push(F.P(...rim(i,r),offset))
     fan(out,'glass',pts,glaze)
   })
   if(level>0)later(priority+2,30+N*6,()=>{
     for(let f of sides)wall(F,x+f*(r+fw*.5),y,fw,Y-y+.01,trim,fw+offset+.035,-.012)
     for(let i=0;i<N;i++){
      const [a,b]=rim(i,r),[e,f]=rim(i+1,r),[A,B]=rim(i,r+fw),[E,G]=rim(i+1,r+fw)
      let z=fw+offset
      const t=isFlat?fw:0
      let P=F.P(a,b,z),Q=F.P(e,f,z),R=F.P(E,G+t,z),T=F.P(A,B+t,z)
      quad4(out,'trim',P,Q,R,T,trim)
      quad4(out,'trim',F.P(a,b,0),F.P(e,f,0),Q,P,shade(trim,.8))
      quad4(out,'trim',T,R,F.P(E,G+t,0),F.P(A,B+t,0),trim)
     }
   })
   if(level>1)later(priority+3,12,()=>wall(F,x,y-fw*.82,W+3*fw,fw*.91,trim,fw*2+offset+.027,-.029))
   if(level>1&&glaze===glass&&W>.65){
    const count=style==='g'?3:1
    later(priority+4,12*(count+1),()=>{
     for(let i=0;i<count;i++)wall(F,x+W*((i+1)/(count+1)-.5),y,fw*.42,Y-y+ht*(i===1?.81:.28),trim,fw*.61,offset-.01)
     wall(F,x,y+(Y-y)*.52,W,fw*.34,shade(trim,.79),fw*.56,offset-.011)
    })
    if(level===3&&g)later(10,132,()=>{
      arc(F,x,Y,r*.76,'g',offset,trim,9,fw*.33,stretch)
      for(let side of sides)rod(F,x+side*r*.52,Y-fw,x,Y+ht*.63,fw*.39,offset,fw*.54,trim)
    })
   }
 }
 function rose(F,x,y,R){
  const K=S(6,10,20,32),points=Array.from({length:K},(_,i)=>F.P(x+R*c(i*tau/K),y+R*s(i*tau/K),.061))
  later(1,K,()=>fan(out,'glass',points,deep))
  if(level>0)for(let i=0;i<K;i++){
   let a=tau*i/K,b=a+tau/K
   later(2,12,()=>rod(F,x+R*c(a),y+R*s(a),x+R*c(b),y+R*s(b),.165*R,.01,.17*R,edge))
   if(i%2===0)later(4,12,()=>rod(F,x,y,x+R*.94*c(a),y+R*.94*s(a),R*.063,.043,.081*R,edge))
   if(level>1)for(let f of [.27,.74])later(8,12,()=>rod(F,x+R*f*c(a),y+R*f*s(a),x+R*f*c(b),y+R*f*s(b),.045*R,.08,.099*R,edge))
  }
 }
 function faces(x,z,W,D){
  return [[x-W/2,z+D/2,x+W/2,z+D/2],[x+W/2,z+D/2,x+W/2,z-D/2],[x+W/2,z-D/2,x-W/2,z-D/2],[x-W/2,z-D/2,x-W/2,z+D/2]].map(([a,b,u,v])=>wallFace([a,b],[u,v]))
 }
 function pitched(x,z,W,D,Y,H,roof=top,hip=0,over=.31*mod,turn=false){
   const A=(turn?D:W)/2+over,B=(turn?W:D)/2+over,narrow=max(.035,A*.027),taper=min(.96,hip)*B
   const layer=(a,b,y)=>[[-a,b],[a,b],[a,-b],[-a,-b]].map(([u,v])=>turn?[x+v,y,z-u]:[x+u,y,z+v])
   let U=layer(A,B,Y-.108*mod),V=layer(A,B,Y+.071*mod),T=layer(narrow,B-taper,Y+H)
   for(let i=0;i<4;i++){
     let j=(i+1)%4
     quad4(out,'roof',U[i],U[j],V[j],V[i],shade(roof,.75))
     quad4(out,i%2===0&&hip===0?'wall':'roof',V[i],V[j],T[j],T[i],i%2===0&&hip===0?base:roof)
   }
   quad4(out,'roof',...U.reverse(),shade(roof,.61));quad4(out,'roof',...T,roof)
   later(2,12,()=>block(x,z,turn?2*B-taper*2:.22*mod,turn?.22*mod:2*B-taper*2,Y+H-.03,.12*mod,shade(roof,1.17),'roof'))
   if(level>1){
     const bays=Math.max(2,Math.round((B-taper)*2/(level===2?3.21:1.12)))
     for(let side of sides){
       const F=facade([x,z],turn?[0,-1]:[1,0])
       for(let i=0;i<bays;i++)later(9,12,()=>rod(F,side*(A-.036),Y+.114*mod,side*narrow,Y+H+.017*mod,level===2?.09:.053,(-.5+(i+.5)/bays)*(B-taper)*2,.056,shade(roof,1.23)))
     }
   }
 }

 function cross(x,z,y,r){
  block(x,z,.18*r,.18*r,y,1.82*r,accent,'trim')
  later(0,12,()=>block(x,z,1.15*r,.169*r,y+1.19*r,.182*r,accent,'trim'))
 }
 // Curved coverings share their spring, drum and finial at every resolution.
 function dome(x,z,Y,R,shape='d',color=top,drum=.35,H=R){
   const onion=shape==='o',bell=shape==='b',point=shape==='s',simple=shape==='p'
   let a=Y+R*drum,steps=S(2,4,8,16),N=S(6,10,18,36)
   if(drum>.035){
     if(level===0&&count>670)block(x,z,1.51*R,1.51*R,Y-.05,R*drum+.074)
     else lat(x,z,[[Y-.045,R*.853],[a+.043,R*.853]],light,N)
     later(2,4*N,()=>lat(x,z,[[a-R*.118,R*.876],[a-.004,R*.934]],edge,N,'trim'))
     if(level>=1)for(let i=0;i<N;i+=2){
       const angle=tau*(i+.5)/N,q=R*.853*c(pi/N),F=facade([x+s(angle)*q,z+c(angle)*q],[c(angle),-s(angle)])
       opening(F,0,Y+R*drum*.135,min(1.62*R/N,R*drum*.38),R*drum*.598,'a',edge,glass,4)
     }
   }
   const bands=point?[[a,1.03*R],[a+H,.037*R]]:simple?[[a,R],[a+H*.62,.52*R],[a+H,.37*R]]:Array.from({length:steps+1},(_,j)=>{
     const q=j/steps,r=onion?.79*(1-q)+.622*s(q*pi)+.097*s(q*2*pi):bell?.859*(1-q)+.127+.151*c(q*2*pi):Math.sqrt(max(.005,1-q*q))
     return [a+H*q,max(.049,r)*R]
   })
   if(level===0&&count>850)return
   lat(x,z,bands,color,N,'roof')
   later(1,4*N,()=>lat(x,z,[[a-.081*R,1.012*R],[a+.012*R,1.033*R]],edge,N,'trim'))
   if(!has('bare'))later(2,32,()=>lat(x,z,[[a+H-.045*R,.056*R],[a+H+.19*R,.026*R]],accent,8,'trim'))
   if(level>=2){
    for(let i=0;i<N;i+=2){
      const t=tau*i/N,F=facade([x,z],[s(t),c(t)])
      for(let j=1;j<bands.length;j++){
        let [y1,r1]=bands[j-1],[y2,r2]=bands[j]
        later(8,12,()=>rod(F,r1,y1,r2,y2,min(.112*R,.23*mod),-.039*R,.064*R,shade(color,1.27)))
      }
    }
   }
 }
 function crest(F,y,width,aim,spacing=1.32*mod){
   let K=max(2,Math.round(width/spacing)),q=width/K
   for(let j=0;j<K;j++)later(1,12,()=>wall(F,(j+.5)*q,y-.027,q*.59,aim,edge,.51*mod,-.39*mod))
 }
 function tower(x,z,b,H,shape='q',bottom=foot,stone=base,roof=top){
   const a=['r','c','u','o','m'].includes(shape),leg=H-bottom
   if(level===0&&count>855){if(count<974)block(x,z,b,b,bottom,leg,stone);return}
   const N=S(6,10,18,28),fs=faces(x,z,b,b),wallH=leg*.19
   if(a){
    lat(x,z,[[bottom,b*.5],[H,b*.5]],stone,N)
    for(let j=0;j<N;j+=2){
      const yaw=(j+.5)*tau/N,Y=H-wallH*.95,R=b*.5*c(pi/N),F=facade([x+s(yaw)*R,z+c(yaw)*R],[c(yaw),-s(yaw)])
      opening(F,0,Y,min(.17*b,b*2.25/N),wallH*.58,'a',edge,shadow,3)
      if(level>1)for(let row=1;row<=2;row++)later(7,12,()=>wall(F,0,H-leg*(.19+row*.27),min(.44,b*.058),leg*.087,shadow,.079,-.013))
    }
    for(let t of [.03,.71,.958])later(t>.8?2:5,4*N,()=>lat(x,z,[[bottom+leg*t,b*.515],[bottom+leg*t+.121*mod,b*.53]],edge,N,'trim'))
    if(shape==='r')for(let j=0;j<N;j++){
     const yaw=(j+.5)*tau/N,R=b*.5*c(pi/N),F=facade([x+s(yaw)*R,z+c(yaw)*R],[c(yaw),-s(yaw)])
     later(1,12,()=>wall(F,0,H-.031,b*1.83/N,min(1.15,b*.18),edge,min(.71,b*.198),-min(.49,b*.123)))
    }
   }else{
    block(x,z,b,b,bottom,leg,stone)
    for(const F of fs){
     if(shape==='q'||shape==='k')crest(F,H,b,min(.93,b*.109))
     const nLights=shape==='k'?3:b>4.9?2:1
     for(let i=0;i<nLights;i++){
      const u=b*(i+1)/(nLights+1),W=b/(nLights*2.8)
      opening(F,u,H-wallH*.98,W,wallH*.72,kind==='g'?'g':'a',edge,shadow,2)
      if(level>1)for(let j=0;j<5;j++)later(8,12,()=>wall(F,u,H-wallH*.95+j*wallH*.083,W*.91,.097*mod,shade(edge,.52),.066,.043*mod))
     }
     if(shape==='k'){
       for(let row=0;row<rows;row++)for(let i=0;i<4;i++){
         const y=bottom+(row+.53)*leg*.79/rows
         opening(F,b*(i+1)/5,y,b*.089,leg*.336/rows,'a',edge,glass,5)
       }
     }else if(level>0){
       for(let row=1;row<4;row++)opening(F,b*.5,H-leg*(.225+row*.19),min(.89,b*.14),leg*.085,'a',edge,shadow,4)
     }
     for(let side of sides){
      later(4,12,()=>wall(F,b*(.5+.439*side),bottom-.02,b*.13,leg+.04,light,.15*b,-.037*b))
      if(level===3)for(let i=0;i<leg/.62;i+=2)later(11,12,()=>wall(F,b*(.5+.451*side),bottom+i*.62,b*.143,min(.41,leg-i*.62),edge,.17*b,-.039*b))
     }
    }
    for(let ratio of [.28,.58,.77,.967])later(ratio>.77?2:6,12,()=>block(x,z,b*1.092,b*1.092,bottom+leg*ratio,.215*mod,edge,'trim'))
   }
   if(shape==='h'||shape==='p')pitched(x,z,b,b,H,b*(shape==='h'?.74:.43),roof,shape==='h'?.96:.54)
   if(shape==='s'||shape==='c'||shape==='m')dome(x,z,H,b*(a?.55:.61),'s',has('ivory')?edge:roof,0,b*(shape==='s'?2.49:shape==='m'?1.85:1.05))
   if(shape==='o'||shape==='u'||shape==='b')dome(x,z,H,b*.58,shape==='u'?'d':shape,has('greycap')?rgb('737579'):roof,.15,b*.59)
   if(shape==='m'){
    for(let t of [.71,.87])later(2,6*N,()=>lat(x,z,[[bottom+t*leg-.17*b,b*.59],[bottom+t*leg,b*.794],[bottom+t*leg+.149*b,b*.794]],edge,N,'trim'))
   }
   if(has('clock')&&shape!=='m'){
    const F=fs[0],R=.224*b,Y=H-leg*.289
    later(2,16,()=>fan(out,'trim',Array.from({length:16},(_,i)=>F.P(.5*b+c(i*pi/8)*R,Y+s(i*pi/8)*R,.198*mod)),edge))
    later(3,24,()=>{rod(F,b*.5,Y,b*.5+R*.55,Y-R*.21,R*.096,.203*mod,.061,deep);rod(F,b*.5,Y,b*.5-R*.36,Y+R*.647,R*.072,.222*mod,.066,deep)})
   }
 }
 function portico(x,z,w,y,H,num=6,ped=true){
  const span=w/num,r=.14*span
  for(let i=0;i<num;i++){
    let u=x-w/2+(i+.5)*span
    lat(u,z,[[y-.03,r*1.12],[y+H,r*.91]],edge,S(4,8,12,21))
    later(3,24,()=>{block(u,z,r*2.86,r*2.86,y,.127*H,edge);block(u,z,r*2.89,r*2.89,y+H*.88,.122*H,edge)})
    if(level>=2)for(let f of [.069,.114,.837,.887])later(7,48,()=>lat(u,z,[[y+f*H,r*1.23],[y+f*H+.036*H,r*1.29]],light,12,'trim'))
  }
  block(x,z,w,span*.98,y+H-.019,.122*H,edge)
  if(ped)pitched(x,z,w,span*.98,y+1.12*H,H*.36,top,0,.13)
  for(let i=0;i<5;i++)later(2,12,()=>block(x,z+.172*i,w+(.06+.092*i)*span,span+.32*i,y-.09-i*.132,.232,edge))
 }


 // Dressing in the wall frame keeps courses and cornices aligned across bays.
 function dress(F,y,H,L=F.length){
   later(2,24,()=>{
    wall(F,L*.5,y,L+.08,.44*mod,dark,.31*mod,-.136*mod)
    wall(F,L*.5,y+H-.347*mod,L+.15,.246*mod,edge,.41*mod,-.196*mod)
   })
   for(let ratio of [.052,.112,.841,.954])later(6,12,()=>wall(F,L*.5,y+ratio*H,L+.11,.122*mod,light,.211*mod,-.081*mod))
   if(level===3){
    const M=max(1,Math.round(H/(.546*mod))),N=max(1,Math.round(L/(1.31*mod)))
    for(let j=0;j<M;j++)later(10,12,()=>wall(F,L*.5,y+j*H/M,L,.032*mod,dark,.046*mod,-.029*mod))
    for(let i=0;i<N;i++)for(let j=0;j<M;j++)later(11,12,()=>wall(F,L*(i+.76-.5*(j%2))/N,y+j*H/M,.024*mod,H/M,shade(base,.818),.043*mod,-.031*mod))
   }
 }
 function spike(x,z,y,w,H,tint=light){
  later(4,24,()=>{
    block(x,z,w,w,y-.028,H*.41,tint,'trim')
    lat(x,z,[[y+.39*H,.77*w],[y+H,.036*w]],tint,4,'trim',pi*.25)
  })
  later(7,12,()=>block(x,z,w*1.24,w*1.24,y+H*.385,w*.25,edge,'trim'))
 }
 function entry(F,x,W,Y,H,style='a',robes=1){
  opening(F,x,Y,W,H,style,edge,deep,1,.089*mod)
  let r=W/2,f=style==='g'?1.44:1,stretch=min(1,H*.62/(r*f)),y=Y+H-(style==='f'?0:r*f*stretch)
  for(let j=0;j<robes;j++){
    const ww=r+.29*mod*(j+1),mat=j%2?light:edge
    later(3,24,()=>{for(let side of sides)wall(F,x+side*ww,Y,.225*mod,y-Y+.008,mat,.33*mod,-.012)})
    if(style!=='f')later(4,12*S(3,6,10,20),()=>arc(F,x,y,ww,style,.064*mod,mat,S(3,6,10,20),.241*mod,stretch))
    else later(4,12,()=>wall(F,x,y,2*ww+.225*mod,.21*mod,mat,.31*mod,-.018))
  }
  if(level>1){
   for(let j=0;j<11;j++)later(7,12,()=>wall(F,x+W*(j-5)/11,Y,W*.08,y-Y,shade(deep,1.12+.196*(j%2)),.049*mod,.071*mod))
   for(let j=0;j<3;j++)later(8,12,()=>wall(F,x,Y+(y-Y)*(.17+.32*j),.94*W,.079*mod,accent,.059*mod,.098*mod))
   for(let side of sides)later(9,12,()=>wall(F,x+side*.084*W,Y+(y-Y)*.44,.06*W,.129*H,accent,.096*mod,.139*mod))
  }
 }
 function basilica(){
   if(has('tilt'))tilt();if(has('trefoil')||has('triple'))apseStudy();if(has('needle'))lat(0,-d*.159,[[h,.97],[h+40,.098]],edge,n,'trim')
   const G=kind==='g',ornate=kind==='b',style=G?'g':has('flat')?'f':'a',L=form.includes('l'),tr=form.includes('x'),ap=form.includes('a'),roseWin=form.includes('r'),p=form.includes('p')
   const wide=has('trefoil')?w*.556:has('triple')?w*.481:tr?w*.762:w,nav=L?wide*.561:wide
   const end=ap?.389*nav:0,D=d-end,z=end*.5
   const crossZ=has('middle')?0:-d*.159
   const aisles=L?.631*h:h,hip=has('hip')?.61:0
   block(0,z,nav,D,foot,h-foot)
   if(rise>0)pitched(0,z,nav,D,h,rise,top,hip)
   const ff=faces(0,z,nav,D)
   if(L)for(let side of sides){
      const x=side*wide*.359,u=wide*.283
      block(x,z,u,D,foot,aisles-foot)
      pitched(x,z,u,D,aisles,min(rise*.492,h*.241),top,.17)
      const F=faces(x,z,u,D)
      dress(F[0],0,aisles);dress(F[2],0,aisles)
      opening(F[2],u*.5,aisles*.19,.327*u,aisles*.64,style)
      if(!form.includes('t'))entry(F[0],u*.5,.287*u,.017,aisles*.423,style)
   }
   if(ap){
    const R=nav*.462,X=-d/2+R,HT=h*.877
    lat(0,X,[[foot,R],[HT,R]],base,n)
    lat(0,X,[[HT-.057,R+.11],[HT+rise*.73,.07*R]],top,n,'roof')
    for(let i=0;i<n/2;i++){
      const a=(.5+i)*tau/n+pi*.5,q=R*c(pi/n),F=facade([q*s(a),X+q*c(a)],[c(a),-s(a)])
      opening(F,0,HT*.287,min(R*3.7/n,HT*.143),HT*.552,style,edge,glass,3)
    }
   }
   if(tr){
    const td=min(d*.282,nav*1.127)
    block(0,crossZ,w,td,foot,h-foot-.016)
    pitched(0,crossZ,w,td,h-.021,rise*.956,top,hip,.241*mod,true)
    const fs=faces(0,crossZ,w,td)
    for(let i of [1,3]){
     const F=fs[i];dress(F,0,h)
     if(roseWin)rose(F,td*.5,h*.756,min(td*.232,h*.208))
     for(let j=1;j<=3;j++)opening(F,td*j/4,h*.127,td*.129,roseWin?h*.336:h*.656,style,edge,glass,2)
     for(let side of sides)if(G)spike(side*w*.486,crossZ+(-1)**i*td*.447,h-.03,.68*mod,max(3*mod,h*.227))
    }
   }
   for(let i of [1,3]){
     const F=faces(0,z,wide,D)[i],F2=ff[i],bays=levels||max(3,Math.round(D/(G?6.1:5.2))),span=D/bays
     dress(F,0,aisles)
     if(L)dress(F2,aisles+.13,h-aisles-.13)
     for(let j=0;j<bays;j++){
       const u=span*(j+.5),v=F.P(u,0)
       if(tr&&abs(v[2]-crossZ)<min(d*.138,nav*.52))continue
       opening(F,u,aisles*.18,min(span*.503,aisles*.42),aisles*.62,style,edge,glass,2)
       if(L)opening(F2,u,h*.767,min(span*.389,h*.122),h*.164,style,edge,glass,3)
       for(let k=0;k<(j===bays-1?2:1);k++){
         const point=(j+k)*span,b=min(.139*span,.827*mod)
         if(!has('plain')){
          later(G?1:3,12,()=>wall(F,point,foot,b,aisles-foot+.11,light,b*1.71,-.314*b))
          for(let q of [.01,.41,.73,.946])later(6,12,()=>wall(F,point,q*aisles,1.23*b,.241*mod,edge,b*1.82,-.28*b))
          if(G){
            const [x,_,z]=F.P(point,0,.46*b)
            spike(x,z,aisles,b*.912,h*.211)
            if(L)later(3,12,()=>{
             const ef=facade([x,z],[i===1?-1:1,0])
             rod(ef,0,aisles-.08,(wide-nav)/2+.57*b,h*.879,b*.812,-b*.421,b*.881,edge)
            })
          }
         }
       }
     }
   }
   const F=ff[0],R=ff[2]
   dress(F,0,h);dress(R,0,h)
   if(roseWin)rose(F,nav*.5,h*.696,min(.243*nav,.204*h))
   else if(!form.includes('f')){
     for(let j=1;j<=3;j++)opening(F,nav*j/4,h*.501,nav*.129,h*(j===2?.398:.331),style,edge,glass,2)
   }
   entry(F,nav*.5,min(.283*nav,.293*h),.015,h*.383,style,ornate||G?3:1)
   if(!ap)for(let j=0;j<3;j++)opening(R,nav*(j+1)/4,h*.201,.138*nav,h*(j===1?.643:.551),style)
   if(p)portico(0,d/2+nav*.062,nav*1.064,.5,h*.69,nav>18?6:4)
   for(let side of sides){
     for(let t of [.076,.155])later(4,12,()=>wall(F,nav*(.5+side*(.5-t)),foot,mod*.56,h-foot,edge,.411*mod,-.013))
     if(G||ornate)spike(nav*side*.46,d/2,h-.03,.721*mod,h*.214)
     if(!hip&&rise>.31)later(3,12,()=>rod(F,nav*(.5+side*.51),h+.068,nav*.5,h+rise+.076,.317*mod,.19*mod,.224*mod,edge))
   }
   if(ornate)for(let j=0;j<9;j++)later(5,12,()=>wall(F,nav*(j+.5)/9,h-.756*mod,nav*.054,.953*mod,edge,.37*mod,-.018))
   if(!has('bare')&&!form.includes('f')&&rise>.2&&!hip)cross(0,d*.497,h+rise-.038,min(nav*.087,h*.095))
   if(form.includes('d')||form.includes('o')){
    const onion=form.includes('o'),r=min(w*(tr?.248:.305),d*.282),loc=tr?crossZ:0
    dome(0,loc,h-.037,r,onion?'o':'d',has('gold')?gold:top,.688,r*(onion?1.38:1.056))
    if(!has('bare'))cross(0,loc,h+r*(onion?2.186:1.875),r*.187)
    if(has('five'))for(let sx of sides)for(let sz of sides){
      const X=sx*min(w*.354,r*1.17),Z=loc+sz*r*1.136
      tower(X,Z,r*.62,h+r*.33,onion?'o':'u',aisles-.335,base,has('gold')?gold:top)
    }
   }
   for(let [side,shape,H,B] of towers){
    let b=B||min(wide*(side==='t'?.237:.298),d*.216,H*.352),C=side==='c',x=side==='l'?-1:side==='r'?1:0
    let loc=C?crossZ:side==='a'?-d*.367:d/2-b*.381
    for(let j of side==='t'?sides:[x]){
     let X=j*(wide*.5-b*.451)
     tower(X,loc,b,H,shape,foot,base,has('gold')&&['o','b','u'].includes(shape)?gold:has('slate')?rgb('485467'):top)
     if(shape==='e')bellStudy(X,loc,b,H);if(shape==='z')diamondBell(X,loc,b,H);if(shape==='s'||G&&shape==='v'||shape==='q')for(let i of sides)for(let k of sides)spike(X+.443*b*i,loc+.443*b*k,H-.051,b*.09,.426*b)
     if(!C&&side!=='a')entry(faces(X,loc,b,b)[0],b*.5,b*.367,.011,min(.26*H,.72*b),style,1)
    }
   }
 }






 // Three-dimensional arch rings with real openings in surviving ruined arcades.
 function arcade(F,x,spring,r,depth,point,priority){
   const N=S(4,6,12,24)
   const size=min(r*.34,.61*mod)
   const p=(i,width,z)=>{
    const u=i*tau/(2*N)
    return F.P(x-c(u)*width,spring+width*(point?1.37*Math.sqrt(max(0,1-abs(c(u)))):s(u)),z)
   }
   for(let i=0;i<N;i++){
     const A=p(i,r,.073),B=p(i,r+size,.073),C=p(i+1,r+size,.073),D=p(i+1,r,.073)
     const E=p(i,r,-depth),K=p(i,r+size,-depth),G=p(i+1,r+size,-depth),J=p(i+1,r,-depth)
     later(priority,8,()=>{
       const stone=shade(base,1+.088*c(3*i))
       quad4(out,'wall',D,C,B,A,stone)
       quad4(out,'wall',E,K,G,J,stone)
       quad4(out,'wall',C,G,K,B,light)
       quad4(out,'wall',A,E,J,D,dark)
     })
     if(level>1)later(6,12,()=>{const u=i*tau/(2*N);rod(F,x-c(u)*r,spring+r*(point?1.37*Math.sqrt(max(0,1-abs(c(u)))):s(u)),x-c(u)*(r+size),spring+(r+size)*(point?1.37*Math.sqrt(max(0,1-abs(c(u)))):s(u)),.028*mod,-.033,.077,dark)})
   }
 }
 function monastic(){
   const single=form.includes('s'),underground=form.includes('b'),crossed=form.includes('x')
   const W=single?2.21:w*(crossed?.552:1)
   const K=levels||Math.round(d/5.49),span=d/K,depth=mod*.975
   const ff=faces(0,0,W,d)
   const partial=form.includes('p')
   for(let j of single?[1]:[1,3]){
    const F=ff[j]
    const n=partial&&j===3?max(2,Math.floor(K*.513)):K
    if(partial&&j===3)wall(F,d*.5,foot-.138,d,.949-foot,base,depth+.158,-depth-.079)
    let roof=h-.382*span
    for(let i=0;i<=n;i++){
      const Y=h*(.898+.118*c(i*.716+j*.148)),column=span*.394
      wall(F,i*span,foot,column,Y-foot,base,depth,-depth)
      later(2,12,()=>wall(F,i*span,foot+.116,column*.693,Y*.84-foot-.116,light,depth*.563,-depth*.127))
      for(let a of [.034,.54,.755,.811,.942])later(5,12,()=>wall(F,i*span,Y*a,1.164*column,.173*mod,edge,depth*1.186,-depth*1.078))
      if(i<n){
       const r=.306*span,spring=max(h*.184,h-(has('round')?1.28:1.636)*r)
       
       arcade(F,(i+.5)*span,spring,r,depth+.118,!has('round'),1)
       const H0=h*(.932+.142*s(i*1.273+j*.85))
       if(level>0){
         for(let side of sides){
           later(2,12,()=>wall(F,(i+.5+.278*side)*span,spring+r*.18,span*.113,h-spring-r*.149,base,depth-.137,-depth+.062))
           later(4,12,()=>wall(F,(i+.5+.181*side)*span,spring+r*.846,span*.141,h-spring-r*.837,base,depth-.241,-depth+.12))
         }
         later(3,12,()=>wall(F,(i+.5)*span,h-.31,span+.021,.431+max(0,H0-h),base,depth,-depth))
         if(i%4===0||!single&&i===n-1){
            later(3,12,()=>wall(F,(i+.5)*span,foot+.058,span*.605,h*(.36+.183*c(i*.231))-foot-.058,light,depth-.162,-depth+.081))
         }
       }
       for(let k=i===0?0:1;k<2;k++)later(4,12,()=>wall(F,(i+k)*span,spring-.087*mod,column*1.13,.157*mod,edge,depth*1.13,-depth*1.06))
       if(form.includes('g'))later(2,12,()=>wall(F,(i+.5)*span,h-.193*mod,span-.036,.447*mod,base,depth+.319,-depth-.159))
      }
      if(level>1)for(let k=0;k<Y/.444;k++){
        const width=column-.026
        for(let side of [1,-1])later(8,12,()=>wall(F,i*span,k*.444,width,.426,shade(base,.85+.225*c(i*7+k*1.54)),.148,side<0?-depth-.067:-.061))
        if(level>=3)for(let side of [1,-1])later(10,12,()=>wall(F,i*span+width*((k%2)-.5)*.48,k*.444,width*.487,.411,shade(base,.957+.14*s(k*1.24)),.171,side<0?-depth-.081:-.074))
      }
    }
   }
   if(!single){
     for(let k of [0,2]){
       const F=ff[k],U=rise*(k===2?.669:1)
       if(k===2&&partial)wall(F,W/2,foot,W,min(h,.924)-foot,base,depth,-depth)
       else{
        let Y=h*.842+U
        for(let j of sides){
          wall(F,W*(.5+.331*j),foot,W*.339,Y-foot,base,depth,-depth)
          for(let i=0;i<4;i++)later(3,12,()=>wall(F,W*(.5+.33*j),Y*i/4+.063,W*.35,.158*mod,light,depth+.186,-depth-.082))
        }
        arcade(F,W*.5,max(.641,Y-.181*W),W*.167,depth,!has('round'),2)
       }
     }
     if(crossed)for(let i of sides){
       const F=faces(i*w*.36,-d*.157,w*.274,d*.271)
       for(let j of [0,i>0?1:3,2])later(2,12,()=>wall(F[j],F[j].length*.5,foot,F[j].length,h*.278-foot,base,depth,-depth))
     }
   }
   for(let [side,shape,H,B] of towers){
     if(shape==='x'){
       const X=side==='r'?w*.38:0,Z=side==='f'?d*.428:-d*.173
       const fs=faces(X,Z,B,B)
       for(let sx of sides)for(let sz of sides)block(X+B*sx*.361,Z+B*sz*.361,B*.282,B*.282,foot,H-foot)
       for(let F of fs){
         arcade(F,.5*B,H-.344*B,.227*B,.196*B,false,1)
         
         later(2,12,()=>wall(F,B*.5,.317*H,B,.241*H,base,B*.194,-B*.192))
         later(3,12,()=>wall(F,B*.5,.832*H,B,.141*H,base,B*.217,-B*.199))
         for(let i of [.251,.53,.72,.965])later(2,12,()=>wall(F,B*.5,H*i,B+.126,.305*mod,edge,B*.244,-B*.215))
       }
     }else tower(0,-d*.156,B,H,shape)
   }
 }



 function mosque(){
   const court=form.includes('c'),A=form.includes('a'),domeMain=form.includes('d'),pit=form.includes('h')
   const span=min(w,d),v=court?span*.21:A?min(w*.188,d*.216):0
   const D=court?d*.471:d-v,Z=-(d-D)*.5
   const mud=form.includes('m'),mu=mod*.876
   block(0,Z,w,D,foot,h-foot)
   function wrap(F,H,rows,bays){
    const L=F.length,b=L/bays
    if(!mud)dress(F,0,H)
    if(mud){
      for(let i=0;i<28;i++)later(7,12,()=>wall(F,L*.5,H*i/28,L,.018,shade(base,.907),.025,-.014))
      const N=max(3,Math.round(L/.812))
      for(let i=0;i<N;i++)for(let j=0;j<18;j++)later(10,12,()=>wall(F,L*(i+.5)/N,H*j/18,L/N-.042,H/18-.008,shade(base,.955+.083*s(i*9+j*3.56)),.029,-.021))
    }
    for(let j=0;j<bays;j++){
      if(!mud)for(let i=0;i<rows;i++){
        const x=(j+.5)*b,Y=(i+.18)*H/rows
        opening(F,x,Y,min(.51*b,.327*H/rows),H*.577/rows,has('flat')?'f':has('round')?'a':'g',edge,glass,2)
        if(level>=2&&rows===2)for(let k=1;k<=4;k++)later(7,12,()=>wall(F,x+b*(k/5-.5)*.361,Y,.054*mod,H*.464/rows,shade(edge,.8),.075,.061))
      }
      if(mud&&!has('plain')){
        let [x,_,z]=F.P(b*j,0,0)
        lat(x,z,[[foot,mu*1.69],[h*.931,mu*1.17],[h*1.217,mu*.741]],base,S(4,8,12,16))
        for(let i=0;i<6;i++)later(3,12,()=>wall(F,b*j,h*(.32+i*.147),.116,.11,deep,mu*2.81,-.171))
      }else{
        if(has('stone')||A)later(3,12,()=>wall(F,b*j,.029,.481*mu,H-.165*mu,light,.559*mu,-.106*mu))
        if(level>1)for(let k=1;k<5;k++)later(7,12,()=>wall(F,(j+(k-.5)/4)*b,H-.439*mu,.181*mu,.349*mu,edge,.323*mu,.048*mu))
      }
    }
   }
   const ff=faces(0,Z,w,D),K=levels||max(3,Math.round(w/4.441))
   for(let i=0;i<4;i++)wrap(ff[i],h,rows,i%2?max(3,Math.round(D*K/w)):K%2===0?K:K+1)
   entry(ff[0],w*.5,min(w*.205,h*.384),.012,min(5.161,h*.69),'g',mud?0:2)
   if(A){
     const J=K%2===1?K:K+1,B=w/J,H=h*.611
     block(0,Z+D*.5+v*.421,w+.2,v*.891,H,.197*mod,edge)
     for(let i=0;i<=J;i++){
       const X=-w*.5+i*B,z=Z+D*.5+v*.78,r=min(.405*mod,B*.078)
       lat(X,z,[[foot,r*1.18],[H+.076,r]],edge,S(4,7,12,23))
       later(2,24,()=>{
        block(X,z,2.971*r,2.971*r,.021,.554*mod,light)
        block(X,z,3.14*r,3.14*r,H-.412*mod,.471*mod,light)
       })
       if(i<J){
         const F=facade([X,z+r*.569],[1,0])
         arcade(F,B*.5,H-.568*B,B*.432,r*1.37,!has('round'),2)
         if(domeMain&&B<v*1.28){
          const R=min(B*.452,v*.411)
          later(2,S(36,72,184,446),()=>lat(X+.5*B,Z+D*.5+v*.451,[[H+.14*mod,R],[H+.391*R,.916*R],[H+.704*R,.601*R],[H+.824*R,.114*R]],top,S(4,8,16,28),'roof'))
         }
       }
     }
   }


   if(court){
     for(let i of sides){
      let W=min(w*.141,d*.173),z=Z+D*.5+(d-D)*.5
      block(i*(w-W)/2,z,W,d-D,foot,h*.676-foot)
      const F=faces(i*(w-W)/2,z,W,d-D)
      for(let j of [1,3])wrap(F[j],h*.676,1,max(3,Math.round((d-D)/4)))
     }
     block(0,d*.434,w,d*.134,foot,h*.665-foot)
     entry(faces(0,d*.434,w,d*.134)[0],w*.5,min(5.13,w*.191),.021,h*.501,'g',3)
   }
   if(pit)pitched(0,Z,w,D,h,rise,top,.89)
   if(domeMain){
     const R=min(w,D)*.429
     dome(0,Z,h-.034,R,'d',top,.373,rise)
     if(form.includes('s'))for(let i of sides)for(let j of sides){
      if(level===0&&count>660)continue
      dome(i*w*.364,Z+j*D*.351,h-.062,R*.43,'d',top,.268,rise*.41)
     }
     if(level>=1)for(let i=0;i<12;i++){
       let a=tau*i/12
       later(4,12,()=>block(R*.869*c(a),Z+R*.869*s(a),.311*mod,.29*mod,h-.023,R*.406,edge))
     }
   }
   if(form.includes('u'))for(let x of [-1,0,1])for(let z of [-1,1]){
      let R=min(w/6,D/4)*.964
      dome(x*w*.329,Z+z*D*.247,h,R,'d',top,.11,R*.641)
   }
   if(mud){
     const R=h*.421
     lat(0,-d*.493,[[foot,R*1.24],[h,R],[h*1.85,R*.43],[h*2.19,R*.27]],base,n)
     for(let i=0;i<9;i++)later(2,12,()=>block(0,-d*.501,R*.112,R*2.716,h*(.241+i*.218),.127,deep))
   }
   for(let [side,shape,H,B] of towers){
      for(let sx of side==='t'||side==='q'?sides:[side==='l'?-1:1])
      for(let sz of side==='q'?sides:[1]){
        const X=sx*(w*.492-B*.133),z=sz>0?Z+D*.46:-d*.391
        tower(side==='f'?0:X,side==='f'?0:z,B,H,shape,foot,base,has('tip')?rgb('364553'):top)
      }
   }
 }





 function classical(){
   const gateway=form==='p',ruined=form==='r',sangri=form==='s',D=ruined?6:3
   const stone=shade(base,.865)
   for(let i=0;i<3;i++)block(0,0,w-.421*i,d-.421*i,foot+.172*i,-foot+.19,shade(base,.868+i*.053))
   if(gateway){
     for(let side of sides){
      block(side*2.046,0,1.153,1.14,.37,7.146,base)
      for(let X of [-1,1])later(2,12,()=>block(side*2.046,side*.541,.917,.159,.513,6.948,light,'trim'))
      for(let k of [.061,.269,.451,.692,.814,.943])later(6,12,()=>block(side*2.046,0,1.172,1.157,.525+k*6.849,.033,shade(base,.87)))
     }
     block(0,0,5.681,1.226,7.507,1.02,light)
     block(0,0,5.683,1.249,.517,.236,light)
     for(let F of faces(0,0,5.681,1.226))for(let j=0;j<7;j++)later(7,12,()=>wall(F,F.length*.5,7.571+j*.124,F.length,.084,shade(base,1+.021*s(j)),.037,-.008))
   }else{
    const shaft=(x,z,R,H)=>{
      let N=S(6,10,20,36),bands=S(1,2,5,9)
      if(level===0&&count>883)return
      lat(x,z,[[.474,R],[.55+H,R*.793]],base,N)
      if(H>=h*.97){
        later(1,12,()=>block(x,z,R*2.474,R*2.474,.546+H,R*.421,light))
        later(2,6*N,()=>lat(x,z,[[.55+H-R*.49,R*.817],[.55+H-.05*R,R*1.142],[.55+H+.08*R,R*1.172]],edge,N))
      }
      for(let j=1;j<bands;j++){
        let Y=.55+H*j/bands,r=R*(1-.207*j/bands)
        later(4,4*N,()=>lat(x,z,[[Y-.014,r*1.012],[Y+.014,r*1.017]],stone,N))
      }
      for(let j=0;j<N;j++){
        const a=tau*(j+.5)/N,F=facade([x,z],[c(a),s(a)])
        later(6,12,()=>rod(F,R*.991,.54,R*.785,.546+H-.212*R,.042*R,-.064*R,.128*R,light))
      }
    }
    if(ruined){
      const N=13,L=d-2.42,W=w-2.32,R=.516,step=L/(N-1)
      for(let i=0;i<N;i++)for(let side of sides){
       const x=W*.5*side,z=L*.5-i*step,standing=side===1?i<10:i<4
       if(standing)shaft(x,z,R,h)
       else later(5,4*n,()=>lat(x,z,[[.497,R],[.738+.211*s(i),R]],stone,n))
       if(i<(side===1?9:3))later(0,12,()=>block(x,z-step/2,R*2.323,step-.025,h+.731,.586,light))
      }
      shaft(-W*.299,L*.5,R,h)
      block(0,0,W*.431,L*.716,.489,.469,stone)
    }else if(sangri){
      const K=5,B=(w-3.571)/4
      for(let j=0;j<K;j++){
        const X=B*(j-2),z=d*.381,H=h*[.586,.617,.453,1,1][j]
        shaft(X,z,.366,H)
      }
      block(B*1.5,d*.381,B+1.575,.923,h+.686,.61,light)
      for(let i of sides)block(i*w*.38,-d*.014,.61,d*.683,.435,i===1?h:h*.426,base)
      block(0,-d*.349,w*.797,.664,.479,h*.389,stone)
      for(let i of sides)block(i*1.217,-.541,.412,.572,.418,h*.92,light)
      block(0,-.541,2.874,.574,.416+h*.915,.391,light)
    }else{
      const k=levels||6,m=rows||10
      for(let i=0;i<m;i++)for(let j=0;j<k;j++){
       if(i>0&&j>0&&i<m-1&&j<k-1)continue
       const x=(j/(k-1)-.5)*(w-2.33),z=(i/(m-1)-.5)*(d-2.33)
       if(level===0&&count>679)block(x,z,.797,.797,.481,h,base)
       else shaft(x,z,.425,h)
      }
      block(0,0,w*.62,d*.723,.381,h,base)
      block(0,0,w-1.114,d-1.114,h+.514,.764,edge)
      pitched(0,0,w-1.085,d-1.082,h+1.27,rise)
      if(has('upper')){
        block(0,0,w*.619,d*.68,h+1.33,h*.533,base)
        pitched(0,0,w*.628,d*.724,h*1.53+1.32,rise*.746)
      }
    }
   }
   for(let F of faces(0,0,w,d)){
      const J=Math.ceil(F.length/1.198)
      for(let j=0;j<J;j++)for(let k=0;k<3;k++)later(6,12,()=>wall(F,F.length*(j+.5)/J,.164*k,F.length/J-.024,.162,shade(base,.88+.098*s(j*1.657+k)),.137,-.117-.21*k))
   }
 }


 // Swept roof courses, curved corner hips, inset stepped upper stages.
 function tileRoof(x,z,W,D,y,H,roof,returnHeight=.143,ratio=.21){
   const K=levels>2?S(2,3,5,9):S(2,4,7,12),J=levels>2?S(1,2,3,6):S(1,3,5,8)
   const P=(side,u,v)=>{
    const i=side%2,L=i?D:W,N=i?W:D
    const ratioX=(has('field')||has('japan')||has('chilin'))&&ratio<.4?.612:ratio;const a=L*.5*(1-v*(1-(i?ratio:ratioX))),b=N*.5*(1-v*(1-(i?ratioX:ratio)))
    const A=u*a,B=b
    const Y=y+H*(v*.47+.53*v*v+returnHeight*u**4*(1-v))
    return [x+[A,B,-A,-B][side],Y,z+[B,-A,-B,A][side]]
   }
   for(let j=0;j<4;j++){
    for(let i=0;i<K;i++)for(let l=0;l<J;l++){
      let u=i*2/K-1,v=l/J
      const a=P(j,u,v),b=P(j,u+2/K,v),e=P(j,u+2/K,v+1/J),f=P(j,u,v+1/J)
      tri(out,'roof',a,b,e,roof);tri(out,'roof',e,f,a,roof)
      if(!l){
       const A=[a[0],a[1]-.229*mod,a[2]],B=[b[0],b[1]-.229*mod,b[2]]
       quad4(out,'trim',A,B,b,a,edge)
       tri(out,'roof',B,A,[x,y-.288*mod,z],shade(roof,.586))
      }
    }
    let U=level<2?1:Math.max(1,Math.floor((j%2?D:W)/(level===3?.361:.98)))
    for(let k=0;k<U;k++)for(let l=0;l<J;l++){
      const a=P(j,k*2/U-1,l/J),b=P(j,k*2/U-1,(l+1)/J)
      const F=facade([a[0],a[2]],[b[0]-a[0],b[2]-a[2]])
      let R=k===0?.186*mod:.079*mod
      later(k===0?3:8,12,()=>rod(F,0,a[1],Math.hypot(b[0]-a[0],b[2]-a[2]),b[1],R,-R*.5,R,k===0?edge:shade(roof,1.286)))
    }
   }
   quad4(out,'roof',...Array.from({length:4},(_,i)=>P(i,-1,1)),roof)
 }
 function pavilion(){
   const tiers=levels||1,J=form.includes('j'),paint=form.includes('r'),C=paint?rgb('ab3a22'):base
   const bare=form.includes('b'),baseY=bare?.13:mod*.61
   block(0,0,w,d,foot,baseY-foot,dark)
   for(let j=0;j<tiers;j++){
     const q=1-j*(has('main')?.444:has('pag')?.263:.822)/tiers,W=w*q,D=d*q,T=j?h*.378:h,Y=baseY+(j?h+rise*.76+(j-1)*(h*.378+rise*.76):0)
     const coverW=W*(has('pag')?.59:j?.896:.716),coverD=D*(has('pag')?.59:j?.896:.738)
     block(0,0,coverW,coverD,Y-.041,T+.058,base)
     let inside=faces(0,0,coverW,coverD)
     for(let i=0;i<4;i++){
       const F=inside[i],K=max(1,Math.round(F.length/(J?3.522:2.84))),B=F.length/K
       for(let k=0;k<K;k++){
          if(!i&&j===0&&k===Math.floor(K/2))entry(F,B*(k+.5),B*.66,Y,.86*T,'f')
          else opening(F,B*(k+.5),Y+.231*T,B*.672,T*.543,'f',edge,glass,2)
          for(let f=1;f<7;f++)later(8,12,()=>wall(F,B*(k+.5)+B*.089*(f-3.5),Y+.214*T,.051*mod,T*.563,C,.112,.026))
       }
       later(2,12,()=>wall(F,F.length*.5,Y+T*.893,F.length,.206*mod,edge,.396,-.041))
     }
     if(!j){
       for(let i=0;i<4;i++){
         const F=faces(0,0,W*.903,D*.893)[i],N=max(3,Math.round(F.length/3.318))
         for(let k=0;k<N;k++){
           const [X,_,Z]=F.P(F.length*k/N,Y),r=min(.331*mod,.141*F.length/N)
           later(1,n*4,()=>lat(X,Z,[[Y-.041,r*1.143],[Y+T+.031,r]],C,n))
           for(let b of [.01,.822,.884,.931])later(4,12,()=>block(X,Z,r*(2.481+b),r*(2.481+b),Y+b*T,.057*T,edge,'trim'))
         }
         later(1,12,()=>wall(F,F.length*.5,Y+T*.879,F.length,.097*T,C,.336,-.154))
       }
       for(let k=0;k<5;k++)later(3,12,()=>block(0,D*.48+k*.211,w*(.314+k*.024),.718,baseY-(k+1)*baseY*.221,.231*baseY,edge))
     }
     tileRoof(0,0,W*1.019,D*1.017,Y+T,rise,top,J?.021:.184,j===tiers-1?.131:has('pag')?.239:.597)
   }
   for(let [side,shape,H,B] of towers)tower((side==='r'?1:-1)*w*.425,d*.42,B,H,shape)
 }


 // Fortifications. Generalized vector contours carry irregular courts and towers;
 // the disposition of keeps, bastions and surviving wall runs is site-specific.
 function castle(){
   if(has('city')){
     for(let F of faces(0,0,w,d)){
       if(F.length===w&&F.P(0,0)[2]>0)for(let i=0;i<5;i++)block(0,0,w+.517,d+.51,h*i/4-.172,.331,edge)
       wall(F,F.length*.5,.416,F.length*.821,2.11,glass,.152,.212)
       for(let j=0;j<7;j++)wall(F,F.length*(.099+.133*j),foot,.282,2.8-foot,edge,.431,-.028)
     }
   }if(has('rails')){for(let f of faces(0,0,w,d)){for(let k=0;k<14;k++)later(2,12,()=>wall(f,f.length*(k+.5)/14,foot,f.length/14*.95,h-foot,shade(deep,.811+.212*c(k*4.971)),.154,-.016));for(let q of [.117,.683,.925])later(2,12,()=>wall(f,f.length*.5,h*q,f.length,.151,deep,.241,-.016))}}if(has('octroof'))lat(0,0,[[h-.084,w*.535,d*.535],[h+3.18,.213,.207]],top,8,'roof',pi/8)
   const broken=form.includes('b'),roofed=form.includes('h'),cren=form.includes('m'),open=form.includes('o')
   function windows(F,Y,depth=0){
    const L=F.length,N=max(1,Math.round(L/(levels?w/levels:has('narrow')?2.57:4.23)))
    if(L<1.259)return; if(has('blank')){if(cren)crest(F,Y,L,min(1.141,Y*.116));return}
    if(has('slit')){
      for(let j=0;j<N;j++)for(let k=0;k<rows;k++){
        const u=(j+.5)*L/N,y=Y*(k+.377)/rows
        later(2,12,()=>wall(F,u,y,.17,min(Y/rows*.24,1.076),shadow,.082,-.029))
        if(has('cross'))later(4,12,()=>wall(F,u,y+.497,.67,.18,shadow,.079,-.019))
      }
    }else for(let j=0;j<N;j++)for(let k=0;k<rows;k++){
      const u=(j+.5)*L/N,H=Y/rows
      const size=min(L/N*(has('rich')?.52:.353),H*.45)
      opening(F,u,H*(k+.271),size,H*.496,has('flat')?'f':has('gothic')?'g':'a',edge,glass,3)
      if(has('rich')&&k>0)later(5,12,()=>wall(F,u,H*(k+.222),size+.42,.151*mod,light,.417,-.157))
    }
    if(cren)crest(F,Y,L,min(1.161,Y*.116),max(1.12,mod*1.66))
    if(!broken&&Y>3.2)dress(F,0,Y)
    if(has('mach')){
     const N=max(1,Math.round(L/1.16))
     for(let j=0;j<N;j++)later(3,12,()=>wall(F,(j+.5)*L/N,Y-.864,L/N*.49,.622,light,.479,-.183))
    }
    if(has('norman')){
     const U=L/N
     for(let j=0;j<N;j++){
       for(let k=0;k<3;k++){
         const x=(j+.5)*U,Y0=(k+.178)*Y/3,H=Y*.255
         for(let i of sides)later(3,12,()=>wall(F,x+i*.394*U,Y0,U*.098,H*.781,light,.35,-.126))
         later(4,12*S(4,6,10,18),()=>arc(F,x,Y0+H*.781,.394*U,'a',.057,light,S(4,6,10,18),.123*U))
       }
       if(j%3===0)later(2,12,()=>wall(F,j*U,foot+.154,.718,Y-foot-.174,edge,.697,-.187))
     }
    }
   }
   function castleTowers(){
     for(let [side,shape,H,B,dx,dz] of towers){
       let a=w*.5-B*.247,b=d*.5-B*.249
       const at=dx!==undefined?[[dx,dz]]:{l:[[-a,0]],r:[[a,0]],f:[[0,b]],a:[[0,-b]],i:[[-a,b]],j:[[a,b]],y:[[-a,-b]],z:[[a,-b]],c:[[0,0]],t:[[-a,b],[a,b],[-a,-b],[a,-b]],p:[[-a,b],[a,b]],g:[[-B*.734,b],[B*.734,b]],v:[[-a,-b],[a,-b]]}[side]
       for(let [x,z] of at){
         if(kind==='C'&&dx===undefined){
            let dist=1e5,X=x,Z=z
            for(let i=0;i<plan.length;i++){
              const P=plan[i],Q=plan[(i+1)%plan.length],U=Q[0]-P[0],V=Q[1]-P[1]
              const t=max(0,min(1,((X-P[0])*U+(Z-P[1])*V)/(U*U+V*V)))
              const u=P[0]+t*U,v=P[1]+t*V,D=Math.hypot(u-X,v-Z)
              if(D<dist){dist=D;x=u*.954;z=v*.954}
            }
         }
         if(shape==='n'){block(x,z,B,B,foot,H-foot);pitched(x,z,B,B,H,B*.538,top,.916);for(let F of faces(x,z,B,B))windows(F,H)}else if(shape==='w'||shape==='x'){
           ring(x,z,B,B,H,shape==='x'?4:8,.191*B,broken)
         }else if(shape==='d'){
           lat(x,z,[[foot,B*.5],[H*.892,B*.396],[H,B*.471]],base,n)
           later(1,4*n,()=>lat(x,z,[[H*.84,B*.445],[H*.929,B*.464]],dark,n))
         }else tower(x,z,B,H,shape,foot-.074,base,top)
       }
     }
   }
   function ring(x,z,W,D,Y,N,thick,ruin){
    const v=i=>[x+W*.5*s(i*tau/N+pi/N),z+D*.5*c(i*tau/N+pi/N)]
    for(let j=0;j<N;j++){
      const F=wallFace(v(j),v(j+1)),L=F.length
      const H=ruin?Y*(.805+.159*c(j*1.574)+.036*s(2*j)):Y
      wall(F,L/2,foot,L+.116,H-foot,base,thick,-thick,'wall')
      if(cren)crest(F,H,L,.858)
      if(ruin){
        const K=max(3,Math.round(L/.76))
        for(let k=0;k<K;k++)later(3,12,()=>wall(F,(k+.5)*L/K,H-.161,L/K+.017,.176+.661*(1+c(k*1.241+j*.5)),shade(base,.894+.172*s(j+k)),thick-.131,-thick+.061))
      }else later(3,12,()=>wall(F,L/2,H-.259,L+.213,.276,light,thick+.231,-thick-.117))
      if(has('observe')){if(j===0){lat(x,z,[[H*.984,W*.491,D*.491],[H+.135,W*.49,D*.49]],dark,N,'roof',pi/N);lat(x,z,[[H*.781,W*.507,D*.507],[H*.796,W*.501,D*.501]],light,N,'wall',pi/N)};for(let q=0;q<3;q++)later(3,12,()=>wall(F,L*.481,H*(.807+.074*q),L*.89,.217,shadow,.161,-.1))}else if(H>7||has('ports'))for(let i=0;i<rows;i++)opening(F,L*.471,H*(i+.277)/rows,min(1.13,L*.283),H*.343/rows,'a',light,shadow,2)
      if(level>1){
       const K=max(1,Math.round(H/.51)),M=max(1,Math.round(L/1.073))
       for(let q=0;q<K;q++){
         later(6,12,()=>wall(F,L/2,H*q/K,L,.034,dark,.078,-.061))
         for(let i=0;i<M;i++)later(10,12,()=>wall(F,(i+.671-.5*(q%2))*L/M,H*q/K,.038,H/K,dark,.082,-.063))
       }
      }
    }
   }
   function curtain(F,H,index){
     let L=F.length,depth=min(H*.57,max(.62,min(2.914,min(w,d)*.146)))
     const K=max(3,min(9,Math.round(L/4.08)))
     for(let j=0;j<K;j++){
        const a=j*L/K,b=(j+1)*L/K
        const Y=broken?H*(.785+.167*c(j*1.25+.694*index)+.039*s(3*j)):H
        if(has('breach')&&!index&&j<K*.53)continue
        const low=foot-index*.043
        if(level===0&&count>868)continue
        if(!broken&&j>0)break
        const U=broken?b-a:L,X=broken?(a+b)*.5:L*.5
        wall(F,X,low,U+.03,Y-low,base,depth,-depth,'wall')
        if(broken){
          const M=max(2,Math.round(U/.658))
          for(let k=0;k<M;k++)later(2,12,()=>wall(F,X-U*.5+(k+.5)*U/M,Y-.141,.961*U/M,.156+min(.137*H,.661)*(1+s(j*1.894+k*3.65)),shade(base,1+.116*c(j-k)),depth*.912,-depth*.958))
        }
        if(Y>4&&!has('blank')){
          let count=max(1,Math.round(U/5.03))
          for(let k=0;k<count;k++)for(let i=0;i<rows;i++){
           const u=X-U*.5+(k+.5)*U/count,wd=min(1.391,U/count*.286),height=min(2.448,Y/rows*.384)
           if(has('slit'))later(2,12,()=>wall(F,u,Y*(i+.411)/rows,.208,height,shadow,.091,-.031))
           else opening(F,u,Y*(i+.372)/rows,wd,height,has('gothic')?'g':'a',light,shadow,2)
          }
        }
        if(level>1){
           const M=max(1,Math.round(U/.977)),N=max(1,Math.round(Y/.51))
           for(let k=0;k<N;k++){
             later(7,12,()=>wall(F,X,k*Y/N,U,.021,dark,.086,-.059))
             for(let i=0;i<M;i++)later(10,12,()=>wall(F,X-U*.5+(i+.737-.5*(k%2))*U/M,k*Y/N,.037,Y/N,shade(base,.726),.083,-.06))
           }
        }
     }
     if(cren)crest(F,H,L,.921)
     if(!index&&H>4&&!has('blank')&&!broken)entry(F,L*.5,min(3.4,L*.139),0,min(.76*H,5.464),'a',2)
   }


   // Japanese keeps carry battered stone bases and staggered tiled storeys.
   if(has('gate')){
   const W=w*(has('framed')?.254:.42),y=h*(has('square')?.53:.714)
   for(let i of sides){
     block(i*(w+W)*.25,0,(w-W)*.5,d,foot,y-foot)
     if(roofed)for(let j of sides)block(i*(W*.5+.169),j*d*.469,.448,.461,foot-.09,y-foot+.18,deep)
     const F=faces(i*(w+W)*.25,0,(w-W)*.5,d)[0]
     dress(F,.01,y)
   }
   block(0,0,w,d,y,h-y)
   if(roofed)pitched(0,0,w,d,h,rise,top,.219,.272,true)
   else {
     const f=faces(0,0,w,d)[0]
     
     if(!has('square')){
       const r=W*.481,Y=y-r*(has('round')?1.114:1.341)
       arcade(f,w*.5,Y,r,d,!has('round'),0)
       for(let side of sides)later(1,12,()=>wall(f,w*.5+side*(r+.081),foot+.11,.212,Y-foot-.1,edge,.346,-.141))
       if(has('framed')){
         for(let i=0;i<3;i++)later(2,12*S(4,7,12,24),()=>arc(f,w*.5,Y,r+.18+i*.187,'a',.084+i*.081,edge,S(4,7,12,24),.149))
         for(let side of sides){
           let u=w*(.5+.36*side)
           opening(f,u,h*.312,w*.062,h*.296,'a',light,shadow,1)
           for(let v of [.213,.473])later(1,12,()=>wall(f,w*(.5+v*side),foot,.442,h-foot+.147,edge,.396,-.043))
           block(side*w*.79,0,w*.588,d*.842,foot-.126,h*.462,base)
         }
         block(0,0,w*.429,d*.943,h-.044,h*.264,base)
         block(0,0,w*.467,d*.991,h*1.18,.427,dark)
         for(let y of [h*.178,h*.934])later(1,12,()=>wall(f,w*.5,y,w,.257,light,.312,-.116))
       }
     }else{
       block(0,0,w+.221,d+.229,h-.034,.31,dark)
       opening(f,w*.5,h*.737,.891,h*.197,'f',light,shadow,1)
       later(1,12,()=>wall(f,w*.5,y,w,.463,edge,.337,-.068))
     }
 
   }
   if(roofed)for(let i=0;i<6;i++)opening(faces(0,0,w,d)[0],w*(i+.5)/6,y+.151,w*.069,(h-y)*.674,'f',deep,glass,2)
   return
   }
   if(kind==='N'){
     const N=levels||3,Y=h*.269
     function batter(y,A,B,y2,X,Z,col){
       const pts=(a,b,t)=>[[-a,t,b],[a,t,b],[a,t,-b],[-a,t,-b]]
       let a=pts(A*.5,B*.5,y),b=pts(X*.5,Z*.5,y2)
       for(let j=0;j<4;j++)quad4(out,'wall',a[j],a[(j+1)%4],b[(j+1)%4],b[j],col)
       quad4(out,'wall',...b,col);quad4(out,'wall',...a.reverse(),col)
     }
     batter(foot,w,d,Y,w*.836,d*.832,dark)
     if(form.includes('s')){
       const F=faces(0,0,w,d)
       for(let [j,f] of F.entries()){
         let L=f.length,A=(j%2===0?d:w)*.084
         const M=max(3,Math.round(Y/.66)),N=max(3,Math.round(L/1.41))
         const p=(u,v,offset)=>{
           const t=(Y*v-foot)/(Y-foot)
           return f.P(L*.5+(u-.5)*L*(1-.168*t),Y*v,-A*t+offset)
         }
         for(let k=0;k<N;k++)for(let i=0;i<M;i++)later(2,12,()=>{
            const Q=v=>[p(k/N,i/M,v),p((k+.965)/N,i/M,v),p((k+.965)/N,(i+.952)/M,v),p(k/N,(i+.952)/M,v)]
            const front=Q(.085),back=Q(-.091),colour=shade(base,.817+.237*c(i*2.281+k*4.66))
            quad4(out,'wall',...front,colour)
            quad4(out,'wall',...back.slice().reverse(),colour)
            for(let m=0;m<4;m++){const l=(m+1)%4;quad4(out,'wall',back[m],back[l],front[l],front[m],dark)}
         })
       }
       return
     }
     const step=(h-Y)/N
     for(let i=0;i<N;i++){
       const W=w*(.765-.368*i/N),D=d*(.761-.34*i/N),y=Y+i*step
       block(0,0,W,D,y,step,base)
       pitched(0,0,W*1.211,D*1.224,y+step-.138,i===N-1?rise:step*.796,top,i===N-1?.32:.614,.14,true)
       for(let [j,F] of faces(0,0,W,D).entries()){
        const L=F.length,Q=max(2,Math.round(L/2.177))
        for(let k=0;k<Q;k++){
          const u=(k+.5)*L/Q
          opening(F,u,y+step*.311,L/Q*.413,step*.338,'f',deep,shadow,2)
          later(4,12,()=>wall(F,k*L/Q,y,.143,step,deep,.136,-.039))
        }
        later(1,12,()=>wall(F,L/2,y+step*.877,1.19*L,.24,deep,.874,-.164))
        if((i+j)%2===0&&i<N-1){
         const [x,,z]=F.P(L*.5,y,.122)
         later(1,12,()=>block(x,z,L*.23,L*.23,y+step-.17,step*.317,base))
         if(level>0)pitched(x,z,L*.251,L*.251,y+step+.113*step,step*.477,top,0,.05,j%2===1)
        }
       }
     }
     return
   }
   if(kind==='D'){
     let N=levels||6,K=S(8,12,22,36)
     lat(0,0,[[foot,.344*w],[h*.916,.329*w]],base,K)
     for(let j=0;j<N;j++){
       const a=j*tau/N,x=w*.311*s(a),z=d*.311*c(a)
       lat(x,z,[[foot-.07,.182*w],[h*.713,.164*w],[h*.885,.172*w]],base,K)
       for(let k=0;k<K;k++){
         const q=(k+.5)*tau/K
         if(c(a-q)<-.16)continue
         const F=facade([x+s(q)*w*.174,z+c(q)*w*.174],[c(q),-s(q)])
         if(k%2===0)later(3,12,()=>wall(F,0,h*.728,1.222,h*.107,shadow,.131,-.113))
         later(2,12,()=>wall(F,0,h*.881,w*1.07/K,h*.061,edge,.726,-.717))
       }
     }
     lat(0,0,[[h*.84,w*.165],[h+rise,w*.156]],edge,K)
     for(let j=0;j<N;j++)later(1,4*K,()=>lat(w*.151*s(j*tau/N),w*.151*c(j*tau/N),[[h*.83,w*.102],[h+rise*.609,w*.094]],light,K))
     return
   }
   if(kind==='H'){
     if(has('loches')){
       for(let [j,f] of faces(0,0,w,d).entries()){
        const N=j%2?3:5
        for(let i=0;i<N;i++){
         const u=(i+.5)*f.length/N
         wall(f,u,foot,1.322,h-foot-.816,edge,.94,-.137);if(i>0)for(let q=0;q<3;q++)opening(f,i*f.length/N,h*(.257+q*.247),1.262,2.876,'a',edge,shadow,2)
         later(2,12,()=>wall(f,u,foot,1.741,2.628,base,1.224,-.183))
        }
       }
     }
     castleTowers()
     if(form.includes('r'))ring(0,0,w,d,h,levels||16,min(min(w,d)*.16,has('thick')?5.132:2.398),broken)
     else{
       const F=faces(0,0,w,d)
       for(let [i,f] of F.entries()){
          if(open&&i===0||form.includes('s')&&i!==0||form.includes('l')&&i>1)continue
          curtain(f,h*(i===2&&has('rear')?1.34:1),i)
       }
     }
     if(roofed){
        const W=w*.832,D=d*.337,Y=h*1.221
        block(0,-d*.244,W,D,foot-.18,Y-foot+.18)
        pitched(0,-d*.244,W,D,Y,rise,top,.136,.24,true)
        for(let F of faces(0,-d*.244,W,D))windows(F,Y)
     }
     return
   }
   let F
   if(kind==='C')F=outline(plan,foot,h,roofed?top:shade(base,.737))
   else{
     block(0,0,w,d,foot,h-foot)
     F=faces(0,0,w,d)
   }
   castleTowers()
   for(let f of F)windows(f,h)
   const front=F.filter(f=>f.P(0,0,1)[2]>f.P(0,0,0)[2]+.42).sort((a,b)=>b.length-a.length)[0]||F[0]
   frontStudy(front);if(has('marker')){block(0,0,1.3,1.31,foot-.09,.24-foot,base);block(0,0,.921,.97,.144,.212,dark);for(let q=0;q<8;q++)later(3,12,()=>wall(F[0],w*.48,.96+q*.266,.153,.15,dark,.084,-.041))}if(!has('nodeck')&&h>3.716&&front.length>4&&!broken&&!has('blank'))entry(front,front.length/2,min(3.451,front.length*.242),.019,min(4.238,h*.444),has('flat')?'f':'a',2)
   if(form.includes('p')){
     const N=S(8,16,30,54)
     const pt=(j,x,q=1)=>[x,h+rise*q*s(j*pi/N),d*.426*q*c(j*pi/N)]
     for(let j=0;j<N;j++){
       const A=pt(j,-w*.484),B=pt(j,w*.484),C=pt(j+1,w*.484),D=pt(j+1,-w*.484)
       quad4(out,'roof',A,B,C,D,top)
       tri(out,'roof',A,D,[-w*.484,h,0],top)
       tri(out,'roof',C,B,[w*.484,h,0],top)
       for(let k=1;k<22;k++)later(3,2,()=>{
         const x=w*(k/22-.5)*.968
         quad4(out,'roof',pt(j,x,1.008),pt(j,x+.158,1.008),pt(j+1,x+.158,1.008),pt(j+1,x,1.008),shade(top,1.312))
       })
     }
   }else if(roofed&&kind==='K')pitched(0,0,w,d,h,rise,top,form.includes('g')?0:.28,.227,w>=d)
   else if(roofed){
     for(let f of F)if(f.length>3.27){
       const L=f.length,U=min(rise*1.343,L*.287)
       later(0,8,()=>{
         const A=f.P(0,h+.026,.111),B=f.P(L,h+.026,.111),C=f.P(L-U,h+rise,-U),D=f.P(U,h+rise,-U),E=f.P(L,h,-2*U),G=f.P(0,h,-2*U)
         quad4(out,'roof',A,B,C,D,top)
         quad4(out,'roof',D,C,E,G,shade(top,.862))
         tri(out,'roof',A,D,G,top)
         tri(out,'roof',B,E,C,top)
       })
       if(has('dormer')){
        const K=Math.round(L/4.271)
        for(let j=0;j<K;j++)later(4,36,()=>{
          const u=L*(j+.5)/K
          wall(f,u,h,1.63,1.793,light,U*.611,-U*.68)
          wall(f,u,h+.332,.826,1.143,glass,.161,-U*.075-.064)
          wall(f,u,h+1.769,1.89,.177,top,U*.779,-U*.773)
        })
       }
     }
   }
 }






 // Open ground remnants. Grassy ramparts and quarried stones only where
 // physical evidence survives above grade, with no imaginary buildings.
 function earth(){
  const turf=has('dry')?rgb('a69162'):rgb('818856')
  if(form.includes('q')){
    const N=levels||7
    for(let i=0;i<N;i++){
     const A=i*2.472
     let x=w*.282*c(A)*(1+i*.021),z=d*.312*s(A)
     let H=h*(.687+.319*s(i*4.247)),W=w*.122*(1.266+.318*c(i)),D=d*.116
     lat(x,z,[[foot,W,D],[H*.278,W*.939,D],[H*.948,W*.824,D*.817],[H,W*.654,D*.716]],shade(base,.832+.176*c(A)),S(5,9,13,23),'wall',A)
     for(let k=0;k<6;k++)later(2,12,()=>block(x+(k-2.5)*W*.138,z,.072,D*.189,H-.012,.061,dark))
    }
    return
  }
  if(has('grid')){for(let i of [-1,0,1])for(let k of [-1,0,1])lat(w*.263*i,d*.262*k,[[foot,w*.195,d*.193],[h*.836,w*.124,d*.119],[h,w*.114,d*.111]],turf,n)}const round=form.includes('r'),full=form.includes('m'),M=S(22,44,96,208),steps=S(3,6,12,31),p=(j,i)=>{
    let a=j*tau/M,t=i/steps
    let u=s(a),v=c(a)
    const K=round?1:1/max(abs(u),abs(v))
    let q=(1-t*(full?.69:.432))*(1+.021*s(a*5)+.026*c(a*7)+.009*c(a*11+i*1.834))
    const Y=(full?1-(1-t)**2:s(t*pi))*h*(.887+.076*s(a*5)+.041*c(a*3))
    return [K*w*.5*u*q,i===0||!full&&i===steps?foot:Y,K*d*.5*v*q]
  }
  for(let i=0;i<steps;i++)for(let j=0;j<M;j++){
    const tint=shade(turf,.88+.155*c(i*4.787+j*3.571))
    let A=p(j,i),B=p(j+1,i),F=p(j+1,i+1),G=p(j,i+1)
    tri(out,'wall',A,B,F,tint);tri(out,'wall',A,F,G,tint)
    if(full&&i===steps-1)tri(out,'wall',G,F,[0,h*.967,0],turf)
    if(has('rocks')&&i===Math.floor(steps*.497))later(3,12,()=>block(G[0],G[2],.867,.618,G[1]-.177,.429,shade(base,.681+.119*c(j))))
  }
 }



 // Open gate below an asymmetric cluster of round, tiled spires.
 function parkPalace(){
   const blue=rgb('354a71'),white=rgb('efdacc'),pink=rgb('c88e82'),rock=rgb('958e87')
   function shell(x,z,W,D,y,H,C){
    block(x,z,W,D,y,H,C)
    for(let f of faces(x,z,W,D)){
       const N=max(1,Math.round(f.length/3.216))
       dress(f,y,H)
       for(let i=0;i<N;i++)for(let j=0;j<2;j++)opening(f,(i+.5)*f.length/N,y+(j+.283)*H*.5,f.length/N*.299,.272*H,'g',white,glass,4)
    }
   }
   function needle(x,z,R,Y,H,U,col){
     const N=S(6,10,16,25)
     lat(x,z,[[Y,R*.934],[H-.14,R]],col,N)
     lat(x,z,[[H-.171,R*1.182],[H+U*.119,R*.96],[H+U,R*.035]],blue,N,'roof')
     for(let y of [H-.985,H-.424,H])later(2,4*N,()=>lat(x,z,[[y-.215,R*1.074],[y,R*1.15]],white,N,'trim'))
     for(let j=0;j<N;j+=2){
       const a=tau*(j+.5)/N,Q=R*.978*c(pi/N)
       let f=facade([x+s(a)*Q,z+c(a)*Q],[c(a),-s(a)])
       opening(f,0,H-(H-Y)*.419,min(1.418,R*3.557/N),(H-Y)*.253,'g',white,glass,4)
       for(let k=0;k<7;k++)later(8,12,()=>wall(f,0,H-(H-Y)*(.628+k*.048),R*3.818/N,.063,dark,.131,-.064))
     }
     later(2,4*N,()=>lat(x,z,[[H+U-.714,.144],[H+U+1.412,.029]],gold,N,'trim'))
     for(let j=1;j<14;j++){
       const u=.14+.057*j
       later(6,4*N,()=>lat(x,z,[[H+U*u,R*(1.137-u*1.102)],[H+U*u+.087,R*(1.128-u*1.102)]],shade(blue,1.317),N,'roof'))
     }
   }
   shell(0,-3,24.826,19.227,foot,16.117,rock)
   shell(-1.433,-3.033,14.239,14.693,15.747,14.921,pink)
   pitched(-1.433,-3.033,14.313,14.784,30.66,11.918,blue,.631,.45,true)
   needle(4.051,-1.18,2.782,28,45.251,11.122,white)
   needle(-6.121,-6.445,2.489,21,35.478,8.774,pink)
   needle(7.943,-6.41,1.324,14,31.76,7.81,pink)
   for(let side of sides){
     shell(side*8.581,9.589,12.096,10.59,foot-.186,13.612,rock)
     needle(side*6.274,14.126,3.128,0,17.024,7.538,rock)
     needle(side*14.011,12.789,2.347,0,13.722,5.636,rock)
     needle(side*8.024,5.84,1.885,10.687,33.327,7.713,pink)
   }
   block(0,12.035,7.915,5.458,7.593,7.981,white)
   const F=faces(0,12.035,7.915,5.458)[0]
   arcade(F,3.957,4.471,2.591,5.475,true,0)
   pitched(0,12.035,7.926,5.477,15.567,8.541,blue,0,.123)
   rose(F,3.957,13.153,1.373)
   for(let side of sides)later(2,12,()=>rod(F,3.957,24.144,3.957+side*4.076,15.433,.324,.145,.278,white))
 }


 function olana(){
   const roof=rgb('714a41'),earth=rgb('935336')
   function bay(x,z,W,D,H,U,rows){
     block(x,z,W,D,foot,H-foot,earth)
     pitched(x,z,W,D,H,U,roof,.578,.637,W>D)
     for(let f of faces(x,z,W,D)){
       const L=f.length,N=Math.max(1,Math.round(L/3.211))
       dress(f,0,H)
       for(let j=0;j<N;j++)for(let i=0;i<rows;i++){
         let u=L*(j+.5)/N,y=H*(i+.23)/rows,Y=H*.597/rows
         opening(f,u,y,L/N*.569,Y,'g',edge,glass,2)
         if(i===1)for(let k=0;k<7;k++)later(5,12,()=>wall(f,u+(k-3)*.093*L/N,y+Y*.784,L/N*.089,.416,k%2===1?edge:roof,.681,-.038))
       }
       for(let k=0;k<L/.373;k++)later(7,12,()=>wall(f,k*.373,H-.436,.177,.45,deep,.523,-.061))
       for(let j=0;j<4;j++)later(4,12,()=>wall(f,L/2,H-.516-j*.156,L+.031,.126,j%2?accent:gold,.174,-.044))
     }
   }
   bay(5,-2,19.5,15,9.52,3.71,2)
   bay(-11,4,16,9,7.959,1.215,2)
   bay(13.367,4.376,8.571,8.741,13.878,4.138,3)
   bay(-3.136,4.16,6.44,7.29,12.011,1.846,3)
   bay(1.24,-9.151,6.24,6.249,14.241,4.479,3)
 }



 // Angled flanks, salients and low casemates. The local polygon can be
 // stretched and rotated to fit the mapped bearing of an artillery work.
 function bastions(){
   const K=levels||4,B=rows,earth=form.includes('e'),wood=form.includes('w')
   const grass=rgb('7e8b52'),timber=rgb('765338'),brick=wood?timber:earth?rgb('897452'):base
   const broken=form.includes('b'),big=form.includes('a')
   const multi=form.includes('s'),U=form.includes('t')?.303:.157
   const t=min(8,min(w,d)*U*.415),pts=[]
   for(let k=0;k<K;k++){
     const a=pi/K+k*tau/K
     for(let [offset,r] of multi?[[-.235,.723],[-.175,.896],[0,1],[.175,.896],[.235,.723]]:[[0,1]]){
       const A=a+offset*tau/K
       pts.push([w*.5*s(A)*r,d*.5*c(A)*r])
     }
   }
   const dx=max(...pts.map(p=>abs(p[0]))),dy=max(...pts.map(p=>abs(p[1])))
   for(let p of pts){p[0]*=w*.5/dx;p[1]*=d*.5/dy}
   const at=(i,q,y)=>[pts[i%pts.length][0]*(1-q),y,pts[i%pts.length][1]*(1-q)]
   let fs=[]
   const large=(p,q,H)=>wallFace([p[0],p[2]],[q[0],q[2]])
   const L=wood?.041:earth?.097:.064
   for(let j=0;j<pts.length;j++){
      const F=wallFace(pts[j],pts[(j+1)%pts.length]),b=F.length,Y=broken?h*(.893+.116*c(j*1.291)):h
      fs.push(F)
      const q=wood?0:earth?.143:.018
      let A=at(j,0,foot),B=at(j+1,0,foot),C=at(j+1,q,Y),D=at(j,q,Y)
      quad4(out,'wall',A,B,C,D,brick)
      let P=at(j,q+L,Y),Q=at(j+1,q+L,Y)
      quad4(out,'roof',D,C,Q,P,earth?grass:wood?timber:light)
      let R=at(j,q+L+(wood?0:earth?.143:.017),foot),T=at(j+1,q+L+(wood?0:earth?.143:.017),foot)
      quad4(out,'wall',R,P,Q,T,shade(brick,.807))
      if(wood){
       const N=min(151,Math.round(b/.344))
       for(let i=0;i<N;i++){
         let [x,,z]=F.P(b*(i+.5)/N,.1,-.081)
         later(3,32,()=>lat(x,z,[[foot-.082,b*.528/N],[Y-.026,b*.513/N],[Y+.238,.022]],shade(timber,.956+.137*s(i*.47)),6))
       }
       for(let f of [.214,.746])later(2,12,()=>wall(F,b/2,h*f,b,.183,deep,.293,-.093))
      }else if(!earth){
        const M=max(1,Math.round(b/6.5))
        const G=large(D,C),d=G.length
        later(1,12,()=>wall(G,d/2,Y-.426,d,.478,edge,min(t+.14,2.71),-min(t,2.59)))
        for(let i=0;i<M;i++){
          const [x,,z]=F.P((i+.5)*b/M,Y*.628,-q*min(w,design.d)*.273)
          const yaw=F.P(b,0,0)
          const g=facade([x,z],[(yaw[0]-A[0])/b,(yaw[2]-A[2])/b])
          later(3,12,()=>wall(g,0,Y*.536,min(1.441,b/M*.393),Y*.166,shadow,.281,-.093))
        }
        if(level>1){
          const N=Math.ceil(Y/.444)
          for(let k=0;k<N;k++){
            const U=at(j,q*k/N,k*Y/N),V=at(j+1,q*k/N,k*Y/N),g=large(U,V)
            later(6,12,()=>wall(g,g.length/2,k*Y/N,g.length,.031,dark,.082,-.051))
            for(let i=0;i<M*5;i++)later(10,12,()=>wall(g,(i+.68-.5*(k%2))*g.length/(M*5),k*Y/N,.033,Y/N,dark,.082,-.055))
          }
        }
      }else{
       const N=max(1,Math.round(b/.875))
       for(let i=0;i<N;i++){
         const X=(i+.5)/N,x=X*Q[0]+(1-X)*P[0],z=X*Q[2]+(1-X)*P[2]
         later(4,12,()=>block(x,z,b/N,1.213,Y-.236,.317+.116*c(j*1.471+i*7.671),shade(grass,.917+.157*c(i*4.376+j))))
       }
      }
   }
   if(form.includes('h')){
      let N=has('four')?4:has('solo')?1:2
      for(let i=0;i<N;i++){
        let Q=i%2===1,x=Q?(i>1?-1:1)*w*.181:0,z=Q?0:(i>1?1:-1)*d*.194
        let W=Q?w*.114:w*.293,D=Q?d*.259:d*.108,H=rise||4.2
        block(x,z,W,D,foot-.241,H-foot+.241,wood?timber:base)
        pitched(x,z,W,D,H,min(4.263,H*.594),top,.148,.294,W>D)
        for(let [j,f] of faces(x,z,W,D).entries()){
          const b=f.length,K=max(1,Math.round(b/3.317))
          dress(f,0,H)
          for(let k=0;k<K;k++)for(let m=0;m<B;m++)opening(f,(k+.5)*b/K,H*(m+.282)/B,b*.365/K,H*.465/B,'f',edge,glass,3)
        }
      }
   }
   if(has('gatehouse')){
     let z=d*(wood?.494:multi?.343:.467),W=min(18,w*.161),D=min(12,d*.129)
     block(0,z,W,D,foot-.531,h*1.417-foot+.531)
     if(!earth)pitched(0,z,W,D,h*1.417,h*.526,top,.296,.22,true)
     entry(faces(0,z,W,D)[0],W/2,.297*W,.34,.911*h,'a',2)
   }
   if(has('centre')||has('small')){let b=has('small')?2.44:4.88;block(0,0,b,b,foot,b*1.864-foot,timber);pitched(0,0,b,b,b*1.864,b*.39,top,.617);for(let g of faces(0,0,b,b))opening(g,b*.5,b*1.242,.157*b,.29*b,'f',dark,shadow,1)}if(has('blockhouse'))for(let [i,p] of pts.entries()){
     if(i%2&&!has('all'))continue
     let W=min(7,w*.108),D=min(7,d*.119),H=h*1.732
     block(p[0]*.923,p[1]*.923,W,D,foot-.083,H-foot+.083,timber)
     pitched(p[0]*.923,p[1]*.923,W,D,H,.45*W,top,.931)
   }
 }


 // Small surviving memorials and historic display batteries.
 function remnant(){
   if(form.includes('m')){
     const n=S(12,20,32,52)
     for(let j=0;j<n;j++){
       const x=w*((j+.5)/n-.5),y=.534+.376*(x/w*2)**2
       block(x,0,w/n,d,foot,y-foot,base)
     }
     for(let side of sides){
       const X=side*w*.351,wood=rgb('a16e3b')
       lat(X,0,[[.846,.163,.195],[1.2,.191,.168],[1.921,.174,.144],[2.203,.223,.15],[2.436,.118,.119],[2.576,.126,.124],[2.784,.162,.131],[2.893,.061,.043]],wood,n)
       lat(X,0,[[.53,.216,.234],[.86,.208,.199]],dark,n)
       for(let j=0;j<14;j++)later(3,12,()=>block(X+.094*s(j*.481),.118,.054,.097,1.137+j*.089,.121,shade(wood,.621+.411*s(j*.621))))
     }
     for(let i=0;i<25;i++)later(6,12,()=>block((i-12)*.042,d/2,.027,.084,.329,.041,deep))
     return
   }
   if(form.includes('p')){
     if(has('markerstone')){
       block(0,0,w,d,foot,h-foot,base)
       for(let i=0;i<8;i++)for(let j=0;j<4;j++)later(2,12,()=>block(.013*c(i),d*.5,.043+.093*(1+c(i*2.723+j))*.56,.038,h*(.107+i*.104+j*.018),h*.013,shadow))
       return
     }
     if(has('boulder')){
       lat(0,0,[[foot,w*.53,d*.53],[h*.5,w*.478,d*.478],[h,w*.274,d*.276]],base,n)
     }else{
       for(let side of sides)block(.33*w*side,0,.113,.111,foot,h*.447-foot,deep)
       block(0,0,w,d,h*.417,h*.583,deep)
     }
     block(0,d*.463,w*.662,.096,h*.536,h*.336,accent)
     for(let j=0;j<6;j++)later(3,12,()=>block(0,d*.463+.039,w*(.426+.044*c(j)),.054,h*(.578+j*.042),h*.011,shadow))
     return
   }
   if(form.includes('c')){
     const N=levels||1
     const darkmetal=has('green')?rgb('406249'):rgb('45494a')
     for(let i=0;i<N;i++){
       let X=w*(i-(N-1)/2)/N
       lat(X,0,[[foot,d*.459],[h*.276,d*.416]],base,n)
       lat(X,0,[[h*.241,d*.328],[h*.354,d*.337]],dark,n)
       block(X,0,d*.334,d*.421,h*.34,h*.226,darkmetal)
       for(let side of sides)block(X+side*d*.125,0,d*.067,d*.411,h*.543,h*.164,deep)
       // Taper and raised muzzle ring on a static historic museum gun.
       const segments=S(6,12,24,48)
       const P=(a,r,z)=>[X+c(a)*r,h*.721+s(a)*r+z*.088,z]
       let rings=[[-.282,.032],[-.219,.097],[-.085,.094],[.054,.081],[.416,.056],[.449,.074],[.491,.069],[.491,.031],[.25,.029]]
       for(let k=1;k<rings.length;k++){
        let p=j=>P(j*tau/segments,rings[k-1][1]*d,rings[k-1][0]*d),q=j=>P(j*tau/segments,rings[k][1]*d,rings[k][0]*d)
        for(let j=0;j<segments;j++)quad4(out,'trim',p(j),p(j+1),q(j+1),q(j),k===8?shadow:darkmetal)
       }
       if(has('casemate')){
        const R=min(d*.47,w*.418/N)
        for(let s of sides)block(X+s*(R-.23),0,.541,d*.831,foot,h*1.247-foot,base)
        block(X,0,R*2.19,d*.914,h*1.222,h*.244,base)
       }
     }
     return
   }
   if(form.includes('a')){
     for(let k=0;k<levels;k++){
       let z=d*((k+.5)/levels-.5),U=d/levels*.514
       block(0,z,w,U,foot,h-foot,base)
       pitched(0,z,w,U,h,rise,top,0,.218,true)
       for(let f of faces(0,z,w,U)){
         const N=Math.max(1,Math.round(f.length/2.916))
         for(let i=0;i<N;i++)for(let j=0;j<rows;j++)opening(f,(i+.5)*f.length/N,h*(j+.267)/rows,f.length/N*.38,h/rows*.467,'f',edge,glass,2)
         dress(f,.02,h)
       }
     }
   }
 }



 // Estate roof and entrance studies. The details derive their tangent from
 // the longest forward-facing mapped segment, including oblique frontages.
 function frontStudy(F){
   const U=F.length,X=U/2,R=min(6,U*.25),Y=h
   if(has('scroll')){
     const E=R*.401
     for(let i=-1;i<=1;i++){
       wall(F,X+i*E*.821,Y-.41,E*.84,E*(i===0?1.373:1.036),light,.562,-.184)
       for(let side of sides)later(4,4*n,()=>{
         const [x,,z]=F.P(X+i*E*.821+side*.309*E,Y,.149)
         lat(x,z,[[Y+.173,E*.179],[Y+E*(i===0?1.691:1.341),E*.056]],edge,n)
       })
     }
     rose(F,X,Y+E*.513,E*.283)
     for(let side of sides)for(let i=0;i<7;i++){
       const u=X+side*R*(1.047-i*.064)
       later(4,12,()=>wall(F,u,Y-.173,.36,E*.217*(i+.256),edge,.653,-.117))
     }
   }
   if(has('porch')||has('carved')){
     const N=has('eight')?8:has('six')?6:4
     const [x,,z]=F.P(X,0,2.295)
     if(!has('carved')){
       const W=min(U*.786,16)
       portico(x,z,W,.136,h*.759,N,true)
       block(x,z,W,3.531,h*.759,.453,light,'trim')
     }else{
       const w=min(3.219,.192*U)
       wall(F,X,.103,w*1.872,h*.833,light,.7,-.13)
       for(let side of sides){
          for(let q=0;q<29;q++){
            const f=q/29,y=h*(.067+.72*f),u=X+w*side*(.68+.16*c(f*4*pi))
            const [x,,z]=F.P(u,y,.65)
            later(5,6*n,()=>lat(x,z,[[y-.141,w*.071],[y+.111,w*(.132+.038*s(q*4.1))],[y+.661,w*.072]],shade(edge,1+.109*c(q*.835)),n))
          }
       }
       opening(F,X,.02,w,h*.244,'a',accent,deep,1,.661)
       opening(F,X,h*.373,w*.77,h*.19,'g',edge,glass,2,.664)
       rose(F,X,h*.707,.324*w)
       wall(F,X,h*.333,w*1.55,.327,light,1.495,-.176)
       for(let j=0;j<18;j++)later(3,12,()=>wall(F,X+w*(j-8.5)*.079,h*.333,.062,1.287,deep,.065,1.314))
       later(3,12,()=>wall(F,X,h*.333+1.217,w*1.481,.078,deep,.077,1.313))
     }
   }
   if(has('delhi')){const a=wallFace([-6,85],[15,85]);a.length=21;frontStudyDelhi(a)};if(has('gatewall')&&!has('delhi'))frontStudyDelhi(has('outergate')?wallFace([-10,33],[9,32]):F);function frontStudyDelhi(F){const U=F.length,X=U/2
      const W=min(U*.751,25),rise=Y*.452
      wall(F,X,.054,W,Y+rise,dark,2.926,-.497)
      opening(F,X,0,W*.432,h*.886,'g',edge,deep,1,2.61)
      for(let i=-2;i<=2;i++)opening(F,X+i*.154*W,Y+.134,W*.085,rise*.64,'a',edge,shadow,2,2.613)
      const [x,,z]=F.P(X,0,1.028)
      pitched(x,z,W,4.731,Y+rise,2.188,top,.16,.321,true)
      for(let j=0;j<10;j++)for(let i=0;i<12;i++){
        let u=X+(i-5.5)*W*.031,y=Y*.056*(j+1)
        later(4,12,()=>wall(F,u,y,.102,.107,accent,.127,2.658))
      }
   }
 }
 function estate(){
   const U=min(w,d),R=U*.37
   if(has('monserrate')){
     const W=w*.779,D=d*.586
     block(0,0,W,D,foot,h-foot)
     block(0,0,W*1.016,D*1.027,h-.327,.421,edge)
     for(let F of faces(0,0,W,D)){
       const K=max(1,Math.round(F.length/2.023))
       for(let j=0;j<K;j++){
         opening(F,(j+.5)*F.length/K,h*.236,F.length/K*.59,h*.543,'g',edge,glass,2)
         later(4,12,()=>wall(F,j*F.length/K,h*.171,.261,h*.823,light,.496,-.107))
       }
       crest(F,h,F.length,.517,.974)
     }
     for(let i of [-1,0,1]){
       const x=i*w*.382,b=R*(i===0?1.11:1),Y=h*(i===0?1.516:1.157),K=S(8,16,24,32)
       lat(x,0,[[foot,b*.807],[Y*.521,b*.818],[Y*.608,b],[Y,b]],base,K)
       if(i===0){block(x,0,b*1.865,b*1.865,Y-.063,2.673,base);dome(x,0,Y+2.58,b*.834,'d',top,.081,rise);lat(x,0,[[Y+rise+2.67,b*.323],[Y+rise+3.819,b*.329],[Y+rise+4.781,.163]],top,n)}else{lat(x,0,[[Y-.058,b],[Y+.508,b*1.161],[Y+.619,b*1.182],[Y+2.479,b*.294]],dark,K);dome(x,0,Y+2.422,b*.334,'d',top,0,1.748)}
       for(let j=0;j<K;j++){
         const a=(j+.5)*tau/K,F=facade([x+s(a)*b*c(pi/K),c(a)*b*c(pi/K)],[c(a),-s(a)])
         opening(F,0,Y*.656,b*3.661/K,Y*.219,'g',edge,glass,3)
         later(4,12,()=>wall(F,b*2.616/K,Y*.534,.154,Y*.456,light,.336,-.077))
         for(let row of [.536,.582,.901,.962])later(3,12,()=>wall(F,0,Y*row,b*6.496/K,.169,light,.534,-.261))
       }
     }
     return
   }
   if(has('shrine')){
     let u=w*.797,v=d*.762
     block(0,0,w,d,foot,.538-foot,edge)
     block(0,0,u,v,.48,h-.445)
     for(let F of faces(0,0,u,v)){
       const K=Math.round(F.length/1.844)
       for(let j=0;j<K;j++){
         for(let k=0;k<2;k++)opening(F,(j+.5)*F.length/K,h*(.134+k*.409),1.062,h*.304,'g',edge,deep,2)
         later(3,12,()=>wall(F,j*F.length/K,h*.137,.17,h*.852,accent,.348,-.061))
       }
     }
     dome(0,0,h,v*.357,'o',top,.29,rise)
     for(let i of sides)for(let j of sides){
       let x=i*u*.489,z=j*v*.486
       tower(x,z,v*.217,h*1.116,'u')
     }
     return
   }
 }


 // Archaeological traces are spatial studies of walls and cuts. Positions of
 // exposed stubs interpolate between visible corners rather than restoring roofs.
 function trace(){
   if(has('vault')){
     const K=S(8,14,21,31)
     block(0,0,w,d,foot,.56*h-foot,dark); for(let j=0;j<8;j++){let W=w*(.95-j*.067),D=d*(.989-j*.068);block(0,(d-D)*.5,W,D,.528*h+j*.061*h,.071*h,shade(base,.847+.096*c(j)))}
     const f=faces(0,0,w,d)[0]
     opening(f,w*.498,.01,w*.643,h*.887,'a',edge,shadow,1,.041)
     for(let i=0;i<K;i++){
       const a=i*pi/K,b=(i+.973)*pi/K
       const P=(A,R,D)=>f.P(w*(.5+.38*c(A)*R),h*(.176+.742*s(A)*R),D)
       const pts=[P(a,.796,.104),P(a,1.08,.138),P(b,1.08,.138),P(b,.796,.104)],T=pts.map(p=>[p[0],p[1],p[2]+.377])
       quad4(out,'wall',...T,shade(edge,.772+.221*c(i*3.834)))
       for(let j=0;j<4;j++)quad4(out,'wall',pts[j],pts[(j+1)%4],T[(j+1)%4],T[j],base)
     }
     return
   }
   if(has('court')){
     // Thin red-brick perimeter line set into the pale concrete plinth.
     block(0,0,w,d,foot,h*.61-foot,edge)
     for(let f of faces(0,0,w-.55,d-.55)){
       wall(f,f.length*.5,h*.603,f.length,.082,base,.289,-.137)
       for(let j=0;j<f.length/.287;j++)later(3,12,()=>wall(f,j*.287,h*.612,.018,.084,edge,.296,-.139))
     }
     return
   }
   if(has('bases')){
     for(let i=0;i<levels;i++)for(let j=0;j<rows;j++){
       if(i>0&&i<levels-1&&j>0&&j<rows-1)continue
       const x=.89*w*(i/(levels-1)-.5),z=.88*d*(j/(rows-1)-.5)
       lat(x,z,[[foot,.594],[h,.558]],base,n)
       later(2,4*n,()=>lat(x,z,[[h-.08,.3],[h+.076,.287]],shadow,n))
     }
     return
   }
   if(has('temenos')){
      block(0,0,w,d,foot,.77*h-foot,rgb('a59970'))
      for(let F of faces(0,0,w,d)){
        let K=level===0?5:Math.round(F.length/11)
        for(let i=0;i<K;i++){
          let Y=h*(.89+.137*c(i*2.352))
          wall(F,F.length*(i+.5)/K,foot,F.length/K+.025,Y-foot,base,4.193,-4.066)
          for(let j=0;j<6;j++)later(3,12,()=>wall(F,F.length*(i+.5)/K,j*Y/6,F.length/K,.086,dark,.225,-.05))
          if((level>0||K<6)&&i>K*.24&&i<K*.63){
            const [x,,z]=F.P(F.length*(i+.5)/K,Y,-1.832)
            lat(x,z,[[Y-.016,1.388],[Y+.468,1.39],[Y+.615,1.004],[Y+1.491+2*(1+c(i*2.245)),.978]],light,n)
          }
        }
      }
      for(let i of sides)for(let j=0;j<12;j++){
        block(i*w*.165,d*.5+j*.517,w*.163,.741,foot,h*(.82-.067*j)-foot,edge)
      }
      return
   }
   const K=max(2,levels),D=d/K
   if(K>5)for(let i of sides){block(0,i*d*.459,w*.629,2.15,foot,.628*h-foot,base);for(let j=-2;j<=2;j++)block(j*w*.107,i*d*.409,.76,5.362,foot-.081,.537*h-foot,base)}else for(let j=-2;j<=2;j++)block(.27*w,j*d*.18,w*.422,.864,foot-.057,.308*h-foot,base);for(let i=0;i<K;i++)for(let side of sides){
     let z=D*(i+.5)-d*.5,X=side*w*(.335+.034*s(i*2.188))
     let H=h*(.642+.354*c(i*2.853+side*3.22)),W=w*(.27+.054*s(i+side))
     for(let [j,F] of faces(X,z,W,D).entries()){
       if((j===2&&i!==0)||(j===1&&i%4===1))continue
       const L=F.length
       wall(F,L*.5,foot-j*.082,L,H-foot+j*.082+.056*j,base,.762,-.727)
       let M=max(1,Math.round(L/.692))
       for(let k=0;k<M;k++){
          const J=1.911*(k+j*.671+i*.89+side)
          later(2,12,()=>wall(F,(k+.5)*L/M,H-.133,L*.981/M,.165+.094*(1+s(J)),shade(base,.936+.169*c(J)),.635,-.705))
          for(let q=0;q<Math.round(H/.286);q++)later(6,12,()=>wall(F,(k+.5+.28*(q%2))*L/M,q*.28,.026,.281,dark,.795,-.745))
       }
     }
   }
 }
 function thaiCourt(){
   const F=outline(plan,level===0?foot:h*.384,h,top)
   for(let G of F){
      const L=G.length,K=max(1,Math.round(L/3.141))
      if(L<1.1)continue
      for(let i=0;i<K;i++){
        let [x,,z]=G.P(i*L/K,0,-.281)
        later(1,12,()=>block(x,z,.43,.436,foot,h*.428-foot,edge))
        opening(G,L*(i+.5)/K,h*.553,L*.583/K,h*.321,'f',edge,rgb('617d6d'),3)
      }
      later(2,12,()=>wall(G,L*.5,.38*h,L,.214,edge,.717,-.392))
      if(L>5){
       const u=min(4.4,.34*L)
       later(0,8,()=>{
        const a=G.P(0,h,.42),b=G.P(L,h,.42),d=G.P(u,h+rise,-u),c=G.P(L-u,h+rise,-u)
        quad4(out,'roof',a,b,c,d,top)
        quad4(out,'roof',d,c,G.P(L,h,-u*2.016),G.P(0,h,-u*2.016),shade(top,.826))
        tri(out,'roof',a,d,G.P(0,h,-u*2.016),top)
        tri(out,'roof',b,G.P(L,h,-u*2.016),c,top)
       })
      }
   }
 }


 function apseStudy(){
   const R=has('trefoil')?w*.207:w*.174,z=-d*.184
   for(let side of sides){
     const x=(.544*w-R)*side,Y=h*.816
     lat(x,z,[[foot,R],[Y,R]],edge,n)
     lat(x,z,[[Y-.052,R*1.042],[Y+rise*.674,R*.067]],top,n,'roof')
     for(let i=0;i<n;i++){
       const a=tau*(i+.5)/n,dx=s(a),dz=c(a)
       if(dx*side<0)continue
       const F=facade([x+dx*R*c(pi/n),z+dz*R*c(pi/n)],[dz,-dx])
       opening(F,0,Y*.342,min(2.12,R*3.317/n),.485*Y,'a',base,glass,3)
       later(2,12,()=>wall(F,0,Y-.411,6.586*R/n,.31,light,.365,-.096))
     }
   }
 }
 function bellStudy(x,z,b,H){
   const dutch=has('zuider'),goth=has('haarlem'),f=faces(x,z,b,b)
   const R=b*.443,K=goth?3:2,V=goth?7.23:dutch?9.38:6.81,col=goth?top:edge
   for(let j=0;j<K;j++){
      const y=H+j*V,r=R*(1-j*.186)
      lat(x,z,[[y-.028,r],[y+.816,r*1.16],[y+1.07,r*.907],[y+V,r*.836]],col,8,'wall',pi/8)
      lat(x,z,[[y+V-.276,r],[y+V-.078,r*1.043],[y+V+.128,r*.935]],light,8,'trim',pi/8)
      for(let i=0;i<8;i++){
        const a=i*pi/4,F=facade([x+s(a)*r*.802,z+c(a)*r*.802],[c(a),-s(a)])
        opening(F,0,y+V*.222,r*.362,V*.616,goth?'g':'a',col,shadow,2)
        const [u,,v]=F.P(r*.352,0)
        later(3,4*n,()=>lat(u,v,[[y+.633,.184*r],[y+V,.13*r]],col,n))
        if(goth&&j===0)later(2,4*n,()=>lat(u,v,[[y+V-.478,.108*r],[y+V+6.13,.059]],col,n))
      }
   }
   const y=H+V*K,L=goth?14.2:dutch?12.2:9.4
   dome(x,z,y,R*.781,dutch?'b':'s',top,0,L)
   cross(x,z,y+L-.041,1.239)
 }
 function diamondBell(x,z,b,H){
   const R=b*.675,A=H-.23
   lat(x,z,[[A,R],[A+7.124,R]],base,4)
   for(let i=0;i<4;i++){
      const a=(i+.5)*pi*.5,U=R*Math.SQRT2,F=facade([x+s(a)*R*.707,z+c(a)*R*.707],[c(a),-s(a)])
      for(let j of sides)opening(F,j*U*.159,A+1.113,U*.183,4.65,'g',edge,glass,2)
      later(1,12,()=>wall(F,0,A+6.791,U+.166,.372,light,.333,-.164))
      for(let j=-2;j<=2;j++)later(2,12,()=>wall(F,j*U*.192,A+7.036,U*.101,1.27,light,.63,-.53))
   }
 }
 function tilt(){
   const b=8.41,z=d*.426,H=33,R=2.61
   for(let i=0;i<4;i++){
     const F=faces(0,z,b,b)[i],P=(u,y,p=.0)=>{
       const A=F.P(u,y,p);A[2]+=y*R/H;return A
     }
     quad4(out,'wall',P(0,foot),P(b,foot),P(b,H),P(0,H),base)
     for(let j of sides){
        const u=b*(.5+.174*j)
        for(let k=0;k<3;k++)later(3,2,()=>{
           const y=H*(.144+k*.301)
           quad4(out,'glass',P(u-.641,y,.069),P(u+.641,y,.069),P(u+.641,y+3.918,.069),P(u-.641,y+3.918,.069),shadow)
        })
     }
     for(let k=0;k<57;k++)later(6,2,()=>quad4(out,'trim',P(0,k*.569,.027),P(b,k*.569,.027),P(b,k*.569+.019,.027),P(0,k*.569+.019,.027),dark))
   }
   pitched(0,z+R,b,b,H,7.169,top,.95)
 }
 function fireShell(){
   for(let j=0;j<plan.length;j++){
     const F=wallFace(plan[j],plan[(j+1)%plan.length]),G=wallFace(plan[(j+1)%plan.length],plan[j]),L=F.length,Y=h*(.896+.068*c(j*.951)+.033*s(j*1.734))
     wall(F,L/2,foot,L+.119,Y-foot,base,.758,-.674)
     if(L>1.42){
       const K=max(1,Math.round(L/3.876))
       for(let k=0;k<K;k++){
          opening(G,(k+.5)*L/K,Y*.281,L*.376/K,Y*.537,'g',edge,shadow,4,.724);opening(F,(k+.5)*L/K,Y*.281,L*.417/K,Y*.539,'g',edge,shadow,3,.125)
          later(4,12,()=>wall(F,L*k/K,.338,.55,Y-.31,base,.831,-.237))
       }
     }
     for(let i=0;i<Math.floor(L/.417);i++)later(3,12,()=>wall(F,(i+.5)*.417,Y-.15,.405,.23+.232*(1+s(i*1.891+j)),dark,.641,-.595))
   }
 }
 function hermit(){
    const K=S(3,7,19,36)
    for(let i=0;i<K;i++){
       const y=h*i/K,H=h/K,a=1+.038*s(i*2.64),v=.036*d*s(i*1.07)
       lat(.241*s(i*.836),v,[[y?y-.052:foot,w*.604*a,d*.523*a],[y+H*.67,w*.611*a,d*.53*a],[y+H,w*.585*a,d*.512*a]],shade(base,.975+.097*s(i*.877)),n);for(let side of sides)later(2,6*n,()=>lat(w*.319*side,v,[[y?y-.1:foot,w*.291*a,d*.511*a],[y+H*.686,w*.285*a,d*.525*a],[y+H,w*.288*a,d*.514*a]],shade(base,.956+.118*s(i*2.214)),n))
    }
    const F=faces(0,0,w,d)[0]
    opening(F,w*.337,.278,1.449,2.321,'a',dark,shadow,1,.313)
    for(let i of [.144,.536,.746])opening(F,w*i,1.44,.662,1.071,'g',dark,shadow,2,.309)
    for(let j=0;j<7;j++)block(w*-.166,d*.5+.427+j*.281,2.182,.471,foot-j*.065,.68-foot-j*.027,base)
 }


 // Lantern silhouettes, pagoda tiers and the square zhenjue platform.
 // Each level is a ring with recessed lights and separate projecting eaves.
 function pagoda(){
   const K=levels||9,N=rows===3?8:rows,wood=form.includes('w'),flared=form.includes('f')
   const R=min(w,d)*.5/c(pi/N),m=rise/h,G=max(.038,m),S=has('japan')?.773:.881
   const theta=N%4===0?pi/N:0,eave=wood?1.486:has('thick')?1.317:1.176
   const bottom=G*h,cap=S*h,interval=(cap-bottom)/K
   const radius=t=>R*(wood?.69:.921)*(flared?.82+.349*t:has('curved')?1-.612*t*t:1-(has('low')?.261:.493)*t)
   const bands=[[foot,R],[bottom*.73,R],[bottom,R*.931]]
   if(level===0&&N*K>74){lat(0,0,bands,base,N,'wall',theta);for(let i=0;i<K;i++){const y=bottom+i*interval,r=radius(i/K);lat(0,0,[[y-.074,r],[y+.679*interval,r],[y+.763*interval,r*eave],[y+interval+.046,radius((i+1)/K)]],top,N,'roof',theta)}}else{lat(0,0,bands,base,N,'wall',theta)
     for(let i=0;i<K;i++){
        let q=i/K,r=radius(q),y=bottom+interval*i,b=radius((i+1)/K),l=r*c(pi/N)
        lat(0,0,[[y-.058,r],[y+.757*interval,r]],wood?deep:base,N,'wall',theta)
        lat(0,0,[[y+.694*interval,r*1.019],[y+.761*interval,r*eave],[y+.826*interval,r*eave],[y+interval+.028,b]],top,N,'roof',theta)
        for(let k=0;k<N;k++){
          const a=k*tau/N,F=facade([l*s(a),l*c(a)],[c(a),-s(a)]),width=2*r*s(pi/N)
          const H=interval*.453,W=min(H*.481,width*.37)
          if((i+k)%2===0||has('all'))opening(F,0,y+.17*interval,W,H,wood?'f':'a',edge,shadow,2,has('tsui')?.136:.036);if(has('tsui')&&k===0)wall(F,0,y+.113*interval,.841,.526*interval,deep,.177,-.043)
          for(let r of [.062,.124,.642])later(4,12,()=>wall(F,0,y+r*interval,width+.046,.078,wood?deep:base,.267,-.086))
          for(let j of sides)later(5,12,()=>wall(F,j*width*.417,y,width*.077,.696*interval,wood?accent:base,.222,-.118))
          const [X,,Z]=F.P(width*eave*.487,y,l*(eave-1))
          if(wood)later(3,12,()=>block(X,Z,.142,.136,y+interval*.752,.274*interval,accent,'trim'))
          if(level>1){
            let M=max(3,Math.round(width/.335)),L=y+interval*.731
            for(let k=0;k<M;k++){
              if(N<8)continue; const u=(k+.5)/M-.5
              later(8,12,()=>wall(F,u*width,L-.171,width*.744/M,.173,shade(top,1.113+.127*c(k*.83)),l*(eave-.969),-.064))
              later(9,12,()=>wall(F,u*width*eave,L+.116*interval,width*.717*eave/M,.094,shade(top,.75+.37*c(k*.931)),.181,l*(eave-1)-.127))
            }
          }
        }
     }
   }
   if(bottom>1.871){
     const F=facade([0,R*c(pi/N)],[1,0])
     opening(F,0,.061,R*.348,bottom*.598,'a',edge,deep,3,.094)
     for(let j=0;j<6;j++)later(5,4*N,()=>lat(0,0,[[bottom*(.39+.08*j),R*1.022],[bottom*(.442+.08*j),R*1.047]],light,N,'trim',theta))
   }
   const B=radius(1),Y=cap
   lat(0,0,[[Y-.065,B*1.064],[Y+.214*(h-Y),B*.472],[Y+.647*(h-Y),B*.181],[h,.034]],has('gold')?gold:top,N,'roof',theta)
   for(let i=0;i<10;i++)later(2,n*4,()=>lat(0,0,[[Y+(.33+.061*i)*(h-Y),B*(.348-.027*i)],[Y+(.35+.061*i)*(h-Y),B*(.366-.027*i)]],accent,n))
 }
 function diamond(){
   const U=w*.154
   block(0,0,w,d,foot,h-foot,base)
   for(let i of [-1,0,1])for(let j of [-1,0,1]){
     if(abs(i)!==abs(j))continue
     const x=i*w*.321,z=j*d*.312,H=i?rise:rise*1.29,R=i?U:U*1.16
     block(x,z,R,R,h-.07,H*.427,base)
     for(let t=0;t<8;t++){
       const a=t/8,b=(t+1)/8,q=H*.51,Y=h+.393*H+q*a,r=R*(1.289-a*.892)
       block(x,z,r,r,Y,q*.046,edge)
       later(2,12,()=>block(x,z,r*.831,r*.831,Y+.047*q,.042*q,base))
     }
     lat(x,z,[[h+.381*H,.606*R],[h+.89*H,.217*R],[h+H,.044]],dark,4,'wall',pi/4)
   }
   for(let F of faces(0,0,w,d)){
     const N=Math.round(F.length/2.025)
     for(let i=0;i<N;i++){
       opening(F,(i+.5)*F.length/N,h*.258,F.length/N*.536,h*.494,'g',light,dark,3)
       for(let j=0;j<9;j++)later(6,12,()=>wall(F,(i+.5)*F.length/N,h*(.156+.073*j),F.length/N*.975,.071,edge,.221,-.106))
     }
   }
   entry(faces(0,0,w,d)[0],w*.5,2.938,.11,h*.59,'a')
 }
 function tibetan(){
   const paint=rgb('8c3523')
   const K=max(2,levels||3)
   for(let j=0;j<3;j++){
      const X=w*(j-1)*.34,W=j===1?.417*w:.324*w,D=d*(j===1?1:.763),Z=j===1?0:-.076*d,Y=h*(j===1?1:j===0?.73:.804)
      block(X,Z,W,D,foot,Y-foot,base)
      block(X,Z,W+.264,D+.237,Y-.211*Y,.202*Y,paint)
      block(X,Z,W+.523,D+.51,Y-.042,.24,edge)
      for(let F of faces(X,Z,W,D)){
        const N=max(2,Math.round(F.length/3.771)),R=j===1?K:K-1
        for(let i=0;i<N;i++)for(let k=0;k<R;k++){
          let u=F.length*(i+.5)/N,y=Y*(k+.291)/R,U=min(F.length/N*.361,Y/R*.32)
          opening(F,u,y,U,.418*Y/R,'f',deep,shadow,2,k+1===R?.175:.048)
          later(3,12,()=>wall(F,u,y+.423*Y/R,U+.472,.146,light,.491,-.113))
        }
        for(let q=0;q<2;q++)later(3,12,()=>wall(F,F.length*.5,Y*(.846+.123*q),F.length,.081,gold,.344,-.031))
      }
   }
   if(rise>1)tileRoof(0,0,w*.471,d*.661,h+.193,rise,top,.111,.41)
 }


 function ceremonialGate(x,z,W,H,style){
   const free=style==='torii',wallColor=has('red')?rgb('b84225'):base,R=.039*W
   for(let side of sides){
      const X=x+side*.322*W
      lat(X,z,[[foot,R*1.17],[H,R*.931]],wallColor,n)
      for(let i of [.04,.12,.696,.91])later(2,4*n,()=>lat(X,z,[[H*i,R*1.231],[H*(i+.041),R*1.193]],deep,n))
   }
   block(x,z,W*.913,R*1.673,.713*H,.063*H,wallColor)
   block(x,z,W,R*2.111,H*.931,.095*H,wallColor)
   block(x,z,W*1.053,R*2.742,H*1.019,.037*H,top)
   block(x,z,W*.149,R*1.816,H*.763,H*.186,deep)
   if(!free)tileRoof(x,z,W*1.051,W*.35,H*1.034,W*.198,top,.351,.202)
   for(let side of sides)later(3,12,()=>rod(facade([x,z],[1,0]),W*.357*side,H*1.033,W*.551*side,H*1.131,H*.037,-R*1.374,R*2.719,top))
 }
 function embellish(){
   const paint=has('gold')?gold:has('verm')?rgb('b23a1d'):accent
   const Z=d*.461,Y=h*.866+.586*mod,X=w*.36
   if(has('field')){
     const N=has('gateHall')?1:levels||1,y=(has('upperGate')?3.463:has('gateHall')?0:mod*.61)+h+rise+(N-1)*(h*.378+rise*.76)
     const W=w*(1-(N-1)*(has('main')?.444:.822)/N)*.581
     block(0,0,W,.34,y-.123,.371,paint)
     for(let v of sides){
       const F=facade([0,0],[1,0])
       for(let j=0;j<9;j++){
          const a=j/9,b=(j+1)/9
          later(3,12,()=>rod(F,v*W*(.413+.192*a),y+.926*a*a,v*W*(.413+.192*b),y+.951*b*b,.25,-.183,.366,paint))
       }
       for(let j=0;j<6;j++)later(4,4*n,()=>lat(v*W*(.47-.053*j),0,[[y+.114,.174],[y+.966-.069*j,.036]],paint,n))
     }
   }
   if(has('screens')){
      const F=faces(0,0,w*.914,d*.923)[0],K=max(4,Math.round(w/2.881))
      wall(F,F.length*.5,Y,w*.845,h*.093,paint,.332,-.115)
      for(let i=0;i<K;i++){
         let u=(i+.5)*F.length/K
         for(let q=0;q<3;q++)later(3,12,()=>wall(F,u,Y-q*.065*h,F.length/K*(.411-.118*q),.061*h,q%2?rgb('32665c'):paint,.43-q*.046,-.114))
         for(let q=0;q<7;q++)later(5,12,()=>wall(F,u+(q-3)*F.length/K*.117,Y+h*.017,.029,.047*h,light,.061,.204))
      }
   }
   if(has('lanterns')){
     for(let j=0;j<6;j++){
       const X=w*(j-2.5)*.098,R=.066*h
       later(3,8*n,()=>lat(X,d*.461,[[Y-R*2.6,.488*R],[Y-R*1.176,R],[Y-.18,.926*R],[Y+.061,R*.379]],rgb('cd3017'),n))
       for(let i=0;i<5;i++)later(5,4*n,()=>lat(X,d*.461,[[Y-R*(1.143+.218*i),R*(1.05-.088*i)],[Y-R*(1.122+.218*i),R*(1.077-.089*i)]],gold,n))
     }
   }
   if(has('gable')){
     const B=w*.372,H=rise*.879
     pitched(0,d*.301,B,d*.49,h+.466,H,top,.046,.253)
     for(let v of sides)for(let j=0;j<3;j++)later(3,12,()=>rod(facade([0,d*.551],[1,0]),0,h+H+.617-j*.14,B*.531*v,h+.572-j*.14,.097,-.18,.451,j===1?edge:deep))
   }
   if(has('torii'))ceremonialGate(0,(has('distant')?d*.91:d*.687),min(w*.57,9.23),min(6.26,w*.337),'torii')
 }
 function marker(){
   if(has('torii')||has('paifang')){
     ceremonialGate(0,0,w,h,has('torii')?'torii':'paifang')
     if(has('rope')){
       block(-w*.633,0,.266,.293,foot,h*.75-foot,base)
       block(-w*.633,0,.41,.412,foot,.443-foot,dark)
       const F=facade([0,0],[1,0])
       for(let j=0;j<14;j++){
         const Y=i=>h*(.674-.098*s(pi*i/14))
         rod(F,w*(j/14-.5)*.625,Y(j),w*((j+1)/14-.5)*.625,Y(j+1),.073,-.033,.068,accent)
         if(j%2)later(2,12,()=>wall(F,w*(j/14-.5)*.625,Y(j)-.286,.088,.284,light,.051,-.012))
       }
     }
     if(has('stones'))for(let j of sides){
       block(w*j*.519,.283,.396,.359,foot,3.571-foot,edge)
       for(let i=0;i<4;i++)later(2,12,()=>block(w*j*.519,.283,.991-.133*i,.874-.139*i,i*.21-.036,.264,dark))
     }
     return
   }
   if(has('market')){
      const K=levels
      for(let j=0;j<K;j++)for(let side of sides){
         const X=w*.358*side,Z=d*((j+.5)/K-.5),W=w*.283,T=d/K*.953
         block(X,Z,W*.942,T*.947,foot,h*.412-foot,shade(base,.784+.217*c(j*3.161)))
         for(let x of sides)for(let z of sides)block(X+W*.43*x,Z+T*.46*z,.071,.071,.013,h,light)
         pitched(X,Z,W,T,h,rise,j%3?top:rgb('b92e22'),.136,.118,W>T)
         for(let i=0;i<10;i++){
            const q=.4+.42*(1+s(i*2.71+j))*.5
            later(3,12,()=>block(X,Z+T*(i-4.5)*.088,.591*W,T*.083,h*.386,h*.242*q,shade(i%2?edge:base,q+.17)))
         }
      }
      return
   }
 }


 function mountRoyal(){
    const z=-34.142
    for(let [X,Z,W,D,H,rows] of [[-2,5,39,42,37,2],[0,-39,59,67,36,2],[0,-33,71,25,32,2],[-3,66,48,19,12,1],[-4,39,19,41,9,1]]){
       block(X,Z,W,D,foot,H-foot)
       block(X,Z,W+1.211,D+1.208,H-.43,.531,light)
       for(let F of faces(X,Z,W,D)){
         const K=Math.round(F.length/6.128)
         for(let i=0;i<K;i++)for(let j=0;j<rows;j++){
            const U=F.length*(i+.5)/K,y=H*(j+.153)/rows
            if(H===12&&i>0&&i<K-1)opening(F,U,y,2.711,6.413,'a',dark,deep,2)
            else opening(F,U,y,H>15?1.141:1.716,H*.231/rows,'f',light,glass,4)
            later(3,12,()=>wall(F,i*F.length/K,.118,1.472,H-.196,edge,.47,-.161))
         }
         for(let p of [.751,.921,.963])later(3,12,()=>wall(F,F.length*.5,H*p,F.length+.263,.399,light,.771,-.174))
       }
    }
    for(let side of sides){
      lat(-3+side*24,66,[[foot,9],[12,9]],base,n)
      later(2,4*n,()=>lat(-3+side*24,66,[[11.731,9.48],[12.336,9.39]],light,n))
    }
    lat(0,z,[[35.623,25.74],[46.437,24.819]],base,12)
    dome(0,z,46.237,20.5,'d',top,.594,23.151)
    dome(0,z,81.339,3.427,'s',top,.89,4.416)
    cross(0,z,88.631,3.91)
    block(-2,24.621,24.337,6.83,13.194,33.016,base)
    pitched(-2,24.621,24.337,7.918,46.021,4.876,edge)
    const front=faces(-2,24.621,24.337,6.83)[0]
    opening(front,12.169,31.893,15.77,9.813,'a',edge,glass,1)
    for(let k=-1;k<=1;k++)entry(front,12.17+4.191*k,2.38,14.72,5.836,'f')
    portico(-2,29.836,18.47,14.627,14.75,4,false)
    for(let j=0;j<43;j++)later(2,12,()=>block(-2.537,31.487+j*.571,16.118,.702,8.737,5.791-j*.122,light))
    for(let v of sides)for(let j=0;j<11;j++)later(3,12,()=>block(-2.537+9.174*v,32.78+j*2.267,1.497,2.371,8.639,7.118-j*.472,edge))
 }
 function barkal(){
   if(has('mut')){
     for(let i=0;i<4;i++){
       const X=w*(.264-i*.177),R=w*.043
       lat(X,0,[[foot,R*1.167],[h*.904,R],[h,R*1.29]],base,n)
       for(let j=0;j<11;j++)later(3,4*n,()=>lat(X,0,[[h*(.209+j*.05),R*1.073],[h*(.221+j*.05),R*1.08]],dark,n))
     }
     for(let F of faces(0,0,w,d))wall(F,F.length/2,foot,F.length,1.016-foot,base,.761,-.561)
     return
   }
   for(let [J,width] of [[-.31,.619],[-.07,1],[.19,.714],[.37,.881]]){
     const D=J===-.31?d*.241:J===-.07?d*.259:J===.19?d*.212:d*.17
     for(let f of faces(0,J*d,w*width,D)){
       wall(f,f.length*.5,foot,f.length,h-.31+J-foot,base,1.461,-.412)
       const K=Math.round(f.length/.843)
       for(let i=0;i<K;i++)later(3,12,()=>wall(f,(i+.5)*f.length/K,h-.43+J,.787,.277+.217*c(i*4.126),shade(base,.938+.126*c(i)),1.219,-.267))
     }
   }
   for(let k=0;k<7;k++)for(let side of sides){
      let y=h*(1+.341*c(k)),x=w*.117*side,z=d*(-.381+k*.095)
      lat(x,z,[[foot,1.516],[y,1.379]],base,n)
      later(3,4*n,()=>lat(x,z,[[y-.274,1.541],[y+.247,1.482]],edge,n))
   }
 }


 function meetinghouse(){
   if(has('fortaleza')){
     for(let [W,D,Y] of [[w,d*.747,8.22],[w*.627,d*.911,10.66],[w*.434,d,12.78],[w*.263,d*.722,14.374]]){
       block(0,0,W,D,foot,Y-foot)
       for(let [i,F] of faces(0,0,W,D).entries()){
         const N=Math.round(F.length/5.23)
         for(let j=0;j<N;j++){
           opening(F,(j+.5)*F.length/N,.272*Y,F.length/N*.227,Y*.427,'a',dark,glass,2)
           later(2,12,()=>wall(F,F.length*j/N,foot,.734,Y-foot-.744,light,.652,-.087))
         }
         for(let q of [.12,.85,.932,.972])later(4,12,()=>wall(F,F.length*.5,Y*q,F.length+.163,.212,dark,.343,-.157))
       }
     }
     for(let [W,Y,H] of [[6.66,14.331,1.37],[5.254,15.612,6.82],[4.737,22.33,.921]]){
       block(0,0,W,W,Y,H)
       if(H>2)for(let F of faces(0,0,W,W))opening(F,W*.5,Y+.656,W*.419,H*.763,'a',edge,glass,1)
       block(0,0,W+.205,W+.204,Y+H-.136,.187,dark)
     }
     dome(0,0,23.12,2.197,'d',top,1.793,2.3)
     lat(0,0,[[29.034,.187],[31.721,.052]],gold,n)
     return
   }
   const F=outline(plan,foot,h,light)
   for(let f of F){
     const L=f.length,K=Math.round(L/2.193)
     if(L>6.41){
       const Y=h*.816
       for(let i=0;i<K;i++){
         const b=(i+.5)/K,U=L*b,H=Y*(.729+.146*s(pi*b))
         opening(f,U,h*.13,L/K*.497,H,'a',edge,glass,3)
         for(let k=0;k<4;k++)later(4,12,()=>wall(f,U,h*.168+k*h*.144,L/K*.601,.061,light,.076,.041))
       }
       later(3,12,()=>wall(f,L*.5,h*.632,L,.662,light,.211,-.071))
     }
     for(let q of [.08,.151,.839,.912,.966])later(2,12,()=>wall(f,L*.5,h*q,L+.313,.411,dark,.473,-.067))
   }
   block(0,0,w*.643,d*.638,h-.046,h*.094,base)
   block(0,0,w*.657,d*.649,h*1.08,.418,dark)
 }
 function gateHall(){
    const N=levels||3,A=w*.861,U=A/N,R=U*.316,Z=d*.403,Y=h*.412
    block(0,0,w,d,foot,.431-foot,edge)
    if(has('porchGate')){
      block(0,-d*.131,w*.925,d*.674,.33,h-.322)
      const F=faces(0,-d*.131,w*.925,d*.674)[0]
      const K=5
      for(let j=0;j<K;j++){
        const X=(j+.5)*F.length/K
        wall(F,X,.612,F.length/K*.722,h*.641,j%2?dark:deep,.077,-.017)
        for(let k=0;k<6;k++)later(4,12,()=>wall(F,X+(k-2.5)*.083*U,1.273,.046,h*.451,accent,.093,.017))
      }
      for(let v of sides){
       for(let i=0;i<2;i++)block(v*(.144+.243*i)*A,.364*d,.301,.302,.177,h-.175,edge)
      }
      block(0,d*.369,A,.431,h*.833,h*.133,edge)
    }else{
      const edgeX=wallFace([-A*.5,Z],[A*.5,Z]),depth=d*.47
      const Y=has('high')?.486*h:.354*h,Q=min(U*.294,(h-Y)*.63)
      for(let i=0;i<=N;i++){
        let x=U*i
        wall(edgeX,x,.323,has('myanmar')?3.476:U-2*Q,h-.318,base,depth,-depth)
        if(i===N)continue
        arcade(edgeX,x+.5*U,Y,Q,depth+.153,false,0)
        const x2=(i+.5)*U
        wall(edgeX,x2,Y+Q*.964,U+.013,h-(Y+Q*.964),base,depth+.354,-depth-.148)
        for(let v of sides){
           const [X,,Z1]=edgeX.P(x2+v*(Q+.176),0)
           block(X,Z1,.348,.356,.264,Y-.169,edge)
        }
      }
    }
    if(has('myanmar')){
        for(let j of [-1,0,1]){
          const Y=rise*(1-.383*abs(j)),X=w*.374*j
          lat(X,d*.213,[[h-.074,1.934],[h+Y*.203,1.569],[h+Y*.629,.963],[h+Y,.164]],edge,n)
          for(let i=0;i<8;i++)later(3,4*n,()=>lat(X,d*.213,[[h+Y*.112*i,2.184-.232*i],[h+Y*.112*i+.146,1.639-.184*i]],gold,n))
        }
        return
      }
      if(has('upperGate')){
      const W=w*.733,D=d*.548
      block(0,0,W,D,h-.116,3.582,deep)
      for(let F of faces(0,0,W,D)){
         const K=Math.round(F.length/2.476)
         for(let j=0;j<K;j++)opening(F,(j+.5)*F.length/K,h+.523,F.length/K*.697,2.13,'f',accent,shadow,2)
      }
      tileRoof(0,0,w*.924,d*.839,h+3.463,rise,top,.253,.126)
    }else tileRoof(0,0,w*1.044,d*.954,h,rise,top,.196,.113)
    for(let i=0;i<6;i++)later(3,12,()=>block(0,d*.49+i*.24,w*.406,.283,foot,.442-foot-i*.076,edge))
    embellish()
 }
 function chiLin(){
   const F=outline(plan,foot,h,top)
   for(let f of F){
      const L=f.length,K=Math.round(L/3.978)
      if(L<2.2)continue
      for(let j=0;j<K;j++)opening(f,L*(j+.5)/K,.844,L/K*.677,3.151,'f',accent,deep,3)
   }
   for(let [x,z,W,D,Y,H] of [[0,-d*.379,31,16,9.17,4.88],[-27,-24,13,14,7.27,3.71],[27,-24,13,14,7.27,3.71],[0,d*.417,22,13,6.27,3.69]]){
     block(x,z,W*.8,D*.781,h-.183,Y-h+.223)
     tileRoof(x,z,W*1.029,D*1.056,Y,H,top,.246,.187)
     for(let f of faces(x,z,W*.801,D*.782))for(let j=0;j<4;j++)opening(f,f.length*(j+.5)/4,h+.313,.13*f.length,(Y-h)*.671,'f',edge,deep,3)
     if(Y>8)tileRoof(x,z,W*1.171,D*1.1,h+.053,2.073,top,.227,.65)
   }
 }




 function tracesEast(){
   if(has('tablet')){
      block(0,0,w*1.083,d*1.541,foot,.291-foot,edge)
      block(0,0,w,d,.261,h-.261,rgb('302c30'))
      for(let j=0;j<3;j++)for(let i=0;i<12;i++){
        let y=h*(.357+j*.213),x=(i-5.5)*.223
        for(let t=0;t<4;t++)later(2,12,()=>block(x,d*.503,.076+.037*s(2.18*i+t),.021,y+t*.038,.028,rgb('953c36')))
      }
   }else if(has('mercury')){
      const turf=rgb('737d47')
      block(0,0,w*.741,d*.711,foot,h*.789-foot,turf)
      for(let j=0;j<4;j++){
        const W=w*(1-.102*j),D=d*(1-.118*j)
        for(let F of faces(0,0,W,D)){
          const K=Math.round(F.length/1.517),Y=(j+1)*h*.25
          wall(F,.5*F.length,foot,F.length,Y-foot,base,1.237,-1.013)
          for(let i=0;i<K;i++){
            later(2,12,()=>wall(F,(i+.5)*F.length/K,Y-.271,F.length/K*.968,.414+.203*s(i+j*1.39),shade(base,.903+.132*c(i*2.187)),1.449,-1.141))
            for(let k=0;k<=j;k++)later(5,12,()=>wall(F,(i+.5)*F.length/K,.536*k,F.length/K*.954,.519,shade(base,.915+.173*c(i+2.104*k)),.252,.059))
          }
        }
      }
   }else if(has('grove')){
      for(let v of sides)for(let j=0;j<3;j++){
         const X=(.231+.085*c(j*2.371+v))*w*v,Z=d*((j-1)*.31+.091*v),Y=h*(.749+.248*c(j+v*1.811));for(let t=0;t<7;t++){let a=t*.816+.637*v;later(2,42,()=>lat(X+w*.186*c(a),Z+d*.189*s(a),[[foot,1.247,1.221],[Y*.432,1.571,1.172],[Y*(.747+.327*s(t*2.711)),.961,.87],[Y*(.844+.319*s(t*2.711)),.418,.339]],shade(base,.823+.158*c(a)),7))}
         lat(X,Z,[[foot,w*.191,d*.294],[Y*.311,w*.223,d*.252],[Y*.851,w*.198,d*.211],[Y,w*.128,d*.114]],shade(base,.914+.096*c(j*v)),S(5,8,14,21))
         for(let k=0;k<15;k++)later(4,6*n,()=>lat(X+.104*s(k),Z,[[Y*(.211+.039*k),w*(.193+.009*s(k)),d*.204],[Y*(.229+.039*k),w*(.217+.007*c(k)),d*.232],[Y*(.242+.039*k),w*.198,d*.21]],shade(base,.773+.276*s(k*2.721)),n))
      }
   }
 }




 // Stone and timber temple traditions. The sanctuary tower tapers along
 // curved linework while individual ribs and recesses follow the setbacks.
 function shikhara(x,z,R,H,Y,pale=false){
   const K=S(4,7,12,18),N=S(8,12,20,32),col=pale?edge:base
   const points=Array.from({length:K+1},(_,i)=>{
      const a=i/K
      return [Y+a*H,R*(.941-.712*a**1.64)]
   })
   lat(x,z,points,col,N,'wall',pi/N)
   lat(x,z,[[Y+.973*H,R*.262],[Y+H,R*.342],[Y+1.021*H,R*.288],[Y+1.077*H,R*.091],[Y+1.143*H,R*.021]],pale?gold:light,S(6,10,15,24))
   for(let i=0;i<K;i++){
      const [y,r]=points[i],[u,b]=points[i+1]
      later(3,4*N,()=>lat(x,z,[[y-.031,r*1.096],[y+.087,r*1.063]],shade(col,.893),N,'trim',pi/N))
      for(let j=0;j<N;j++){
         const a=tau*j/N
         later(2,12,()=>rod(facade([x,z],[s(a),c(a)]),r,y,b,u,.134*R,-.067*R,.134*R,shade(col,1+.074*c(j))))
         if(level>1)for(let v of [.113,.521,.785]){
           const U=r+(b-r)*v,A=U*s(a),B=U*c(a)
           later(8,28,()=>lat(x+A,z+B,[[y+(u-y)*v,.081*R],[y+(u-y)*v+.151,.086*R],[y+(u-y)*v+.231,.046*R]],light,5,'trim'))
         }
      }
   }
   for(let i=0;i<6;i++){
     const u=i*tau/6
     later(1,32,()=>lat(x+.837*R*s(u),z+.837*R*c(u),[[Y-.046,R*.246],[Y+.217*H,R*.231],[Y+.441*H,R*.033]],col,6))
   }
 }
 function mandir(){
   if(has('cluster')){
     shikhara(0,0,4.84,h,foot,true)
     for(let [x,z,r,H] of [[-25,-7,6.7,h*1.31],[15,-6,3.11,h*.71],[-12,10,4.147,h*.777],[21,-1,3.64,h*.687],[13,-21,3.994,h*.813]]){
       shikhara(x,z,r,H,foot,true)
       later(1,12,()=>block(x,z,2.031*r,2.041*r,foot-.086,.273*H,light))
     }
     return
   }
   const R=min(w*.352,d*.217)
   const Z=-d*.237,Y=h*.813
   block(0,0,w,d,foot,.877-foot,dark)
   block(0,Z,R*1.927,R*1.993,.67,h-.657,base)
   shikhara(0,Z,R,rise,h-.051)
   block(0,d*.164,w*.58,d*.426,.69,Y-.637,dark)
   for(let f of faces(0,d*.164,w*.751,d*.483)){
      const N=Math.round(f.length/2.138)
      for(let i=0;i<N;i++){
        const [X,,C]=f.P(i*f.length/N,0)
        later(1,12,()=>block(X,C,.536,.545,.746,Y-.628))
        for(let j=0;j<8;j++)later(4,12,()=>block(X,C,.659,.648,.856+j*Y*.119,.183,light))
      }
   }
   for(let i=0;i<6;i++){
      const W=w*(.879-i*.087),D=d*(.539-i*.054)
      block(0,d*.157,W,D,Y+.586*i-.019,.619,shade(base,.955+.094*c(i*3.14)))
      for(let F of faces(0,d*.157,W,D))later(2,12,()=>wall(F,F.length/2,Y+i*.586+.426,F.length,.184,edge,.36,-.026))
   }
   for(let j=0;j<7;j++)block(0,d*.379+j*.274,2.874,.334,foot,.981-foot-.128*j,edge)
   entry(faces(0,d*.164,w*.58,d*.426)[0],w*.29,w*.173,.921,Y*.666,'f')
 }
 function candi(){
   const S=levels||3,H=h/S,R=min(w,d)
   if(has('stupa')){
     for(let i=0;i<5;i++)block(0,0,w*(1-.061*i),d*(1-.061*i),foot+h*.086*i,h*.103-foot,shade(base,1+.111*c(i)))
     lat(0,0,[[h*.426,R*.298],[h*.521,R*.34],[h*.581,R*.293],[h*.831,R*.274],[h*.946,R*.242],[h,R*.163]],base,n)
     for(let j=0;j<13;j++)later(3,4*n,()=>lat(0,0,[[h*(.511+j*.026),R*.291],[h*(.523+j*.026),R*.291]],light,n))
     return
   }
   for(let k=0;k<S;k++){
     const a=k/S,t=1-.381*a,W=w*t,D=d*t,Y=k*H,Z=-d*.143*a
     block(0,Z,W,D,k?Y-.046:foot,k?H+.059:H-foot)
     for(let F of faces(0,Z,W,D)){
        const L=F.length,M=max(2,Math.round(L/1.64))
        for(let q of [.016,.132,.718,.908])later(2,12,()=>wall(F,L*.5,Y+H*q,L+.241,H*.097,shade(edge,.796+.072*q),.332,-.081))
        for(let i=0;i<M;i++){
           later(3,12,()=>wall(F,(i+.5)*L/M,Y+H*.206,L/M*.706,H*.464,dark,.098,-.021))
           for(let r=0;r<4;r++)later(6,12,()=>wall(F,(i+.5)*L/M,Y+H*(.219+r*.106),L/M*(.341+.222*s(i*2.343+r)),H*.12,shade(base,1+.127*s(r)),.262,-.061))
        }
     }
   }
   const U=w*.444,V=d*.432,Z=-d*.167
   if(!has('terrace')){
     block(0,Z,U,V,h-.076,rise*.618+.081,base)
     entry(faces(0,Z,U,V)[0],U*.5,min(U*.451,2.128),h,rise*.456,'f')
     const N=has('broken')?2:6
     for(let i=0;i<N;i++){
        const f=1.19-i*.162,Y=h+rise*(.61+i*.067)
        block(0,Z,U*f,V*f,Y-.041,rise*.069+.047,shade(base,1+.15*c(i*2.971)))
        for(let a of sides)for(let b of sides)later(3,6*n,()=>lat(U*f*.436*a,Z+V*f*.434*b,[[Y+.011,.257],[Y+.378,.32],[Y+.734,.091]],light,n))
     }
   }
   const B=levels*5
   for(let j=0;j<B;j++)block(0,d*.171+j*d*.487/B,w*.217,d*.641/B,foot-.036,h*(1-j/B)-foot,light)
 }
 function tikal(){
   const stone=base,jungle=rgb('49603d')
   for(let i=0;i<7;i++){
     const y=i*6.83,W=w*(1-.091*i),D=d*(1-.106*i),Z=-i*1.337
     block(0,Z,W,D,i?y-.041:foot,i?6.91:6.83-foot,i<4?jungle:base)
     for(let f of faces(0,Z,W,D))later(1,12,()=>wall(f,f.length/2,y+6.317,f.length+.971,.574,i<4?jungle:edge,.944,-.134))
   }
   block(0,-8.141,w*.268,d*.166,47.711,10.719)
   block(0,-10.193,w*.216,d*.081,58.351,7.283,dark)
   block(0,-10.134,w*.183,d*.067,65.566,4.434,stone)
   const F=faces(0,-8.141,w*.268,d*.166)[0]
   for(let j=-1;j<=1;j++)opening(F,w*(.134+.081*j),47.966,1.787,4.672,'f',base,shadow,1)
   for(let j=0;j<119;j+=level===0?7:1)later(1,12,()=>block(0,5.631+.293*j,8.341,level===0?2.076:.386,foot-.109,48.83-j*.409-foot,shade(edge,.886+.097*s(j*3.1415))))
   // Broken canopy over unexcavated lower terraces.
   for(let i=0;i<4;i++)for(let j=0;j<33;j++){
     const a=j*tau/33
     const X=w*(.479-i*.046)*s(a),Z=d*(.467-i*.051)*c(a)-i*1.16,Y=(i+1)*6.746
     if(abs(X)<6&&Z>0)continue
     later(4,8*n,()=>lat(X,Z,[[Y-4,2.684],[Y,5.636],[Y+2.531+2.136*s(i+2.14*j),3.811],[Y+4.463+2.031*s(i+2.14*j),1.222]],shade(jungle,1+.173*s(7.377*j)),n))
   }
 }


 function temples(){
   if(has('circle')){
     const N=S(24,32,64,64),W=w*.5
     for(let i=1;i<N;i++){
       const a=i*tau/N,F=facade([s(a)*W,c(a)*W],[c(a),-s(a)])
       const B=2*W*Math.tan(pi/N)
       wall(F,0,foot,B+.017,h-foot,shade(base,.93+.059*c(i*2.617)),.372,-.371)
       for(let [Y,C] of [[.05,dark],[.32,light],[h-.072,edge]])later(2,12,()=>wall(F,0,Y,B+.041,.16,C,.612,-.516))
       later(3,12,()=>wall(F,-B*.461,.13,.072,h-.101,edge,.141,-.531))
       later(5,n*10,()=>lat((W-.452)*s(a),(W-.452)*c(a),[[.413,.123],[.858,.086],[1.197,.159],[1.321,.087],[1.53,.067]],dark,n))
     }
     for(let x of sides)for(let z of sides)block(x*.764,z*.727,.243,.225,foot,h-foot+.077)
     for(let z of sides)block(0,z*.72,1.821,.276,h+.065,.166,dark)
     for(let x of sides){
       block(x*.76,0,.285,1.518,h+.052,.201,light)
       block(x*.554,W,.37,1.31,foot,h-foot+.106)
     }
     block(0,W,1.521,1.356,h+.097,.137,edge)
     return
   }
   if(has('rani')){
     for(let f of faces(0,0,w,d)){
       const L=f.length,N=Math.round((L-8)/3.62)
       wall(f,L/2,foot,L-8,h-foot,base,6,-7)
       for(let j=0;j<3;j++){
         let Y=h*j/3
         wall(f,L/2,Y+h*.307,L-7,.442,edge,8.348,-8)
         for(let i=0;i<N;i++){
           const p=4+(i+.5)*(L-8)/N
           opening(facade(f.P(0,0,-1).filter((v,i)=>i!==1),[f.P(1,0)[0]-f.P(0,0)[0],f.P(1,0)[2]-f.P(0,0)[2]]),p,Y+.58,2.731,h*.232,'a',base,dark,1)
           later(2,12,()=>wall(f,p-1.53,Y-.029,.386,h/3+.057,light,1.491,-1.241))
           later(3,132,()=>arc(f,p,Y+.175*h,1.553,'a',-.226,edge,11,.401))
         }
       }
     }
     for(let x of sides)for(let z of sides){
       const X=x*(w*.5-3.98),Z=z*(d*.5-3.95)
       block(X,Z,8.153,8.228,foot,h-foot+2.613)
       dome(X,Z,h+2.522,3.649,'d',edge,.193,3.766)
       for(let F of faces(X,Z,8.153,8.228)){
         for(let Y=1;Y<h+1;Y+=3.61)for(let j of [-1,0,1])opening(F,4+j*2.347,Y,1.592,2.783,'a',accent,glass,2)
       }
     }
     return
   }
   if(has('gopuram')){
     const depth=d*.72,Z=depth*.391
     block(0,-d*.139,w,depth,foot,h-foot,base)
     pitched(0,-d*.139,w,depth,h-.071,.83,top,.337,.41,true)
     const W=w*.438,D=d*.287
     for(let k of sides)block(k*W*.346,Z,W*.315,D,foot,h-foot+.547,base)
     const K=6
     for(let i=0;i<K;i++){
       const a=1-i*.119,Y=h+.45+i*rise/K,H=rise/K
       block(0,Z,W*a,D*a,Y-.03,H+.054,shade(base,.872+.144*c(i)))
       block(0,Z,W*a+.713,D*a+.664,Y+.819*H,.24*H,rgb('5b836e'))
       for(let F of faces(0,Z,W*a,D*a)){
         const L=F.length,M=max(2,Math.round(L/.813))
         for(let j=0;j<M;j++){
           const U=(j+.5)*L/M,[x,,z]=F.P(U,0,.142)
           const A=[edge,rgb('934038'),gold,rgb('4d739c')][(i+3*j)%4]
           later(2,n*8,()=>lat(x,z,[[Y,.318],[Y+.277*H,.319],[Y+.581*H,.196],[Y+.865*H,.231]],A,n))
           later(4,n*6,()=>lat(x,z,[[Y+.743*H,.248],[Y+.911*H,.274],[Y+1.084*H,.042]],gold,n))
           if(level>1)for(let g of sides)later(6,12,()=>rod(F,U,Y+.334*H,U+g*.283,Y+.741*H,.132,.118,.151,A))
         }
       }
     }
     for(let j=-2;j<=2;j++)lat(j*.873,Z,[[h+rise+.317,.249],[h+rise+.976,.218],[h+rise+1.415,.061]],gold,6)
     for(let F of faces(0,-d*.139,w,depth))for(let j=0;j<7;j++)opening(F,F.length*(j+.5)/7,1.168,1.386,1.972,'a')
     return
   }
   if(has('pink')){
     for(let j of sides){
       block(j*w*.344,0,w*.323,d,foot,h-foot)
       for(let k of [.137,.498])later(2,12,()=>block(j*w*k,0,.315,d+.331,foot,h-foot+.16,edge))
     }
     block(0,0,w*1.021,d+.082,h-.623,.733)
     for(let F of faces(0,0,w,d).filter((_,i)=>i%2===0)){
       for(let i=0;i<5;i++)later(2,144,()=>arc(F,w*.5,h*.614,w*(.179+i*.016),'a',.081,i%2?rgb('368c66'):base,12,.137))
     }
     pitched(0,0,w,d,h,.642,top,.032,.31)
     return
   }

   if(has('knock')){
     const R=min(w,d)*.5, Z=R*.756
     const N=S(12,24,36,60)
     lat(0,0,[[foot,R],[h*.373,R],[h*.417,R*.809],[h,R*.806]],base,N)
     for(let i=0;i<N;i++){
       const a=(i+.5)*tau/N,F=facade([R*s(a)*c(pi/N),R*c(a)*c(pi/N)],[c(a),-s(a)])
       const L=2*R*s(pi/N)
       later(1,12,()=>wall(F,0,foot,L*.943,h*.387-foot,dark,.317,-.044))
       let G=facade([R*.808*s(a)*c(pi/N),R*.808*c(a)*c(pi/N)],[c(a),-s(a)])
       opening(G,0,h*.467,L*.319,h*.487,'f',edge,glass,2)
       later(4,12,()=>wall(G,L*.411,h*.381,.613,h*.621,edge,.663,-.151))
     }
     lat(0,0,[[h-.029,R*.823],[h+.311,R*.821],[h+2.421,R*.177]],top,N)
     for(let v of [-1,0,1]){
       const Y=h+1.771+3.963*(1-abs(v))
       block(v*9.041,Z,9.148,18.473,foot,Y-foot)
       pitched(v*9.041,Z,9.148,18.473,Y-.021,1.753,base,0,.061)
       const F=faces(v*9.041,Z,9.148,18.473)[0]
       opening(F,4.574,.107,5.922,5.631,'a',accent,deep,1)
       if(!v)rose(F,4.574,Y*.602,3.258)
     }
     const H=h+5.47
     lat(0,Z,[[H-.947,4.864],[H+2.195,4.231],[H+rise,.086]],top,N)
     for(let i=0;i<8;i++){
        let a=i*tau/8
        later(2,12,()=>rod(facade([0,Z],[s(a),c(a)]),4.331,H+2.14,.093,H+rise,.192,-.088,.176,edge))
     }
     return
   }
   if(has('isis')){
     block(0,-3,7.322,9.885,foot,1.826-foot)
     block(0,-4.376,6.955,6.743,1.711,1.852)
     for(let i=0;i<8;i++)block(0,2.087+i*.341,3.41,.389,foot,1.822-.201*i-foot,light)
     for(let i=0;i<4;i++){
       const X=(i-1.5)*2.127,H=[3.312,1.981,3.091,4.137][i]
       lat(X,.673,[[1.811,.441],[2.041,.418],[2.267,.322],[1.811+H,.287]],base,n)
       for(let j=0;j<9;j++)later(4,4*n,()=>lat(X,.673,[[2.099+j*H*.091,.337],[2.172+j*H*.091,.346]],light,n))
     }
     for(let k of sides)for(let j=0;j<8;j++){
       const Y=.207+2.716*(.5+.5*s(j*3.126+k*.76))
       later(1,n*4,()=>lat(k*w*.471,d*(j/8-.461),[[foot,.321],[Y,.288]],dark,n))
     }
     block(-6,6,2.843,2.594,foot,3.637-foot)
     pitched(-6,6,2.843,2.594,3.624,.951,edge)
     entry(faces(-6,6,2.843,2.594)[0],1.421,1.349,.022,2.84,'f')
     return
   }
 }


 function peristyleAsia(){
    if(has('bali')){
      for(let i=0;i<14;i++)block(0,d*(.173+i*.031),w*.761,d*.045,foot,(14-i)*.166-foot,edge)
      block(0,-d*.116,w,d*.543,foot,2.317-foot,dark)
      for(let j of sides)for(let k=0;k<6;k++){
        const x=j*w*.327,W=w*(.322-.036*k)
        block(x,-d*.011,W,d*(.338-.031*k),2.251+k*.554,.576,base)
        for(let F of faces(x,-d*.011,W,d*(.338-.031*k))){
          later(2,12,()=>wall(F,F.length*.5,2.675+k*.554,F.length+.112,.16,light,.357,-.112))
          for(let i=0;i<4;i++)later(4,12,()=>wall(F,F.length*(i+.5)/4,2.332+k*.554,.164,.372,edge,.238,-.081))
        }
      }
      for(let j of sides)for(let i=0;i<5;i++)later(1,n*6,()=>lat(w*j*.337,d*(.164+i*.077),[[1.157-.512*i,.472],[2.531-.341*i,.523],[3.011-.339*i,.066]],base,n))
    }else{
      block(0,-d*.152,w,d*.694,foot,h-foot)
      const F=faces(0,-d*.152,w,d*.694)[0]
      entry(F,w*.5,2.116,.623,3.458,'f')
      for(let j of sides)opening(F,w*(.5+j*.288),.664,2.083,h*.597,'f',dark,deep,1)
      portico(0,d*.422,w*.97,.643,h-.668,6,false)
      block(0,0,w*1.019,d,h+.012,.544,light)
      for(let i=0;i<21;i++)later(2,12,()=>block((i-10)*w*.047,d*.489,.152,.212,h+.517,.537,base))
      for(let i of sides)for(let j=0;j<5;j++)later(3,12,()=>block(i*.499*w,d*(j*.231-.461),.214,.227,h+.522,.536,base))
      for(let F of faces(0,0,w,d))later(3,12,()=>wall(F,F.length*.5,h+1.02,F.length+.193,.187,edge,.289,-.119))
    }
 }


 function japan(){
   const timber=has('verm')?rgb('a73e2a'):deep
   if(has('sanmon')||has('belfry')){
      const belfry=has('belfry'),W=w*.772,D=d*.684,N=levels||3
      for(let j=0;j<=N;j++)for(let k of sides){
        const x=W*(j/N-.5),z=k*D*.5,R=min(.065*h,.128*W/N)
        lat(x,z,[[foot,R],[h+.046,R*.918]],timber,S(5,9,15,21))
        for(let [a,b] of [[0,.156],[.782,.082],[.861,.062],[.939,.051]])later(2,12,()=>block(x,z,2.573*R,2.539*R,h*a,h*b,edge))
        for(let l=0;l<5;l++)for(let v of sides)later(4,12,()=>block(x+v*l*.312*R,z+k*l*.236*R,1.81*R,1.896*R,h*(.776+l*.049),h*.053,shade(timber,1+.278*s(l))))
      }
      if(!belfry){
        block(0,0,W+.611,D+.712,h-.241,.343,timber)
        const y=h+rise*.657
        if(!has('single'))tileRoof(0,0,w,d,h-.079,rise*.691,top,.151,.562)
        block(0,0,W*.862,D*.779,h-.078,y-h+3.411,base)
        for(let F of faces(0,0,W*.862,D*.779)){
          const K=max(1,Math.round(F.length/2.313))
          for(let i=0;i<K;i++)opening(F,(i+.5)*F.length/K,y+.259,F.length/K*.789,2.542,'f',timber,deep,2)
        }
        block(0,0,W*1.131,D*1.142,y-.124,.342,timber)
        for(let F of faces(0,0,W*1.093,D*1.112)){
          for(let a of [.291,.654,1.177])later(2,12,()=>wall(F,F.length*.5,y+a,F.length,.096,timber,.132,-.061))
          const K=max(1,Math.round(F.length/.423))
          for(let i=0;i<K;i++)later(3,12,()=>wall(F,i*F.length/K,y,.087,1.147,timber,.093,-.042))
        }
        tileRoof(0,0,w*1.063,d*1.085,y+3.281,rise,top,.131,.129)
        if(has('lanterns'))for(let j of sides){
          const x=j*.311*w
          lat(x,d*.348,[[h*.431,.234],[h*.49,.456],[h*.753,.461],[h*.775,.207],[h,.038]],rgb('d74024'),n)
          for(let i=0;i<11;i++)later(3,4*n,()=>lat(x,d*.348,[[h*(.49+i*.024),.471],[h*(.503+i*.024),.472]],edge,n))
        }
      }else{
        tileRoof(0,0,w,d,h-.067,rise,top,.087,.132)
        if(has('openDeck')){
          block(0,0,W,D,foot,.45-foot,dark)
          for(let F of faces(0,0,W,D)){
            for(let y of [.514,.822,1.151])wall(F,F.length/2,y,F.length,.083,timber,.146,-.066)
            for(let i=0;i<16;i++)later(3,12,()=>wall(F,i*F.length/16,.427,.041,.768,timber,.066,-.031))
          }
          return
        }
        const R=min(w,d)*.161
        lat(0,0,[[.439*h,R],[.614*h,R*.789],[.797*h,R*.671],[.859*h,R*.176],[h,R*.076]],rgb('51554a'),n)
        for(let j of [.479,.522,.69])later(3,4*n,()=>lat(0,0,[[h*j,R*(1.48-j)],[h*j+.047,R*(1.48-j)]],edge,n))
      }
      return
   }
   if(has('tsukiji')){
     const stone=rgb('b2a894')
     for(let F of faces(0,-d*.091,w,d*.786).slice(1)){
       const M=Math.round(F.length/3.64)
       for(let i=0;i<M;i++){
         const U=F.length*(i+.5)/M
         for(let yy of [.126,.56])opening(F,U,h*yy,1.715,h*.31,'a',stone,glass,2)
         later(3,12,()=>wall(F,F.length*i/M,foot,.641,h-foot+.49,light,.617,-.151))
       }
       for(let t of [.043,.447,.976])later(2,12,()=>wall(F,F.length/2,h*t,F.length,.44,stone,.541,-.09))
     }
     for(let v of sides)for(let k=0;k<4;k++){
       const X=v*(21.733+k*5.631)
       later(2,12,()=>block(X,17.931,1.229,1.616,foot,h+.734-foot,stone))
       later(3,12,()=>block(X,18.136,1.684,1.741,h+.644,1.529,edge))
     }
     block(0,-d*.091,w,d*.786,foot,h-foot)
     block(0,-d*.016,w*.432,d*.649,h-.166,4.257,stone)
     const Z=d*.3,Y=h+3.816
     const F=faces(0,Z,33.731,3.106)[0]
     block(0,Z,33.731,3.106,2.784,Y-2.783)
     for(let j of sides){
       const x=j*w*.36
       block(x,Z-3.574,w*.232,9.617,foot,h-foot+1.537,light)
       const f=faces(x,Z-3.574,w*.232,9.617)[0]
       for(let i of [-1,0,1])opening(f,w*.116+4.123*i,4.257,2.711,5.133,'a',edge,shadow,2)
       for(let q of [j*.199,j*.476]){
         block(w*q,Z-1.981,4.534,5.386,foot,h-foot+3.616)
         dome(w*q,Z-1.981,h+3.519,2.672,'b',stone,.431,4.861)
       }
     }
     for(let j=-3;j<=3;j++)opening(F,16.866+4.241*j,3.146,2.764,8.943,'a',edge,shadow,1)
     const R=10.18
     block(0,Z-.623,2*R,11.525,h-.042,6.86,stone)
     const B=faces(0,Z-.623,2*R,11.525)[0]
     opening(B,R,h+1.16,8.211,5.011,'a',edge,deep,2)
     lat(0,Z-1.198,[[h+4.007,10.062,4.421],[h+9.132,8.017,3.211],[h+13.16,.861,.692]],stone,n)
     const Q=S(6,10,16,32)
     for(let i=0;i<Q;i++){
        const p=k=>B.P(R*(1+c(k*pi/Q)),h+3.182+R*s(k*pi/Q),.121)
        tri(out,'wall',B.P(R,h+3.182,.121),p(i),p(i+1),base)
     }
     rose(facade([0,Z+5.396],[1,0]),0,h+7.413,3.344)
     arc(B,R,h+3.179,R,'a',-.125,base,S(6,10,16,32),1.01)
     for(let j=0;j<30;j++)later(2,12,()=>wall(B,R*(1+c(j*pi/30)),h+3.17+R*s(j*pi/30),.581,1.481,light,1.93,-.733))
     for(let j=0;j<19;j++)later(1,12,()=>block(0,Z+5.53+j*.366,32.819,.584,foot,3.169-foot-j*.164,stone))
     return
   }
   pavilion()
   embellish()
   if(has('lampsJ'))for(let v of sides){
     const X=w*.353*v,Z=d*.514
     later(2,12,()=>block(X,Z,1.096,1.047,foot,.378-foot,dark))
     later(2,14*n,()=>lat(X,Z,[[.261,.393],[.478,.173],[1.411,.161],[1.567,.413],[1.922,.36],[2.004,.641],[2.484,.069]],base,n))
     for(let i=0;i<4;i++)later(5,12,()=>block(X+.348*s(i*pi*.5),Z+.348*c(i*pi*.5),.24,.214,1.607,.216,deep))
   }
   if(has('railJ')){
      const Y=mod*.61
      for(let F of faces(0,0,w*.941,d*.932)){
         const L=F.length,M=max(3,Math.round(L/.581))
         for(let v of sides)for(let y of [.132,.46,.827])later(2,12,()=>wall(F,L*(.5+v*.324),Y+y,L*.339,.074,timber,.094,-.041))
         for(let i=0;i<M;i++)if(abs(i/M-.5)>.162)later(4,12,()=>wall(F,L*i/M,Y-.05,.067,.911,timber,.072,-.031))
      }
   }
   if(has('finial')){
      const Y=mod*.61+h+rise+(levels-1)*(h*.378+rise*.76)
      const A=has('yasaka')?46:Y+4.167
      lat(0,0,[[Y-.926,.394],[Y+.647,.551],[A-.771,.151],[A,.047]],timber,n)
      for(let i=0;i<9;i++)later(1,n*4,()=>lat(0,0,[[Y+(i+1)*(A-Y)*.086,.741-i*.05],[Y+(i+1)*(A-Y)*.086+.137,.651-i*.05]],top,n))
   }
   if(has('chigi')){
      const Z=h+rise+mod*.61,W=w*.544
      block(0,0,W,.41,Z-.174,.324,timber)
      for(let x of sides)for(let j of sides)rod(facade([x*W*.468,0],[0,1]),-1.16*j,Z-1.149,1.22*j,Z+1.549,.176,-.104,.211,edge)
      for(let i=-2;i<=2;i++)later(2,12,()=>block(W*i*.173,0,.221,2.411,Z+.128,.221,light))
   }
 }


 function jingu(){
    const aisle=rgb('aca9a1'),seat=rgb('4780ae'),grass=rgb('4b8454'),clay=rgb('9b5946')
    const N=S(24,48,96,144),K=S(1,3,11,23),Q=S(5,8,12,20)
    const P=(i,t,y)=>{
      const a=i*tau/N,u=s(a),v=c(a)
      const factor=min(1,1.113/(.001+abs(u)+max(0,v)*.871))
      const r=(68+32*t)*factor
      return [r*u,y,r*v]
    }
    const H=i=>14.1+5.317*min(1,max(0,c(tau*i/N)*1.322))
    for(let j=0;j<N;j++){
      const k=j+1,L=H(j),A=H(k)
      tri(out,'wall',P(k,1,foot),P(j,1,foot),[0,foot,0],dark)
      tri(out,'wall',P(j,0,.139),P(k,0,.139),[0,.139,0],grass)
      quad4(out,'wall',P(j,1,foot),P(k,1,foot),P(k,1,A),P(j,1,L),base)
      quad4(out,'wall',P(j,0,.139),P(j,0,3.173),P(k,0,3.173),P(k,0,.139),seat)
      quad4(out,'wall',P(j,.917,L),P(j,1,L),P(k,1,A),P(k,.917,A),aisle)
      for(let q=0;q<K;q++){
         const a=q/K,b=(q+1)/K,Y=3.17+(L-3.17)*a,U=3.17+(A-3.17)*a,T=3.17+(L-3.17)*b,V=3.17+(A-3.17)*b
         const x=.918*a,z=.918*b,C=j%Q===0?aisle:shade(seat,.924+.151*c(j*.541+q))
         quad4(out,'wall',P(j,x,Y),P(j,x,T),P(k,x,V),P(k,x,U),C)
         quad4(out,'wall',P(j,x,T),P(j,z,T),P(k,z,V),P(k,x,V),C)
      }
      if(level){
        const f=wallFace(P(j,1,0).filter((_,i)=>i!==1),P(k,1,0).filter((_,i)=>i!==1))
        const M=level===1?1:max(1,Math.round(f.length/3.23))
        for(let i=0;i<M;i++)for(let r=0;r<3;r++)opening(f,(i+.5)*f.length/M,1.253+r*4.183,f.length/M*.57,2.519,r?'f':'a',edge,glass,3)
        for(let r=0;r<3;r++)later(4,12,()=>wall(f,f.length/2,1.164+r*4.166,f.length+.07,.178,light,.276,-.102))
      }
    }
    for(let j of [-1,1]){
      for(let i=0;i<2;i++){
        const x=i?19.39*j:0,z=i?39.26:58.65,X=i?0:19.39*j,Z=i?19.87:39.26
        const f=wallFace([x,z],[X,Z])
        wall(f,f.length*.5,.146,f.length+.16,.067,clay,5.041,-2.547)
        wall(f,f.length*.5,.207,f.length,.033,edge,.173,-.086)
        if(!i||j>0)block(X,Z,.648,.648,.204,.12,light)
      }
      const A=wallFace([0,58.65],[65.53*j,-6.88]);wall(A,A.length*.5,.226,A.length,.071,light,.133,-.061)
    }
    lat(0,39.26,[[.146,3.58],[.266,3.183]],clay,n)
    block(0,-87.514,37.553,3.226,13.863,15.773,shadow)
    for(let j of sides)block(j*16.117,-87.55,2.421,5.686,13.71,16.119,dark)
    for(let j=-8;j<=8;j++)for(let i=0;i<6;i++)later(6,12,()=>block(j*1.487,-85.864,.863,.113,19.341+i*.91,.371,(j+i)%3?light:seat))
    for(let j of sides)for(let i of [3,7,10]){
      let [x,,z]=P(i*j*N/24,.964,0)
      const f=facade([x,z],[-z/100,x/100])
      for(let side of sides)wall(f,6.881*side,13.96,.911,15.384,dark,1.142,-.671)
      for(let j=0;j<3;j++)for(let side of sides)later(2,12,()=>rod(f,-6.94*side,14.13+j*4.428,6.94*side,18.713+j*4.428,.411,-.241,.482,edge))
      wall(f,0,27.14,18.124,6.784,edge,1.876,-.944)
      for(let m=0;m<15;m++)for(let k=0;k<5;k++)later(7,12,()=>wall(f,(m-7)*1.131,27.81+k*1.096,.761,.747,light,.438,.831))
    }
 }



 function hillJapan(){
    if(has('bankJ')){
      for(let j=0;j<13;j++){
        const X=d*(j-6)*.071,U=w*s(j*1.722)*.057,R=w*(.421+.093*c(j*.881)),Y=h*(.821+.117*s(j*2.143))
        lat(U,X,[[foot-.061*j,R*1.043,d*.178],[Y*.47,R*.633,d*.124],[Y,R*.257,d*.091]],shade(rgb('62704b'),1+.138*s(j*.312)),S(6,11,19,31))
      }
      const G=faces(0,0,w,d)[1]
      wall(G,.546*d,foot,.317,2.48,edge,.35,-.22)
      block(w*.533,-d*.13,1.04,3.523,1.041,.872,dark)
      for(let j of sides)block(w*.533,-d*.13+j*1.519,.16,.16,foot,2.183,base)
      for(let i=0;i<7;i++)later(3,12,()=>wall(G,.546*d,.361+i*.211,.104,.074,deep,.08,.108))
      return
    }
    if(has('cliffJ')){
      const C=rgb('ab4a2a'),Z=d*.313,W=w*.79
      block(0,0,w*.856,d*.674,3.191,.697,deep)
      block(0,-.087*d,W*.82,d*.411,3.838,h-3.761,base)
      for(let s of sides){
        for(let j=0;j<=6;j++){
          const X=W*(j/6-.5)
          block(X,Z*s,.363,.357,foot,h-foot+.313,C)
          for(let y of [0,2.96,3.776,h-.53])later(2,12,()=>block(X,Z*s,.588,.576,y,.296,edge))
          later(2,12,()=>block(X,0,.327,d*.711,2.87,.404,C))
        }
        for(let y of [1.57,3.093,4.423,4.788,h-.386])block(0,Z*s,W+.576,.316,y,.19,C)
        for(let j=0;j<48;j++)later(3,12,()=>block((j/48-.5)*W,Z*s,.067,.099,3.824,1.047,C))
      }
      const F=faces(0,-.087*d,W*.82,d*.411)[0]
      for(let j=0;j<7;j++)opening(F,(j+.5)*F.length/7,4.16,F.length/10,2.317,'f',C,deep,2)
      tileRoof(0,0,w,d*.821,h,rise,top,.089,.108)
      const A=w*.481
      for(let j=0;j<17;j++){
         const y=3.849-j*.22
         block(A,Z*(j/8-.921),2.247,.876,y-.339,.367,base)
      }
      block(A-.721,-Z*.87,3.873,2.353,foot,3.791-foot,dark)
      for(let side of sides)rod(facade([A+side,0],[0,1]),-Z,4.811,Z,1.07,.18,-.066,.132,C)
      return
    }
    if(has('compoundJ')){
      const wing=(X,Z,W,D,Y,H)=>{
        block(X,Z,W*.864,D*.818,foot,Y-foot,base)
        tileRoof(X,Z,W,D,Y-.051,H,top,.049,.129)
        for(let F of faces(X,Z,W*.864,D*.818)){
           let M=max(2,Math.round(F.length/2.83))
           for(let j=0;j<M;j++){
             const x=(j+.5)*F.length/M
             opening(F,x,Y*.182,F.length/M*.733,Y*.616,'f',edge,deep,2)
             later(3,12,()=>wall(F,F.length*j/M,foot,.188,Y-foot,deep,.199,-.113))
           }
        }
      }
      wing(0,-d*.216,w*.682,d*.551,h,rise)
      for(let s of sides){
         wing(w*s*.361,d*.068,w*.29,d*.662,h*(.664+.121*s),rise*.654)
      }
      if(has('hallGate'))wing(0,d*.401,w*.556,d*.227,h*.712,rise*.621)
      return
    }
 }


 function extraTemples(){
    if(has('petra')||has('saidu')){
      if(has('petra')){
        for(let i=0;i<4;i++)block(0,d*.047*i,w*(1-.077*i),d*(1-.1*i),foot,2.941+.761*i-foot,shade(base,1+.097*c(3.117*i)))
        for(let j of sides)for(let k=0;k<3;k++)for(let i=0;i<11;i++){
          const x=(.429-k*.047)*w*j,z=(i/11-.406)*d
          const Y=5.27+(1+.754*c(4*i+1.7*j+k*5.315))*2.11
          later(1,4*n,()=>lat(x,z,[[2.661,.711],[Y,.621]],base,n))
          for(let q=0;q<5;q++)later(4,4*n,()=>lat(x,z,[[4.013+(Y-4.013)*q*.186,.749],[4.128+(Y-4.013)*q*.186,.74]],light,n))
        }
        for(let j=0;j<14;j++)block(0,-d*.286-j*.923,19.631,1.283,foot-.111,5.231-.324*j-foot,edge)
        for(let j of sides)block(14.27*j,9.66,2.643,42.193,3.41,3.155,base)
        return
      }
      for(let j=0;j<5;j++){
        block(0,0,w-.718*j,d-.723*j,foot,.477+j*.433-foot,shade(base,.881+.134*c(j)))
      }
      lat(0,0,[[2.117,w*.323],[2.689,w*.317],[3.141,w*.277]],dark,n)
      for(let side of sides)for(let i=0;i<7;i++)later(1,12,()=>block(w*side*.557,d*(i/6-.48),1.623,1.732,foot,1.23+.699*s(i*3.121+side)-foot,dark))
      for(let F of faces(0,0,w,d))dress(F,0,1.72)
      for(let j=0;j<11;j++)block(0,d*.411+j*.326,3.128,.38,foot,2.381-j*.207-foot,light)
      return
    }
    if(has('keelung')){
      block(0,-d*.127,w,d*.754,foot,h-foot-.241,dark)
      const R=w*.554,Z=d*.219
      lat(0,Z,[[foot,R],[h,R]],base,8,'wall',pi/8)
      for(let i=-2;i<=2;i++){
         const a=pi*i/4,L=R*c(pi/8)
         const F=facade([L*s(a),Z+L*c(a)],[c(a),-s(a)])
         opening(F,0,2.643,2*R*s(pi/8)*.821,h*.777,'g',edge,glass,1)
         wall(F,.352*R,foot,.328,h-foot+.171,edge,.477,-.311)
      }
      for(let F of faces(0,-d*.127,w,d*.754))for(let i=0;i<4;i++)for(let k=0;k<4;k++)opening(F,F.length*(i+.5)/4,1.164+k*4.392,F.length*.179,2.431,'f')
      return
    }
    if(has('buddha')){
      const Y=rise,H=h-rise,C=rgb('ce9b50'),D=rgb('9e7133')
      for(let j=0;j<6;j++)block(0,0,w*(1-.061*j),d*(1-.061*j),foot,Y*(.36+.127*j)-foot,j%2?base:edge)
      lat(0,0,[[Y*.921,w*.29],[Y,w*.31],[Y+H*.031,w*.356]],gold,n)
      const draw=(x,z,rings,color=C)=>lat(x*H,z*H,rings.map(([u,r,v=r])=>[Y+u*H,r*H,v*H]),color,n)
      draw(0,.067,[[.014,.377,.279],[.083,.514,.397],[.163,.437,.339],[.229,.218]])
      for(let j of sides)draw(.191*j,.17,[[.108,.198,.212],[.164,.239,.231],[.234,.146,.141]])
      draw(0,-.011,[[.106,.271,.224],[.446,.228,.152],[.598,.259,.165],[.684,.138],[.714,.087],[.756,.098]])
      draw(0,-.041,[[.679,.072,.108],[.767,.143,.159],[.846,.143,.149],[.938,.077]])
      draw(0,-.067,[[.83,.141],[.88,.15],[.946,.111],[.976,.051],[1,.017]],D)
      for(let j of sides){
        draw(.229*j,.017,[[.187,.088],[.336,.106],[.577,.076],[.604,.038]])
        draw(.132*j,-.021,[[.689,.024],[.771,.041],[.796,.016]])
        draw(.071*j,.176,[[.247,.104,.128],[.311,.083,.119],[.342,.052,.091]])
        later(2,n*4,()=>draw(.056*j,.102,[[.782,.024,.015],[.791,.026,.014]],deep))
      }
      draw(0,.106,[[.714,.024],[.747,.022],[.79,.012]])
      if(level>1)for(let j=0;j<6;j++)for(let k=0;k<28;k++)later(6,6*n,()=>draw(.137*c(k*tau/28)*(1-.016*j*j),-.071+.136*s(k*tau/28)*(1-.017*j*j),[[.838+j*.019,.019],[.86+j*.019,.022],[.875+j*.019,.011]],D))
      for(let F of faces(0,0,w,d))for(let j=0;j<12;j++)opening(F,F.length*(j+.5)/12,Y*.06,F.length*.047,Y*.251,'f',edge,deep,3)
      return
    }
    if(has('court')){
      const T=outline(plan,foot,h*.78,top)
      for(let f of T){
        const M=Math.floor(f.length/2.457)
        for(let j=0;j<M;j++)opening(f,f.length*(j+.5)/M,.411,f.length/M*.67,h*.531,'f',accent,deep,2)
      }
      for(let k of sides){
        const Y=h*(.892+.08*k),Z=k*d*.333
        block(0,Z,w*.621,d*.203,h*.77,Y-h*.771,base)
        tileRoof(0,Z,w*.757,d*.257,Y-.058,rise,top,.197,.193)
        tileRoof(0,Z,w*.798,d*.299,h*.779,rise*.457,top,.312,.451)
      }
      return
    }
    pavilion()
    embellish()
    const N=levels||1,Y=mod*.61+h+rise+(N-1)*(h*.378+rise*.76),W=w*(1-(N-1)*(has('main')?.444:.822)/N)
    for(let side of sides){
      const F=facade([0,0],[1,0])
      for(let i=0;i<15;i++){
        const A=i/14,X=W*(.081+.209*A)*side,H=Y+.154+rise*(.223+.122*s(5.733*A))
        later(2,6*n,()=>lat(X,0,[[H-.477,.312],[H,.312],[H+.228,.133]],i%2?gold:rgb('65977a'),n))
        later(2,12,()=>rod(F,X,H,X, Y-.324,.116,-.051,.101,edge))
        for(let j of sides)later(4,12,()=>rod(F,X,H,X+.18*j,H+.459,.122,-.046,.093,accent))
      }
    }
 }



 function lastShrines(){
   if(has('pong')){
       block(0,0,w,d,foot,h*.143-foot,edge)
       for(let F of faces(0,0,w,d)){
        for(let k=0;k<7;k++)opening(F,F.length*(k+.5)/7,.319,1.772,h*.112,'a',gold,shadow,1)
       }
       lat(0,0,[[h*.141,w*.416],[h*.184,w*.366],[h*.273,w*.213],[h*.463,w*.197],[h*.564,w*.121],[h*.841,w*.057],[h,.046]],gold,n)
       for(let j=0;j<12;j++)later(2,4*n,()=>lat(0,0,[[h*(.479+.027*j),w*(.203-.012*j)],[h*(.489+.027*j),w*(.2-.012*j)]],edge,n))
       for(let v of sides)for(let k of sides)lat(v*.366*w,k*.366*d,[[h*.124,.751],[h*.222,.692],[h*.386,.042]],gold,n)
       return
    }
    if(has('stup')){
     const R=w*.5
     for(let j=0;j<6;j++)block(0,0,w*(1-.061*j),d*(1-.061*j),foot,h*(.094+.021*j)-foot,j%2?light:edge)
     lat(0,0,[[.193*h,.731*R],[.262*h,.584*R],[.338*h,.466*R],[.567*h,.424*R],[.628*h,.328*R]],base,8,'wall',pi/8)
     lat(0,0,[[.619*h,.346*R],[.658*h,.438*R],[.772*h,.347*R],[.886*h,.172*R],[h,.041]],gold,n,'roof')
     for(let j=0;j<13;j++)later(2,n*4,()=>lat(0,0,[[h*(.651+.021*j),R*(.462-j*.021)],[h*(.669+.021*j),R*(.447-j*.021)]],shade(gold,.86+.137*s(j)),n))
     for(let i of sides)for(let j of sides){
       const X=w*.384*i,Z=d*.381*j
       lat(X,Z,[[h*.091,.466],[h*.279,.363],[h*.314,.047]],gold,n)
     }
     for(let F of faces(0,0,w,d))for(let i=0;i<7;i++)opening(F,F.length*(i+.5)/7,.21,.616,h*.067,'g',gold,deep,2)
     return
   }
   if(has('pulgas')){
     const R=w*.442
     lat(0,0,[[foot,R*1.187],[.243,R*1.187],[.251,R*1.122],[.581,R*1.122]],dark,n)
     for(let j=0;j<10;j++){
       const a=j*tau/10,X=R*s(a),Z=R*c(a)
       lat(X,Z,[[.527,.418],[h,.331]],base,n)
       for(let q of [.567,.756,h-.547,h-.251])later(2,n*4,()=>lat(X,Z,[[q-.061,.546],[q+.184,.661]],edge,n))
       for(let i=0;i<17;i++)later(6,24,()=>lat(X+.363*s(i*tau/17),Z+.363*c(i*tau/17),[[.943,.042],[h-.546,.047]],light,6))
     }
     const N=S(14,26,39,60)
     for(let j=0;j<N;j++){
       const a=tau*j/N,F=facade([1.181*R*s(a),1.181*R*c(a)],[c(a),-s(a)]),B=2.41*R*Math.tan(pi/N)
       wall(F,0,h-.078,B,rise,base,1.49,-1.49)
       for(let y of [0,.146,.813,.966])later(2,12,()=>wall(F,0,h+y*rise,B,.114,edge,1.687,-1.596))
       for(let i=-1;i<=1;i++)later(6,12,()=>wall(F,i*B*.33,h+.443*rise,.082,.16,dark,.035,-.01))
     }
     return
   }
   if(has('shrineVa')){
     const X=w*.277
     for(let j of sides)block(j*X,-d*.337,2.071,2.471,foot,h-foot,base)
     const f=wallFace([-X,-d*.315],[X,-d*.315])
     for(let j of [-1,0,1]){
       const y=j?1.621:2.731
       for(let q=0;q<3;q++)later(1,12*S(4,9,13,22),()=>arc(f,X*(1+j*.864),y,j?.811:1.59,'a',q*.38,base,S(4,9,13,22),.466))
       for(let v of sides)block(X*j*.864+v*(j?.811:1.59),-d*.315,.491,1.817,foot,y-foot+.066)
     }
     block(0,-d*.141,4.914,1.92,foot,.977-foot,edge)
     block(0,-d*.29,.117,.276,3.973,1.85,deep)
     block(0,-d*.29,1.051,.211,5.174,.098,deep)
     for(let i=0;i<14;i++)for(let j of sides){
       const Z=d*(i*.043-.06)
       later(1,12,()=>block(j*3.461,Z,5.214,.456,.443,.111,accent))
       for(let k of [-2,2])later(3,12,()=>block(j*3.461+k,Z,.134,.347,foot,.521-foot,deep))
     }
     return
   }
   if(has('mary')){
     const C=rgb('999a91')
     for(let j=0;j<4;j++)block(0,0,w-.27*j,d-.26*j,foot,.469+j*.342-foot,edge)
     lat(0,0,[[1.431,1.126],[2.24,1.613],[4.111,1.291],[6.331,.971],[8.633,1.489],[9.31,.642],[10.196,.731],[11.152,.338]],C,n)
     lat(0,.531,[[9.048,.447],[9.751,.564],[10.592,.397]],light,n)
     for(let j of sides){
       lat(j*1.491,.387,[[5.926,.612],[6.833,.823],[8.117,.719],[8.753,.267]],C,n)
       lat(j*2.142,.572,[[5.476,.176],[6.179,.374],[6.592,.148]],light,n)
     }
     for(let j=0;j<31;j++)later(2,n*8,()=>lat(1.33*s(j*tau/31),1.33*c(j*tau/31),[[2.073,.166],[2.766,.196],[4.16,.134],[5.142,.031]],shade(C,1+.171*c(j)),n))
     return
   }
   if(has('vietnam')){
      if(has('posts')){
         for(let j of [-1.5,-.5,.5,1.5]){
            const X=j*.294*w,H=h*(1.095-.181*abs(j))
            block(X,0,.778,1.125,foot,H-foot,base)
            for(let q of [0,.124,.732,.951])block(X,0,.968,1.293,H*q,.184,edge)
            lat(X,0,[[H,.457],[H+.214,.516],[H+.611,.136]],dark,n)
            for(let k=0;k<13;k++)later(3,12,()=>block(X,.574,.133,.031,H*.194+k*.167,.097,deep))
         }
         for(let j of [-1,0,1])block(.294*w*j,0,.297*w,.421,h*(.736-.174*abs(j)),.461,edge)
         return
      }
      const F=wallFace([-w*.47,d*.164],[w*.47,d*.164])
      for(let j of [-1,0,1]){
        if(j&&has('passage')){
          block(j*w*.317,0,.318*w,.414*d,foot,h*.722-foot,base)
          block(j*w*.317,0,.324*w,.533*d,h*.684,.331,light)
          for(let k=0;k<9;k++)later(3,12,()=>block(j*w*.317+(k-4)*.271,.213*d,h*.118,.113,.227+k*.097,1.931,edge))
          continue
        }
        const X=w*j*.317,H=h*(1-.23*abs(j)),W=w*.32,R=W*.321
        if(has('flank')){
          block(X,-.132*d,W*.611,.159*d,foot,H-.779-foot,j?shadow:rgb('8c3e25'))
          if(!j)block(0,0,W,.421*d,H+.117,1.921,base)
        }
        for(let v of sides)block(X+W*.417*v,0,W*.183,d*.47,foot,H-foot,base)
        const y=H-R-.627
        for(let q of [0,d*.087,-d*.117])later(1,12*S(3,7,12,20),()=>arc(F,w*.47+X,y,R,'a',q,edge,S(3,7,12,20),.494))
        block(X,0,W,d*.466,H-.769,.842,edge)
        if(has('roofGate'))tileRoof(X,0,W+.521,d*.673,H-.047,rise*.719,top,.428,.139)
        else for(let q=0;q<3;q++)block(X,0,W*(1-.236*q),d*(.523-.051*q),H+q*.414,.427,base)
      }
      return
   }
 }


 function outline(ring,low,high,roof=top,walls=base){
  const all=[ring,...design.holes].flat()
  for(let i=0;i<design.caps.length;i+=3){
    const abc=design.caps.slice(i,i+3).map(q=>all[q])
    const [a,b,g]=abc
    if((b[0]-a[0])*(g[1]-a[1])<(b[1]-a[1])*(g[0]-a[0]))abc.reverse()
    tri(out,'wall',...abc.map(([x,z])=>[x,low,z]),walls)
    tri(out,'roof',...abc.reverse().map(([x,z])=>[x,high,z]),roof)
  }
  const fs=[]
  for(let shell of [outwardRing(ring),...design.holes.map(r=>outwardRing(r).reverse())])
  for(let j=0;j<shell.length;j++){
    let F=wallFace(shell[j],shell[(j+1)%shell.length])
    {
      const p=F.length
      quad4(out,'wall',F.P(0,low),F.P(p,low),F.P(p,high),F.P(0,high),walls)
    }
    if(F.length>.124)fs.push(F)
  }
  return fs
 }
 if(has('last'))lastShrines();else if(has('extraT'))extraTemples();else if(has('hillJ'))hillJapan();else if(has('jingu'))jingu();else if(has('nihon'))japan();else if(has('bali')||has('adrian'))peristyleAsia();else if(has('mandir'))mandir();else if(has('candi'))candi();else if(has('tikal'))tikal();else if(has('south'))temples();else if(has('tablet')||has('mercury')||has('grove'))tracesEast();else if(has('chilin'))chiLin();else if(has('meeting'))meetinghouse();else if(has('gateHall'))gateHall();else if(has('oratory'))mountRoyal();else if(has('barkal'))barkal();else if(kind==='T')pagoda();else if(has('vajra'))diamond();else if(has('tibet'))tibetan();else if(has('toriiOnly')||has('paifang')||has('market'))marker();else if(has('fire'))fireShell();else if(has('hermit'))hermit();else if(has('monserrate')||has('shrine'))estate();else if(has('thai'))thaiCourt();else if(kind==='V')trace();else if(kind==='F')bastions();else if(kind==='Y')remnant();else if(has('palace'))parkPalace();else if(has('olana'))olana();else if(kind==='B')earth();else if(['N','K','C','H','D'].includes(kind))castle();else if(kind==='E'){pavilion();embellish()}
 else
 if(kind==='G')classical()
 else if(kind==='I'){
   if(form.includes('s')){
    for(let i=0;i<5;i++)block(0,0,w*(1-.115*i),d*(1-.115*i),foot+i*.081*h,.098*h-foot,base)
    lat(0,0,[[h*.383,w*.195],[h*.517,w*.278],[h*.649,w*.212]],light,n)
    block(0,0,w*.24,d*.24,h*.64,h*.071,edge)
    lat(0,0,[[h*.702,w*.117],[h,w*.018]],gold,n,'trim')
    for(let i=0;i<13;i++)later(3,4*n,()=>lat(0,0,[[h*(.74+i*.018),w*(.131-i*.0079)],[h*(.745+i*.018),w*(.119-i*.0079)]],gold,n,'trim'))
   }else{
    for(let i=0;i<4;i++)lat(w*(i-1.5)*.157,0,[[foot,w*.273,d*.446],[h*(.391+.121*i),w*.224,d*.382],[h*(.429+.12*i),w*.139,d*.254]],shade(base,1+.079*c(i)),n)
    block(0,0,w*.341,d*.398,h*.291,h*.648,light)
    for(let i=0;i<49;i++){
     let a=i*2.393
     later(3,6*n,()=>lat(s(a)*w*.382,c(a)*d*.455,[[foot,w*.084],[h*(.177+.124*c(i*2.631)),w*.073],[h*(.379+.182*c(a*3)),w*.038]],shade(base,.903+.167*c(a*6)),n))
    }
   }
 }
 else if(kind==='M')mosque()
 else if(kind==='A')monastic()
 else if(kind==='P'){
   const F=outline(plan,foot,h),modern=form.includes('v')
   for(let f of F){
     const b=f.length
     if(b<.57)continue
     if(modern){
      const N=Math.ceil(b/1.37)
      if(b<2.43)later(1,12,()=>wall(f,b/2,.317,b*.97,h-.38,glass,.18,-.112,'glass'))
      else{
        later(2,12,()=>wall(f,b/2,h-.781,b,.395,light,.341,-.186))
        for(let j=1;j<N;j++)later(5,12,()=>wall(f,b*j/N,.141,.083,h-.314,dark,.088,-.069))
      }
      for(let j=0;j<N;j++)for(let k=0;k<9;k++)later(8,12,()=>wall(f,(j+.5)*b/N,k*h/9,b/N-.131,.084,shade(base,.806),.142,-.093))
     }else{
      dress(f,0,h)
      const N=Math.max(1,Math.round(b/3.84))
      if(b>1.626)for(let j=0;j<N;j++)for(let q=0;q<rows;q++){
        opening(f,(j+.5)*b/N,(q+.266)*h/rows,.43*b/N,.5*h/rows,has('flat')?'f':'a')
      }
     }
   }

   for(let [side,shape,H,B] of towers){
    const X=side==='r'?w*.35:side==='l'?-w*.354:0,Z=side==='a'?-d*.387:d*.383
    
    let closest=F.map(f=>f.P(f.length*.5,0,-B*.331)).sort((a,b)=>Math.hypot(a[0]-X,a[2]-Z)-Math.hypot(b[0]-X,b[2]-Z))[0]
    tower(closest[0],closest[2],B,H,shape)
   }
   if(form.includes('c')){
    for(let f of F){
      if(f.length<5)continue
      const Q=min(f.length*.179,4.45)
      const u=f.length
      later(1,12,()=>{
        const A=f.P(0,h-.035,.084),B=f.P(u,h-.035,.084),C=f.P(u-Q,h+rise,-Q),D=f.P(Q,h+rise,-Q)
        quad4(out,'roof',A,B,C,D,top)
        const O=f.P(0,h,-2*Q),P=f.P(u,h,-2*Q)
        quad4(out,'wall',A,O,P,B,shade(base,.77))
        tri(out,'roof',A,D,O,top)
        tri(out,'roof',B,P,C,top)
        quad4(out,'roof',D,C,P,O,shade(top,.796))
      })
    }
   }
   if(form.includes('w')){
     for(let x of [-.277,0,.277]){
       block(w*x,-d*.041,w*.231,d*.71,h-.071,2.42)
       pitched(w*x,-d*.041,w*.235,d*.712,h+2.3,3.72,top,.26)
     }
   }
   if(modern)for(let i=0;i<3;i++){
     const x=(i-1)*1.751
     block(x,0,.86,4.26,h-.03,rise,edge)
     block(x,0,.94,5.73,h+rise*.744,.738,light)
   }
   if(!modern&&rise>.21){
    for(let f of F)if(f.length>1){
       later(2,12,()=>wall(f,.5*f.length,h-.094,f.length,.512,light,.613,-.418))
    }
   }
 }else
















 if(kind==='Z'){
   const trees=[[0,0,1],[-.26,-.31,.83],[.25,.345,.74],[.31,-.14,.92],[-.27,.165,.725],[-.41,-.043,.693],[.11,-.391,.777],[.377,-.377,.646],[.411,.081,.83]]
   const N=S(8,7,12,17)
   for(let [X,Z,A] of trees){
    let x=X*w,z=Z*d,y=A*h,R=w*.175*A,green=shade(top,1.53-.69*A)
    lat(x,z,[[foot,R*.128],[y*.721,R*.054]],base,N)
    if(level===0)lat(x,z,[[y*.61,R*.241],[y*.739,R*1.148],[y*.841,R*1.454],[y*.975,R*1.207],[y*1.065,R*.496]],green,N,'roof')
    else lat(x,z,[[y*.637,R*.213],[y*.786,R],[y*.92,R*.871],[y,.241*R]],green,N,'roof')
    if(level>=1)for(let i=0;i<7;i++){
      const a=tau*i/7,X=x+c(a)*R*.683,Z=z+s(a)*R*.683,Y=y*(.846+.061*c(a*3))
      later(3,12,()=>rod(facade([x,z],[c(a),s(a)]),0,y*.492,R*.683,Y,R*.063,-R*.032,R*.067,base))
      later(2,8*N,()=>lat(X,Z,[[Y-.092*y,.189*R],[Y,.618*R],[Y+.097*y,.431*R],[Y+.128*y,.091*R]],shade(green,.816+.37*c(a*.827)),N,'roof'))
      if(level>1)for(let j=0;j<6;j++){
       const b=tau*j/6,U=X+c(b)*R*.486,V=Z+s(b)*R*.418,F=Y+y*(.067+.052*c(3*b+a))
       later(7,6*N,()=>lat(U,V,[[F-.046*y,R*.132],[F,R*.259],[F+.059*y,R*.123]],shade(green,1.051+.327*c(b*2.4+a)),N,'roof'))
      }
    }
   }
 }else if(kind==='U'){
   // St Rule's tower survives at the site of the ruined Augustinian precinct.
   const b=6.3
   tower(0,-3.36,b,h,'v')
   const fs=faces(0,-3.36,b,b)
   entry(fs[2],b*.5,2.36,.018,4.65,'a',2)
   for(let i=0;i<4;i++)later(2,12,()=>wall(fs[i],b/2,h-.09,b+.064,.351,light,.531,-.41))
   for(let side of sides){
     block(side*3.66,2.71,.97,8.62,foot,5.17-foot)
     const F=faces(0,2.71,8.29,8.62)[side===1?1:3]
     dress(F,0,5.17)
     for(let j=1;j<4;j++)opening(F,j*2.16,1.861,.729,2.3,'a')
   }
   block(0,6.661,8.21,1.03,foot,5.13-foot)
   const F=faces(0,6.661,8.21,1.03)[0]
   dress(F,0,5.13)
   for(let j=1;j<4;j++)opening(F,j*2.05,1.857,.852,2.167,'a')
 }else if(kind==='W'){
   block(0,0,w,d,foot,h-foot)
   pitched(0,0,w,d,h,rise,top,.061,.17,true)
   for(const F of faces(0,0,w,d)){
    const n=Math.max(2,Math.round(F.length/3.05)),span=F.length/n
    dress(F,0,h)
    for(let i=0;i<n;i++){
      const u=span*(i+.5)
      for(let j=1;j<=2;j++)opening(F,u,h*(.065+.309*j),span*.52,h*.202,'f')
      if(i%4===1)entry(F,u,span*.481,.032,h*.235,'f')
      else opening(F,u,.441,span*.761,h*.201,'f',accent,glass,2)
      later(2,12,()=>wall(F,u,h*.267,span,.64,accent,.231,-.041))
    }
   }
 }else




 if(kind==='D'){
   for(let side of sides){
    block(side*w*.25,0,w*.5,d,foot,h-foot)
    pitched(side*w*.25,0,w*.5,d,h,rise)
    let fs=faces(side*w*.25,0,w*.5,d)
    dress(fs[0],0,h);entry(fs[0],w*.25,.105*w,.038,h*.449,'a')
    opening(fs[2],w*.25,h*.261,w*.169,h*.619,'g')
    let f=fs[side<0?3:1]
    dress(f,0,h)
    for(let j=0;j<levels;j++)opening(f,d*(j+.5)/levels,h*.23,d/levels*.386,h*.534,'g')
   }
   for(let [side,shape,H,B] of towers)tower(0,.32*d,B,H,shape)
 }else


 if(kind==='Q'){
   const R=w*.5
   lat(0,0,[[foot,R,d*.5],[h,R,d*.5]],base,n)
   if(!has('bare'))dome(0,0,h,R,'d',top,.086,rise)
   if(form.includes('p'))portico(0,d*.496,w*.71,.32,h*.83,4)
   for(let i=0;i<n;i++){
     const a=tau*i/n,b=tau*(i+1)/n,F=wallFace([R*c(b),d*.5*s(b)],[R*c(a),d*.5*s(a)])
     if(!has('bare'))opening(F,F.length*.5,h*.213,F.length*.423,h*.536,'a')
     dress(F,0,h)
   }
   const f=facade([0,d*.5],[1,0])
   entry(f,0,min(w*.25,3.12),.012,h*.677,has('bare')?'f':'a')
   for(let [side,shape,H,B] of towers)tower(-.36*w,.243*d,B,H,shape)
 }else if(kind==='R'){
   // Roofless fabric, built up in broken lengths with actual gaps at the portals.
   const pieces=form.includes('x')?[...[...faces(0,0,w*.63,d)],...faces(0,-.163*d,w,.233*d)]:faces(0,0,w,d)
   for(let [j,F] of pieces.entries()){
     const L=F.length,N=max(9,min(level===0?10:23,Math.round(L/1.16))),u=L/N
     for(let i=0;i<N;i++){
       if(j===0&&abs((i+.5)/N-.5)<.141||j>3&&abs((i+.5)/N-.5)<.327)continue
       let peak=(j===0||j===2)&&!form.includes('x')?rise*(1-abs(2*(i+.5)/N-1)):0
       const Y=(.869+.149*c(i*1.36+j*.791))*h+peak
       wall(F,(i+.5)*u,foot,u+.012,Y-foot,base,.751,-.736,'wall')
       later(3,12,()=>wall(F,(i+.5)*u,Y-.083,u*1.023,.169,light,.806,-.762))
       const M=max(1,Math.round(Y/.31))
       for(let k=0;k<M;k++){
        const shadeStone=shade(base,.78+.27*(.5+.5*c(i*7+k*19+j*.297)))
        for(let side of [0,1])later(7,12,()=>wall(F,(i+.5)*u,k*Y/M,u-.036,Y/M-.023,shadeStone,.127,side?-.797:-.029))
        if(level===3)for(let side of [0,1])for(let m=0;m<3;m++)later(10,12,()=>wall(F,u*(i+(m+.5)/3),k*Y/M+.06,u*.294,Y/M-.124,shade(shadeStone,1+.129*c(m+i*.82+k*.44)),.164,side?-.817:-.041))
       }
     }
   }
   for(let [side,shape,H,B] of towers)tower(side==='l'?-w*.38:0,side==='c'?0:d*.42,B,H,shape)
 }else if(kind==='J'){
  const R=min(w,d)/6
  for(let i of [-1,0,1])for(let j of [-1,0,1]){
    const X=i*2*R,Z=j*2*R,Y=h*(1-.234*(abs(i)+abs(j)))
    lat(X,Z,[[foot,1.083*R],[Y,1.083*R],[Y+.38*R,.733*R],[Y+1.51*R,.733*R]],base,8,'wall',pi/8)
    dome(X,Z,Y+1.51*R,.811*R,'b',top,0,R*1.285)
    for(let k=0;k<8;k++){
      const a=tau*k/8,F=facade([X+c(a)*R,Z+s(a)*R],[s(a),-c(a)])
      opening(F,0,Y*.223,R*.32,Y*.48,'a',top)
      if(level>1)for(let row=0;row<Y/.426;row++)later(9,12,()=>wall(F,0,row*.426,.85*R,.067,shade(base,.78),.077,-.042))
    }
    for(let ratio of [.81,.97])later(2,32,()=>lat(X,Z,[[Y*ratio,1.11*R],[Y*ratio+.28,1.13*R]],top,8,'trim',pi/8))
  }
 }else basilica()
 for(let q of queue)for(let [price,draw] of q)if(count+price<=maxFaces)draw()
}



export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
