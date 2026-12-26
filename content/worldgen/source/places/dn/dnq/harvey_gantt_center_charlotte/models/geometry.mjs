import {readFileSync} from 'node:fs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {beam,normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {rgb} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {box,quad} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces={
  plinth:{graph:'stone_granite',slot:'foundation',roughness:.9},
  skin:{graph:'metal_painted',slot:'wall',roughness:.70,metallic:.22},
  seam:{graph:'metal_painted',slot:'trim',roughness:.50,metallic:.30},
  roof:{graph:'metal_standing_seam',slot:'roof',roughness:.75,metallic:.24},
  glass:{localRef:'palette:#ffffff',slot:'window',roughness:.24,metallic:.21},
};
const {outline,toe}=JSON.parse(readFileSync(new URL('./site-controls.json',import.meta.url)));
const plinth=rgb('888783'), metal=rgb('b16c4a'), bronze=rgb('bb7350');
const light=rgb('ce8963'), dark=rgb('736f6e'), gray=rgb('a2a5a1'), glass=rgb('354b60');
const paleGlass=rgb('637a85'), roof=rgb('909897');
function face(out,slot,p,dir,tint){
  if(normalFor(...p.slice(0,3)).reduce((s,n,i)=>s+n*dir[i],0)<0)p.reverse();
  quad(out,slot,p,normalFor(...p.slice(0,3)),tint);
}
function tri(out,slot,p,dir,tint){
  if(normalFor(...p).reduce((s,n,i)=>s+n*dir[i],0)<0)p.reverse();
  out.addTriangle(slot,'palette:#ffffff',p,normalFor(...p),p.map(([x,y,z])=>[x+z,y]),tint);
}
function cap(out){
  const tris=earcut(outline.flat());
  for(let i=0;i<tris.length;i+=3){
    const p=tris.slice(i,i+3).map(j=>[outline[j][0],29,outline[j][1]]);
    tri(out,'roof',p,[0,1,0],roof);
  }
}

