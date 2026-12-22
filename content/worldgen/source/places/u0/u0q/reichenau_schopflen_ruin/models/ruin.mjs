import {beam,loft,normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {box,quad} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {rgb} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with {type:'json'};
import {face} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces={
  rubble:{slot:'wall',graph:'stone_limestone_raw',roughness:.98},
  dressed:{slot:'trim',graph:'stone_limestone_raw',roughness:.96},
  railing:{slot:'trim',graph:'metal_painted',roughness:.76,metallic:.18},
};
const stone=rgb('b9bdb5'),crest=rgb('afb5a9'),metal=rgb('626b68');
const stones=['c4c7bf','b9bdb5','cbc9be','b0b7ae','c1bdb3'].map(rgb);
const noise=(a,b)=>{let h=(Math.imul(a+117,73856093)^Math.imul(b+41,19349663))>>>0;h=Math.imul(h^(h>>>16),0x21f0aaad);h=Math.imul(h^(h>>>15),0x735a2d97);return((h^(h>>>15))>>>0)/4294967295;};
const west=Math.min(...site.outline.map(p=>p[0])),east=Math.max(...site.outline.map(p=>p[0]));
const north=Math.min(...site.outline.map(p=>p[1])),south=Math.max(...site.outline.map(p=>p[1]));
const base=-1.25,thickness=2.15;

function panel(out,a,b,heights,detail,skinOnly=false,skinBase=base){
  const dx=b[0]-a[0],dz=b[1]-a[1];
  const length=Math.hypot(dx,dz);
  const offset=[-dz*thickness/length,dx*thickness/length];
  const count=Math.max(heights.length-1,Math.ceil(length/(detail<2?6:detail===2?1.3:.64)));
  function ring(i){
    const t=i/count,at=t*(heights.length-1),j=Math.min(Math.floor(at),heights.length-2);
    const wiggle=i===0||i===count?0:detail>=2?.11*(noise(i,Math.round(a[0]*7+a[1]*11))-0.5)*2:0;
    const h=heights[j]+(heights[j+1]-heights[j])*(at-j)+wiggle;
    const x=a[0]+dx*t,z=a[1]+dz*t;
    return [[x,base,z],[x,h,z],[x+offset[0],h-.12,z+offset[1]],[x+offset[0],base,z+offset[1]]];
  }
  if(!skinOnly)loft(out,'rubble',Array.from({length:count+1},(_,i)=>ring(i)),stone);
  if(detail>=1){
    const ux=dx/length,uz=dz/length,nx=dz/length,nz=-dx/length;
    const high=t=>{const at=Math.max(0,Math.min(1,t))*(heights.length-1),j=Math.min(Math.floor(at),heights.length-2);return heights[j]+(heights[j+1]-heights[j])*(at-j);};
    for(const inside of(detail>=3&&!skinOnly?[false,true]:[false])){
    const pitch=detail===1?1.15:detail===2?.47:inside?.56:.43,width=detail===1?1.6:detail===2?.85:inside?1.03:.70;
    for(let row=0,rowY=skinBase+.035;rowY<9;rowY+=pitch,row++){
      for(let k=0,u=noise(row,23)*width*.42;u<length-.1;k++){
        const span=width*(.56+.89*noise(row,k)),end=Math.min(length-.025,u+span),y=rowY+(noise(k+61,row+91)-.5)*pitch*.44,h=Math.min(pitch*(.68+.3*noise(k,row)),high((u+end)/(2*length))-.06-y);
        if(h>.13){
          const low=u+.012,upper=end-.012;if(upper<=low){u=end;continue;}
          const inset=inside?-thickness:0,sign=inside?-1:1;
          const pos=(U,Y,depth)=>[a[0]+ux*U+nx*(inset+sign*depth),Y,a[1]+uz*U+nz*(inset+sign*depth)];
          const depth=detail===1?.004:detail===2?.008:.01+.027*noise(row+7,k+3);
          const sw=upper-low;const outer=detail>=3&&!inside?[[low+sw*(.07+.12*noise(row,k+3)),y+h*.04*noise(k,row)],[upper-sw*(.05+.13*noise(row,k+7)),y],[upper,y+h*(.39+.2*noise(k,row+1))],[upper-sw*(.08+.16*noise(row,k+11)),y+h],[low+sw*(.06+.17*noise(row,k+13)),y+h*(.92+.08*noise(k,row+2))],[low,y+h*(.38+.2*noise(row+1,k))]]:[[low,y+h*(.05+.13*noise(k,41))],[upper,y+h*.1*noise(row,11)],[upper-(.01+.08*noise(k,row+11))*sw,y+h],[low+(.01+.09*noise(k,row+17))*sw,y+h*(.87+.12*noise(row,k))]],color=stones[Math.floor(noise(row*9+k,57)*stones.length)];
          face(out,'rubble',outer.map(([U,Y])=>pos(U,Y,depth)),[nx*sign,0,nz*sign],color);
          if(detail>=3)for(let j=0;j<outer.length;j++){const next=(j+1)%outer.length,polygon=[pos(...outer[j],.001),pos(...outer[next],.001),pos(...outer[next],depth),pos(...outer[j],depth)];face(out,'rubble',polygon,[nx*sign,0,nz*sign],color);}

        }
        u=end+.007;
      }
    }
    }
  }

  if(detail>=2&&!skinOnly){
    for(let i=0;i<count;i++){
      const a=ring(i),b=ring(i+1);
      const face=[a[1],a[2],b[2],b[1]].map(([x,y,z])=>[x,y+.018,z]);
      quad(out,'dressed',face,normalFor(...face.slice(0,3)),crest);
    }
  }
}

function guardrail(out,points,y,detail){
  for(let i=0;i<points.length-1;i++){
    const a=points[i],b=points[i+1];
    beam(out,'railing',[a[0],y+1.05,a[1]],[b[0],y+1.05,b[1]],.06,.06,metal);
    beam(out,'railing',[a[0],y+.73,a[1]],[b[0],y+.73,b[1]],.038,.038,metal);
    const count=detail>=2?Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/(detail===2?.46:.29)):2;
    for(let j=0;j<=count;j++){
      const t=j/count,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
      beam(out,'railing',[x,y,z],[x,y+1.05,z],.046,.046,metal);
    }
  }
}
function platform(out,detail){
  const deck=7.04, landing=3.45, stepRun=7.2, steps=24;
  box(out,'railing',[-.6,deck-.14,-3.1],[5.6,deck,2.4],metal);
  box(out,'railing',[-8.75,landing-.14,-2.3],[-7.2,landing,2.3],metal);
  for(const [x,z] of [[0,-2.7],[5.1,-2.7],[0,2.1],[5.1,2.1]]){
    beam(out,'railing',[x,base,z],[x,deck,z],.16,.16,metal);
  }
  guardrail(out,[[-.6,-.92],[-.6,-3.1],[5.6,-3.1],[5.6,2.4],[-.6,2.4],[-.6,.32]],deck,detail);
  guardrail(out,[[-7.2,-.92],[-7.2,-2.3],[-8.75,-2.3],[-8.75,2.3],[-7.2,2.3],[-7.2,1.92]],landing,detail);
  for(const [x,direction,z,start,end] of [[-.6,-1,1.3,-.48,landing],[-7.8,1,-.3,landing,deck]]){
    if(detail<2){
      beam(out,'railing',[x,start,z],[x+direction*stepRun,end,z],1.18,.17,metal);
    }else{
      for(let i=0;i<steps;i++){
        const a=x+direction*stepRun*i/steps,b=x+direction*stepRun*(i+1)/steps;
        const y=start+(end-start)*(i+1)/steps;
        box(out,'railing',[Math.min(a,b),y-.13,z-.57],[Math.max(a,b),y,z+.57],metal);
      }
    }
    for(const side of [-1,1]){
      const line=z+side*.62;
      beam(out,'railing',[x,start+1.03,line],[x+direction*stepRun,end+1.03,line],.046,.046,metal);
      for(let i=0;i<=5;i++){
        const s=i/5,u=x+direction*stepRun*s,y=start+(end-start)*s;
        beam(out,'railing',[u,y,line],[u,y+1.03,line],.04,.04,metal);
      }
    }
  }
}

