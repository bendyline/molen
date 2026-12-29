export const site={"id":"schloss_drachenburg","title":"Schloss Drachenburg","description":"Schloss Drachenburg in Königswinter, Germany. Pink neo-Gothic castle with white trim, dormers and a varied group of square and conical spires.","estimates":["Use the nearby mapped outline as plan control. 113 × 36 m plan, 14 m to main cornice. Treat roof pitches, material tones, unseen elevations, bay rhythm, entrance side and secondary masses as estimates."],"sources":[{"url":"https://www.openstreetmap.org/way/118449146","date":"2026-12-28","license":"ODbL 1.0 © OpenStreetMap contributors. Protomaps z15 sequence 123645, 2026-10-21. Element versions unavailable.","facts":"Footprint, alignment and plan centre. Mapped bounds 113 × 36 m, label Schloß Drachenburg."},{"url":"https://qualla.com/a/schloss-drachenburg-wp","date":"2026-12-28","license":"Qualla story, textual facts only","facts":"Schloss Drachenburg in Königswinter, Germany. Story reference point 7.2063442, 50.6686729."},{"url":"https://commons.wikimedia.org/wiki/File:Schloss_Drachenburg_Luftbild_01.jpg","creator":"MFSG","license":"CC BY-SA 3.0","date":"2026-12-28","facts":"Pink neo-Gothic castle with white trim, dormers and a varied group of square and conical spires."}],"anchor":[7.20631869,50.6686738],"heading":63.435,"footprint":[112.698,36.224],"buildingCutout":{"outline":[[-50.535,14.087],[-51.43,6.932],[-55.902,6.932],[-56.349,-1.118],[-50.535,-1.565],[-51.43,-8.721],[-36.224,-10.062],[-36.672,-13.64],[-26.386,-14.087],[-25.938,-14.982],[-20.125,-15.429],[-19.677,-14.087],[-4.472,-15.429],[-3.578,-17.218],[-0.894,-18.112],[8.05,-18.112],[9.839,-17.218],[10.286,-15.876],[27.727,-17.218],[27.727,-14.982],[53.218,-16.771],[54.56,2.907],[56.349,3.801],[52.771,8.721],[50.535,6.485],[29.516,8.273],[29.516,10.51],[18.783,11.851],[18.783,14.087],[10.733,14.534],[9.391,17.218],[6.708,18.112],[1.342,17.665],[0.447,14.982],[-8.944,15.876],[-9.839,13.193],[-12.075,13.193],[-11.18,15.876],[-17.889,15.876],[-17.889,11.404]],"minimumCoverage":0.59,"basis":"Replace only substantially overlapping building polygons inside the modelled outline."}}
export const surfaces={"shell":{"slot":"wall","graph":"stucco","roughness":0.82,"metallic":0},"cap":{"slot":"roof","graph":"slate","roughness":0.69,"metallic":0.1},"stone":{"slot":"trim","graph":"stone_limestone","roughness":0.78,"metallic":0},"light":{"slot":"window","graph":"window_punched","roughness":0.35,"metallic":0.05},"joinery":{"slot":"door","graph":"wood_plain","roughness":0.67,"metallic":0},"sill":{"slot":"foundation","graph":"concrete_plain","roughness":0.82,"metallic":0}}
const layout={"rings":[[[-17.889,11.404],[-17.889,15.876],[-11.18,15.876],[-12.075,13.193],[-9.839,13.193],[-8.944,15.876],[0.447,14.982],[1.342,17.665],[6.708,18.112],[9.391,17.218],[10.733,14.534],[18.783,14.087],[18.783,11.851],[29.516,10.51],[29.516,8.273],[50.535,6.485],[52.771,8.721],[56.349,3.801],[54.56,2.907],[53.218,-16.771],[27.727,-14.982],[27.727,-17.218],[10.286,-15.876],[9.839,-17.218],[8.05,-18.112],[-0.894,-18.112],[-3.578,-17.218],[-4.472,-15.429],[-19.677,-14.087],[-20.125,-15.429],[-25.938,-14.982],[-26.386,-14.087],[-36.672,-13.64],[-36.224,-10.062],[-51.43,-8.721],[-50.535,-1.565],[-56.349,-1.118],[-55.902,6.932],[-51.43,6.932],[-50.535,14.087]]],"faces":[0,39,38,38,37,36,38,36,35,35,34,33,33,32,31,31,30,29,31,29,28,27,26,25,27,25,24,27,24,23,27,23,22,22,21,20,20,19,18,18,17,16,18,16,15,18,15,14,14,13,12,12,11,10,10,9,8,10,8,7,10,7,6,6,5,4,3,2,1,3,1,0,0,38,35,0,35,33,0,33,31,0,31,28,0,28,27,0,27,22,0,22,20,0,20,18,0,18,14,0,14,12,0,12,10,0,10,6,0,6,4,0,4,3],"w":112.698,"d":36.224,"H":14,"floors":3,"flags":"Gda","roofType":"g","roofN":1,"boxes":[[8.452,-3.483,90.158,20.898],[-10.565,9.056,80.297,4.18],[-43.67,-0.697,14.087,15.326],[0.704,13.236,21.131,4.18],[3.522,-16.022,12.679,4.18],[-53.532,2.786,5.635,8.359]],"blocks":[],"modules":[["tower",-39,0,11,26,9],["cone",12,6,7,25,10],["tower",0,0,14,27,11],["cone",-24,-5,6,21,9],["cone",37,-2,7,24,10]],"tone":"dead9a","roofTone":"505562","trimTone":"f2ecdc"}
import {abox, fbox, facade, wallFace, lathe, rgb, quad4, tri, fan} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs'
/** Mapped shell and courtyards, silhouette, facades and joinery are scheduled in that order.
 * Each pass emits whole components. In particular a curved roof or window won't be truncated
 * halfway through a course when a distant LOD reaches its geometric limit.
 */
