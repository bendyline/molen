/** Original medium-fi exterior of the Almaty Central Mosque. */
import {
  facade, fbox, lathe, opening, pointedArch, quad4, rgb, tri, wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {beam} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  core, roofRidge, drum, mihrabDome, bridge, bridgeFootings, bridgePassage, entry, towers,
  groundPadTop, tallTowerTop,
} from './site-outline.mjs';

export const surfaces={
  marble:{slot:'wall',graph:'stone_marble',roughness:.90},
  foundation:{slot:'foundation',graph:'stone_granite',roughness:.92},
  trim:{slot:'trim',graph:'stone_limestone',roughness:.90},
  blueTile:{slot:'roof',graph:'tile_ceramic',roughness:.84},
  gold:{slot:'trim',graph:'metal_painted',metallic:.06,roughness:.69},
  glass:{slot:'window',localRef:'palette:#ffffff',metallic:.15,roughness:.49},
};
const ivory=rgb('dcdad3');
const light=rgb('e9e6dc');
const shade=rgb('c4c3bd');
const granite=rgb('7d5548');
const roof=rgb('4f8fb5');
const vault=rgb('5b6166');
const blue=rgb('4f86ab');
const pale=rgb('86adc4');
const lattice=rgb('5d7489');
const deep=rgb('2f3a42');
const wood=rgb('6b4a34');
const gold=rgb('ddb450');
const goldLow=rgb('cfa443');
const P=([x,z],y)=>[x,y,z];

/** Heights over the platform, read from the open panorama and the published totals. */
const deck=.6;            // the granite platform the mosque stands on
const soffit=deck+9.2;    // foot of the cornice that carries the parapet
const parapet=deck+10.5;  // the parapet stands out from here
const roofY=deck+13.3;    // blue roof behind the parapet
const wallTop=deck+14.0;
const portalTop=deck+18.4;
const cornerTop=deck+27;
const domeTop=deck+36;
const plinthFoot=-5.0;
const treadDepth=.4;
/** Platform edge, three metres off the walls: the mapped footway runs round its foot. */
const plinth=[
  [8.8,28],[8.8,31.9],[-6.4,31.9],[-6.4,28],[-21.4,28],[-21.4,-29.9],[-5.1,-29.9],[-5.1,-34.2],
  [5.9,-34.2],[5.9,-29.9],[22.7,-29.9],[22.7,28],
];
const plinthTop=[
  [-21.4,-29.9,22.7,28],[-5.1,-34.2,5.9,-29.9],[-6.4,28,8.8,31.9],
];

