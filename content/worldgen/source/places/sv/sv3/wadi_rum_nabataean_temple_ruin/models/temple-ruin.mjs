import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-fit.json' with { type:'json' };

export const surfaces={
  wall:{slot:'wall',graph:'stone_sandstone_raw',roughness:.98},
  joint:{slot:'trim',graph:'stone_limestone_weathered',roughness:.99},
  footing:{slot:'foundation',graph:'earth_rammed',roughness:1},
};

const tones=['ad8969','b59779','caa98b','c6ad92','a8886b','b48f71','d1b496'].map(rgb);
const mortar=rgb('99846e'),earth=rgb('ac9177');
const {east,south}=site.frame,[offsetU,offsetV]=site.geometry.offsetFromMappedCenter;
const grid=site.geometry.gradeGrid;
const lerp=(x,y,t)=>x+(y-x)*t;
function grade(x,z){
  const a=Math.min(3.999,Math.max(0,(x+10)/5)),b=Math.min(3.999,Math.max(0,(z+10)/5));
  const i=Math.floor(a),j=Math.floor(b);
  return lerp(lerp(grid[j][i],grid[j][i+1],a-i),lerp(grid[j+1][i],grid[j+1][i+1],a-i),b-j);
}
function xyz(x,y,z){
  const u=x+offsetU,v=z+offsetV;
  return [east[0]*u+south[0]*v,y,east[1]*u+south[1]*v];
}
function quad(out,slot,A,B,C,D,c){
  tri(out,slot,A,B,C,c);
  tri(out,slot,A,C,D,c);
}
function hash(i){const a=Math.sin(i*12.9898+12.325)*43758.5453;return a-Math.floor(a);}

function block(out,slot,p,q,width,bottom,top,seed,color,relief=0){
  const [x,z]=p, [u,v]=q, length=Math.hypot(u-x,v-z), across=[-(v-z)/length,(u-x)/length];
  const lo=(p,d)=>xyz(p[0]+d*across[0],grade(...p)+bottom,p[1]+d*across[1]);
  const hi=(p,d,r)=>xyz(p[0]+d*across[0],grade(...p)+top+r,p[1]+d*across[1]);
  const ll=lo(p,-width/2),lr=lo(q,-width/2),rr=lo(q,width/2),rl=lo(p,width/2);
  const a=hi(p,-width/2+(hash(seed)-.5)*relief,relief*(hash(seed+1)-.5));
  const b=hi(q,-width/2+(hash(seed+2)-.5)*relief,relief*(hash(seed+3)-.5));
  const c=hi(q,width/2+(hash(seed+4)-.5)*relief,relief*(hash(seed+5)-.5));
  const d=hi(p,width/2+(hash(seed+6)-.5)*relief,relief*(hash(seed+7)-.5));
  quad(out,slot,lr,ll,a,b,color);
  quad(out,slot,rr,lr,b,c,color);
  quad(out,slot,rl,rr,c,d,color);
  quad(out,slot,ll,rl,d,a,color);
  quad(out,slot,a,d,c,b,color);
}

