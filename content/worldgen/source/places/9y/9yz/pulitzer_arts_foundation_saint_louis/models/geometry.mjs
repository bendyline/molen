import {readFileSync} from 'node:fs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {rgb} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {box,quad} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces={
  concrete:{graph:'concrete_plain',slot:'wall',roughness:.88},
  footing:{graph:'stone_granite',slot:'foundation',roughness:.90},
  deck:{graph:'concrete_panel',slot:'roof',roughness:.94},
  frame:{graph:'metal_painted',slot:'trim',roughness:.61,metallic:.22},
  glass:{localRef:'palette:#ffffff',slot:'window',roughness:.29,metallic:.23},
};
const {outline,entry}=JSON.parse(readFileSync(new URL('./site-controls.json',import.meta.url)));
const gray=rgb('b2aaa1'), bright=rgb('c3bdb4'), foundation=rgb('99938a');
const aggregate=rgb('9c978e'), metal=rgb('434d4b'), glass=rgb('536d78');
const roofGreen=rgb('898b72');

function surface(out,slot,points,dir,tint){
  if(normalFor(...points.slice(0,3)).reduce((sum,n,i)=>sum+n*dir[i],0)<0) points.reverse();
  quad(out,slot,points,normalFor(...points.slice(0,3)),tint);
}
function section(ring,plane,west){
  const inside=x=>west?x<=plane:x>=plane;
  const result=[];
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length];
    if(inside(a[0]))result.push(a);
    if(inside(a[0])!==inside(b[0])){
      const s=(plane-a[0])/(b[0]-a[0]);
      result.push([plane,a[1]+s*(b[1]-a[1])]);
    }
  }
  return result;
}
const tall=section(outline,-4.56,true);
const center=section(section(outline,-4.56,false),2.40,true);
const low=section(outline,2.40,false);

function slab(out,ring,height){
  const triangles=earcut(ring.flat());
  for(let i=0;i<triangles.length;i+=3){
    const p=triangles.slice(i,i+3).map(k=>[ring[k][0],height,ring[k][1]]);
    if(normalFor(...p)[1]<0)p.reverse();
    out.addTriangle('deck','palette:#ffffff',p,normalFor(...p),p.map(([x,,z])=>[x,z]),aggregate);
  }
}
function wall(out,a,b,lowY,highY,slot,tint){
  const n=[b[1]-a[1],0,a[0]-b[0]];
  surface(out,slot,[[a[0],lowY,a[1]],[b[0],lowY,b[1]],[b[0],highY,b[1]],[a[0],highY,a[1]]],n,tint);
}
function galleries(out,ring,height,tier){
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length];
    const dx=b[0]-a[0], dz=b[1]-a[1],len=Math.hypot(dx,dz);
    if(len<.015)continue;
    wall(out,a,b,-4.3,-.13,'footing',foundation);
    wall(out,a,b,-.13,height-.21,'concrete',gray);
    wall(out,a,b,height-.21,height,'concrete',bright);
    if(tier===0||len<3)continue;
    const nx=dz/len*.009,nz=-dx/len*.009;
    for(let j=1;j<Math.round(len/2.55);j++){
      const d=j*2.55/len;
      const t0=d-.006/len,t1=d+.006/len;
      if(t1>=1)break;
      const at=t=>[a[0]+dx*t+nx,a[1]+dz*t+nz];
      wall(out,at(t0),at(t1),.21,height-.22,'concrete',foundation);
    }
    if(tier>=3){
      for(let j=1;j<Math.floor(len/2.2);j++){
        const t=(j*2.2+.41)/len;
        if(t>=.99)break;
        const x=a[0]+dx*t+nx*1.14,z=a[1]+dz*t+nz*1.14;
        const n=[dz/len,0,-dx/len];
        for(const y of [.93,1.84,3.34]){
          const ring=Array.from({length:6},(_,i)=>{
            const t=i*Math.PI/3,d=.036*Math.cos(t);
            return [x+d*dx/len,y+.036*Math.sin(t),z+d*dz/len];
          });
          if(normalFor(...ring.slice(0,3)).reduce((sum,x,i)=>sum+x*n[i],0)<0)ring.reverse();
          out.addConvexPolygon('concrete','palette:#ffffff',ring,n,([x,y,z])=>[x+z,y],foundation);
        }
      }
    }
    if(tier>=2){
      wall(out,[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],2.38,2.40,'concrete',foundation);
      if(height>6)wall(out,[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],4.80,4.82,'concrete',foundation);
    }
  }
  slab(out,ring,height-.05);
}

