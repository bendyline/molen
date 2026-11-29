import {withFootprintCaps} from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {extrude,fan,fbox,lathe,outwardRing,quad4,rgb,wallFace}
  from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with {type:'json'};

export const surfaces={
  slab:{slot:'wall',graph:'stone_basalt_raw',roughness:.96},
  stele:{slot:'trim',graph:'stone_granite',roughness:.94},
  paving:{slot:'foundation',graph:'stone_ashlar',roughness:.97},
  wall:{slot:'wall',graph:'stone_drywall',roughness:.99},
  flame:{slot:'trim',localRef:'palette:#ffffff',roughness:.63},
};
const C={slab:rgb('a19f96'),stele:rgb('c9c7bf'),paving:rgb('a5a294'),
  rim:rgb('7b7b70'),wall:rgb('777970'),flame:rgb('e2a86e'),inside:rgb('e9c08a')};
const {grade,floor,foundation,fire,stele,axis,cross}=site;
const at=([x,z],y)=>[x,y,z];
const drift=(p,c,w)=>[c[0]+(p[0]-c[0])*w,c[1]+(p[1]-c[1])*w];
const S=(x,z)=>[stele[0]+axis[0]*x+cross[0]*z,stele[1]+axis[1]*x+cross[1]*z];

function monumentSpire(out,extent,levels,color){
  const perimeter=outwardRing(extent.map(([x,z])=>S(x,z)));
  const pivot=perimeter.reduce(([a,b],[x,z])=>[a+x/3,b+z/3],[0,0]);
  const rows=levels.map(([y,s])=>perimeter.map(p=>at(drift(p,pivot,s),grade+y)));
  for(let j=1;j<rows.length;j++){
    const a=rows[j-1],b=rows[j];
    for(let i=0;i<a.length;i++){
      const n=(i+1)%a.length;
      quad4(out,'stele',a[i],a[n],b[n],b[i],color);
    }
  }
  fan(out,'stele',rows.at(-1),color);
}
function stelePair(out,mesh,level){
  const rows=level===0?[[.065,1],[44,.013]]:[[.065,1],[3.31,.96],[19.63,.56],[37.91,.151],[44,.013]];
  const companion=level===0?[[.063,1],[37.55,.016]]:[[.063,1],[4.03,.89],[20.14,.47],[36.60,.052],[37.55,.016]];
  const plinth=[S(-2.84,-2.07),S(2.86,-2.07),S(2.86,2.04),S(-2.84,2.04)];
  extrude(mesh,'paving',plinth,grade-.22,grade+.077,C.rim);
  monumentSpire(out,[[.083,-1.43],[2.44,1.48],[.079,1.62]],rows,C.stele);
  monumentSpire(out,[[-.092,-1.38],[-.103,1.53],[-2.21,1.42]],companion,rgb('b2b2aa'));
}
function coverSlab(out,ab,i,level){
  const [a,b]=ab;
  const d1=drift(a,b,.983),d2=drift(b,a,.983);
  const outer=[d1,d2],inner=outer.map(p=>drift(p,fire,.478));
  const loop=[...outer,...inner.toReversed()],r=outwardRing(loop);
  const low=r.map(p=>at(p,grade-.46));
  const top=r.map(p=>at(p,grade+(outer.includes(p)?.37:7.48)));
  const shades=['aaa69d','adaaa1','a6a59d','9c9b91','a6a79f','a3a299'].map(rgb);
  for(let n=0;n<r.length;n++){
    const k=(n+1)%r.length;
    quad4(out,'slab',low[n],low[k],top[k],top[n],shades[(i+n)%6]);
  }
  fan(out,'slab',top,shades[i%6]);
  if(level>=1){
    for(const t of level===1?[.38,.67]:[.20,.39,.58,.77]){
      const v=outer.map((p,n)=>drift(p,inner[n],1-t));
      const w=outer.map((p,n)=>drift(p,inner[n],1-t-.004));
      const y=grade+.383+t*7.11;
      const upper=y+.052;
      const q=[at(v[0],y),at(v[1],y),at(w[1],upper),at(w[0],upper)];
      quad4(out,'slab',...(r[0]===outer[0]?q:q.toReversed()),rgb('85857d'));
    }
  }
}
function court(out,mesh,level){
  extrude(mesh,'paving',site.court,floor-.33,floor,C.paving);
  const steps=level===0?2:4;
  for(let i=0;i<steps;i++){
    const y=floor+(i+1)*(grade-floor)/steps;
    const a=.85+i*.12,b=a+.128;
    const lips=site.court.map(p=>drift(p,fire,b)),cut=site.court.map(p=>drift(p,fire,a));
    extrude(mesh,'slab',lips,floor-.04,y,C.rim,{holes:[cut]});
  }
  lathe(out,'slab',fire,[[floor,2.14,2.14],[floor+.11,2.09,2.09],[floor+.31,1.80,1.8]],
    level===0?12:20,C.rim);
  lathe(out,'stele',fire,[[floor+.29,.81,.81],[floor+.44,.76,.76],[floor+.55,.62,.62]],
    level===0?8:12,C.wall);
  const rays=level===0?1:3;
  for(let i=0;i<rays;i++){
    const c=[fire[0]+(i-1)*.141,fire[1]+i*.102];
    lathe(out,'flame',c,[[floor+.55,.171,.171],[floor+.75,.16,.15],[floor+1.15-i*.081,.016,.016]],
      5,i%2===0?C.flame:C.inside);
  }
}
function wall(out,level){
  const F=wallFace(...site.memorialWall);
  const segment=level===0?3:level===1?7:16;
  for(let i=0;i<segment;i++){
    const a=F.length*i/segment,b=F.length*(i+1)/segment;
    fbox(out,'wall',F,a,b,foundation,grade+1.84,-.60,.38,C.wall);
    if(level>=1)fbox(out,'slab',F,a+.012,b-.012,grade+1.78,grade+1.98,-.65,.45,C.rim);
  }
}

function draw(out,level){
  const mesh=withFootprintCaps(out);
  extrude(mesh,'paving',site.plaza,foundation,grade+.018,C.paving,{holes:[site.outline]});
  for(const [i,slab] of site.slabs.entries())coverSlab(out,slab,i,level);
  court(out,mesh,level);
  stelePair(out,mesh,level);
  wall(out,level);
}
export const buildSkyline=out=>draw(out,0);
export const buildDistrict=out=>draw(out,1);
export const buildStreet=out=>draw(out,2);
export const buildCloseup=out=>draw(out,3);
export const buildMaster=buildCloseup;
