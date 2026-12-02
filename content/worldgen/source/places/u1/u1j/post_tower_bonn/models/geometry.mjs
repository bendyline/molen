import {readFileSync} from 'node:fs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {rgb} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {box,quad} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces={
  base:{graph:'stone_granite',slot:'foundation',roughness:.89},
  roof:{graph:'metal_standing_seam',slot:'roof',roughness:.63,metallic:.32},
  frame:{graph:'metal_painted',slot:'trim',roughness:.65,metallic:.27},
  glass:{localRef:'palette:#ffffff',slot:'window',roughness:.27,metallic:.24},
};
const {outline,approach}=JSON.parse(readFileSync(new URL('./site-controls.json',import.meta.url)));
const foot=rgb('b8b8b1'), steel=rgb('a9b8bd'), roof=rgb('859296');
const north=rgb('7d9cac'), south=rgb('93b3ba'), deep=rgb('4e7081'), bridge=rgb('6c8b99');

function face(out,slot,p,dir,tint){
  if(normalFor(...p.slice(0,3)).reduce((sum,n,i)=>sum+n*dir[i],0)<0) p.reverse();
  quad(out,slot,p,normalFor(...p.slice(0,3)),tint);
}
function split(ring,limit,north){
  const inside=z=>north?z<=limit:z>=limit;
  return ring.flatMap((a,i)=>{
    const b=ring[(i+1)%ring.length];
    const points=inside(a[1])?[a]:[];
    if(inside(a[1])!==inside(b[1])) points.push([a[0]+(b[0]-a[0])*(limit-a[1])/(b[1]-a[1]),limit]);
    return points;
  });
}
function cap(out,ring,y){
  const indices=earcut(ring.flat());
  for(let i=0;i<indices.length;i+=3){
    const pts=indices.slice(i,i+3).map(k=>[ring[k][0],y,ring[k][1]]);
    if(normalFor(...pts)[1]<0)pts.reverse();
    out.addTriangle('roof','palette:#ffffff',pts,normalFor(...pts),pts.map(([x,,z])=>[x,z]),roof);
  }
}
function side(out,a,b,low,high,tier,tint,panels){
  const dx=b[0]-a[0],dz=b[1]-a[1],span=Math.hypot(dx,dz);
  if(span<.024)return;
  const n=[dz/span,0,-dx/span];
  const at=(t,y,offset=0)=>[a[0]+dx*t+n[0]*offset,y,a[1]+dz*t+n[2]*offset];
  const band=(slot,lo,hi,color,offset=0)=>face(out,slot,[at(0,lo,offset),at(1,lo,offset),at(1,hi,offset),at(0,hi,offset)],n,color);
  if(!panels){band('base',low,high,tint);return;}
  band('glass',low,high,tint);
  band('frame',high-.49,high,steel,.02);
  const interval=tier>=2?3.86:tier===1?7.72:34.74;
  for(let y=6.0+interval;y<high-.65;y+=interval){
    const depth=tier>=2?.13:.31;
    band('frame',y,y+depth,steel,.036);
  }
  if(tier<1)return;
  const bays=Math.round(span/(tier===3?2.1:3.7));
  for(let i=1;i<bays;i++){
    const t=i/bays,w=(tier===3?.072:.11)/span;
    face(out,'frame',[at(t-w,low,.047),at(t+w,low,.047),at(t+w,high-.37,.047),at(t-w,high-.37,.047)],n,steel);
  }
}
function shell(out,ring,low,high,tier,tint,panels){
  for(let i=0;i<ring.length;i++)side(out,ring[i],ring[(i+1)%ring.length],low,high,tier,tint,panels);
  cap(out,ring,high);
}
function tower(out,tier){
  shell(out,outline,-4.6,.20,tier,foot,false);
  shell(out,outline,.20,5.20,0,deep,true);
  const northRing=split(outline,-3.60,true);
  const southRing=split(outline,3.60,false);
  shell(out,northRing,5.19,162.5,tier,north,true);
  shell(out,southRing,5.19,157.1,tier,south,true);
  box(out,'glass',[-27.4,5.18,-3.62],[27.2,146.60,3.62],deep);
  for(const y of [33.7,68.5,103.3,138.1]){
    box(out,'glass',[-28.6,y,-3.69],[28.5,y+5.1,3.69],bridge);
    box(out,'frame',[-28.7,y,-3.74],[28.6,y+.30,3.74],steel);
    if(tier>=2)box(out,'frame',[-28.7,y+4.85,-3.73],[28.6,y+5.1,3.73],steel);
  }
}
function landing(out,tier){
  const {outward,depth,toes}=approach;
  const target=1.91;
  const p=(toe,d,y)=>[toe[0]-outward[0]*d,y,toe[2]-outward[1]*d];
  const n=[outward[0],0,outward[1]];
  for(let i=1;i<toes.length;i++){
    const a=toes[i-1],b=toes[i];
    for(let j=0;j<4;j++){
      const d0=j*depth/4,d1=(j+1)*depth/4;
      const ya=a[1]+(target-a[1])*j/4,yb=b[1]+(target-b[1])*j/4;
      face(out,'base',[p(a,d0,ya),p(b,d0,yb),p(b,d1,yb),p(a,d1,ya)],[0,1,0],foot);
      face(out,'base',[p(a,d0,-1.35),p(b,d0,-1.35),p(b,d0,yb),p(a,d0,ya)],n,foot);
    }
  }
  const [a,,b]=toes;
  face(out,'glass',[p(a,depth-.04,target-.14),p(b,depth-.04,target-.14),p(b,depth-.04,4.99),p(a,depth-.04,4.99)],n,bridge);
  if(tier<1)return;
  face(out,'frame',[p(a,depth-.07,4.89),p(b,depth-.07,4.89),p(b,depth-.07,5.03),p(a,depth-.07,5.03)],n,steel);
}
function build(out,tier){tower(out,tier);landing(out,tier);}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