function build(out,detail){
  panel(out,[west,north],[east,north],[8.2,8.15,7.9,7.5,7.75],detail);
  panel(out,[east,north+thickness],[east,south-thickness],[7.75,7.2,7.45],detail);
  panel(out,[east,south],[west,south],[7.45,7.1,7.32,6.85,7.65],detail);
  panel(out,[west,south-thickness],[west,1.08],[7.65,7.2],detail);
  panel(out,[west,-1.08],[west,north+thickness],[7.45,8.2],detail);
  // The west doorway stays open below a short lintel.
  box(out,'dressed',[west,2.25,-1.08],[west+thickness,2.58,1.08],crest);
  box(out,'rubble',[west,2.58,-1.08],[west+thickness,7.22,1.08],stone);
  // Skin only: these are the existing wall end caps and lintel infill, not extra walls.
  panel(out,[west,north+thickness],[west,north],[8.2,8.2],detail,true);
  panel(out,[west,south],[west,south-thickness],[7.65,7.65],detail,true);
  panel(out,[east,north],[east,north+thickness],[7.75,7.75],detail,true);
  panel(out,[east,south-thickness],[east,south],[7.45,7.45],detail,true);
  panel(out,[west,1.08],[west,-1.08],[7.22,7.22],detail,true,2.58);
  panel(out,[west+thickness,-1.08],[west+thickness,1.08],[7.22,7.22],detail,true,2.58);
  panel(out,[west+thickness,-1.08],[west,-1.08],[2.25,2.25],detail,true);
  panel(out,[west,1.08],[west+thickness,1.08],[2.25,2.25],detail,true);
  if(detail>0)platform(out,detail);
}
export const buildSkyline=outward(out=>build(out,0));
export const buildDistrict=outward(out=>build(out,1));
export const buildStreet=outward(out=>build(out,2));
export const buildCloseup=outward(out=>build(out,3));
export const buildMaster=buildCloseup;

