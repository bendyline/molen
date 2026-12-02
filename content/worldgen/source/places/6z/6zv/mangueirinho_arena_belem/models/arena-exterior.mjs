/** Original exterior of the enclosed Mangueirinho arena, Belém. */
import {facade,fbox,quad4,rgb,tri,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {beam} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {apron,apronLift,lower,outline,portals,supports} from './arena-plan.mjs';

export const surfaces={
  foundation:{slot:'foundation',graph:'concrete_plain',roughness:.92},
  fascia:{slot:'wall',graph:'plaster_lime',roughness:.87},
  support:{slot:'trim',graph:'concrete_plain',roughness:.88},
  metal:{slot:'trim',graph:'metal_painted',metallic:.22,roughness:.69},
  roof:{slot:'roof',graph:'metal_standing_seam',metallic:.14,roughness:.76},
  recessed:{slot:'wall',graph:'stucco',roughness:.93},
  glazing:{slot:'window',localRef:'palette:#ffffff',metallic:.12,roughness:.5},
};
const base=rgb('9d9892');
const paving=rgb('b5b0a7');
const dark=rgb('535551');
const wall=rgb('afa9a0');
const cream=rgb('d8ddd7');
const shade=rgb('b9c1ba');
const fascia=rgb('e3e6df');
const metal=rgb('b4bdb9');
const darkMetal=rgb('727f7c');
const yellow=rgb('d7aa5a');
const ochre=rgb('bf9045');
const red=rgb('a34543');
const shadowRed=rgb('813934');
const glass=rgb('626d68');
const lightRoof=[rgb('bfc8c6'),rgb('bbc5c4'),rgb('c3ccca')];

const point=([x,z],y,scale=1)=>[x*scale,y,z*scale];
const landed=([x,y,z],dy)=>[x,y+dy,z];
function band(out,ring,slot,low,r0,high,r1,tint){
  for(const [i,a] of ring.entries()){
    const b=ring[(i+1)%ring.length];
    quad4(out,slot,point(a,low,r0),point(b,low,r0),point(b,high,r1),point(a,high,r1),tint);
  }
}
function plate(out,ring,slot,y,inner,outer,tint,down=false){
  for(const [i,a] of ring.entries()){
    const b=ring[(i+1)%ring.length];
    const face=[point(a,y,inner),point(a,y,outer),point(b,y,outer),point(b,y,inner)];
    if(down)face.reverse();
    quad4(out,slot,...face,tint);
  }
}
function ribsAround(ring,maxSpan){
  return ring.flatMap((a,i)=>{
    const b=ring[(i+1)%ring.length];
    const length=Math.hypot(...a.map((v,j)=>b[j]-v));
    const n=Math.max(1,Math.ceil(length/maxSpan));
    return Array.from({length:n},(_,j)=>a.map((v,k)=>v+(b[k]-v)*j/n));
  });
}
function lowerEnvelope(out,tier){
  if(tier>=2)for(const [index,inner] of apron.slice(0,-1).entries()){
    const outer=apron[index+1];
    for(const [i,a] of inner.entries()){
      const k=(i+1)%inner.length;
      const p=landed(a,apronLift[index]),q=landed(outer[i],apronLift[index+1]);
      const r=landed(outer[k],apronLift[index+1]),s=landed(inner[k],apronLift[index]);
      tri(out,'foundation',p,q,r,paving);
      tri(out,'foundation',p,r,s,paving);
    }
  }
  const footing=tier===0?lower.filter((_,i)=>i%4===0):lower;
  for(const [i,a] of footing.entries()){
    const b=footing[(i+1)%footing.length];
    quad4(out,'foundation',landed(a,-.56),landed(b,-.56),landed(b,.27),landed(a,.27),base);
    quad4(out,'recessed',landed(a,.27),landed(b,.27),[b[0],5.21,b[2]],[a[0],5.21,a[2]],wall);
  }
  band(out,outline,'recessed',5.21,.795,8.12,.795,dark);
  band(out,outline,'recessed',8.42,.76,14.58,.76,dark);
  band(out,outline,'fascia',7.76,.79,8.35,.90,cream);
  plate(out,outline,'fascia',8.35,.77,.90,cream);
  band(out,outline,'fascia',8.35,.90,8.55,.90,shade);
  band(out,outline,'fascia',11.66,.79,12.31,.899,cream);
  plate(out,outline,'fascia',12.31,.75,.899,shade);
  band(out,outline,'metal',12.31,.899,12.47,.899,metal);
  for(const [i,{foot,top}] of supports.entries()){
    if(tier===0&&i%3!==0)continue;
    if(tier>0)beam(out,'foundation',landed(foot,-.38),landed(foot,.26),1.67,1.62,base);
    beam(out,'support',landed(foot,tier===0?-.12:.12),[top[0],15.01,top[1]],tier===0?1.42:1.24,1.13,i%7===0?ochre:yellow);
  }
  for(const [i,{at,along,width,primary}] of portals.entries()){
    if(tier===0&&!primary)continue;
    if(tier===1&&!primary&&i%2)continue;
    const f=facade([at[0],at[2]],along),y=at[1]+(tier>=2?apronLift[0]+.025:.026),H=primary?4.42:3.00;
    fbox(out,'metal',f,-width*.5,width*.5,y,y+H,-.015,.128,primary?red:shadowRed);
    fbox(out,'support',f,-width*.5-.16,-width*.5+.09,y,y+H+.18,-.02,.265,primary?yellow:shade);
    fbox(out,'support',f,width*.5-.09,width*.5+.16,y,y+H+.18,-.02,.265,primary?yellow:shade);
    fbox(out,'fascia',f,-width*.5-.13,width*.5+.13,y+H,y+H+.18,.044,.245,primary?yellow:shade);
    if(tier===0)continue;
    const sections=primary?5:3;
    for(let j=1;j<sections;j++){
      const u=-width*.5+width*j/sections;
      fbox(out,'metal',f,u-.032,u+.032,y+.035,y+H-.05,.129,.156,darkMetal);
    }
    if(tier>=2)for(let panel=0;panel<sections;panel++){
      const u=-width*.5+width*(panel+.5)/sections,M=.32*width/sections;
      fbox(out,'glazing',f,u-M,u+M,y+H*.64,y+H*.82,.129,.165,glass);
    }
    if(tier>=2&&i%2===0&&y+H<6.18){
      const start=Math.max(5.35,y+H+.38);
      fbox(out,'glazing',f,-width*.42,width*.42,start,start+.94,.071,.108,glass);
      fbox(out,'metal',f,-width*.43,width*.43,start+.47,start+.51,.11,.124,darkMetal);
    }
  }
}

function arenaRoof(out,tier){
  const roofRing=tier===0?outline:ribsAround(outline,[0,6.8,4.8,2.85][tier]);
  plate(out,outline,'fascia',14.58,.76,.953,shade,true);
  band(out,outline,'fascia',14.58,.953,15.15,.991,shade);
  band(out,outline,'fascia',15.15,.991,19.55,.998,fascia);
  band(out,outline,'fascia',19.55,.998,20.80,.996,cream);
  band(out,outline,'metal',20.80,.996,21.0,.992,metal);
  const rings=[[.992,21.0],[.85,23.60],[.64,26.18],[.41,28.04],[.17,28.83]];
  for(const [j,a] of rings.slice(1).entries()){
    const b=rings[j];
    for(const [i,p] of roofRing.entries()){
      const q=roofRing[(i+1)%roofRing.length];
      quad4(out,'roof',point(p,b[1],b[0]),point(q,b[1],b[0]),point(q,a[1],a[0]),point(p,a[1],a[0]),lightRoof[Math.floor(i/6)%lightRoof.length]);
    }
  }
  const [r,y]=rings.at(-1);
  for(const [i,p] of roofRing.entries()){
    const q=roofRing[(i+1)%roofRing.length];
    tri(out,'roof',point(p,y,r),point(q,y,r),[0,29,0],lightRoof[0]);
  }
  if(tier<2)return;
  for (const [i,a] of outline.entries()){
    const b=outline[(i+1)%outline.length],f=wallFace(a.map(v=>v*.997),b.map(v=>v*.997));
    const N=Math.max(1,Math.floor(f.length/2.42));
    for(let j=1;j<N;j++){
      const u=f.length*j/N;
      const w=.018;
      quad4(out,'fascia',f.P(u-w,15.25,.018),f.P(u+w,15.25,.018),f.P(u+w,19.4,.018),f.P(u-w,19.4,.018),shade);
    }
  }
}

function build(out,tier){lowerEnvelope(out,tier);arenaRoof(out,tier);}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildMaster=out=>build(out,3);