function courtyard(out,tier){
  // The inward-facing glazing overlooks the retained reflecting basin.
  box(out,'glass',[-4.570,.58,-26.45],[-4.51,1.43,13.77],glass);
  box(out,'glass',[2.28,.58,-26.45],[2.40,1.43,13.77],glass);
  box(out,'glass',[-4.40,.62,15.18],[2.16,2.90,15.43],glass);
  if(tier<1)return;
  for(let i=0;i<11;i++){
    const z=-25.60+i*3.8;
    box(out,'frame',[-4.51,.52,z],[-4.46,1.49,z+.082],metal);
    box(out,'frame',[2.24,.52,z],[2.29,1.49,z+.082],metal);
  }
  box(out,'deck',[3.26,4.78,-30.25],[9.11,4.84,15.17],roofGreen);
}

function entryLanding(out,tier){
  const zBase=31.1,zWall=29.27,top=.57;
  for(let i=1;i<entry.length;i++){
    const [x0,y0]=entry[i-1], [x1,y1]=entry[i];
    const join=(x,t,ground)=>[x,t,zBase-ground];
    const depth=(zBase-zWall)/3;
    for(let j=0;j<3;j++){
      const d0=j*depth,d1=(j+1)*depth;
      const a=y0+(top-y0)*j/3,b=y1+(top-y1)*j/3;
      surface(out,'footing',[join(x0,a,d0),join(x1,b,d0),join(x1,b,d1),join(x0,a,d1)],[0,1,0],bright);
      surface(out,'footing',[join(x0,-1.4,d0),join(x1,-1.4,d0),join(x1,b,d0),join(x0,a,d0)],[0,0,1],foundation);
    }
  }
  box(out,'footing',[-6.7,.30,29.27],[1.8,.57,29.69],bright);
  box(out,'frame',[-4.33,.45,29.27],[1.52,3.40,29.45],metal);
  box(out,'glass',[-4.18,.59,29.44],[1.37,3.25,29.465],glass);
  box(out,'concrete',[-5.40,3.39,29.21],[2.26,3.72,30.11],bright);
  box(out,'glass',[-4.06,4.20,29.27],[1.27,5.22,29.45],glass);
  if(tier>=1){
    for(let i=0;i<4;i++){
      const x=-3.14+i*1.2;
      box(out,'frame',[x,.54,29.46],[x+.065,3.29,29.49],metal);
    }
  }
}
function washingtonClerestory(out,tier){
  // Approximate the shallow cantilever and the continuous upper glazing seen from Washington.
  // Keep the outer gallery footprints and the existing 8.4 m roof datum.
  box(out,'concrete',[-4.48,7.91,16.20],[10.82,8.4,29.14],bright);
  box(out,'concrete',[-4.48,5.91,17.42],[8.93,6.04,27.54],gray);
  box(out,'glass',[-4.38,6.04,17.54],[8.78,7.90,27.42],glass);
  if(tier<1)return;
  for(const x of [-3.82,-1.57,.68,2.93,5.18,7.43,8.7])
    box(out,'frame',[x,6.04,27.43],[x+.072,7.90,27.47],metal);
  for(const z of [18.13,20.29,22.45,24.61,26.77])
    box(out,'frame',[8.80,6.04,z],[8.84,7.90,z+.065],metal);
}
function build(out,tier){
  galleries(out,tall,8.4,tier);
  galleries(out,center,6.0,tier);
  galleries(out,low,4.85,tier);
  courtyard(out,tier);
  entryLanding(out,tier);
  washingtonClerestory(out,tier);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