export function build(sink,level){
 const {rings,faces,w,d,H,floors,flags,roofType,roofN,boxes,blocks,modules,tone,roofTone,trimTone}=layout
 const has=f=>flags.includes(f),value=f=>Number(flags.split(f)[1]?.match(/^\d+/)?.[0]),bayCount=value('n')
 const wall=rgb(tone),roof=rgb(roofTone),stone=rgb(trimTone),shade=(a,q)=>a.map(c=>Math.min(1,c*q))
 const modern=has('m'),plain=has('x'),silver=rgb('939b9e'),glass=rgb(modern?'42718a':'344755'),black=rgb('26323a'),door=rgb(modern?'2b4b59':'684331'),plinth=shade(wall,.59)
 const {abs,sin,cos,PI,min,max,ceil,round,hypot}=Math, clamp=(x,a,b)=>max(a,min(x,b))
 const budget=[1000,4000,16000,64000][level],jobs=[]
 let used=0,tmp=[],count=0
 const collect=(op,args)=>{count+=args[2].length-2;tmp.push([op,args])}
 const out={addTriangle(...a){collect('addTriangle',a)},addQuad(...a){collect('addQuad',a)},addConvexPolygon(...a){collect('addConvexPolygon',a)}}
 const stage=(priority,paint)=>jobs.push([priority,paint])
 const solid=(x,z,y,X,Z,T,color,slot='stone')=>abox(out,slot,[x-X/2,y,z-Z/2],[x+X/2,y+T,z+Z/2],color)
 const panel=(F,x,y,width,height,inset,c,slot='stone')=>quad4(out,slot,F.P(x-width/2,y,inset),F.P(x+width/2,y,inset),F.P(x+width/2,y+height,inset),F.P(x-width/2,y+height,inset),c)
 const strip=(F,x,y,width,height,back,front,c,slot='stone')=>fbox(out,slot,F,x-width/2,x+width/2,y,y+height,back,front,c,{bottom:true})
 const cylinder=(x,z,y,r,h,c,slot='stone',n=[8,12,20,32][level])=>lathe(out,slot,[x,z],[[y,r,r],[y+h,r,r]],n,c,{capBottom:true})
 const bead=(x,z,y,r,h,c,slot='cap',rx=1,rz=1)=>{
  let layers=[[y,r*rx,r*rz]],n=[3,6,11,18][level]
  for(let j=1;j<n;j++){let a=j*PI/(2*n);layers.push([y+h*sin(a),r*rx*cos(a),r*rz*cos(a)])}
  layers.push([y+h,0,0]);lathe(out,slot,[x,z],layers,[10,16,32,48][level],c,{capBottom:true})
 }
 const shell=(plan,y0,y1,c,cap=roof)=>{
  let pts=plan.rings.flat(),v=(a,y)=>[a[0],y,a[1]]
  for(let ring of plan.rings)for(let [i,a] of ring.entries()){
   let b=ring[(i+1)%ring.length]
   quad4(out,'shell',v(a,y0),v(b,y0),v(b,y1),v(a,y1),c)
  }
  for(let i=0;i<plan.faces.length;i+=3){
   let [a,b,q]=plan.faces.slice(i,i+3).map(j=>pts[j])
   tri(out,'cap',v(a,y1),v(q,y1),v(b,y1),cap)
   tri(out,'sill',v(a,y0),v(b,y0),v(q,y0),plinth)
  }
 }
 stage(0,()=>shell({rings,faces},-.65,H,wall))
 const paths=(r,j=0)=>r.flatMap((ring,k)=>ring.map((a,i)=>({...wallFace(a,ring[(i+1)%ring.length]),inner:k+j})))
 const walls=paths(rings).sort((a,b)=>b.length-a.length)
 const qualify=F=>F.length*(1+(F.normal[1]>.62?1.28:0))*(F.inner?.2:1)
 const front=walls.slice().sort((a,b)=>qualify(b)-qualify(a))[0]
 const wallFrame=H/floors
 for(let [k,B] of blocks.entries()){
  const rank=1.4+(B.h-H)*.002+k*.002
  stage(rank,()=>shell(B,B.base,B.h,shade(wall,1+(.04*(k%3-1)))))
  for(let F of paths(B.rings)){
   if(F.length<1.1)continue
   stage(5+k*.01,()=>strip(F,F.length/2,B.h-.19,F.length,.22,-.11,.14,stone))
   if(B.h-B.base>2.45)stage(7+k*.01,()=>{
    let n=max(1,round(F.length/3.3)),m=max(1,round((B.h-B.base)/4.2))
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     let p=(B.h-B.base)/m,s=F.length/n
     panel(F,(i+.5)*s,B.base+(j+.23)*p,s*(modern?.77:.43),p*.58,.028,glass,'light')
    }
   })
  }
 }
 function slope(x,z,y,W,D,rise,kind='h',color=roof,flip=false,flashing=true){
  const F=facade([x,z],flip?[0,1]:[1,0]),point=(u,v,r)=>F.P(u,y+v,r)
  const corners=(a,b,y)=>[point(-a,y,b),point(a,y,b),point(a,y,-b),point(-a,y,-b)]
  const ridge=(kind==='g'||kind==='b'||kind==='r')?W/2:max(.065,W/2-D*.38),b=kind==='m'?D*.29:.045
  const layers=[[W/2,D/2,-.07],[W/2,D/2,.055]]
  if(kind==='m')layers.push([W/2-D*.09,D*.36,rise*.76])
  if(kind==='b'||kind==='r'){
   const n=[3,6,12,22][level]
   for(let i=1;i<n;i++){let a=i*PI/(2*n);layers.push([W/2,.045+(D*.5-.045)*cos(a),.055+(rise-.055)*sin(a)])}
  }
  layers.push([ridge,b,rise])
  const bands=layers.map(q=>corners(...q))
  quad4(out,'cap',...bands[0].slice().reverse(),color)
  for(let k=1;k<bands.length;k++)for(let i=0;i<4;i++){
   let j=(i+1)%4,A=bands[k-1],B=bands[k],side=i%2&&(kind==='g'||kind==='b')
   quad4(out,side?'shell':'cap',A[i],A[j],B[j],B[i],side?wall:color)
  }
  quad4(out,'cap',...bands.at(-1),color)
  if(level>=1&&flashing)strip(F,0,y+rise-.024,ridge*2+.04,.09,-b-.045,b+.045,shade(color,1.23),'cap')
 }
 const scale=min(w,d),pitch=(k,D)=>min(D*(has('G')?.5:k==='m'?.36:has('j')?.31:.24),max(3,H*.53),12)
 if(roofType!=='f')for(let [i,[x,z,W,D]] of boxes.entries()){
  let flip=D>W,span=max(W,D)+.32,depth=(min(W,D)+.35)/roofN,k=roofType
  if(k==='q'){flip=!flip;span=min(W,D)+.32;depth=(max(W,D)+.35)/roofN;k='g'}
  let ht=pitch(k,depth)
  for(let j=0;j<roofN;j++){
   const off=(j+.5-roofN/2)*depth,px=x+(flip?off:0),pz=z+(flip?0:off),color=k==='r'?glass:shade(roof,1-(j%2)*.055)
   stage(1+i*.17+j*.04,()=>slope(px,pz,H-.025+i*.018,span,depth,ht,k,color,flip))
   if(i===0&&has('d')&&span>7&&ht>1.7){
    const F=facade([px,pz],flip?[0,1]:[1,0]),n=clamp(round(span/4.8),1,22)
    for(let t=0;t<n;t++){
     let u=((t+.5)/n-.5)*span*(k==='h'?.68:.87),r=depth*.41,X=min(1.92,depth*.23),h=min(2.34,ht*.77)
     stage(6+t*.023,()=>{
      strip(F,u,H+.03,X,h,r-depth*.19,r,wall,'shell')
      strip(F,u,H+h,X*1.12,.16,r-depth*.21,r+.14,roof,'cap')
      panel(F,u,H+h*.4,X*.64,h*.49,r+.012,glass,'light')
      if(level>1)strip(F,u,H+h*.36,.072,h*.57,r-.01,r+.1,stone)
     })
    }
   }
   if(level>=2&&depth>1.45) {
    const F=facade([px,pz],flip?[0,1]:[1,0]),n=clamp(round(span/(level===3?.85:2.1)),3,140)
    for(let t=1;t<n;t++)stage(18+t*.0007,()=>{
     let u=span*(t/n-.5),r=k==='g'||k==='b'||k==='r'?span/2:max(.065,span/2-depth*.38),c=shade(color,.76)
     if(k==='b'||k==='r'){
      const steps=[3,6,12,22][level]
      for(let a=-steps;a<steps;a++){
       const arc=(l,k)=>F.P(u+k,H-.025+i*.018+.072+(ht-.055)*cos(l*PI/(2*steps)),(.045+(depth*.5-.045)*abs(sin(l*PI/(2*steps)))+.015)*Math.sign(l))
       quad4(out,'stone',arc(a,-.046),arc(a+1,-.046),arc(a+1,.046),arc(a,.046),stone)
      }
     }else if(k!=='m'&&abs(u)<r-.075)for(let s of [-1,1]){
      const point=(dx,q)=>F.P(u+dx,H-.025+i*.018+.073+q*(ht-.055),s*(depth/2+(.045-depth/2)*q))
      quad4(out,'cap',point(-s*.032,0),point(s*.032,0),point(s*.032,1),point(-s*.032,1),c)
     }
    })
   }
  }
  if(has('k')&&i<2)for(let s of [-1,1]){
   let px=x+(flip?D*.015:W*s*.34),pz=z+(flip?D*s*.34:W*.015),y=H+ht+.51
   stage(2.7+i,()=>{solid(px,pz,H-.11,1.19,.83,y-H+.11,wall,'shell');solid(px,pz,y-.16,1.39,1.02,.23,stone)})
   if(level>=2)stage(13,()=>{for(let a of [-1,1])cylinder(px+a*.28,pz,y,.16,.39,door,'joinery',10)})
  }
 }
 function dome(x,z,y,R,T,c=roof){
  stage(1.16,()=>{cylinder(x,z,y-.18,R,T*.36+.18,wall,'shell');bead(x,z,y+T*.34,R*1.04,T*.66,c)})
  stage(4.3,()=>{cylinder(x,z,y+T*.3,R*1.075,T*.051,stone);cylinder(x,z,y+T*.04,R*1.05,T*.042,stone)})
  if(level>0)for(let j=0;j<16;j++)stage(10+j*.01,()=>{
   const a=2*PI*j/16,F=facade([x,z],[cos(a),sin(a)])
   strip(F,0,y+.105*T,R*.149,T*.169,R*.87,R*1.004,glass,'light')
   if(level>1){
    strip(F,R*.16,y+.075*T,R*.065,T*.238,R*.92,R*1.017,stone)
    const n=level===2?11:18
    for(let i=0;i<n-1;i++){
     const p=(q,t)=>F.P(q*min(.055,R*.015),y+T*(.34+.66*sin(t*PI/(2*n)))+.022,R*1.04*cos(t*PI/(2*n))+.018)
     quad4(out,'stone',p(-1,i),p(1,i),p(1,i+1),p(-1,i+1),shade(c,1.47))
    }
   }
  })
 }
 function dial(F,u,y,r,d0){
  let n=[8,12,24,48][level]
  for(let [t,c,q] of [[1.1,black,.04],[1,stone,.055]])fan(out,'stone',Array.from({length:n},(_,i)=>F.P(u+r*t*cos(i*2*PI/n),y+r*t*sin(i*2*PI/n),d0+q)),c)
  for(let [a,L] of [[1.05,.77],[2.43,.57]]){
   const p=(j,s)=>F.P(u+r*(j*L*cos(a)-s*.044*sin(a)),y+r*(j*L*sin(a)+s*.044*cos(a)),d0+.078+L*.012)
   quad4(out,'joinery',p(-.1,-1),p(1,-1),p(1,1),p(-.1,1),black)
  }
  if(level>=2)for(let j=0;j<12;j++)panel(F,u+.85*r*cos(j*PI/6),y+.85*r*sin(j*PI/6)-r*.04,.063*r,.08*r,d0+.073,black)
 }
 function tower(x,z,y,U,T,k){
  let roundTower=k==='cone'||k==='turret',R=U/2,ht=k==='clock'?.74:k==='tower'?.66:.68
  stage(1.04,()=>{
    if(roundTower)cylinder(x,z,y-.33,R,T*ht+.33,wall,'shell')
    else solid(x,z,y-.33,U,U,T*ht+.33,wall,'shell')
    if(roundTower){lathe(out,'cap',[x,z],[[y+ht*T-.05,R*1.12,R*1.12],[y+T,0,0]],[8,12,24,42][level],roof,{capBottom:true})}
    else if(k==='bell')bead(x,z,y+ht*T-.04,R,T*(1-ht),roof)
    else slope(x,z,y+ht*T-.04,U*1.11,U*1.11,T*(1-ht),'h')
  })
  stage(3.1,()=>{for(let [v,u] of [[ht-.06,1.08],[ht,1.16]]){
   if(roundTower)cylinder(x,z,y+v*T-.19,R*u,.22,stone)
   else solid(x,z,y+v*T-.19,U*u,U*u,.22,stone)
  }})
  for(let j=0;j<4;j++){
   let a=j*PI/2,F=facade([x,z],[cos(a),sin(a)])
   if(k==='clock')stage(3.7,()=>dial(F,0,y+ht*T-U*.49,U*.32,R))
   if(level>=1)stage(7.7,()=>{
    let m=max(1,round(ht*T/4.2)),inc=ht*T/m
    for(let i=0;i<m-(k==='clock'?1:0);i++){
     if(k==='clock'&&inc*(m-i-1)<U*.74)continue
     for(let f of [-1,1])strip(F,U*f*.123,y+(i+.27)*inc,U*.139,inc*.48,R*.77,R+.035,glass,'light')
    }
    if(!roundTower)for(let s of [-1,1])strip(F,U*s*.446,y,U*.09,ht*T,R-.05,R+.09,stone)
   })
  }
 }
 for(let [k,x,z,a,b,c,t] of modules){
  if(k==='cup')dome(x,z,H,a,b,t?rgb(t):roof)

  else if(k==='arcade'){
   stage(1.45,()=>slope(x,z,.16,a,b,c,'r',rgb('6c9caa'),true))
   if(level)for(let i=0;i<=round(a/3);i++)stage(7+i*.019,()=>slope(x,z+a*(i/round(a/3)-.5),.164,.16,b+.16,c+.13,'r',silver,true,false))
  }
  else if(k==='bird'){
   const metal=rgb('4b695c')
   stage(2.55,()=>{
    // Seated bronze bird. The long wings fold back above its plinth.
    cylinder(x,z,a,.82,.86,metal)
    lathe(out,'stone',[x,z],[[a+.44,.36,.31],[a+1.44,1.15,.69],[a+2.88,.72,.57],[a+3.19,.41,.33]],[6,10,18,28][level],metal,{capBottom:true})
    cylinder(x+b*.71,z,a+2.11,.34,2.34,metal)
    bead(x+b*.77,z,a+4.15,.57,.64,metal,'stone')
    solid(x+b*1.5,z,a+4.18,1.27,.24,.22,metal)
    for(let j of [-1,1]){
     const F=facade([x,z+j*.43],[1,0]),p=(u,v)=>F.P(u*b,v+a,j*.23)
     const A=p(-2.14,3.66),B=p(-.71,1.32),D=p(.72,2.45)
     tri(out,'stone',A,B,D,metal);tri(out,'stone',A,D,B,metal)
    }
   })
  }
  else if(k==='vent'){
   stage(4,()=>{solid(x,z,H-.18,a,b,c,stone);solid(x,z,H+c-.2,a*1.14,b*1.14,.29,roof,'cap')})
  }
  else if(k==='oriel'){
   stage(1.63,()=>{cylinder(x,z,-.12,a,b+.14,wall,'shell');cylinder(x,z,b-.18,a*1.05,.26,stone)})
   for(let j=0;j<14;j++)stage(5+j*.027,()=>{
    let F=facade([x,z],[cos(j*PI/7),sin(j*PI/7)])
    for(let i=0;i<c;i++){
     strip(F,0,(i+.23)*b/c,a*.212,b/c*.55,a*.86,a+.035,glass,'light')
     if(level>1)strip(F,a*.182,i*b/c+.14,a*.08,b/c-.35,a*.88,a+.123,stone)
    }
   })
  }


  else if(k==='mark'){
   for(let j=0;j<4;j++){let F=facade([x,z],[cos(j*PI/2),sin(j*PI/2)]);stage(2.9,()=>dial(F,0,b,a,c))}
  }
  else if(k==='slab')stage(1.2,()=>solid(x,z,H-.06,a,b,c+.06,t?rgb(t):wall,'shell'))
  else if(k==='barrel'||k==='gable'||k==='hip')stage(1.21,()=>slope(x,z,H,a,b,c,k==='barrel'?'r':k[0],t?rgb(t):roof))
  else tower(x,z,c??H,a,b,k)
 }
 const [cx,cz,cw,cd]=boxes[0]??[0,0,w,d],S=min(cw,cd)
 if(has('o'))dome(cx,cz,H-.05,min(S*.33,17),min(S*.45,22))
 if(has('t'))tower(cx,cz,H,min(S*.51,8),min(S*.87,18),'clock')
 if(has('l')){
  stage(2.17,()=>slope(cx,cz,H+.035,max(cw,cd)*.63,S*.46,min(S*.14,4),'g',glass,cd>cw))
  if(level>0)for(let i=-5;i<=5;i++)stage(10,()=>slope(cx+(cw>=cd?i*cw*.055:0),cz+(cd>cw?i*cd*.055:0),H+.059,.095,S*.463,min(S*.14,4)+.035,'g',stone,cd>cw,false))
 }
 if(has('u')&&S>4) {
  let U=min(5.2,wallFrame*.85)
  stage(1.68,()=>{solid(cx,cz,H-.03,cw*.62,cd*.63,U,wall,'shell');solid(cx,cz,H+U-.04,cw*.64,cd*.65,.22,roof,'cap')})
  for(let j=0;j<4;j++)stage(5.25,()=>{
   const F=facade([cx,cz],[cos(j*PI/2),sin(j*PI/2)]),span=j%2?cd*.63:cw*.62,run=(j%2?cw*.62:cd*.63)/2
   for(let i=0,m=ceil(span/3);i<m;i++)panel(F,span*((i+.5)/m-.5),H+.23*U,span/m*(modern?.91:.52),U*.54,run+.02,glass,'light')
  })
 }



 function frame(F,x,y,W,T,d0,c,thickness,depth=.1){
  const p=thickness
  strip(F,x,y-p,W+2*p,p,d0,d0+depth+.02,c)
  strip(F,x,y+T,W+2*p,p,d0,d0+depth+.014,c)
  for(let s of [-1,1])strip(F,x+s*(W+p)/2,y,p,T,d0,d0+depth,c)
 }
 function arch(F,x,y,W,T,off,frameOnly=false){
  let R=W/2,rise=min(R,T*.4),n=[4,6,10,20][level],p=min(.19,W*.092)
  const at=(i,b,dep)=>F.P(x+(R+b)*cos(PI*i/n),y+T-rise+(rise+b)*sin(PI*i/n),dep)
  if(!frameOnly){
   let points=[F.P(x-R,y,off),F.P(x+R,y,off),...Array.from({length:n+1},(_,i)=>at(i,0,off))]
   fan(out,'light',points,glass)
  }else {
   for(let i=0;i<n;i++){
    let c=shade(stone,i%2?1:.84)
    quad4(out,'stone',at(i,0,off),at(i,p,off),at(i+1,p,off),at(i+1,0,off),c)
    quad4(out,'stone',at(i,0,0),at(i,0,off),at(i+1,0,off),at(i+1,0,0),c)
    quad4(out,'stone',at(i,p,off),at(i,p,0),at(i+1,p,0),at(i+1,p,off),c)
   }
   for(let s of [-1,1])strip(F,x+s*(R+p/2),y,p,T-rise,-.02,off,stone)
   strip(F,x,y-p,W+p*2.5,p,-.02,off+.036,stone)
   if(level>=3)strip(F,x,y+T-.061,p*1.83,p*1.66,0,off+.07,stone)
  }
 }
 function railing(F,u,y,width,depth,ht=1.02){
  strip(F,u,y+ht-.085,width,.085,depth-.047,depth+.047,black,'joinery')
  let n=ceil(width/(level>=3?.21:.54))
  for(let i=0;i<=n;i++)strip(F,u+width*(i/n-.5),y,i%5?.042:.083,ht-.08,depth-.035,depth+.035,black,'joinery')
 }
 const L=front.length,U=L/2,entrance=min(L*.65,max(1.32,min(4.8,L*.22))),entryHt=min(wallFrame*.83,4.1)
 if(!has('Q')&&L>1.52){
  stage(2.33,()=>strip(front,U,.05,entrance,entryHt,-.05,.112,door,'joinery'))
  stage(4.2,()=>frame(front,U,0,entrance,entryHt+.05,.068,stone,.21,.22))
  if(level>=1){
   stage(6.27,()=>{for(let i=0;i<4;i++)strip(front,U,i*.112,entrance+1.27-i*.17,.113,.02,1.5-i*.28,stone)})
   stage(7.26,()=>{
    for(let s of [-1,1]) {
     panel(front,U+s*.232*entrance,entryHt*.37,.363*entrance,entryHt*.54,.128,glass,'light')
     strip(front,U+s*entrance*.044,entryHt*.33,.048,entryHt*.19,.1,.193,silver,'joinery')
    }
    strip(front,U,.48,.057,entryHt-.43,.097,.164,stone)
   })
  }
  if(level>=2)stage(15,()=>{
   for(let s of [-1,1])for(let i=0;i<2;i++){
    let x=U+s*entrance*.232,y=entryHt*(i?.37:.19),T=entryHt*(i?.54:.134)
    frame(front,x,y,.362*entrance,T,.123,shade(door,1.5),.072,.054)
    if(i)for(let a of [-1,1])strip(front,x+entrance*.066*a,y,.039,T,.123,.17,silver)
   }
  })
 }
 if(has('e')||has('v')||has('c')||has('p')){
  const veranda=has('v'),columns=has('c')||veranda||has('p'),n=value('c')|| (veranda?clamp(round(L/3.5),3,21):4)
  const wide=min(L*.95,veranda?L:max(entrance*1.6,n*(has('p')?3.7:2.5))),Y=min(H*.94,veranda?wallFrame*.94:columns?min(19,H*.94):entryHt+.76)
  const depth=min(5.4,max(1.15,wide*.165)),weight=min(.9,Y*.078),R=min(Y*.052,wide/(n*4.3),.72)
  stage(2,()=>{
   strip(front,U,Y-weight,wide,weight,-.2,depth,columns?stone:roof)
   if(columns) {
    strip(front,U,0,wide+.25,.32,-.1,depth+.28,plinth)
    for(let i=0;i<n;i++)strip(front,U+(i/(n-1)-.5)*(wide-R*3.2),.27,2*R,Y-weight-.24,depth-R*2.9,depth-R*.93,stone)
   }
   if(has('p')){
    const P=(u,v,z)=>front.P(U+u,Y+v,z)
    const T=min(4.3,wide*.193)
    tri(out,'shell',P(-wide/2,0,depth),P(wide/2,0,depth),P(0,T,depth),wall)
    tri(out,'shell',P(wide/2,0,-.09),P(-wide/2,0,-.09),P(0,T,-.09),wall)
    for(let s of [-1,1]){
     const a=P(0,T,depth),b=P(s*wide/2,0,depth),c=P(s*wide/2,0,-.09),d=P(0,T,-.09)
     quad4(out,'cap',...(s>0?[a,b,c,d]:[a,d,c,b]),roof)
    }
   }
  })
  if(columns)for(let i=0;i<n;i++){
   const u=U+(i/(n-1)-.5)*(wide-R*3.2)
   stage(5.6+i*.01,()=>{
    const [x,,z]=front.P(u,0,depth-R*1.91)
    if(has('p'))cylinder(x,z,.31,R*1.15,Y-weight-.285,stone)
    for(let [y,f] of [[.32,1.4],[Y-weight-R*.69,1.42]])strip(front,u,y,R*f*2,R*.68,depth-R*(1.91+f),depth-R*(1.91-f),shade(stone,1.05))
   })
   if(level>=2)stage(15.25+i*.01,()=>{
    const [x,,z]=front.P(u,0,depth-R*1.91)
    for(let [y,f] of [[.32+R*.68,1.31],[.32+R*.83,1.24],[Y-weight-R*.89,1.27],[Y-weight-R*1.07,1.19]])cylinder(x,z,y,R*f,R*.175,stone)
    if(level>=3&&has('p'))for(let j=0;j<16;j++){
     let a=PI*j/8,G=facade([x,z],[cos(a),sin(a)])
     strip(G,0,.32+R,R*.112,max(.16,Y-weight-R*2.07-.32),R*1.125,R*1.165,shade(stone,.79))
    }
   })
  }
  stage(5.3,()=>strip(front,U,Y-.095,wide+.43,.18,-.12,depth+.22,shade(stone,1.07)))
  if(has('p')&&level>=1)stage(8.9,()=>{
    const T=min(4.3,wide*.193)
    for(let s of [-1,1]){
     let P=(x,y)=>front.P(U+x*s,Y+y,depth+.09)
     const a=P(0,T+.097),b=P(wide/2+.13,.025),c=P(wide/2-.5,.025),d=P(0,T-.17)
     quad4(out,'stone',...(s>0?[a,d,c,b]:[a,b,c,d]),stone)
    }
    if(level>=2)for(let i=0,m=round(wide/.42);i<m;i++)strip(front,U+wide*((i+.5)/m-.5),Y-weight*.73,min(.21,wide/m*.51),weight*.41,depth-.03,depth+.09,stone)
  })
 }
 const FList=walls.filter(f=>f.length>1)
 for(let [order,F] of FList.entries()){
  const W=F.length,main=F===front,offset=main?0:F.inner?1.33:min(1.24,.14+.025*order)
  let n=main&&bayCount?bayCount:clamp(round(W/(plain?6.51:modern?3.9:has('j')?3.02:3.58)),1,101)
  const bay=W/n,ribbon=has('w'),cw=min(bay*(plain?.24:ribbon?.966:modern?.802:has('a')?.565:.45),plain?1.7:ribbon?7.5:modern?4.6:2.48),ch=wallFrame*(plain?.32:modern?.649:has('a')?.645:.546)
  const eave=roofType==='f'?.21:.13
  stage(2.92+offset,()=>strip(F,W/2,H-.29,W+.065,.295+eave,-.08,.19,stone))
  stage(5.64+offset,()=>strip(F,W/2,-.42,W+.04,.95,-.09,.107,plinth,'sill'))
  if(level>0){
   stage(8.76+offset,()=>strip(F,W/2,H-.44,W+.039,.101,-.063,.129,shade(stone,.83)))
   if(!plain)for(let i=1;i<floors;i++){
    stage(9.26+offset+i*.021,()=>strip(F,W/2,i*wallFrame-.16,W,.177,-.041,.11,shade(stone,.94)))
   }
   if(has('y')&&level>=2)stage(15+offset,()=>railing(F,W/2,H+.2,W,.054,.8))
  }
  if(has('i')||has('f'))for(let j=0;j<=n;j++){
   let x=clamp(j*bay,.17,W-.17),width=min(bay*.136,has('f')?.196:.57)
   stage(4.18+offset+j*.003,()=>strip(F,x,.24,width,H-.51,-.054,has('f')?.51:.249,stone))
   if(level>=2&&has('i'))stage(12.56+offset+j*.003,()=>{
    for(let [y,k] of [[.33,1.28],[H-.71,1.35],[H-.91,1.13]])strip(F,x,y,width*k,.209,-.02,.285,shade(stone,1.14))
   })
  }
  if(has('r')&&level>1){
    let h=min(H-.42,wallFrame+.23)
    for(let i=1;i<=h/.414;i++)stage(16.2+offset,()=>panel(F,W/2,.414*i,W,.032,.015,plinth))
  }
  if(has('Q')||W<1.53||has('B')&&!main)continue
  for(let i=0;i<floors;i++){
   let y=wallFrame*(i+(plain?.49:modern?.17:.204))
   if(plain&&floors>1&&i%2===0&&i!==floors-1)continue
   for(let j=0;j<n;j++){
    let x=(j+.5)*bay
    if(main&&i===0&&abs(x-U)<(cw+entrance)*.5+.16)continue
    const arc=has('a')&&(i===0||i===floors-1),priority=offset+.13*(i%3)+.001*i+.05*(j%3)+.00009*j
    let tint=shade(glass,.81+.13*((i+j*3)%4))
    stage(3.51+priority,()=>{
     if(arc)arch(F,x,y,cw,ch,.048)
     else panel(F,x,y,cw,ch,.048,tint,'light')
    })
    if(level>0) {
     let p=min(.156,cw*.088)
     if(ribbon||modern)stage(6.5+priority,()=>{
      strip(F,x,y-.075,cw+.08,.089,-.02,.134,stone)
      strip(F,x,y,.064,ch,.026,.094,stone)
     })
     else stage(6.61+priority,()=>{
      strip(F,x,y-p,cw+2.55*p,p,-.018,.204,stone)
      if(!arc)strip(F,x,y+ch,cw+p*2.16,p,-.011,.138,stone)
     })
     if(has('s')&&cw<bay*.58)stage(7.11+priority,()=>{
      for(let q of [-1,1])strip(F,x+q*cw*.791,y,cw*.394,ch,-.02,.11,shade(stone,.42),'joinery')
     })
     if(has('b')&&i>0&&!F.inner&&main) {
      let wide=min(cw*1.49,bay*.97)
      stage(6.87+priority,()=>{strip(F,x,i*wallFrame-.09,wide,.18,-.15,.96,stone);strip(F,x,i*wallFrame+.73,wide,.096,.83,.941,black)})
      if(level>1)stage(12+priority,()=>railing(F,x,i*wallFrame+.08,wide,.87,.78))
     }
     stage(9.71+priority,()=>{
      if(arc)arch(F,x,y,cw,ch,.161,true)
      else for(let s of [-1,1])strip(F,x+s*(cw+p)/2,y,p,ch,-.014,.127,stone)
     })
     stage(10.21+priority,()=>{
      if(!modern)strip(F,x,y,.054,ch,.037,.095,stone)
      strip(F,x,y+ch*(arc?.63:.59),arc?cw*.91:cw,.06,.039,.096,stone)
     })
     if(level>=2){
      stage(14.12+priority,()=>{
       if(arc){strip(F,x,y+ch-.056,p*1.42,p*1.65,.042,.202,stone)}
       else frame(F,x,y+.067,cw-.079,ch-.137,.046,shade(stone,.63),.043,.048)
      })
      if(level>=3)stage(17.4+priority,()=>{
       for(let q of [-1,1])strip(F,x+cw*q*.243,y,.028,ch*(arc?.87:1),.031,.088,shade(stone,.84))
       for(let q of [.225,.405,.78])strip(F,x,y+ch*q,cw*(arc&&q>.7?.839:.974),.034,.041,.096,shade(stone,.84))
       if(has('s'))for(let q of [-1,1])for(let k=0,m=ceil(ch/.134);k<m;k++)strip(F,x+q*cw*.791,y+ch*(k+.22)/m,cw*.348,.048,.099,.147,shade(stone,.49),'joinery')
      })
     }
    }
   }
  }
  if(level>=2&&W>=3) {
   if(has('r')||has('i'))stage(19.88+offset,()=>{
    let m=ceil(W/.48)
    for(let i=0;i<m;i++)strip(F,(i+.5)*W/m,H-.527,W*.42/m,.118,.045,.17,stone)
   })
   if(level>=3&&!modern)stage(20.47+offset,()=>{
    for(let u of [.15,W-.15]){
     strip(F,u,.15,.095,H-.52,-.04,.238,shade(roof,.91),'cap')
     for(let i=0;i<floors;i++)strip(F,u,(i+.26)*wallFrame,.133,.081,-.025,.25,stone)
    }
   })
  }
 }
 jobs.sort((a,b)=>a[0]-b[0])
 for(const [,paint] of jobs){
  if(used>=budget-1)break
  count=0;tmp=[];paint()
  if(used+count>budget)continue
  for(let [op,args] of tmp)sink[op](...args)
  used+=count
 }
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
