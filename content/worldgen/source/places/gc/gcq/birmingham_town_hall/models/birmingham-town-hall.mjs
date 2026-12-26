import {abox,extrude,facade,fbox,gableRoof,lathe,opening,outwardRing,quad4,ribbon,rgb,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {loft} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {withFootprintCaps} from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';

export const surfaces={
 base:{slot:'foundation',graph:'stone_granite',roughness:0.9},
 wall:{slot:'wall',graph:'stone_marble',roughness:0.84},
 trim:{slot:'trim',graph:'stone_limestone',roughness:0.81},
 roof:{slot:'roof',graph:'metal_standing_seam',roughness:0.8},
 glass:{slot:'window',localRef:'palette:#ffffff',roughness:0.29},
};
const marble=rgb('d2c9b8');
const pale=rgb('e3d9c4');
const ash=rgb('b4aa98');
const granite=rgb('b0a691');
const lead=rgb('777c75');
const panes=['424e53','55615e','4b5452'].map(rgb);

const plinth=[[-30.54,-17.67],[30.55,-17.67],[30.49,17.55],[-30.54,17.78]];
const upper=[[-24.55,-13.80],[26.19,-13.68],[25.96,13.70],[-24.25,14.11]];
const eaves=[[-29.17,-17.26],[29.77,-17.39],[29.58,17.42],[-29.1,17.48]];
const entrance=wallFace(plinth[3],plinth[2]);
const surface=[[-13.6,-.565],[-12,-.41],[-6,.185],[0,.59],[6,.874],[12,1.05],[13.6,1.11]];
function threshold(x){
  const index=surface.findIndex(point=>point[0]>=x);
  if(index<=0)return index===0?surface[0][1]:surface.at(-1)[1];
  const [a,b]=surface.slice(index-1,index+1);
  return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
}

function column(out,x,z,detail){
  const segments=detail===2?12:7;
  abox(out,'wall',[x-1.06,5.94,z-1.06],[x+1.06,6.24,z+1.06],pale);
  lathe(out,'wall',[x,z],[[6.22,.87,.87],[6.60,.70,.70],[16.35,.57,.57]],segments,marble,{capTop:false});
  lathe(out,'trim',[x,z],[[16.34,.60,.60],[16.68,.73,.73],[17.31,.94,.94]],segments,pale,{capTop:false});
  abox(out,'trim',[x-1.05,17.29,z-1.05],[x+1.05,17.56,z+1.05],pale);
  if(detail===2){
    for(let i=0;i<4;i++){
      const angle=Math.PI/4+i*Math.PI/2;
      const px=x+Math.cos(angle)*.61,pz=z+Math.sin(angle)*.61;
      lathe(out,'trim',[px,pz],[[16.63,.105,.105],[17.13,.18,.18]],5,pale,{capTop:false});
    }
  }
}

function surroundingColumns(out,detail){
  const xMin=-28.15,xMax=28.73,zMin=-15.58,zMax=15.66;
  for(const z of [zMin,zMax]){
    for(let i=0;i<15;i++)column(out,xMin+(xMax-xMin)*i/14,z,detail);
  }
  for(const x of [xMin,xMax]){
    for(let i=1;i<7;i++)column(out,x,zMin+(zMax-zMin)*i/7,detail);
  }
}

function podiumOpenings(out,detail){
  const ring=outwardRing(plinth);
  for(let i=0;i<ring.length;i++){
    const F=wallFace(ring[i],ring[(i+1)%ring.length]);
    const bays=F.length>50?13:7;
    const spacing=F.length/bays;
    for(let j=0;j<bays;j++){
      const center=(j+.5)*spacing;
      const x=F.P(center,0)[0];
      const publicDoor=F.normal[1]>.85&&Math.abs(x)<11;
      const sill=publicDoor?threshold(x)+.055:1.1;
      opening(out,F,center,sill,publicDoor?2.38:1.88,publicDoor?4.45-sill:3.56,
        {head:'round',glass:panes[(i+j)%panes.length],frame:marble,frameWidth:detail===2?.20:0,
          mullions:detail===2?1:0,transoms:detail===2?1:0,sill:!publicDoor,d:.075});
    }
    if(detail===2){
      for(let layer=0;layer<6;layer++){
        const y=.32+layer*.8;
        for(let u=.29+(layer%2)*.96;u<F.length-.2;u+=1.92){
          quad4(out,'trim',F.P(u-.04,y,.035),F.P(u+.04,y,.035),F.P(u+.04,y+.65,.035),F.P(u-.04,y+.65,.035),ash);
        }
      }
    }
  }
}

function upperWindows(out,detail){
  const ring=outwardRing(upper);
  for(let i=0;i<ring.length;i++){
    const F=wallFace(ring[i],ring[(i+1)%ring.length]);
    const bays=F.length>40?11:6;
    for(let j=0;j<bays;j++){
      const u=F.length*(j+.5)/bays;
      opening(out,F,u,8.65,1.88,5.70,{glass:panes[(j+i)%panes.length],frame:pale,
        frameWidth:detail===2?.18:0,mullions:detail===2?1:0,transoms:detail===2?1:0,d:.055});
    }
  }
}

function portalLanding(out){
  const start=plinth[3][0];
  for(let i=0;i<surface.length-1;i++){
    const [left,right]=surface.slice(i,i+2);
    const a=left[0]-start,b=right[0]-start;
    const ring=(depth,y0,y1)=>[entrance.P(a,y0,depth),entrance.P(b,y1,depth)];
    loft(out,'base',[
      [...ring(1.18,-3.18,-3.18),...ring(-.045,-3.18,-3.18).reverse()],
      [...ring(1.18,left[1],right[1]),...ring(-.045,left[1]+.055,right[1]+.055).reverse()],
    ],granite);
  }
}

function roof(out,detail){
  extrude(out,'trim',eaves,17.48,18.06,pale,{bottom:true});
  extrude(out,'wall',eaves,18.06,19.34,marble);
  extrude(out,'trim',eaves,19.35,20.09,pale);
  gableRoof(out,'roof',[-29.04,0.04],[29.54,0.04],34.57,20.04,25,lead,
    {overhang:.24,endSlot:'wall',endColor:marble});
  if(detail===2){
    for(const sign of [-1,1]){
      const z=sign*17.52;
      const F=facade([sign*29.61,-sign*17.54],[0,sign]);
      for(const [x0,x1] of [[.36,17.54],[17.54,34.72]]){
        const rise=4.56;
        const h=at=>20.20+rise*(1-Math.abs(at-17.54)/17.54);
        quad4(out,'trim',F.P(x0,h(x0),.10),F.P(x1,h(x1),.10),
          F.P(x1,h(x1)+.23,.10),F.P(x0,h(x0)+.23,.10),pale);
      }
      const side=facade([-28.8*sign,z],[sign,0]);
      for(let u=.30;u<57;u+=.72)fbox(out,'trim',side,u-.09,u+.09,19.38,19.72,.02,.22,pale);
    }
  }
}

// The surveyed base and roof now share an outline (OSM 649312213 and 37716925).
// Fit the full colonnade and the raised plinth in the same horizontal frame.
function mappedHall(sink) {
  const a=.935, b=-.0046, c=.005, d=.86;
  const map=([x,y,z])=>[a*x+b*z+2.52,y,c*x+d*z+1.12];
  const surface=key=>(slot,ref,points,[x,y,z],uv,color)=>{
    const n=[d*x-c*z,(a*d-b*c)*y,a*z-b*x];
    const length=Math.hypot(...n);
    sink[key](slot,ref,points.map(map),n.map(v=>v/length),uv,color);
  };
  return withFootprintCaps({
    addTriangle:surface('addTriangle'),
    addQuad:surface('addQuad'),
    addConvexPolygon:surface('addConvexPolygon'),
  });
}
function build(sink,detail){
  const out=mappedHall(sink);
  extrude(out,'base',plinth,-3.45,.32,granite,{bottom:true});
  extrude(out,'wall',plinth,.31,5.90,ash);
  extrude(out,'wall',upper,5.87,18.24,marble);
  for(const [a,b] of [[.31,.50],[1.02,1.14],[2.04,2.14],[3.07,3.17],[4.61,4.76],[5.73,6.02]]){
    ribbon(out,'trim',plinth,a,b,marble,{offset:.049,inset:.02});
  }
  surroundingColumns(out,detail);
  roof(out,detail);
  portalLanding(out);
  podiumOpenings(out,detail);
  upperWindows(out,detail);
}
export function buildSkyline(sink){
  const out=mappedHall(sink);
  extrude(out,'base',plinth,-3.45,5.96,ash);
  extrude(out,'wall',upper,5.9,18.24,marble);
  for(const x of [-28,28])for(const z of [-15.5,-5.2,5.2,15.5]){
    abox(out,'wall',[x-.73,6,z-.73],[x+.73,17.56,z+.73],pale);
  }
  for(const z of [-15.5,15.5])for(const x of [-18.6,-9.3,0,9.3,18.6]){
    abox(out,'wall',[x-.73,6,z-.73],[x+.73,17.56,z+.73],pale);
  }
  roof(out,0);
  portalLanding(out);
}
export function buildDistrict(sink){
  const out=mappedHall(sink);
  extrude(out,'base',plinth,-3.45,.45,granite);
  extrude(out,'wall',plinth,.43,5.95,ash);
  extrude(out,'wall',upper,5.9,18.23,marble);
  for(const z of [-15.55,15.55])for(let i=0;i<15;i++){
    const x=-28.15+4.06*i;
    abox(out,'wall',[x-.66,6,z-.66],[x+.66,17.56,z+.66],pale);
    abox(out,'trim',[x-.93,16.77,z-.93],[x+.93,17.56,z+.93],pale);
  }
  for(const x of [-28.15,28.73])for(let i=1;i<7;i++){
    const z=-15.6+4.48*i;
    abox(out,'wall',[x-.67,6,z-.67],[x+.67,17.56,z+.67],pale);
  }
  roof(out,1);
  portalLanding(out);
  podiumOpenings(out,1);
  upperWindows(out,1);
}
export const buildMaster=out=>build(out,2);
