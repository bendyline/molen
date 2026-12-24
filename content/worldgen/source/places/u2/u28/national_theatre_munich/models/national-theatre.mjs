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
const wall=rgb('cbc2ae');
const lime=rgb('d5cbb8');
const stone=rgb('c5bdac');
const eave=rgb('b6ac9a');
const shade=rgb('aa9f8b');
const baseTone=rgb('a6a397');
// The 2024 Bavarian orthophoto shows mottled light-green roof panels over the theatre.
const roof=['82a59a','89a99a','78a398','81a698','8aac9f'].map(rgb);
const glass=rgb('526265');
const wood=rgb('494942');
const gold=rgb('b49b6b');
const mosaic=['bca374','baa274','bca575','bda473','bca576','bba374'].map(rgb);
const P=([x,z],y)=>[x,y,z];
const point=({x,z},y)=>[x,y,z];
const middle=-1.013;
const wallTop=21.86;
const Ffront=facade([middle,53.47],[1,0]);
const sideFace=facade([sideDoor.x,sideDoor.z],[0,-1]);
const rearFace=facade([rearDoor.x,rearDoor.z],[-1,0]);
// Keep the approximate rear opening at the retained sidewalk in both viewer tiers.
const rearThreshold={...rearDoor,ground:.98,step:1.217};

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
  const base=tier<2?body.base.filter(p=>p.edge):body.base;
  for(const [i,a] of base.entries()){
    const b=base[(i+1)%base.length];
    const at=a.y+.54,bt=b.y+.54;
    quad4(out,'footing',point(a,a.y-.65),point(a,at),point(b,bt),point(b,b.y-.65),baseTone);
    quad4(out,'plaster',point(a,at),point(a,wallTop),point(b,wallTop),point(b,bt),wall);
  }
  cap(out,body,wallTop,'tile',roof[1]);
  if(tier===0)return;
  const largeFaces=body.outline.flatMap((a,i)=>{
    const b=body.outline[(i+1)%body.outline.length];
    const F=wallFace(b,a);
    return F.length>2.6?[F]:[];
  });
  for(const F of largeFaces){
    const openFront=F.normal[1]>.91&&F.origin[1]>53;
    const W=F.length;
    rectangle(out,F,'stone',0,W,20.62,21.51,.080,lime);
    rectangle(out,F,'stone',0,W,3.65,3.97,.046,eave);
    if(tier>=2)rectangle(out,F,'stone',0,W,13.12,13.31,.048,stone);
    if(openFront)continue;
    const N=Math.max(1,Math.round(W/(tier===1?7.1:5.67)));
    for(let j=0;j<N;j++){
      const u=(j+.5)*W/N;
      const center=F.P(u,0,0);
      const sideAccess=F.normal[0]>.90&&Math.abs(center[2]-sideDoor.z)<4.0;
      const rearAccess=F.normal[1]<-.9&&Math.abs(center[0]-rearDoor.x)<3.1;
      const width=Math.min(2.12,W/N*.57);
      if(!sideAccess&&!rearAccess)
        opening(out,F,u,5.10,width,5.9,{head:'round',frameSlot:'stone',glass,frame:lime,
          frameWidth:tier===1?0:.14,frameDepth:.092,mullions:tier>=2?2:0,transoms:tier===3?2:0,sill:tier>=2});
      if(tier>=2){
        rectangle(out,F,'glass',u-width*.49,u+width*.49,15.08,18.31,.018,glass);
        rectangle(out,F,'stone',u-width*.58,u+width*.58,18.24,18.56,.045,lime);
        rectangle(out,F,'stone',u-width*.60,u+width*.60,14.88,15.16,.037,eave);
      }
    }
  }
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
  if(tier>=2){
    for(const run of [z0+.37,z1-.37]) {
      beam(out,'bronze',[x0+.1,y+.075,run],[xm,ridge-.046,run],.074,.071,eave);
      beam(out,'bronze',[xm,ridge-.046,run],[x1-.1,y+.075,run],.074,.071,eave);
    }
    beam(out,'bronze',[xm,ridge-.047,z0],[xm,ridge-.047,z1],.11,.064,eave);
  }
}
function setBackRoof(out,tier){
  const sections=[
    {x0:-22.95,x1:21.04,z0:-8.29,z1:53.48,y:26.01,ridge:34.27,gabled:true},
    {x0:-21.24,x1:19.17,z0:-42.74,z1:-8.21,y:34.78,ridge:42,gabled:true},
    {x0:-24.39,x1:21.62,z0:-56.84,z1:-42.43,y:24.88,ridge:29.87,gabled:true},
  ];
  for(const [i,section] of sections.entries()){
    const {x0,x1,z0,z1,y}=section;
    fbox(out,'plaster',facade([x0,z1],[1,0]),0,x1-x0,wallTop-.08,y,z0-z1,0,i===1?lime:wall);
    gable(out,section,tier);
    if(tier===0)continue;
    for(const side of [0,1]){
      const F=side===0?facade([x0,z0],[0,1]):facade([x1,z1],[0,-1]);
      const width=z1-z0;
      rectangle(out,F,'stone',0,width,y-.30,y-.02,.055,lime);
      if(i!==1)continue;
      const n=tier===1?4:6;
      for(let j=0;j<n;j++){
        const u=(j+.5)*width/n;
        rectangle(out,F,'glass',u-.63,u+.63,y-3.68,y-1.26,.022,glass);
        if(tier>=2)rectangle(out,F,'stone',u-.77,u+.77,y-3.83,y-3.64,.051,stone);
      }
    }
  }
  if(tier===0)return;
  const crest=facade([middle,53.52],[1,0]);
  const cycle=13;
  const bandY=26.31,peak=33.49;
  const left=-21.38,right=21.38;
  tri(out,'stone',crest.P(-21.96,25.79,.012),crest.P(21.96,25.79,.012),crest.P(0,34.12,.012),stone);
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
  beam(out,'stone',crest.P(-22.06,26.02,.13),crest.P(0,34.19,.13),.37,.31,lime);
  beam(out,'stone',crest.P(0,34.19,.13),crest.P(22.06,26.02,.13),.37,.31,lime);
}
function plazaKerb(out){
  const edge=facade([-.60,67.0],[1,0]);
  const left=-1.15,right=1.15,bottom=-2.15,outer=-1.85,top=-1.70;
  const shelf=0,bevel=1.17,front=1.40;
  const vertex=(x,y,z)=>edge.P(x,y,z);
  const at=(a,b,c,d)=>quad4(out,'footing',vertex(...a),vertex(...b),vertex(...c),vertex(...d),baseTone);
  at([left,outer,front],[right,outer,front],[right,top,bevel],[left,top,bevel]);
  at([left,top,bevel],[right,top,bevel],[right,top,shelf],[left,top,shelf]);
  at([left,bottom,front],[right,bottom,front],[right,outer,front],[left,outer,front]);
  at([right,bottom,shelf],[left,bottom,shelf],[left,top,shelf],[right,top,shelf]);
  at([left,bottom,shelf],[left,bottom,bevel],[left,top,bevel],[left,top,shelf]);
  at([left,bottom,bevel],[left,bottom,front],[left,outer,front],[left,top,bevel]);
  at([right,bottom,bevel],[right,bottom,shelf],[right,top,shelf],[right,top,bevel]);
  at([right,bottom,front],[right,bottom,bevel],[right,top,bevel],[right,outer,front]);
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

function porchDeck(out,tier){
  const ring=tier<2?portico.base.filter(p=>p.edge):portico.base;
  for(const [i,a] of ring.entries()){
    const b=ring[(i+1)%ring.length];
    quad4(out,'footing',point(a,a.y-.65),point(a,stairs.top),point(b,stairs.top),point(b,b.y-.65),baseTone);
  }
  cap(out,portico,stairs.top,'stone',stone);
}

function porchColumns(out,tier){
  for(let i=0;i<8;i++){
    const x=middle+(i-3.5)*4.77;
    const z=59.05;
    const n=[6,9,14,18][tier];
    const shaft=tier===0?
      [[.055,.88,.88],[.56,.79,.79],[14.34,.61,.61],[16.37,.79,.79]]:
      [[.055,.93,.93],[.29,.93,.93],[.43,.80,.80],[.74,.77,.77],[2.48,.727,.727],
        [9.2,.677,.677],[13.98,.596,.596],[14.76,.616,.616],[15.12,.68,.68],[15.42,.79,.79],[16.34,.86,.86]];
    lathe(out,'stone',[x,z],shaft,n,stone);
    if(tier>=2){
      const detail=tier===3?12:8;
      for(let j=0;j<detail;j++){
        const a=j/detail*2*Math.PI;
        const at=(y,r)=>[x+Math.cos(a)*r,y,z+Math.sin(a)*r];
        beam(out,'stone',at(15.04,.65),at(15.93,.84),.13,.12,i%2?lime:stone);
        if(tier===3)beam(out,'stone',at(1.04,.74),at(14.48,.60),.038,.037,eave);
      }
      fbox(out,'stone',facade([x,z+.64],[1,0]),-.73,.73,15.95,16.49,-1.28,0,stone);
    }
  }
}
function entablature(out,F,span){
  const courses = [
    { low: 16.26, high: 17.30, back: -6.56, front: .12, color: stone },
    { low: 17.30, high: 17.66, back: -6.57, front: .27, color: lime },
    { low: 17.66, high: 18.59, back: -6.56, front: .12, color: stone },
    { low: 18.59, high: 19.01, back: -6.57, front: .30, color: lime },
  ];
  const cap = (y, back, front, color, up) => {
    if (back >= front) return;
    const corners = [F.P(-span,y,back), F.P(span,y,back), F.P(span,y,front), F.P(-span,y,front)];
    quad4(out,'stone',...(up ? corners.toReversed() : corners),color);
  };
  // The exposed returns are divided by height. Only the exposed ledges are capped.
  for (let i=0; i<courses.length; i++) {
    const { low, high, back, front, color } = courses[i];
    const a=F.P(-span,low,back), b=F.P(span,low,back);
    const c=F.P(span,high,back), d=F.P(-span,high,back);
    const A=F.P(-span,low,front), B=F.P(span,low,front);
    const C=F.P(span,high,front), D=F.P(-span,high,front);
    quad4(out,'stone',A,B,C,D,color);
    quad4(out,'stone',b,a,d,c,color);
    quad4(out,'stone',a,A,D,d,color);
    quad4(out,'stone',B,b,c,C,color);
    const before=courses[i-1];
    if (!before) {
      cap(low,back,front,color,false);
      continue;
    }
    cap(low,back,before.back,color,false);
    cap(low,before.front,front,color,false);
    cap(low,before.back,back,before.color,true);
    cap(low,front,before.front,before.color,true);
  }
  const top=courses.at(-1);
  cap(top.high,top.back,top.front,top.color,true);
}
function porchRoof(out,tier){
  const F=facade([middle,59.97],[1,0]);
  const span=17.76, porchY=18.96, porchPeak=26.14;
  entablature(out,F,span);
  const x0=middle-span,x1=middle+span;
  gable(out,{x0,x1,z0:53.42,z1:60.13,y:porchY,ridge:porchPeak,gabled:true},tier);
  tri(out,'stone',F.P(-span,porchY,.20),F.P(span,porchY,.20),F.P(0,porchPeak,.20),shade);
  beam(out,'stone',F.P(-span,porchY,.27),F.P(0,porchPeak,.27),.36,.29,lime);
  beam(out,'stone',F.P(0,porchPeak,.27),F.P(span,porchY,.27),.36,.29,lime);
  if(tier===0)return;
  const figures=tier===1?7:10;
  for(let j=0;j<figures;j++){
    const u=(j-(figures-1)/2)*27.1/figures;
    const h=3.14-Math.abs(u)*.17+(j%2?.26:0);
    const lower=porchY+.47;
    const at=F.P(u,0,.23);
    lathe(out,'stone',[at[0],at[2]],[[lower,.44,.20],[lower+h*.43,.37,.21],
      [lower+h*.76,.48,.24],[lower+h*.92,.22,.17],[lower+h,.14,.11]],tier===1?5:7,j%2?lime:stone);
  }
  if(tier>=2){
    for(let u=-17.1;u<17.3;u+=.63)
      fbox(out,'stone',F,u,u+.224,18.32,18.64,.13,.31,lime);
    rectangle(out,F,'bronze',-9.15,9.15,17.79,17.96,.137,gold);
  }
}
function entrances(out,tier){
  if(tier===0)return;
  for(const u of [-12.76,-8.51,-4.25,0,4.25,8.51,12.76]){
    opening(out,Ffront,u,.10,2.55,5.25,{frameSlot:'stone',frameWidth:tier===1?0:.16,
      frameDepth:.12,frame:lime,glass:wood,d:.092,sill:false});
    opening(out,Ffront,u,7.88,2.64,6.5,{head:'round',frameSlot:'stone',frameWidth:tier===1?0:.14,
      frameDepth:.12,frame:lime,glass,mullions:tier>=2?2:0,transoms:tier===3?1:0,d:.088,sill:tier>=2});
  }
  for(const x of [-24.6,22.5]){
    const facadeWing=facade([x,53.52],[1,0]);
    opening(out,facadeWing,0,7.88,2.65,6.42,{head:'round',frameSlot:'stone',frameWidth:tier===1?0:.14,
      frameDepth:.12,frame:lime,glass,mullions:tier>=2?2:0,transoms:tier===3?1:0,d:.088,sill:tier>=2});
    opening(out,facadeWing,0,.10,2.05,5.0,{frameSlot:'stone',frameWidth:tier===1?0:.13,
      frameDepth:.12,frame:stone,glass:wood,d:.088,sill:false});
  }
  for(const [F,door,w,h] of [[sideFace,sideDoor,2.58,3.4],[rearFace,rearThreshold,3.33,4.19]]){
    opening(out,F,0,door.step,w,h,{head:'round',frameSlot:'stone',frameWidth:.14,frameDepth:.12,
      frame:stone,glass,mullions:tier>=2?2:0,transoms:tier===3?2:0,d:.054,sill:false});
    fbox(out,'footing',F,-w*.57,w*.57,door.ground-.43,door.step,-.23,.29,baseTone);
  }
}
function build(out,tier){
  floorWalls(out,tier);
  setBackRoof(out,tier);
  porchDeck(out,tier);
  staircase(out,tier);
  // A shallow granite kerb joins the surveyed plaza crossing to the side of the stair.
  if(tier>0)plazaKerb(out);
  porchColumns(out,tier);
  porchRoof(out,tier);
  entrances(out,tier);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildMaster=out=>build(out,3);