function flat(out,piece,y,slot,color){
  for(let i=0;i<piece.triangles.length;i+=3){
    const [a,b,c]=piece.triangles.slice(i,i+3).map(index=>P(piece.outline[index],y));
    tri(out,slot,a,c,b,color);
  }
}
function sides(out,loop,lo,hi,slot,color){
  for(const [i,a] of loop.entries()){
    const b=loop[(i+1)%loop.length];
    quad4(out,slot,P(a,lo),P(a,hi),P(b,hi),P(b,lo),color);
  }
}
function block(out,piece,lower,upper,slot,color){
  sides(out,piece.outline,lower,upper,slot,color);
  flat(out,piece,upper,slot,color);
}
function footing(out,piece,upper){
  sides(out,piece.outline,Math.min(...piece.base.map(p=>p.y))-.65,upper,'foundation',granite);
  flat(out,piece,upper,'foundation',granite);
}
function stripe(out,F,a,b,y0,y1,depth,slot,color){
  quad4(out,slot,F.P(a,y0,depth),F.P(b,y0,depth),F.P(b,y1,depth),F.P(a,y1,depth),color);
}
function platform(out,tier){
  sides(out,plinth,plinthFoot,deck,'foundation',granite);
  for(const [x0,z0,x1,z1] of plinthTop)
    quad4(out,'foundation',[x0,deck,z1],[x1,deck,z1],[x1,deck,z0],[x0,deck,z0],shade);
  if(tier>=1)
    for(const [i,a] of plinth.entries()){
      const F=wallFace(plinth[(i+1)%plinth.length],a);
      if(F.length<6||(F.normal[1]>.9&&a[1]>30))continue;
      fbox(out,'foundation',F,0,F.length,deck-.34,deck+.12,-.4,.1,rgb('8d6354'));
    }
  // Broad steps down to the forecourt before the portal.
  const F=facade([-6.4,31.9],[1,0]);
  const n=[3,6,12,12][tier],drop=(deck+3.2)/n,tread=treadDepth*12/n;
  for(let i=0;i<n;i++)
    fbox(out,'foundation',F,.35,14.85,plinthFoot+.6,deck-(i+1)*drop+.02,i*tread,(i+1)*tread,
      i%2?rgb('86604f'):granite);
  if(tier>0)for(const u of [0,14.85])
    fbox(out,'foundation',F,u,u+.35,plinthFoot+.6,deck-1.4,0,treadDepth*12+.1,rgb('8d6354'));
}
function window(out,F,u,tier){
  const y=deck+1.5,w=1.8;
  if(tier===1){
    opening(out,F,u,y-1,w,5.8,{head:'pointed',rise:1.1,glass:lattice,frameWidth:0,sill:false,d:.05});
    return;
  }
  // A shallow surround, a blue panel under the sill and a pale blue lattice in the opening.
  fbox(out,'trim',F,u-1.32,u-1.12,deck+.3,deck+7.1,0,.12,light);
  fbox(out,'trim',F,u+1.12,u+1.32,deck+.3,deck+7.1,0,.12,light);
  fbox(out,'trim',F,u-1.32,u+1.32,deck+7.1,deck+7.32,0,.12,light);
  stripe(out,F,u-w/2,u+w/2,deck+.45,deck+1.18,.05,'blueTile',blue);
  opening(out,F,u,y,w,4.8,{head:'pointed',rise:1.1,frame:light,glass:lattice,frameWidth:.12,
    frameDepth:.13,transoms:tier===3?6:3,mullions:tier===3?2:1,mullionColor:pale,sill:false,d:.05});
}
function hall(out,tier){
  if(tier===0){
    sides(out,core.outline,deck-.1,wallTop,'marble',ivory);
    flat(out,core,wallTop,'blueTile',roof);
    for(const [i,a] of core.outline.entries()){
      const F=wallFace(core.outline[(i+1)%core.outline.length],a);
      if(F.length<47)continue;
      for(let j=0;j<9;j++)stripe(out,F,(j+.5)*F.length/9-.9,(j+.5)*F.length/9+.9,deck+.5,deck+6,.06,'glass',lattice);
    }
    return;
  }
  sides(out,core.outline,deck-.1,wallTop-.05,'marble',ivory);
  flat(out,core,roofY,'blueTile',roof);
  const portal=[entry.outline[0][0],entry.outline[1][0]];
  for(const [i,a] of core.outline.entries()){
    const F=wallFace(core.outline[(i+1)%core.outline.length],a);
    const width=F.length;
    if(width<4)continue;
    const front=width>20&&F.normal[1]>.88;
    // Cornice and parapet stand out over the wall; the portal cuts through them on the front.
    const spans=front
      ?[[0,portal[0]-a[0]>0?portal[0]-a[0]:portal[0]-core.outline[(i+1)%core.outline.length][0]],
        [portal[1]-Math.min(a[0],core.outline[(i+1)%core.outline.length][0]),width]]
      :[[0,width]];
    for(const [u0,u1] of spans){
      {
        fbox(out,'trim',F,u0,u1,soffit,soffit+.5,-.1,.22,light,{bottom:true});
        fbox(out,'trim',F,u0,u1,soffit+.5,parapet,-.1,.46,light,{bottom:true});
      }
      fbox(out,'marble',F,u0,u1,parapet,wallTop,-.35,.32,ivory,{bottom:true});
    }
    const at=front
      ?[portal[0]-3.3,portal[0]-7.1,portal[1]+3.3,portal[1]+7.1]
        .map(x=>x-Math.min(a[0],core.outline[(i+1)%core.outline.length][0]))
      :width>20?Array.from({length:9},(_,j)=>(j+.5)*width/9)
      :width>9?[width*.31,width*.69]:[width/2];
    for(const u of at)window(out,F,u,tier);
  }
}
/** The grey vault over the nave, between the portal and the dome. */
function nave(out,tier){
  const [x0,x1]=[-2.63,4.77],[z0,z1]=[-1,25.6];
  const mid=(x0+x1)/2,rows=tier===0?[[x0,roofY+.7],[mid,roofY+4],[x1,roofY+.7]]
    :[[x0,roofY+1.4],[x0+1.3,roofY+3],[mid,roofY+4],[x1-1.3,roofY+3],[x1,roofY+1.4]];
  const south=facade([x0,z0],[0,1]),north=facade([x1,z1],[0,-1]);
  stripe(out,south,0,z1-z0,roofY-.05,rows[0][1],0,'marble',ivory);
  stripe(out,north,0,z1-z0,roofY-.05,rows[0][1],0,'marble',ivory);
  for(let i=0;i+1<rows.length;i++){
    const [a,y]=rows[i],[b,Y]=rows[i+1];
    quad4(out,'gold',[a,y,z1],[b,Y,z1],[b,Y,z0],[a,y,z0],vault);
  }
}
/** The portal: a tall marble slab, a blue tiled frame and a deep pointed niche. */
function portal(out,tier){
  const [w0,w1]=[-5.47,7.85],c=(w0+w1)/2,F=facade([c,31.05],[1,0]);
  const half=(w1-w0)/2,arch=2.1,spring=deck+7.7,back=-5.7;
  const niche=-4.0;
  fbox(out,'marble',F,-half,-arch,deck-.1,portalTop,back,0,ivory);
  fbox(out,'marble',F,arch,half,deck-.1,portalTop,back,0,ivory);
  const crown=pointedArch(arch,4,[3,4,8,10][tier]);
  for(const [i,a] of crown.slice(0,-1).entries()){
    const b=crown[i+1];
    quad4(out,'marble',F.P(a[0],spring+a[1],0),F.P(b[0],spring+b[1],0),F.P(b[0],portalTop,0),
      F.P(a[0],portalTop,0),ivory);
    quad4(out,'marble',F.P(b[0],spring+b[1],0),F.P(a[0],spring+a[1],0),F.P(a[0],spring+a[1],niche),
      F.P(b[0],spring+b[1],niche),shade);
  }
  fbox(out,'marble',F,-arch,arch,deck-.1,portalTop,back,niche,shade);
  quad4(out,'marble',F.P(-arch,portalTop,0),F.P(arch,portalTop,0),F.P(arch,portalTop,niche),
    F.P(-arch,portalTop,niche),ivory);
  if(tier===0){
    for(const [a,b,y0,y1] of [[-4.5,-3.45,deck,deck+13.7],[3.45,4.5,deck,deck+13.7],[-4.5,4.5,deck+13.7,deck+15.1]])
      stripe(out,F,a,b,y0,y1,.06,'blueTile',blue);
    return;
  }
  // Raised marble margin, blue tile frame, thin white fillet, pale blue spandrels.
  const margin=.22;
  fbox(out,'trim',F,-half,-4.5,deck,portalTop+.3,-.1,margin,ivory);
  fbox(out,'trim',F,4.5,half,deck,portalTop+.3,-.1,margin,ivory);
  fbox(out,'trim',F,-4.5,4.5,deck+15.1,portalTop+.3,-.1,margin,ivory,{bottom:true});
  fbox(out,'trim',F,-half,half,portalTop+.02,portalTop+.3,back,-.1,ivory);
  for(const [a,b,y0,y1] of [[-4.5,-3.5,deck,deck+14],[3.5,4.5,deck,deck+14],[-4.5,4.5,deck+14,deck+15.1]])
    stripe(out,F,a,b,y0,y1,.05,'blueTile',blue);
  for(const [a,b,y0,y1] of [[-3.5,-3.18,deck,deck+13.7],[3.18,3.5,deck,deck+13.7],[-3.5,3.5,deck+13.7,deck+14]])
    fbox(out,'trim',F,a,b,y0,y1,0,.14,light,{bottom:true});
  const hood=pointedArch(arch+.85,4.95,[3,4,8,10][tier]);
  for(const s of [-1,1])
    fbox(out,'trim',F,s<0?-2.95:arch,s<0?-arch:2.95,deck,spring,0,.2,light);
  for(const [i,a] of crown.slice(0,-1).entries()){
    const b=crown[i+1],A=hood[i],B=hood[i+1];
    quad4(out,'trim',F.P(a[0],spring+a[1],.2),F.P(b[0],spring+b[1],.2),F.P(B[0],spring+B[1],.2),
      F.P(A[0],spring+A[1],.2),light);
    quad4(out,'trim',F.P(b[0],spring+b[1],.2),F.P(a[0],spring+a[1],.2),F.P(a[0],spring+a[1],0),
      F.P(b[0],spring+b[1],0),light);
    quad4(out,'blueTile',F.P(A[0],spring+A[1],.05),F.P(B[0],spring+B[1],.05),F.P(B[0],deck+13.7,.05),
      F.P(A[0],deck+13.7,.05),pale);
  }
  const N=facade(F.P(0,0,niche).filter((_,i)=>i!==1),F.along);
  fbox(out,'trim',N,-1.05,1.05,deck,deck+4.1,0,.08,light);
  stripe(out,N,-.85,.85,deck,deck+3.8,.13,'trim',wood);
  if(tier<2)return;
  stripe(out,N,-arch+.1,arch-.1,spring-.35,spring,.06,'blueTile',blue);
  // A rosette row and corner diamonds stand for the tile pattern.
  const gem=(u,y,r,color)=>quad4(out,'trim',F.P(u-r,y,.085),F.P(u,y-r,.085),F.P(u+r,y,.085),F.P(u,y+r,.085),color);
  for(let i=0;i<11;i++)gem(-4+i*.8,deck+14.55,.26,light);
  for(const s of [-1,1]){
    for(let i=0;i<17;i++)gem(s*4,deck+.8+i*.8,.26,light);
    gem(s*2.35,deck+12.6,.42,blue);
  }
}
/** A moulded balcony ring: flares out from the shaft, straight edge, flat top. */
function balcony(out,center,lo,hi,inner,outer,n,color=light){
  const h=hi-lo;
  if(n<9){lathe(out,'trim',center,[[lo,inner,inner],[lo+h*.55,outer,outer],[hi,outer,outer]],n,color);return;}
  lathe(out,'trim',center,[[lo,inner,inner],[lo+h*.22,inner+(outer-inner)*.45,inner+(outer-inner)*.45],
    [lo+h*.3,inner+(outer-inner)*.45,inner+(outer-inner)*.45],[lo+h*.58,outer,outer],[hi,outer,outer]],n,color);
}
function cap(out,center,foot,height,radius,tier,n){
  // A low gilded dome, a little fuller than a hemisphere at the foot.
  const m=[2,3,6,8][tier];
  const rows=Array.from({length:m+1},(_,i)=>{const t=i/m*Math.PI/2,r=i===m?0:radius*Math.cos(t);return[foot+height*Math.sin(t),r,r];});
  lathe(out,'gold',center,rows,n,gold);
}
function finial(out,center,y,top,tier,moon=true){
  const [x,z]=center,h=top-y;
  if(tier===0){lathe(out,'gold',center,[[y-.1,h*.09,h*.09],[top,0,0]],5,goldLow);return;}
  lathe(out,'gold',center,[[y-.1,h*.07,h*.07],[y+h*.28,h*.14,h*.14],[y+h*.45,h*.05,h*.05],
    [top-(moon?h*.36:0),moon?h*.04:0,moon?h*.04:0]],tier===1?5:8,goldLow);
  if(!moon||tier<2)return;
  const r=h*.18,cy=top-r,steps=tier===3?10:6;let a;
  for(let i=0;i<=steps;i++){
    const t=(-.32-i*1.64/steps)*Math.PI,b=[x+r*Math.cos(t),cy+r*Math.sin(t),z];
    if(a)beam(out,'gold',a,b,h*.055,h*.055,goldLow);
    a=b;
  }
}
/** Lantern: a dark inside behind eight marble piers under pointed heads. */
function lantern(out,center,lo,hi,r,tier){
  lathe(out,'glass',center,[[lo-.05,r*.72,r*.72],[hi,r*.72,r*.72]],tier===3?12:8,deep,{capTop:false});
  const n=tier===1?5:8;
  for(let i=0;i<n;i++){
    const a=(i+.5)/n*2*Math.PI,at=(q)=>[center[0]+q*Math.cos(a),center[1]+q*Math.sin(a)];
    beam(out,'marble',P(at(r*.86),lo-.05),P(at(r*.86),hi),r*.3,r*.3,ivory);
    if(tier<3)continue;
    // The pointed heads between the piers.
    const b=(i+1)/n*2*Math.PI,F=facade([center[0]+r*.9*Math.cos(b),center[1]+r*.9*Math.sin(b)],[Math.sin(b),-Math.cos(b)]);
    for(const s of [-1,1]){
      const p=[F.P(s*r*.32,hi-.85,0),F.P(0,hi-.3,0),F.P(0,hi,0),F.P(s*r*.32,hi,0)];
      quad4(out,'marble',...(s<0?p:p.reverse()),ivory);
    }
  }
}
/** One turned outline for the farthest level: shaft, rings, lantern and dome. */
function farTower(out,c,rows,[foot,mid,top],r){
  lathe(out,'marble',c,rows.map(([y,q])=>[y,q,q]),5,ivory);
  lathe(out,'gold',c,[[foot,r,r],[mid,r*.74,r*.74],[top,0,0]],5,gold);
}
function cornerTower(out,piece,tier){
  const c=piece.centroid,n=[6,8,16,20][tier],r=2.26;
  if(tier===0){
    lathe(out,'marble',c,[[deck-.1,r,r],[soffit+.4,r,r],[parapet,2.8,2.8],[wallTop,2.8,2.8]],5,ivory);
    farTower(out,c,[[wallTop-.05,1.62],[deck+16.9,1.6],[deck+18.6,2.4],[deck+19.3,1.4],[deck+22,1.4],[deck+23,2.1],[deck+23.6,2]],
      [deck+23.55,deck+24.9,cornerTop],1.72);
    return;
  }
  lathe(out,'marble',c,[[deck-.1,r,r],[soffit+.1,r,r]],n,ivory,{capTop:false});
  balcony(out,c,soffit,parapet,r,2.86,n);
  lathe(out,'marble',c,[[parapet-.02,2.72,2.72],[wallTop,2.72,2.72]],8,ivory,{rotation:Math.PI/8});
  const lo=deck+16.9,hi=deck+19.2;
  lathe(out,'marble',c,[[wallTop-.05,1.64,1.64],[lo+.1,1.58,1.58]],n,ivory,{capTop:false});
  balcony(out,c,lo,hi,1.58,2.46,n);
  lantern(out,c,hi,deck+22.1,1.52,tier);
  balcony(out,c,deck+21.9,deck+23.6,1.5,2.14,n);
  cap(out,c,deck+23.55,1.9,1.72,tier,n);
  finial(out,c,deck+25.4,cornerTop,tier);
}
function tallMinaret(out,piece,tier){
  const c=piece.centroid,n=[6,8,16,20][tier],y=tallTowerTop-47;
  if(tier===0){
    farTower(out,c,[[y-2,2.45],[y+11.5,2.36],[y+13.2,3],[y+13.9,2.1],[y+24.9,2.04],[y+26.6,2.8],[y+27.2,1.9],[y+34.1,1.86],
      [y+36,2.7],[y+36.8,1.6],[y+41.4,1.6],[y+42.8,2.4],[y+43.5,2.3]],[y+43.45,y+45,tallTowerTop],1.84);
    return;
  }
  footing(out,piece,y+.35);
  lathe(out,'marble',c,[[y+.3,2.42,2.42],[y+11.6,2.36,2.36]],n,ivory,{capTop:false});
  balcony(out,c,y+11.5,y+13.7,2.36,3.08,n);
  lathe(out,'marble',c,[[y+13.6,2.12,2.12],[y+25,2.04,2.04]],n,ivory,{capTop:false});
  balcony(out,c,y+24.9,y+27,2.04,2.86,n);
  lathe(out,'marble',c,[[y+26.9,1.9,1.9],[y+34.2,1.86,1.86]],n,ivory,{capTop:false});
  balcony(out,c,y+34.1,y+36.6,1.86,2.78,n);
  lantern(out,c,y+36.6,y+41.6,1.76,tier);
  balcony(out,c,y+41.4,y+43.5,1.74,2.5,n);
  cap(out,c,y+43.45,2.2,1.84,tier,n);
  finial(out,c,y+45.6,tallTowerTop,tier,false);
}
function dome(out,tier){
  const c=drum.centroid,n=[12,18,36,48][tier],r=9.62;
  const foot=deck+24.9;
  if(tier===0)lathe(out,'marble',c,[[roofY,r,r],[foot,r,r]],n,ivory);
  else lathe(out,'marble',c,[[roofY-.1,r,r],[deck+18.2,r,r],[deck+18.5,r-.45,r-.45],[foot-.9,r-.45,r-.45]],n,ivory);
  if(tier>0)lathe(out,'trim',c,[[foot-.95,r-.45,r-.45],[foot-.7,r+.12,r+.12],[foot,r+.12,r+.12]],n,light);
  if(tier>=1)lathe(out,'blueTile',c,[[foot-2.1,r-.38,r-.38],[foot-1.25,r-.38,r-.38]],n,blue,{capTop:false});
  if(tier>=2)
    for(let i=0;i<16;i++){
      const a=(i+.5)*Math.PI/8,q=(r-.45)*Math.cos(Math.PI/n);
      const F=facade([c[0]+q*Math.cos(a),c[1]+q*Math.sin(a)],[Math.sin(a),-Math.cos(a)]);
      opening(out,F,0,deck+19.1,1.5,3.2,{head:'pointed',rise:.9,frame:light,glass:lattice,frameWidth:.16,
        frameDepth:.24,sill:false,d:.12});
    }
  // The gilded dome: twenty metres across, thirty-six metres to the top with its crescent.
  const m=[3,6,10,12][tier],height=domeTop-1.6-foot;
  lathe(out,'gold',c,Array.from({length:m+1},(_,i)=>{
    const t=i/m*Math.PI/2,q=i===m?0:(r-.3)*Math.cos(t);return[foot-.02+height*Math.sin(t),q,q];}),n,gold);
  finial(out,c,domeTop-1.65,domeTop,tier);
  const s=mihrabDome.centroid,k=[6,10,16,20][tier];
  lathe(out,'marble',s,[[roofY-.1,2.3,2.3],[wallTop+1.4,2.3,2.3]],k,ivory);
  cap(out,s,wallTop+1.38,2.1,2.1,tier,k);
  if(tier===0)return;
  finial(out,s,wallTop+3.4,wallTop+4.4,tier);
}
/** The two-storey link to the tall minaret, open below for the mapped footway. */
function minaretLink(out,tier){
  const head=deck+7.2;
  for(const piece of tier===0?bridgeFootings.slice(0,1):bridgeFootings){
    if(tier===0){sides(out,piece.outline,-.8,bridgePassage.undersideY,'marble',ivory);continue;}
    footing(out,piece,groundPadTop-2);
    block(out,piece,groundPadTop-2.05,bridgePassage.undersideY,'marble',ivory);
  }
  block(out,bridge,bridgePassage.undersideY,head,'marble',ivory);
  for(let i=0;i<bridge.triangles.length;i+=3){
    const [a,b,c]=bridge.triangles.slice(i,i+3).map(index=>P(bridge.outline[index],bridgePassage.undersideY));
    tri(out,'marble',a,b,c,shade);
  }
  if(tier===0)return;
  for(const [i,a] of bridge.outline.entries()){
    const F=wallFace(bridge.outline[(i+1)%bridge.outline.length],a);
    if(F.length<7)continue;
    fbox(out,'trim',F,0,F.length,head-.35,head+.25,-.2,.12,light,{bottom:true});
    for(const f of [.24,.5,.76])
      opening(out,F,f*F.length,bridgePassage.undersideY+.35,1.25,1.95,{head:'pointed',rise:.75,frame:light,glass:deep,
        frameWidth:tier>=2?.12:0,frameDepth:.1,sill:false,d:.05});
  }
}
function build(out,tier){
  platform(out,tier);
  hall(out,tier);
  nave(out,tier);
  portal(out,tier);
  dome(out,tier);
  minaretLink(out,tier);
  towers.forEach((tower,i)=>i===4?tallMinaret(out,tower,tier):cornerTower(out,tower,tier));
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildMaster=out=>build(out,3);
