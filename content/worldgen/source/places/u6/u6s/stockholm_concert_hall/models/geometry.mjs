import {readFileSync} from 'node:fs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {loft, normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {rgb} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {box,quad} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces={
  stucco:{graph:'plaster_lime',slot:'wall',roughness:.91},
  granite:{graph:'stone_granite',slot:'foundation',roughness:.82},
  stone:{graph:'stone_limestone',slot:'trim',roughness:.78},
  roof:{graph:'metal_standing_seam',slot:'roof',roughness:.65,metallic:.27},
  copper:{graph:'metal_painted',slot:'trim',roughness:.60,metallic:.27},
  glass:{localRef:'palette:#ffffff',slot:'window',roughness:.24,metallic:.20},
};
const {outline,entry}=JSON.parse(readFileSync(new URL('./site-controls.json',import.meta.url)));
const blue=rgb('718fc5'), blueLight=rgb('87a2d2'), blueShadow=rgb('5979ae');
const granite=rgb('9f9d98'), limestone=rgb('c9c0aa'), copper=rgb('527668');
const darkCopper=rgb('3f6258'), glass=rgb('344757'), roofTint=rgb('6d7778');
const plinth=-3.9, eaves=17.9, recessed=27.4;

function face(out,slot,points,wanted,tint){
  if(normalFor(...points.slice(0,3)).reduce((sum,n,i)=>sum+n*wanted[i],0)<0) points.reverse();
  quad(out,slot,points,normalFor(...points.slice(0,3)),tint);
}

function wallPanel(out,a,b,low,high,slot,tint){
  const normal=[b[1]-a[1],0,a[0]-b[0]];
  face(out,slot,[[a[0],low,a[1]],[b[0],low,b[1]],[b[0],high,b[1]],[a[0],high,a[1]]],normal,tint);
}

function wall(out,a,b,i,tier){
  const dx=b[0]-a[0], dz=b[1]-a[1], span=Math.hypot(dx,dz);
  const normal=[dz/span,-dx/span];
  const at=(t,d)=>[a[0]+t*dx+normal[0]*d,a[1]+t*dz+normal[1]*d];
  wallPanel(out,a,b,plinth,.65,'granite',granite);
  wallPanel(out,a,b,.65,16.85,'stucco',i<2?blueShadow:blue);
  wallPanel(out,at(0,.12),at(1,.12),16.85,eaves,'stucco',blueLight);
  if(tier===0||span<8)return;
  const n=Math.round(span/(tier===1?6.5:4.8));
  for(let j=0;j<n;j++){
    const t=(j+.5)/n, w=Math.min(1.08,span/n*.31)/span;
    const low=at(t-w,.045), high=at(t+w,.045);
    wallPanel(out,low,high,7.0,10.05,'glass',glass);
    wallPanel(out,at(t-w-.005,.055),at(t+w+.005,.055),6.86,7.05,'stone',limestone);
    if(tier>=2){
      wallPanel(out,at(t-w*.68,.055),at(t+w*.68,.055),13.68,14.91,'glass',glass);
      wallPanel(out,at(t-.005,.062),at(t+.005,.062),7.0,10.05,'copper',copper);
    }
  }
}

function envelope(out,tier){
  for(let i=0;i<outline.length;i++){
    const a=outline[i], b=outline[(i+1)%outline.length];
    if(i===8){
      wall(out,[17.67,recessed],[-19.65,recessed],4,0);
      wall(out,[-19.65,recessed],[-19.712511,29.10537],4,0);
      wall(out,[17.539848,28.540647],[17.67,recessed],4,0);
      wallPanel(out,a,b,14.65,eaves,'stucco',blue);
      wallPanel(out,[a[0]-.08,a[1]+.08],[b[0]+.08,b[1]+.08],15.46,15.72,'stone',limestone);
      wallPanel(out,[a[0]-.08,a[1]+.08],[b[0]+.08,b[1]+.08],17.37,17.87,'stucco',blueLight);
    }else wall(out,a,b,i,tier);
  }
  const roofPlan=earcut(outline.flat());
  for(let i=0;i<roofPlan.length;i+=3){
    const corners=roofPlan.slice(i,i+3).map(index=>[outline[index][0],17.86,outline[index][1]]);
    if(normalFor(...corners)[1]<0) corners.reverse();
    out.addTriangle('roof','palette:#ffffff',corners,normalFor(...corners),corners.map(([x,,z])=>[x,z]),roofTint);
  }
  const roofShapes=[
    [[-26,-23],[23.5,-23],[23.5,28.2],[-26,28.2]],
    [[-20,-18],[18,-18],[18,22],[-20,22]],
  ];
  loft(out,'roof',roofShapes.map((ring,i)=>ring.toReversed().map(([x,z])=>[x,i?22.3:17.85,z])),roofTint);
  box(out,'roof',[-14.2,20.9,-15.2],[16.2,23.4,19.2],roofTint);
  box(out,'roof',[-18.76,17.86,-29.75],[23.5,19.2,-23.01],roofTint);
  box(out,'roof',[-19.58,17.86,27.3],[17.62,18.85,30.92],roofTint);
}