function parade(out,a,b,tier){
  const dx=b[0]-a[0], dz=b[1]-a[1],len=Math.hypot(dx,dz);
  if(len<.09)return;
  const n=[dz/len,0,-dx/len];
  const at=(t,y,s=0)=>[a[0]+t*dx+n[0]*s,y,a[1]+t*dz+n[2]*s];
  const band=(slot,bottom,top,color,inset=0)=>face(out,slot,[at(0,bottom,inset),at(1,bottom,inset),at(1,top,inset),at(0,top,inset)],n,color);
  band('plinth',-5.60,.27,plinth);
  band('glass',.27,6.25,glass);
  band('seam',6.18,6.56,gray,.031);
  band('skin',6.56,28.54,metal);
  band('roof',28.53,29,gray,.04);
  const entrances=a[1]>24&&b[1]>24;
  if(entrances){
    band('glass',1.1,21.8,paleGlass,.035);
    for(let i=1;i<(tier>0?6:3);i++){
      const t=i/(tier>0?6:3),w=.08/len;
      face(out,'seam',[at(t-w,.22,.052),at(t+w,.22,.052),at(t+w,21.9,.052),at(t-w,21.9,.052)],n,steelColor(i));
    }
  }
  if(len<8||entrances)return;
  const bays=Math.max(2,Math.round(len/(tier===0?15:tier===1?8:5.3)));
  const rows=tier>=2?3:2;
  for(let row=0;row<rows;row++){
    const lo=6.77+row*21.30/rows, hi=6.77+(row+1)*21.30/rows;
    for(let bay=0;bay<bays;bay++){
      const t0=bay/bays,t1=(bay+1)/bays;
      const A=at(t0,lo,.02),B=at(t1,lo,.02),C=at(t1,hi,.02),D=at(t0,hi,.02);
      const diagonal=(bay+row)%3!==1;
      const colors=(bay+2*row)%4===2?[light,metal]:[bronze,metal];
      if(diagonal){
        tri(out,'skin',[A,B,C],n,colors[0]);tri(out,'skin',[A,C,D],n,colors[1]);
      }else{
        tri(out,'skin',[A,B,D],n,colors[1]);tri(out,'skin',[B,C,D],n,colors[0]);
      }
      if(tier>=1){
        const tMid=(t0+t1)/2;
        if((bay+row)%5===1){
          const s=.39*(t1-t0);
          face(out,'glass',[at(tMid-s,lo+.50,.055),at(tMid+s,lo+.50,.055),at(tMid+s,lo+1.0,.055),at(tMid-s,lo+1.0,.055)],n,glass);
        }
        const p=diagonal?at(t0,lo,.054):at(t0,hi,.054);
        const q=diagonal?at(t1,hi,.054):at(t1,lo,.054);
        if(tier>=2)beam(out,'seam',p,q,tier===2?.105:.078,.041,gray);
      }
    }
  }
  // The Tryon end has a glazed diagonal through the copper skin.
  if (a[0]>6 && b[0]>6 && len>70) {
    const s=t=>1-t/len;
    const pts=[[s(19),6.45],[s(35),6.45],[s(30),24.2],[s(23),26.1]];
    const screen=pts.map(([u,y])=>at(u,y,.152));
    face(out,'glass',screen,n,paleGlass);
    if(tier>=1){
      for(let j=0;j<4;j++) beam(out,'seam',screen[j],screen[(j+1)%4],.25,.175,gray);
      for(let j=1;j<7;j++){
        const u=j/7;
        beam(out,'seam',at(s(19+16*u),6.45,.233),at(s(23+7*u),26.1-1.9*u,.233),.082,.088,gray);
      }
    }
  }
  if(tier<2)return;
  const baysLow=Math.round(len/3.9);
  for(let i=1;i<baysLow;i++){
    const t=i/baysLow,d=.075/len;
    face(out,'seam',[at(t-d,.31,.04),at(t+d,.31,.04),at(t+d,6.18,.04),at(t-d,6.18,.04)],n,dark);
  }
}
const steelColor=i=>i%2===0?gray:dark;
function entrance(out,tier){
  const facadeZ=29.10,landingZ=29.43;
  const upper=.722;
  for(let i=1;i<toe.length;i++){
    const [x0,y0,z]=toe[i-1],[x1,y1]=toe[i];
    const span=(z-landingZ)/2;
    for(let j=0;j<2;j++){
      const d0=j*span,d1=(j+1)*span;
      const a=y0+(upper-y0)*j/2,b=y1+(upper-y1)*j/2;
      face(out,'plinth',[[x0,a,z-d0],[x1,b,z-d0],[x1,b,z-d1],[x0,a,z-d1]],[0,1,0],plinth);
      if(i===1)face(out,'plinth',[[x0,-1.4,z-d0],[x0,a,z-d0],[x0,a,z-d1],[x0,-1.4,z-d1]],[-1,0,0],plinth);
      if(i===toe.length-1)face(out,'plinth',[[x1,-1.4,z-d0],[x1,b,z-d0],[x1,b,z-d1],[x1,-1.4,z-d1]],[1,0,0],plinth);
      face(out,'plinth',[[x0,-1.4,z-d0],[x1,-1.4,z-d0],[x1,b,z-d0],[x0,a,z-d0]],[0,0,1],plinth);
    }
    box(out,'plinth',[x0,.24,facadeZ-.10],[x1,upper,landingZ],plinth);
  }
  box(out,'seam',[-.33,.45,facadeZ],[4.74,4.34,facadeZ+.12],gray);
  box(out,'glass',[-.19,.725,facadeZ+.118],[4.60,4.21,facadeZ+.135],glass);
  box(out,'seam',[-.55,4.27,facadeZ-.06],[4.97,4.56,facadeZ+.44],dark);
  if(tier>=1){
    for(let i=1;i<4;i++){
      const x=-.19+i*1.2;
      box(out,'seam',[x-.022,.725,facadeZ+.14],[x+.022,4.22,facadeZ+.187],gray);
    }
  }
}
function build(out,tier){
  for(let i=0;i<outline.length;i++)parade(out,outline[i],outline[(i+1)%outline.length],tier);
  cap(out);
  entrance(out,tier);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
