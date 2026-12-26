/** The National Theatre at Max-Joseph-Platz, rebuilt in its retained native frame. */
import {facade,fan,fbox,lathe,opening,quad4,rgb,tri,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {beam} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {body,portico,stairs,sideDoor,rearDoor} from './site-outline.mjs';

export const surfaces={
  plaster:{slot:'wall',graph:'plaster_lime',roughness:.94},
  stone:{slot:'trim',graph:'stone_limestone',roughness:.92},
  footing:{slot:'foundation',graph:'stone_granite',roughness:.93},
  tile:{slot:'roof',graph:'metal_painted',roughness:.78,metallic:.1},
  bronze:{slot:'trim',graph:'metal_painted',metallic:.09,roughness:.76},
  glass:{slot:'window',localRef:'palette:#ffffff',roughness:.51,metallic:.12},
};
const wall=rgb('b9b4a9');
const lime=rgb('cbc4b6');
const stone=rgb('c5bdac');
const eave=rgb('b6ac9a');
const shade=rgb('aa9f8b');
const baseTone=rgb('9f9b92');
// The 2024 Bavarian orthophoto shows mottled light-green roof panels over the theatre.
const roof=['82a59a','89a99a','78a398','81a698','8aac9f'].map(rgb);
const glass=rgb('526265');
const wood=rgb('343635');
const drums=['c5bdac','bcb4a5','cbc2b0','b9afa0','c8bcae'].map(rgb);
const gold=rgb('b49b6b');
const mosaic=['bca374','baa274','bca575','bda473','bca576','bba374'].map(rgb);
const P=([x,z],y)=>[x,y,z];
const point=({x,z},y)=>[x,y,z];
const middle=-1.013;
// Heights come from the state's LoD2 building model, measured from the porch floor.
const wallTop=17.6;
const footingFoot=-5.9;
const plinth=.9;
const lowerRidge=23.4;
const block={x0:middle-17.1,x1:middle+17.1,z0:-37.05,z1:38.3,eave:28.85,ridge:35.6};
const pitch=.35;
const bay=4.3;
const Ffront=facade([middle,53.5],[1,0]);
const sideFace=facade([sideDoor.x,sideDoor.z],[0,-1]);
const rearFace=facade([rearDoor.x,rearDoor.z],[-1,0]);
// Both street doors start at the level of the Bavarian 1 m ground survey.
const sideThreshold={ground:-2.45,step:-2.28};
const rearThreshold={ground:-4.8,step:-4.62};
function cap(out,piece,y,slot,color){
  for(let i=0;i<piece.triangles.length;i+=3){
    const [a,b,c]=piece.triangles.slice(i,i+3).map(j=>P(piece.outline[j],y));
    tri(out,slot,a,c,b,color);
  }
}
function rectangle(out,F,slot,u0,u1,y0,y1,d,color){
  quad4(out,slot,F.P(u0,y0,d),F.P(u1,y0,d),F.P(u1,y1,d),F.P(u0,y1,d),color);
}
function floorWalls(out,tier){
  const faces=body.outline.map((a,i)=>wallFace(body.outline[(i+1)%body.outline.length],a));
  for(const F of faces){
    rectangle(out,F,'footing',0,F.length,footingFoot,plinth,0,baseTone);
    rectangle(out,F,'plaster',0,F.length,plinth,wallTop,0,wall);
  }
  for(const F of faces.filter(({length})=>length>2.6)){
    const W=F.length;
    const front=F.normal[1]>.91;
    // The deep bracketed cornice runs round the whole body.
    fbox(out,'stone',F,-.02,W+.02,16.35,wallTop,-.04,.42,lime,{bottom:true});
    if(tier===0)continue;
    rectangle(out,F,'stone',0,W,13.65,14.25,.07,lime);
    rectangle(out,F,'stone',0,W,5.28,5.98,.06,eave);
    rectangle(out,F,'footing',0,W,plinth-.16,plinth+.02,.05,stone);
    if(tier===3)
      for(const y of [1.6,2.3,3,3.7,4.4])rectangle(out,F,'plaster',0,W,y,y+.05,.012,shade);
    if(tier>=2)
      for(let u=.5;u<W-.4;u+=tier===3?1.1:2.2)
        if(!front||Math.abs(F.P(u,0)[0]-middle)>16.8)rectangle(out,F,'stone',u,u+.42,15.72,16.35,.2,stone);
    if(front)continue;
    const N=Math.max(1,Math.round(W/(tier===1?7.1:5.67)));
    for(let j=0;j<N;j++){
      const u=(j+.5)*W/N;
      // The portal on the long side takes the place of the lower windows beside it.
      const z=F.P(u,0)[2];
      const portal=F.normal[0]>.9&&Math.abs(z-sideDoor.z)<3.4;
      windowBay(out,F,u,tier,!portal);
    }
    // Small kinks in the mapped outline split the long sides; only true corners get a pilaster.
    for(const u of [.8,W-.8]){
      const [x,,z]=F.P(u,0);
      if((x<-28||x>26.5)&&(z<-56||z>52))pilaster(out,F,u,.78,plinth);
    }
  }
}
/** One bay of the wing fronts: square window, tall arched window and a dark attic slot. */
function windowBay(out,F,u,tier,lower=true){
  if(lower)opening(out,F,u,1.12,1.62,3.1,{frameSlot:'stone',frameWidth:tier===1?0:.14,frameDepth:.09,
      frame:stone,glass,mullions:tier>=2?1:0,transoms:tier===3?1:0,d:.03,sill:tier===3});
  opening(out,F,u,6.1,1.86,5.2,{head:'round',frameSlot:'stone',frameWidth:tier===1?0:.2,
    frameDepth:.11,frame:lime,glass,mullions:tier>=2?2:0,transoms:tier===3?1:0,d:.03,sill:false});
  if(tier>=2)rectangle(out,F,'glass',u-.75,u+.75,14.42,15.1,.03,wood);
}

/** The copper roof of the body, with a cross gable over the porch and another at the rear. */
function lowerRoof(out,tier){
  const X0=body.outline[0][0],X1=body.outline[1][0],Z0=-57.49,Z1=53.47;
  const e=wallTop,{x0,x1,z0,z1}=block;
  const rear=(lowerRidge-.2-e)/(z0-Z0),peak=lowerRidge-.2;
  const frontDepth=Z1-z1,rearDepth=z0-Z0;
  const frontHalf=(lowerRidge-e)/pitch,rearHalf=16.5;
  const headY=e+pitch*frontDepth,headHalf=(lowerRidge-headY)/pitch;
  const face=(slot,color,points)=>{
    // Both halves share the same corner lists; wind every slope towards the sky.
    const [a,b,c]=points;
    const up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
    fan(out,slot,up>0?points:points.toReversed(),color);
  };
  for(const [i,[edge,wallX]] of [[X0,x0],[X1,x1]].entries()){
    const s=Math.sign(edge-middle);
    const y=x=>e+pitch*Math.abs(edge-x);
    const depth=Math.abs(edge-wallX);
    const hipFront=[edge-s*frontDepth,headY,z1],hipRear=[edge-s*(peak-e)/pitch,peak,z0];
    const cutFront=[wallX,y(wallX),Z1-depth],cutRear=[wallX,y(wallX),Z0+depth*pitch/rear];
    const tone=roof[i?1:3];
    face('tile',tone,[[edge,e,Z1],[edge,e,Z0],cutRear,cutFront]);
    face('tile',tone,[cutFront,[wallX,y(wallX),z1],hipFront]);
    face('tile',tone,[cutRear,[wallX,y(wallX),z0],hipRear]);
    face('tile',roof[2],[[edge,e,Z1],hipFront,[middle+s*headHalf,headY,z1],[middle+s*frontHalf,e,Z1]]);
    face('tile',roof[4],[[edge,e,Z0],hipRear,[middle,peak,z0],[middle+s*rearHalf,e,Z0]]);
    face('tile',roof[i?0:2],[[middle,peak,Z0],[middle,peak,z0],[middle+s*rearHalf,e,Z0]]);
    // The porch roof runs back over the front slope to the high block.
    const span=17.72,front=60.4;
    const porch=roof[i?0:3],porchEdge=lowerRidge-pitch*span;
    face('tile',porch,[[middle,lowerRidge,front],[middle+s*span,porchEdge,front],
      [middle+s*span,porchEdge,Z1],[middle,lowerRidge,Z1]]);
    face('tile',porch,[[middle,lowerRidge,Z1],[middle+s*frontHalf,e,Z1],
      [middle+s*headHalf,headY,z1],[middle,lowerRidge,z1]]);
    if(tier>=2){
      beam(out,'bronze',[edge,e+.04,Z1],[hipFront[0],headY+.04,z1],.16,.1,eave);
      beam(out,'bronze',[edge,e+.04,Z0],[hipRear[0],peak+.04,z0],.16,.1,eave);
    }
  }
  const back=facade([middle,Z0],[-1,0]);
  tri(out,'plaster',back.P(-rearHalf,e,.0),back.P(rearHalf,e,.0),back.P(0,peak,.0),wall);
  if(tier===0)return;
  for(const s of [-1,1]){
    const low=back.P(s*rearHalf,e,.12),high=back.P(0,peak,.12);
    beam(out,'stone',s<0?low:high,s<0?high:low,.34,.3,lime);
  }
}

/** One long gabled block carries the auditorium and the stage under a single ridge. */
function highBlock(out,tier){
  const {x0,x1,z0,z1,eave:y,ridge}=block;
  const foot=wallTop+.6;
  fbox(out,'plaster',facade([x0,z1],[1,0]),0,x1-x0,foot,y,z0-z1,0,wall);
  const over=.85,drop=over*(ridge-y)/((x1-x0)/2);
  gable(out,{x0:x0-over,x1:x1+over,z0:z0-over,z1:z1+over,y:y-drop,ridge,gabled:false},tier);
  const half=(x1-x0)/2;
  for(const F of [facade([middle,z1],[1,0]),facade([middle,z0],[-1,0])]){
    tri(out,'plaster',F.P(-half,y,0),F.P(half,y,0),F.P(0,ridge,0),lime);
    if(tier===0)continue;
    fbox(out,'stone',F,-half-over,half+over,y-.8,y-drop,-.02,over,lime,{bottom:true});
    raking(out,F,half+over,y-drop,ridge,over,.8,tier,14);
  }
  if(tier>=1){
    for(const F of [facade([x0,z0],[0,1]),facade([x1,z1],[0,-1])])
      rectangle(out,F,'stone',0,z1-z0,y-.75,y-.1,.12,lime);
  }
  // The flagpole stands on the front apex in both daylight photographs.
  const mast=tier<2?.16:.1;
  beam(out,'bronze',[middle,ridge-.2,z1+.2],[middle,42.4,z1+.2],mast,mast,shade);
  if(tier===0)return;
  mosaicGable(out);
}

function gable(out,section,tier){
  const {x0,x1,z0,z1,y,ridge,gabled}=section;
  const xm=(x0+x1)*.5;
  const lowerA=[x0,y,z0],lowerB=[x1,y,z0],lowerC=[x1,y,z1],lowerD=[x0,y,z1];
  const peakA=[xm,ridge,z0],peakB=[xm,ridge,z1];
  quad4(out,'tile',lowerD,peakB,peakA,lowerA,roof[0]);
  quad4(out,'tile',peakB,lowerC,lowerB,peakA,roof[2]);
  if(gabled){
    tri(out,'plaster',lowerB,lowerA,peakA,lime);
    tri(out,'plaster',lowerD,lowerC,peakB,lime);
  }
  if(tier>=2)
    beam(out,'bronze',[xm,ridge-.047,z0],[xm,ridge-.047,z1],.11,.064,eave);
}
function mosaicGable(out){
  const plane=facade([middle,block.z1],[1,0]);
  // The gold ground and its figures keep their drawing, fitted to the measured upper gable.
  const crest={P:(u,v,d)=>plane.P(u*.715,29.15+(v-26.31)*.76,d+.01)};
  const cycle=13;
  const bandY=26.31,peak=33.49;
  const left=-21.38,right=21.38;
  for(let i=0;i<cycle;i++){
    const u=left+(right-left)*i/cycle,v=left+(right-left)*(i+1)/cycle;
    const U=peak-(peak-bandY)*Math.abs(u)/right,V=peak-(peak-bandY)*Math.abs(v)/right;
    const a=crest.P(u,bandY,.029),b=crest.P(v,bandY,.029);
    const c=crest.P(v,V,.029),d=crest.P(u,U,.029);
    const tone=mosaic[i%mosaic.length];
    if(i===0)tri(out,'plaster',a,b,c,tone);
    else if(i===cycle-1)tri(out,'plaster',a,b,d,tone);
    else quad4(out,'plaster',a,b,c,d,tone);
  }
  // Small original silhouettes and a pale winged figure suggest the historic mosaic's colors.
  const motifs=[
    {color:'ddd0ae',ring:[[-3.59,27.92],[2.33,27.76],[3.22,28.63],[1.41,29.29],[-2.22,29.14]]},
    {color:'d8ccb0',ring:[[-2.16,29.02],[-.61,31.72],[.27,32.15],[.45,29.25]]},
    {color:'e3d7bb',ring:[[.43,29.15],[1.69,31.42],[2.18,31.59],[2.21,29.64]]},
    {color:'d9c8a9',ring:[[1.86,28.92],[2.39,30.54],[3.71,30.94],[4.26,30.28],[3.16,29.82],[2.65,28.69]]},
    {color:'d3bc96',ring:[[-2.79,27.99],[-1.70,28.02],[-2.60,26.76],[-3.61,26.68]]},
    {color:'d9c6a2',ring:[[1.21,27.94],[2.13,27.94],[2.85,26.72],[2.18,26.73]]},
  ];
  for(const [i,x] of [-15.8,-12.66,-9.3,-6.48,6.34,9.67,12.31,15.98].entries()){
    const h=1.17+(i%3)*.25;
    const lower=26.58;
    motifs.push({color:['aa8064','a99b7d','cbac78','a99e84'][i%4],ring:[
      [x-.60,lower],[x+.70,lower],[x+.43,lower+h*.64],[x+.16,lower+h],
      [x-.17,lower+h],[x-.40,lower+h*.72],
    ]});
  }
  for(const {color,ring} of motifs){
    const signed=ring.reduce((sum,[x,y],i)=>{
      const [u,v]=ring[(i+1)%ring.length];
      return sum+x*v-y*u;
    },0);
    const oriented=signed>0?ring:ring.toReversed();
    fan(out,'plaster',oriented.map(([u,v])=>crest.P(u,v,.047)),rgb(color));
  }
}
function staircase(out,tier){
  const n=[4,7,13,13][tier];
  const floor=stairs.skirt;
  const stations=stairs.toeLine.map(([x,y,z])=>[x,y+.035,z]);
  const [, , [rightX,rightZ], [leftX,leftZ]]=portico.outline;
  const deckEdge=(x)=>leftZ+(rightZ-leftZ)*((x-leftX)/(rightX-leftX));
  for(let i=0;i<n;i++){
    const fraction=i/n,next=(i+1)/n;
    const progress=i/(n-1);
    const front=stations.map(([x,y,z])=>[x,y+(stairs.top-y)*progress,z+(stairs.front-z)*fraction]);
    // Give the equal-height landing its own surface and meet the slanted deck edge.
    const head=stations.map(([x,y,z])=>[x,y+(stairs.top-y)*progress,i===n-1?deckEdge(x):z+(stairs.front-z)*next]);
    const foot=([x,,z])=>[x,floor,z];
    // Keep each tread station. A short stone bevel gives the narrow risers a walkable leading face.
    const eased=tier>=2&&i>0;
    const start=eased?front.map(([x,,z],j)=>[x,stations[j][1]+(stairs.top-stations[j][1])*(i-1)/(n-1),z]):front;
    const nose=eased?front.map(([x,y,z])=>[x,y,z-.14]):front;
    for(let j=0;j<2;j++){
      const a=start[j],b=start[j+1],na=nose[j],nb=nose[j+1],c=head[j+1],d=head[j];
      quad4(out,'footing',na,nb,c,d,i%2?baseTone:stone);
      if(eased)quad4(out,'footing',a,b,nb,na,baseTone);
      else quad4(out,'footing',foot(a),foot(b),b,a,shade);
      if(tier>=2&&!eased)
        beam(out,'stone',[a[0],a[1]-.041,a[2]+.015],[b[0],b[1]-.041,b[2]+.015],.072,.077,stone);
    }
    if(eased){
      quad4(out,'footing',foot(nose[0]),foot(start[0]),start[0],nose[0],eave);
      quad4(out,'footing',foot(start[2]),foot(nose[2]),nose[2],start[2],eave);
    }
    quad4(out,'footing',foot(head[0]),foot(nose[0]),nose[0],head[0],eave);
    quad4(out,'footing',foot(nose[2]),foot(head[2]),head[2],nose[2],eave);
  }
}

/** Stone cheeks close both ends of the stair; each carries a cast candelabrum. */
function stairCheeks(out,tier){
  const F=facade([middle,60.1],[1,0]);
  for(const s of [-1,1]){
    const inner=s*15.25,outer=s*17.95;
    fbox(out,'footing',F,Math.min(inner,outer),Math.max(inner,outer),stairs.skirt-.6,.02,0,5.1,stone);
    if(tier===0)continue;
    const at=F.P(s*16.6,0,1.5);
    const sides=[4,4,6,8][tier];
    lathe(out,'bronze',[at[0],at[2]],[[.02,.72,.72],[.5,.72,.72],[.62,.4,.4],[1.5,.3,.3],[1.7,.16,.16],
      [4.1,.11,.11],[4.35,.3,.3],[4.5,.22,.22]],sides,wood);
    lathe(out,'glass',[at[0],at[2]],[[4.5,.2,.2],[5.2,.33,.33]],sides,rgb('9da39f'),{capTop:false});
    lathe(out,'bronze',[at[0],at[2]],[[5.2,.4,.4],[5.55,.12,.12],[5.8,.04,.04]],sides,wood);
  }
}

function porchDeck(out,tier){
  const ring=portico.base.filter(p=>p.edge);
  for(const [i,a] of ring.entries()){
    const b=ring[(i+1)%ring.length];
    quad4(out,'footing',point(a,stairs.skirt-.6),point(a,stairs.top),point(b,stairs.top),point(b,stairs.skirt-.6),baseTone);
  }
  cap(out,portico,stairs.top,'stone',stone);
}

/** Eight smooth columns of stacked drums, standing 1.6 m behind the cornice edge. */
function porchColumns(out,tier){
  const n=[6,9,14,18][tier];
  const z=58.2;
  for(let i=0;i<8;i++){
    const x=middle+(i-3.5)*bay;
    const ring=(layers,color,capTop=false)=>lathe(out,'stone',[x,z],layers,n,color,{capTop});
    if(tier===0){
      ring([[.055,.95,.95],[.56,.76,.76],[12.1,.62,.62],[13.95,1,1]],stone);
      continue;
    }
    ring([[.055,1,1],[.3,1,1],[.45,.86,.86],[.75,.76,.76]],stone);
    const cuts=tier===1?[.75,12.1]:[.75,2.7,4.6,6.5,8.4,10.3,12.1];
    const radius=y=>.76-.14*((y-.75)/11.35)**1.4;
    for(let k=0;k+1<cuts.length;k++)
      ring([[cuts[k],radius(cuts[k]),radius(cuts[k])],[cuts[k+1],radius(cuts[k+1]),radius(cuts[k+1])]],
        drums[(i*3+k)%drums.length]);
    ring([[12.1,.67,.67],[12.25,.67,.67],[12.9,.7,.7],[13.5,.88,.88],[13.8,.95,.95]],stone,true);
    if(tier>=2){
      const leaves=tier===3?12:8;
      for(let j=0;j<leaves;j++){
        const a=j/leaves*2*Math.PI;
        const at=(y,r)=>[x+Math.cos(a)*r,y,z+Math.sin(a)*r];
        beam(out,'stone',at(12.3,.68),at(13.2,.9),.16,.12,j%2?lime:stone);
      }
    }
    fbox(out,'stone',facade([x,z+.92],[1,0]),-.92,.92,13.72,14.06,-1.84,0,stone,{bottom:true});
  }
}
/** Both sloping cornices of a pediment as a wedge: front face and soffit under the roof edge. */
function raking(out,F,half,eaveY,peakY,depth,thick,tier,steps){
  const run=half*(1-thick/(peakY-eaveY));
  for(const s of [-1,1]){
    const front=[[s*half,eaveY],[s*run,eaveY],[0,peakY-thick],[0,peakY]].map(([u,y])=>F.P(u,y,depth));
    const soffit=[F.P(s*run,eaveY,0),F.P(0,peakY-thick,0),F.P(0,peakY-thick,depth),F.P(s*run,eaveY,depth)];
    fan(out,'stone',s>0?front.toReversed():front,lime);
    fan(out,'stone',s>0?soffit.toReversed():soffit,eave);
    if(tier<3)continue;
    for(let k=1;k<steps;k++){
      const u=s*run*k/steps;
      const y=peakY-thick-(peakY-eaveY)*Math.abs(u)/half;
      fbox(out,'stone',F,u-.17,u+.17,y-.3,y+.1,.02,depth*.72,stone,{bottom:true});
    }
  }
}
function porchRoof(out,tier){
  const F=facade([middle,59.05],[1,0]);
  const span=17.72,edge=lowerRidge-pitch*span,inner=15.95;
  // Architrave on the columns, frieze with the ceiling behind it, then the wide cornice.
  fbox(out,'stone',F,-inner,inner,14.05,15,-1.75,.02,lime,{bottom:true});
  for(const s of [-1,1])
    fbox(out,'stone',F,s>0?inner-1.75:-inner,s>0?inner:-inner+1.75,14.05,15,-5.6,-1.75,lime,{bottom:true});
  fbox(out,'stone',F,-inner+.04,inner-.04,14.9,16.1,-5.6,-.02,stone,{bottom:true});
  fbox(out,'stone',F,-inner-.75,inner+.75,16.1,16.5,-5.6,.6,stone,{bottom:true});
  fbox(out,'stone',F,-span,span,16.5,edge,-5.6,1.35,lime,{bottom:true});
  tri(out,'stone',F.P(-inner,edge,.06),F.P(inner,edge,.06),F.P(0,lowerRidge-.5,.06),lime);
  raking(out,F,span,edge,lowerRidge,1.35,.85,tier,16);
  if(tier===0)return;
  const figures=[[-7.2,1.9],[-5.3,2.55],[-4.1,2.6],[-2.35,1.85],[0,3.35],[2.3,1.8],[4,2.65],[5.2,2.55],[7.1,1.9]];
  for(const [j,[u,h]] of figures.entries()){
    const at=F.P(u,0,.2),low=edge+.02,wide=h<2?1.35:1;
    lathe(out,'stone',[at[0],at[2]],[[low,.5*wide,.24],[low+h*.4,.44*wide,.25],
      [low+h*.72,.42,.26],[low+h*.84,.17,.15],[low+h*.93,.2,.18],[low+h,.1,.1]],tier===1?5:8,j%2?stone:drums[1]);
  }
  if(tier<2)return;
  for(let u=-15.9;u<16;u+=tier===3?1.06:2.12)
    fbox(out,'stone',F,u-.2,u+.2,15.98,16.3,.02,1.05,lime,{bottom:true});
  if(tier<3)return;
  // The gold inscription is only hinted at by separate strokes in four groups.
  for(const [from,to] of [[-13.3,-9.2],[-6.3,-1],[1.1,6.3],[8.4,13.3]])
    for(let u=from;u<to;u+=.52)rectangle(out,F,'bronze',u,u+.2,15.36,15.72,.004,gold);
}
function entrances(out,tier){
  if(tier===0)return;
  for(let i=-3;i<=3;i++){
    const u=i*bay;
    opening(out,Ffront,u,.07,1.95,5.05,{frameSlot:'stone',frameWidth:tier===1?0:.2,
      frameDepth:.12,frame:lime,glass:wood,d:.03,sill:false,mullions:tier===3?1:0,mullionColor:shade});
    opening(out,Ffront,u,6.1,1.86,5.2,{head:'round',frameSlot:'stone',frameWidth:tier===1?0:.22,
      frameDepth:.12,frame:lime,glass,mullions:tier>=2?2:0,transoms:tier===3?1:0,d:.03,sill:false});
  }
  if(tier>=2)
    for(let i=0;i<8;i++)pilaster(out,Ffront,(i-3.5)*bay,.62,.06);
  for(const u of [-20.1,20.1])windowBay(out,Ffront,u,tier);
  for(const u of [-27.2,27.8])pilaster(out,Ffront,u,.8,.3);
  for(const [F,door,w,h] of [[sideFace,sideThreshold,2.9,5.7],[rearFace,rearThreshold,3.33,3.95]]){
    opening(out,F,0,door.step,w,h,{head:'round',frameSlot:'stone',frameWidth:.14,frameDepth:.12,
      frame:stone,glass:wood,mullions:tier>=2?2:0,transoms:tier===3?2:0,d:.054,sill:false});
    fbox(out,'footing',F,-w*.57,w*.57,door.ground-.43,door.step,-.23,.29,baseTone);
  }
}
/** A flat pilaster with a plain spreading capital. */
function pilaster(out,F,u,half,foot){
  fbox(out,'stone',F,u-half,u+half,foot,12.3,-.1,.3,wall);
  fbox(out,'stone',F,u-half-.12,u+half+.12,12.3,13.62,-.1,.46,stone,{bottom:true});
}
function build(out,tier){
  floorWalls(out,tier);
  lowerRoof(out,tier);
  highBlock(out,tier);
  porchDeck(out,tier);
  stairCheeks(out,tier);
  staircase(out,tier);
  porchColumns(out,tier);
  porchRoof(out,tier);
  entrances(out,tier);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildMaster=out=>build(out,3);