function groundAt(x){
  for(let i=1;i<entry.length;i++){
    const [a,y0]=entry[i-1], [b,y1]=entry[i];
    if(x<=b) return y0+(y1-y0)*((x-a)/(b-a));
  }
  const [a,y0]=entry.at(-2),[b,y1]=entry.at(-1);
  return y1+(y1-y0)*((x-b)/(b-a));
}

function colonnade(out,tier){
  const cuts=[-19.15,...entry.map(sample=>sample[0]),17.30];
  function band(x0,x1,near,far,raise){
    const y0=groundAt(x0)+raise,y1=groundAt(x1)+raise;
    face(out,'granite',[[x0,y0,near],[x1,y1,near],[x1,y1,far],[x0,y0,far]],[0,1,0],granite);
    face(out,'granite',[[x0,plinth,far],[x1,plinth,far],[x1,y1,far],[x0,y0,far]],[0,0,1],granite);
  }
  for(let i=1;i<cuts.length;i++){
    for(let j=0;j<6;j++)band(cuts[i-1],cuts[i],32.66-j*.34,33-j*.34,j*.15);
    band(cuts[i-1],cuts[i],recessed-.03,30.96,.9);
  }
  for(const x of [cuts[0],cuts.at(-1)]){
    const side=x===cuts[0]?-1:1;
    for(let j=0;j<6;j++){
      const z=33-j*.34;
      face(out,'granite',[[x,plinth,z],[x,plinth,z-.34],[x,groundAt(x)+j*.15,z-.34],[x,groundAt(x)+j*.15,z]],[side,0,0],granite);
    }
  }
  const zCol=30.20;
  const sections=tier===0?5:tier===1?8:tier===2?12:16;
  for(let i=0;i<10;i++){
    const x=-17.65+i*3.77, ground=groundAt(x)+.9;
    const ring=(y,r)=>Array.from({length:sections},(_,j)=>{
      const t=-j*Math.PI*2/sections;
      return [x+r*Math.cos(t),y,zCol+r*Math.sin(t)];
    });
    box(out,'stone',[x-.6,ground,zCol-.57],[x+.6,ground+.28,zCol+.57],limestone);
    const rings=[ring(ground+.28,.46),ring(ground+.54,.43),ring(13.91,.35)];
    loft(out,'stone',rings,limestone);
    if(tier>=1){
      loft(out,'stone',[ring(13.83,.39),ring(14.06,.45),ring(14.52,.61)],limestone);
      box(out,'stone',[x-.62,14.50,zCol-.60],[x+.62,14.66,zCol+.60],limestone);
    }
  }
  for(let i=0;i<9;i++){
    const x=-15.765+i*3.77, bottom=groundAt(x)+.9;
    box(out,'copper',[x-1.02,bottom,recessed+.012],[x+1.02,bottom+3.34,recessed+.17],darkCopper);
    box(out,'glass',[x-.88,bottom+.10,recessed+.168],[x+.88,bottom+3.10,recessed+.181],glass);
    if(tier>=2){
      box(out,'copper',[x-.035,bottom+.09,recessed+.184],[x+.035,bottom+3.13,recessed+.219],copper);
      for(let j=1;j<4;j++)box(out,'copper',[x-.90,bottom+.74*j,recessed+.184],[x+.90,bottom+.74*j+.06,recessed+.218],copper);
    }
  }
  if(tier<1)return;
  for(let i=0;i<5;i++){
    const x=-13.1+i*6.2;
    box(out,'glass',[x-.82,8.02,recessed+.017],[x+.82,10.62,recessed+.075],glass);
    box(out,'stone',[x-1.12,7.68,recessed+.012],[x+1.12,7.95,recessed+.49],limestone);
  }
}

function build(out,tier){
  envelope(out,tier);
  colonnade(out,tier);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