// Surviving exterior runs and the low cross-walls traced from the visible enclosure.
// Each line carries its two height readings, so the broken outer crests remain at every LOD.
const walls=[
  [[-9.05,-9.95],[-4.45,-9.95],1.03,1.26,.78], [[-4.3,-9.95],[2.15,-9.95],1.18,1.15,.77],
  [[2.2,-9.95],[8.67,-9.95],1.15,.84,.76], [[8.72,-9.90],[8.72,-5.3],.95,1.24,.81],
  [[8.72,-5.2],[8.72,-1.55],1.25,.55,.74], [[8.72,.54],[8.72,4.62],.54,.92,.74],
  [[8.72,4.78],[8.72,9.75],.92,.66,.78], [[8.67,9.84],[4.31,9.84],.72,.92,.74],
  [[4.25,9.84],[1.61,9.84],.9,.44,.7], [[-.12,9.84],[-4.87,9.84],.5,.69,.72],
  [[-4.96,9.84],[-8.99,9.84],.74,.93,.76], [[-9.05,9.82],[-9.05,3.84],.97,1.03,.82],
  [[-9.05,3.71],[-9.05,-3.85],1.0,1.42,.81], [[-9.05,-4.1],[-9.05,-9.81],1.43,.98,.81],
  [[-8.68,-4.48],[-4.91,-4.48],.81,.87,.63], [[-3.75,-4.48],[1.48,-4.48],.49,.68,.65],
  [[3.12,-4.48],[8.36,-4.48],.7,1.06,.69], [[-4.39,-9.61],[-4.39,-4.23],.94,.71,.63],
  [[1.97,-9.56],[1.97,-6.43],.82,.59,.67], [[-8.68,1.38],[-4.75,1.38],.87,.61,.67],
  [[-3.37,1.38],[2.11,1.38],.66,.89,.68], [[2.17,1.38],[6.91,1.38],.89,.43,.68],
  [[-2.86,2.62],[-2.86,8.38],.65,.89,.75], [[-8.65,5.92],[-5.44,5.92],.59,.39,.66],
  [[4.62,1.7],[4.62,4.28],.73,.43,.61],
];

function buildWall(out,entry,index,lod){
  const [p,q,low,high,width]=entry;
  const length=Math.hypot(q[0]-p[0],q[1]-p[1]);
  const at=t=>p.map((x,i)=>lerp(x,q[i],t));
  const top=t=>lerp(low,high,t);
  const sections=Math.max(1,Math.ceil(length/(lod===0?2.9:1.7)));
  for(let i=0;i<sections;i++){
    const t=i/sections,u=(i+1)/sections;
    const crest=top((t+u)*.5)-(.095+hash(index*77+i)*.05);
    block(out,lod>0?'joint':'wall',at(t),at(u),width*(lod>0?.92:1),-.33,crest,index+i,lod>0?mortar:tones[(index+i)%tones.length],lod>0?.08:.10);
  }
  if(lod===0)return;
  const tiers=lod===1?2:lod===2?3:4;
  for(let row=0;row<tiers;row++){
    const count=Math.max(2,Math.round(length/(lod===1?1.10:lod===2?.86:.70)));
    const ends=Array.from({length:count+1},(_,i)=>i===0?0:i===count?1:(i+.51*(hash(index*313+row*17+i)-.5))/count);
    for(let i=0;i<count;i++){
      const seed=index*809+row*47+i*11,t=ends[i]+.0015,u=ends[i+1]-.0015;
      const crest=top((t+u)*.5),bottom=(crest+.18)*row/tiers-.18;
      const high=(crest+.18)*(row+1)/tiers-.18;
      if(row===tiers-1&&hash(seed+3)<.12)continue;
      const color=tones[Math.floor(hash(seed+2)*tones.length)];
      block(out,'wall',at(t),at(u),width*(.95+.1*hash(seed+2)),bottom-.021,high+.065*hash(seed+.17),seed,color,Math.min(lod===1?.073:.133,width*.22));
    }
  }
}

function build(out,lod){
  walls.forEach((wall,i)=>buildWall(out,wall,i,lod));
  block(out,'footing',[6.96,-1.17],[8.91,-1.17],.79,-.18,.16,73,earth,.037);
  block(out,'footing',[6.96,.20],[8.91,.20],.79,-.19,.18,74,earth,.037);
  if(lod>1){
    for(const [i,[x,z,width,height]] of [[-6.31,-6.19,.80,.34],[4.29,-.6,.51,.22],[-6.43,4.1,.41,.27],
      [-1.72,7.31,.46,.29],[2.17,-3.6,.57,.22],[-7.54,-.27,.59,.30],[5.94,7.26,.66,.31]].entries()){
      block(out,'wall',[x-width/2,z-.19],[x+width/2,z+.16],width*.78,-.13,height,431+i,tones[i],.14);
    }
  }
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;
