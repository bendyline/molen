// Fore Abbey — Qualla 3447
export const site={"id":"fore_abbey","title":"Fore Abbey","anchor":[-7.22723249,53.68386973],"heading":14.03624347,"description":"Fore Abbey. Open cloister embedded in rectangular ranges with jagged upper edges, broken tower tops and a range ending in a tall gable.","estimates":["Mapped building used as site and axis control. Entrance direction, principal volumes and roof profiles interpreted from available evidence.","Exterior study only. Heights, fenestration, repeated ornament, unseen elevations and colors approximate. Ancillary structures and site furniture omitted.","The position of individual walls, opening widths and damaged edges are inferred, not an archaeological survey."],"sources":[{"url":"https://qualla.com/a/fore-abbey-wp","license":"Qualla story overlay, textual facts","date":"2026-12-28","facts":"A 7th-century monastery in County Westmeath famed for its 'Seven Wonders' -- miracles attributed to Saint Feichin that blend faith, geology, and local tradition across fourteen centuries of continuous reverence."},{"url":"https://www.openstreetmap.org/way/1483529897","license":"ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.","date":"2026-12-28","facts":"Plan control near story point, major extent 56.3 × 42.2 m. Model center -4.6 m east and 1.6 m south of story coordinate."},{"url":"https://commons.wikimedia.org/wiki/File:ForeAbbey.JPG","license":"Public domain","creator":"JohnArmagh","date":"2026-12-28","facts":"Open cloister embedded in rectangular ranges with jagged upper edges, broken tower tops and a range ending in a tall gable."},{"url":"https://commons.wikimedia.org/wiki/File:ForeAbbey1.JPG","license":"Public domain","creator":"JohnArmagh","date":"2026-12-28","facts":"Open cloister embedded in rectangular ranges with jagged upper edges, broken tower tops and a range ending in a tall gable."},{"url":"https://commons.wikimedia.org/wiki/File:Fore_Abbey_-_geograph.org.uk_-_5907756.jpg","license":"CC BY-SA 2.0","creator":"N Chadwick","date":"2026-12-28","facts":"Open cloister embedded in rectangular ranges with jagged upper edges, broken tower tops and a range ending in a tall gable."},{"url":"https://commons.wikimedia.org/wiki/File:Fore_Abbey_-_geograph.org.uk_-_5907779.jpg","license":"CC BY-SA 2.0","creator":"N Chadwick","date":"2026-12-28","facts":"Open cloister embedded in rectangular ranges with jagged upper edges, broken tower tops and a range ending in a tall gable."}],"footprint":[42.201,56.268],"buildingCutout":{"outline":[[-20.13,28.134],[-21.101,20.13],[-13.097,19.16],[-12.854,20.13],[-9.944,19.403],[-9.944,15.28],[-4.123,13.825],[-5.336,4.851],[10.672,2.91],[9.944,-8.246],[8.004,-7.761],[8.246,-10.914],[9.459,-10.186],[8.731,-13.097],[-4.366,-11.884],[-2.668,3.153],[-11.642,4.366],[-14.552,-19.645],[-13.582,-19.888],[-13.825,-24.981],[7.034,-28.134],[7.276,-23.041],[17.463,-23.526],[18.19,-12.369],[20.373,-11.884],[21.101,-8.974],[18.918,-9.459],[20.079,3.651],[20.13,3.638],[20.616,9.701],[-1.213,13.097],[-1.94,14.31],[19.888,10.914],[21.101,19.888],[-4.123,22.071],[-3.153,25.951],[-7.276,25.951],[-7.034,22.798],[-12.127,23.041],[-12.127,27.164]],"minimumCoverage":0.57,"basis":"Generalized map outline used to restrict replacement to overlapping buildings."}}
const design={"kind":"A","form":"xp","w":42.201,"d":56.268,"h":7,"rise":3,"levels":9,"marks":["-"],"colors":["92918d","4c545e","d3ccc0","45352c","a79469"],"towers":[],"rows":3,"plan":[[-20.13,28.134],[-21.101,20.13],[-13.097,19.16],[-12.854,20.13],[-9.944,19.403],[-9.944,15.28],[-4.123,13.825],[-5.336,4.851],[10.672,2.91],[9.944,-8.246],[8.004,-7.761],[8.246,-10.914],[9.459,-10.186],[8.731,-13.097],[-4.366,-11.884],[-2.668,3.153],[-11.642,4.366],[-14.552,-19.645],[-13.582,-19.888],[-13.825,-24.981],[7.034,-28.134],[7.276,-23.041],[17.463,-23.526],[18.19,-12.369],[20.373,-11.884],[21.101,-8.974],[18.918,-9.459],[20.079,3.651],[20.13,3.638],[20.616,9.701],[-1.213,13.097],[-1.94,14.31],[19.888,10.914],[21.101,19.888],[-4.123,22.071],[-3.153,25.951],[-7.276,25.951],[-7.034,22.798],[-12.127,23.041],[-12.127,27.164]],"holes":[],"caps":[]}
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

 // Wall runs in the local frame of each surviving ruin. Recessed voussoirs,
 // pointed cross-arches, projecting buttresses and worn stone pier capitals.
 function transept(x,z,X,Z,H,t=.993,bottom=foot,crag=.226){
   const F=wallFace([x,z],[X,Z]),L=F.length,b=t+(level<=1?.168:0),Y=H+(level<=1?crag*.47:0)
   if(level===0&&count>956)return F
   wall(F,L/2,bottom,L,Y-bottom,base,b,-b*.5,'wall')
   const M=max(1,Math.round(L/.516)),N=max(1,Math.round((H-max(0,bottom))/.34))
   for(let i=0;i<M;i++){
     if(crag>0)later(2,12,()=>wall(F,L*(i+.5)/M,H-.103,.985*L/M,.119+crag*(1.012+c(i*3.718+z+x)),shade(base,.946+.126*s(i*3.069)),t*.902,-t*.452))
     if(level<2)continue
     for(let j=0;j<N;j++)for(let v of sides){
       const y=max(0,bottom),D=(H-y)/N
       later(8,12,()=>wall(F,(i+.5)*L/M,y+j*D,L/M-.018,D-.017,shade(base,.978+.131*c((i+1)*(j+.64)*2.74+j*1.771+z)),.148,t*v*.5-.077))
     }
   }
   return F
 }
 function rib(F,x,y,r,T=1.182,point=true,bottom=foot){
    const N=S(2,6,12,26),Y=point?1.441:1
    const dx=max(.388,.155*r),D=T*.516
    for(let side of sides){
       if(level===0&&bottom>2)continue;const u=x+side*(r+dx*.5)
       if(level>0||count<915)wall(F,u,bottom,dx,y-bottom+.077,edge,D*2.19,-1.093*D,'wall')
       later(3,12,()=>wall(F,u,y-.221,dx+.171,.328,light,D*2.56,-1.28*D))
       for(let q=0;q<(y-bottom)/.43;q++)later(7,12,()=>wall(F,u,bottom+q*.428,dx+.061,.035,dark,D*2.35,-1.176*D))
    }
    const P=(i,u,d)=>{
       const a=pi*i/N,v=c(a)
       return F.P(x-u*v,y+Y*u*(point?Math.sqrt(max(0,1-abs(v))):s(a)),d)
    }
    for(let i=0;i<N;i++){
      const a=P(i,r,D),b=P(i+1,r,D),e=P(i,r+dx,D),f=P(i+1,r+dx,D)
      const A=P(i,r,-D),B=P(i+1,r,-D),E=P(i,r+dx,-D),G=P(i+1,r+dx,-D)
      later(0,8,()=>{quad4(out,'wall',a,b,f,e,shade(edge,.86+.117*c(i*2.54)));quad4(out,'wall',A,E,G,B,base);quad4(out,'wall',a,A,B,b,dark);quad4(out,'wall',e,f,G,E,edge)})
      for(let v of sides)later(4,2,()=>quad4(out,'trim',P(i,r,D*v*1.124),P(i+.13,r,D*v*1.124),P(i+.13,r+dx,D*v*1.124),P(i,r+dx,D*v*1.124),dark))
    }
 }
 function arcadeRow(x,z,X,Z,n,Y,H,p=true,t=.931){
    const F=wallFace([x,z],[X,Z]),B=F.length/n,r=B*.326,cap=Y+r*(p?1.41:.966)
    for(let i=0;i<=n;i++){
      const u=i*B,b=B*.242
      if(level>0||count<906)wall(F,u,foot,b,cap-foot+.199,base,t,-t*.5)
      later(2,12,()=>wall(F,u,foot-.04,b+.241,.38-foot,edge,t+.432,-t*.5-.217))
      if(i===n)continue
      rib(F,u+B/2,Y,r,t+.147,p,level===0?3:foot)
      if(H>cap){
        const T=H+.183*s(i*3.416+X)
        if(level>0||count<916)wall(F,u+B*.5,cap-.078,B,T-cap+.078,base,t+.293,-t*.5-.142)
        if(T-cap>2){
           for(let side of sides)opening(side===1?F:wallFace([X,Z],[x,z]),side===1?u+B*.5:F.length-u-B*.5,cap+.383,B*.24,T-cap-.661,p?'g':'a',dark,shadow,3,t*.5+.179)
        }
        for(let j=0;j<6;j++)later(3,12,()=>wall(F,u+B*(j+.5)/6,T-.137,B*.161,.157+.266*(1+c(i*2.933+j*4.711)),shade(base,1+.114*s(j)),t*.945,-t*.475))
      }
    }
 }
 function wedge(x,z,X,Z,L,H,D=1.032){
   const F=wallFace([x,z],[X,Z]),U=F.length
   const R=S(3,5,8,15),r=U/R
   for(let i=0;i<R;i++){
     const Y=L+(H-L)*(1-abs(1-2*(i+.5)/R))
     if(level>0||count<943)wall(F,r*(i+.5),L-.197,r+.023,Y-L+.354,shade(base,1+.072*s(i*2.93)),D+.093+.057*c(i),-D*.531)
   }
 }
 function brokenBell(x,z,W,D,Y,pier,missing=4){
    if(level===0){for(let F of faces(x,z,W,D))wall(F,F.length*.5,foot,F.length,Y-foot,base,1.143,-.98);return}const fs=faces(x,z,W,D)
    for(let [j,F] of fs.entries()){
       if(j===missing)continue
       const B=F.length,T=Y*(.943+.071*c(j*2.894)),R=B*.286
       wall(F,B*.5,pier,B,T-pier,base,1.123,-.991)
       for(let v of sides){
         const u=B*(.5+.394*v)
         if(level>0||count<876)wall(F,u,foot,B*.224,pier-foot+.231,base,.944,-.883)
         later(2,12,()=>wall(F,u,T-2.053,.967,2.513,edge,1.199,-.956))
         opening(F,B*(.5+.136*v),pier+(T-pier)*.237,.142*B,(T-pier)*.553,'g',dark,shadow,2,.186)
       }
       rib(F,.5*B,pier-R*1.246,R,1.74,true)
       for(let k=0;k<11;k++)later(2,12,()=>wall(F,(k+.5)*B/11,T-.208,B*.091,.315+.493*(1+s(k*1.842+j)),shade(base,.97+.102*s(k)),.93,-.925))
    }
 }


 // Two raised towers separated by an open cloister. Fore's lower north
 // walk and taller southern church use the orientation of the map court.
 brokenBell(13.061,-14.15,8.92,12.629,14.817,6.831,3)
 brokenBell(-8.684,-20.42,8.948,9.691,10.142,5.434,1)
 transept(-13.127,-22.723,9.133,-22.723,5.148,1.264)
 transept(-12.183,-21.242,-12.183,4.271,6.143,1.341)
 transept(-10.079,-11.96,10.24,-11.96,3.141)
 transept(10.128,-12.01,10.128,3.912,4.126,1.058)
 transept(-11.362,4.114,9.891,4.114,2.542,1.246)
 transept(19.28,-16.213,19.28,9.386,7.631,1.344)
 arcadeRow(-17.481,27.346,-5.821,27.346,3,4.429,8.241,true,1.042)
 wedge(-17.481,27.346,-5.821,27.346,8.102,12.36)
 transept(-17.37,27.056,-17.37,19.106,6.762,1.143)
 transept(-17.223,19.039,20,19.039,5.371,.958)
 transept(-5.928,11.934,20.31,11.934,2.637)
 transept(20.317,11.93,20.317,19.121,3.861,1.021)


 for(let q of queue)for(let [price,draw] of q)if(count+price<=maxFaces)draw()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
