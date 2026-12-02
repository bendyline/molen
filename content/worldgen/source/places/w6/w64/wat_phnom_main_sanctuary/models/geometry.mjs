import { beam, loft, normalFor, radialRing } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  lime:{graph:'stone_limestone',slot:'wall',roughness:.88},
  stone:{graph:'stone_sandstone',slot:'foundation',roughness:.92},
  tile:{graph:'slate',slot:'roof',roughness:.87},
  trim:{graph:'metal_painted',slot:'trim',roughness:.68,metallic:.18},
  opening:{localRef:'palette:#ffffff',slot:'window',roughness:.88},
};
const cream=rgb('dfcdb0');
const plaster=rgb('c8b490');
const stone=rgb('b1a189');
const terracotta=rgb('9c4c3d');
const lowerTile=rgb('a35342');
const gold=rgb('c3a465');
const dark=rgb('634938');
const red=rgb('813e2e');
const green=rgb('527161');
const outline=[[-7.46,-12.55],[-7.76,12.40],[7.43,12.68],[7.78,-12.54]];
function rect(y,padding=0){
  return outline.map(([x,z])=>[x-Math.sign(x)*padding,y,z-Math.sign(z)*padding]);
}
function face(out,material,pts,axis,color){
  const n=normalFor(...pts.slice(0,3));
  if(n.reduce((sum,v,i)=>sum+v*axis[i],0)<0)pts.reverse();
  quad(out,material,pts,axis,color);
}

function roof(out,y,half,length,rise,center,detail,color) {
  const left=center-length,right=center+length;
  const shoulder=y+rise*.28;
  const tip=y+rise;
  for(const side of [-1,1]){
    const outer=half*side,upper=outer*.69;
    const strips=[
      [[outer,y,left],[outer,y,right],[upper,shoulder,right],[upper,shoulder,left]],
      [[upper,shoulder,left],[upper,shoulder,right],[0,tip,right],[0,tip,left]],
    ];
    for (const [stripIndex, upperSurface] of strips.entries()) {
      const lower = upperSurface.map(([x, y, z]) => [x, y - .18, z]);
      const top = upperSurface.slice();
      if (normalFor(...top.slice(0, 3))[1] < 0) top.reverse();
      quad(out, 'tile', top, normalFor(...top.slice(0, 3)), color);
      const underside = lower.slice();
      if (normalFor(...underside.slice(0, 3))[1] > 0) underside.reverse();
      quad(out, 'lime', underside, normalFor(...underside.slice(0, 3)), plaster);
      for (const [a,b,direction] of [[0,3,[0,0,-1]],[1,2,[0,0,1]]]) {
        face(out, 'trim', [upperSurface[a], upperSurface[b], lower[b], lower[a]], direction, gold);
      }
      if (stripIndex === 0) {
        face(out, 'trim', [upperSurface[0], upperSurface[1], lower[1], lower[0]], [side,0,0], gold);
      }
    }
    for(const end of [left,right]){
      beam(out,'trim',[outer,y+.03,end],[upper,shoulder+.025,end],.12,.12,gold);
      beam(out,'trim',[upper,shoulder+.025,end],[0,tip+.035,end],.12,.12,gold);
      if(detail>0){
        const keep=[outer,y+.02,end], hook=[outer*1.013,y+.55,end+Math.sign(end-center)*.12];
        beam(out,'trim',keep,hook,.17,.15,gold);
      }
    }
  }
  for(const end of [left,right]){
    const outline=[[-half,y,end],[half,y,end],[half*.69,shoulder,end],[0,tip,end],[-half*.69,shoulder,end]];
    const normal=[0,0,Math.sign(end-center)];
    if(normalFor(...outline.slice(0,3)).reduce((sum,v,i)=>sum+v*normal[i],0)<0)outline.reverse();
    out.addConvexPolygon('lime','palette:#ffffff',outline,normal,p=>[p[0],p[1]],cream);
    if(detail>0){
      const z=end+normal[2]*.015;
      out.addTriangle('trim','palette:#ffffff',[[0,y+rise*.77,z],[-half*.46,y+.15,z],[half*.46,y+.15,z]],
        normal,[[0,1],[-1,0],[1,0]],gold);
      const rings=(h,r)=>radialRing(h,r,r,detail===1?5:8,[0,end]);
      loft(out,'trim',[rings(tip+.02,.13),rings(tip+.28,.14),rings(tip+.58,.022)],gold);
    }
  }
  beam(out,'trim',[0,tip+.03,left],[0,tip+.03,right],.19,.14,red);
}

function build(out,detail){
  loft(out,'stone',[rect(-1.82),rect(.12),rect(.81,.12)],stone);
  loft(out,'lime',[rect(.80,.16),rect(.99,.2)],cream);
  for(let i=0;i<10;i++){
    const near=12.28+.55*i;
    const high=.94-.156*i;
    box(out,'stone',[-3.41,-1.38,near],[3.33,high,near+.56],stone);
  }
  box(out,'lime',[-5.02,.97,-10.94],[5.05,5.86,7.61],plaster);
  box(out,'opening',[-2.18,1.03,7.61],[2.18,4.35,7.67],dark);
  box(out,'lime',[-6.41,5.47,-11.89],[6.45,5.91,11.89],cream);
  for(const x of [-5.8,-3.58,3.58,5.8]){
    box(out,'lime',[x-.22,.985,10.71],[x+.22,5.55,11.16],cream);
    box(out,'stone',[x-.34,.986,10.59],[x+.34,1.28,11.27],stone);
    box(out,'trim',[x-.31,5.24,10.64],[x+.31,5.61,11.24],gold);
  }
  for(const x of [-5.67,5.67]){
    for(const z of [-8,-4,0,4]){
      box(out,'lime',[x-.225,.98,z-.22],[x+.225,5.57,z+.22],cream);
      if(detail>0)box(out,'stone',[x-.31,.985,z-.32],[x+.31,1.24,z+.32],stone);
    }
  }
  // The upper ridges sit on inset fascia between adjoining pitched roofs.
  box(out,'lime',[-5.79,6.16,-11.33],[5.79,7.23,9.89],plaster);
  box(out,'lime',[-4.43,7.78,-8.27],[4.43,8.81,6.17],plaster);
  roof(out,5.68,7.30,12.24,3.45,0.0,detail,lowerTile);
  roof(out,7.24,5.88,10.64,3.43,-.72,detail,terracotta);
  roof(out,8.82,4.52,7.26,2.51,-1.05,detail,terracotta);
  if(detail===0)return;
  for(const x of [-5.03,5.06]){
    const n=[Math.sign(x),0,0];
    for(const z of [-8.5,-5.2,-1.87,1.44,4.71]){
      const offset=x+n[0]*.047;
      face(out,'opening',[[offset,1.84,z-.66],[offset,4.23,z-.66],[offset,4.23,z+.66],[offset,1.84,z+.66]],n,green);
      box(out,'trim',[offset-.1,4.21,z-.78],[offset+.1,4.35,z+.78],gold);
      box(out,'lime',[offset-.12,1.71,z-.78],[offset+.12,1.86,z+.78],cream);
    }
  }
  for(const x of [-2.32,2.32]){
    box(out,'trim',[x-.09,1,7.63],[x+.09,4.49,7.79],gold);
  }
  box(out,'trim',[-2.46,4.43,7.64],[2.46,4.59,7.79],gold);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
