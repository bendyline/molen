/** The renovated Auditorio Metropolitano façade and raised outer foyer. */
import {abox,facade,fbox,quad4,rgb,tri,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {beam} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {apron,highest,lower,outer,roofPanels,stagePanels,stageRings,supports,threshold,walls} from './retained-plan.mjs';

export const surfaces={
  concrete:{slot:'foundation',graph:'concrete_plain',roughness:.92},
  plaster:{slot:'wall',graph:'plaster_lime',roughness:.87},
  mullion:{slot:'trim',graph:'metal_painted',metallic:.24,roughness:.61},
  darkMetal:{slot:'wall',graph:'metal_standing_seam',metallic:.23,roughness:.68},
  membrane:{slot:'roof',graph:'membrane',roughness:.87},
  frit:{slot:'window',localRef:'palette:#ffffff',metallic:.24,roughness:.39},
};
const concrete=rgb('c3beb3'), pav=rgb('9f9c94'), pale=rgb('c9c8bc'), base=rgb('a8a9a1'), darker=rgb('828881');
const supportsGray=rgb('9ba29d'), mullions=rgb('526060'), seams=rgb('5c6869');
const dark=rgb('3c4646'), recess=rgb('5c6966'), doors=rgb('526562'), roof=rgb('59615f'), roofRed=rgb('92604e');
const glazing=['495656','536261','4c5b5a','5d6a67','596969'].map(rgb);
const trimRoof=13.04, soffit=5.32;
const P=([x,z],y)=>[x,y,z];
const at=([x,y,z],offset)=>[x,y+offset,z];
function panel(out,F,slot,lo,hi,a,b,d,tint){
  if(hi-lo<.025)return;
  quad4(out,slot,F.P(lo,a,d),F.P(hi,a,d),F.P(hi,b,d),F.P(lo,b,d),tint);
}
function lowerWalls(out,tier){
  const points=tier===0?walls.filter((_,i)=>i%3===0):walls;
  for(const [i,a] of points.entries()){
    const b=points[(i+1)%points.length];
    quad4(out,'concrete',at(a,-.57),at(b,-.57),at(b,.27),at(a,.27),base);
    const ahead=a[2]>52&&b[2]>52;
    const groundTint=ahead?doors:i%4===1?base:pale;
    quad4(out,ahead?'frit':'plaster',at(a,.27),at(b,.27),[b[0],soffit,b[2]],[a[0],soffit,a[2]],groundTint);
  }
  if(tier===0)return;
  for(const [i,a] of lower.entries()){
    const b=lower[(i+1)%lower.length];
    const F=wallFace(a,b);
    if(F.length<1.7||a[1]>53&&b[1]>53)continue;
    const N=Math.max(1,Math.round(F.length/(tier===1?7.8:5.14)));
    const width=Math.min(2.78,F.length/N*.71);
    for(let j=0;j<N;j++){
      if(tier===1&&(j+i)%2)continue;
      const u=F.length*(j+.5)/N,p=u-width*.5,q=u+width*.5;
      panel(out,F,'frit',p,q,1.27,3.97,.035,glazing[(i+j)%glazing.length]);
      panel(out,F,'mullion',p-.041,q+.041,1.17,1.32,.056,mullions);
      if(tier>=2){
        panel(out,F,'mullion',u-.028,u+.028,1.29,3.97,.055,seams);
        panel(out,F,'mullion',p,q,3.23,3.29,.054,seams);
      }
    }
  }
}
function portico(out,tier){
  for(const [i,a] of supports.entries()){
    if(tier===0&&i%2)continue;
    beam(out,'concrete',at(a,-.53),at(a,.29),.94,1.03,concrete);
    beam(out,'plaster',at(a,.15),[a[0]-.11,soffit+.22,a[2]-.28],.68,.79,supportsGray);
  }
  const [toe,rim]=apron;
  for(const [i,a] of toe.slice(0,-1).entries()){
    const b=toe[i+1],c=rim[i+1],d=rim[i];
    const outsideA=at(a,.225),outsideB=at(b,.225),insideA=[d[0],threshold,d[2]],insideB=[c[0],threshold,c[2]];
    tri(out,'concrete',outsideA,outsideB,insideB,pav);
    tri(out,'concrete',outsideA,insideB,insideA,pav);
    quad4(out,'concrete',at(a,-.10),at(b,-.10),outsideB,outsideA,base);
  }
  const F=facade([0,55.0],[1,0]);
  const span=tier===0?5.3:2.8, doorTop=3.43;
  for(let u=-12.58;u+span<13.4;u+=span){
    fbox(out,'frit',F,u+.12,u+span-.13,threshold,doorTop,.016,.095,glazing[Math.abs(Math.round(u))%glazing.length]);
    if(tier>=2){
      const m=u+span*.5;
      fbox(out,'mullion',F,m-.047,m+.047,threshold,doorTop,.096,.155,mullions);
      fbox(out,'mullion',F,u+span-.16,u+span-.08,threshold,doorTop,.091,.141,seams);
      fbox(out,'mullion',F,m-.33,m-.12,threshold+1.33,threshold+1.40,.122,.197,seams);
    }
  }
  if(tier>0){
    fbox(out,'mullion',F,-13.3,13.3,doorTop-.05,doorTop+.11,.033,.181,mullions);
    fbox(out,'plaster',F,-13.26,13.26,3.56,4.71,.026,.152,recess);
  }
}
function upperFaçade(out,tier){
  for(const [i,a] of outer.entries()){
    const b=outer[(i+1)%outer.length],F=wallFace(a,b);
    if(F.length<.10)continue;
    const z=(a[1]+b[1])*.5,L=F.length;
    const forward=z>25&&F.normal[1]>-.73;
    const bandLow=forward?5.38:soffit;
    const gloss=forward?glazing[i%glazing.length]:i%5===1?recess:dark;
    panel(out,F,forward?'frit':'darkMetal',0,L,bandLow,trimRoof,0,gloss);
    panel(out,F,'darkMetal',0,L,trimRoof-.51,trimRoof+.04,.028,dark);
    if(i%3===0||forward)
      panel(out,F,'mullion',0,L,bandLow-.15,bandLow+.13,.030,mullions);
    if(tier===0||L<1.95)continue;
    const N=Math.max(1,Math.round(L/[99,6.1,3.72,2.45][tier]));
    const cell=L/N;
    for(let j=0;j<N;j++){
      const u=j*cell;
      if(!forward&&j%2&&tier<3)continue;
      const first=u+.064,last=u+cell-.056;
      if(forward){
        const dye=glazing[(i+j)%glazing.length];
        panel(out,F,'frit',first,last,bandLow+.22,trimRoof-.61,.023,dye);
        panel(out,F,'mullion',first-.071,first+.012,bandLow+.02,trimRoof-.55,.061,seams);
      }else{
        const band=Math.min(cell*.49,1.67);
        panel(out,F,'frit',u+cell*.5-band*.5,u+cell*.5+band*.5,7.62,11.22,.038,glazing[(i+j)%glazing.length]);
      }
      if(tier>=2)for(const y of [7.49,9.66,11.70])
        panel(out,F,'mullion',first,last,y-.035,y+.035,.057,seams);
      if(tier===3&&forward)
        panel(out,F,'darkMetal',first+.06,last-.06,bandLow+.50,bandLow+1.27,.049,roof);
    }
  }
}
function covers(out,tier){
  for(const face of roofPanels[tier]){
    tri(out,'membrane',...face.map(p=>P(p,trimRoof)),roof);
    tri(out,'plaster',...face.toReversed().map(p=>P(p,soffit)),base);
  }
  for(const outline of stageRings){
    for(const [i,a] of outline.entries()){
      const b=outline[(i+1)%outline.length];
      const F=wallFace(a,b);
      panel(out,F,'darkMetal',0,F.length,trimRoof,highest,0,dark);
    }
  }
  for(const face of stagePanels)tri(out,'membrane',...face.map(p=>P(p,highest)),roofRed);
}
function build(out,tier){lowerWalls(out,tier);portico(out,tier);upperFaçade(out,tier);covers(out,tier);}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildMaster=out=>build(out,3);
