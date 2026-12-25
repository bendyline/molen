/**
 * The retained MSN Warsaw gallery: two white boxes with a gap between them over an arcade.
 *
 * Windows, recesses, gap and roof pits were measured in five open photographs (sources.json) whose cameras were
 * solved on the mapped corners and piers. Metres; u runs along each wall as seen from outside, from its left end.
 */
import {quad4,rgb,tri,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {columns,forum,glazed} from './retained-plan.mjs';

export const surfaces={
  white:{slot:'wall',graph:'concrete_plain',roughness:.86},
  stone:{slot:'foundation',graph:'stone_granite',roughness:.82},
  trim:{slot:'trim',graph:'metal_painted',metallic:.2,roughness:.58},
  roof:{slot:'roof',graph:'concrete_panel',roughness:.86},
  window:{slot:'window',localRef:'palette:#ffffff',metallic:.26,roughness:.33},
};
const white=rgb('fbfaf8'), side=rgb('f8f7f4'), reveal=rgb('f1f0ed'), underside=rgb('e6e5e1'), pier=rgb('f6f5f2');
const stone=rgb('b3b1aa'), paving=rgb('bdbab0'), slab=rgb('e2e5ea'), groove=rgb('b3b2ad'), joint=rgb('cfcecb');
const frame=rgb('4c5153'), mullion=rgb('8d9594'), metalDoor=rgb('8b867f'), grille=rgb('6d7274'), dark=rgb('33393b');
const paneColors=['546368','607071','586b6e','677375','627074'].map(rgb);
const galleryGlass=['5b7174','647a7c','566b6f'].map(rgb), slotGlass=['4f6264','586c6d'].map(rgb), skylight=rgb('7f9ba3');

// The forecourt is level in the photographs and the underside hangs 2.8 m over it. A site grade makes the ground of
// the viewer level too, at GROUND over the model's zero.
const GROUND=.25, FOOT=GROUND-.48, UNDER=3.05, LOW=12.55, HIGH=13.7, TOP=26, ROOF=25.72;
const SOFFIT=5.2, GAP=.85, RIM=1;
const corners=[[-56.13,19.75],[48.1,19.75],[48.1,-19.87],[-56.13,-19.87]];
const faces=corners.map((a,i)=>wallFace(a,corners[(i+1)%4])); // street, north, square, south
const inset=[19.75-13.86,48.1-42.17,19.87-14.03,56.13-50.09]; // from each wall to the glazed forum
const ENTRANCES=[[25.9,35.6],null,[68.2,77.9],null];

// [u0, u1, y0, y1, depth, kind, panes]: a later one lies over an earlier one.
const UPPER=[
  [[41.4,62,15.65,TOP,.4],[41.4,53,15.65,20.5,3.6,'loggia'],[81.8,88.1,15.6,21.5,.4],[81.8,85.7,15.6,19.4,.75,'glass',1]],
  [],
  [[44.5,65.85,15.7,TOP,.4],[44.5,63.3,15.7,20.6,.75,'glass',7]],
  [[18.5,27.35,15.7,TOP,.4],[18.5,27.35,15.7,20.6,.75,'glass',3]],
];
const LOWER=[
  [[25.9,35.6,UNDER,10.05,.4],[27.4,35.6,7.15,10.05,.75,'glass',1],[25.9,35.6,UNDER,SOFFIT,inset[0]+.08,'open'],
    [45.6,59,7.1,10.05,.4],[51.2,59,7.1,10.05,.75,'glass',1],[81.5,84.2,7.1,9.45,.75,'glass',1]],
  [],
  [[28.1,31,7.55,10.3,.6,'glass',1],[44.6,63.1,7.1,11.1,.4],[44.6,58.2,7.1,11.1,.75,'glass',4],
    [68.2,77.9,UNDER,10.9,.4],[68.2,77.9,UNDER,SOFFIT,inset[2]+.08,'open']],
  [[18.5,23.1,7.1,LOW,.4],[18.5,23.1,7.1,11.85,.75,'glass',1]],
];
// Upright casting joints seen in the photographs, [wall, u, y0, y1]; drawn in the closest level only.
const JOINTS=[[0,16.3,HIGH,TOP],[0,41.4,HIGH,15.65],[0,62,HIGH,15.65],[0,25.9,10.05,LOW],[0,35.6,10.05,LOW],[0,51.5,10.05,LOW],
  [2,28.2,HIGH,TOP],[2,87.4,HIGH,TOP],[2,103.1,HIGH,TOP],[2,25,UNDER,LOW],[2,68.2,10.9,LOW],[2,77.9,10.9,LOW],
  [3,1.4,UNDER,LOW],[3,14.6,HIGH,TOP],[3,38.3,HIGH,TOP],[3,27.5,UNDER,LOW]];
const RIBBONS=[[[2.3,33.1],[51.8,97.2]],[],[[6,23.5],[71.7,101.8]],[]];

const xyz=([x,z],y)=>[x,y,z];
function face(out,F,s,u0,u1,y0,y1,d,tint){
  if(u1-u0<=.007||y1-y0<=.007)return;
  quad4(out,s,F.P(u0,y0,d),F.P(u1,y0,d),F.P(u1,y1,d),F.P(u0,y1,d),tint);
}
/** Level strip of a wall frame at height y between depths a and b, seen from above or from below. */
function shelf(out,F,s,[u0,u1],[U0,U1],y,a,b,tint,up){
  const p=[F.P(u0,y,-a),F.P(u1,y,-a),F.P(U1,y,-b),F.P(U0,y,-b)];
  quad4(out,s,...(up?p:p.toReversed()),tint);
}

/** One wall of a box as a grid of cells: every cell shares its corner points with its neighbours. */
function wall(out,F,parts,lo,hi,tier,tint){
  // From afar the small windows lie flat on the wall instead of cutting it.
  const small=r=>tier===0&&r[1]-r[0]<7,list=parts.filter(r=>!small(r));
  for(const [a,b,y0,y1,,kind] of parts.filter(small))if(kind==='glass')face(out,F,'window',a,b,y0,y1,.04,galleryGlass[0]);
  const cuts=(from,to,values)=>[...new Set([from,...values.filter(v=>v>from&&v<to),to])].sort((a,b)=>a-b);
  const us=cuts(0,F.length,list.flatMap(r=>[r[0],r[1]])),ys=cuts(lo,hi,list.flatMap(r=>[r[2],r[3]]));
  const at=(u,y)=>list.findLast(r=>u>r[0]&&u<r[1]&&y>r[2]&&y<r[3])??[0,0,0,0,0];
  const cell=(i,j)=>at((us[i]+us[i+1])/2,(ys[j]+ys[j+1])/2);
  for(let i=0;i+1<us.length;i++)for(let j=0;j+1<ys.length;j++){
    const c=cell(i,j),d=c[4];
    if(c[5]!=='open'&&c[5]!=='glass')face(out,F,'white',us[i],us[i+1],ys[j],ys[j+1],-d,d===0?tint:side);
    if(i+2<us.length){
      const e=cell(i+1,j)[4],u=us[i+1];
      if(d>e)quad4(out,'white',F.P(u,ys[j],-d),F.P(u,ys[j],-e),F.P(u,ys[j+1],-e),F.P(u,ys[j+1],-d),reveal);
      if(e>d)quad4(out,'white',F.P(u,ys[j],-d),F.P(u,ys[j],-e),F.P(u,ys[j+1],-e),F.P(u,ys[j+1],-d),reveal);
    }
    if(j+2<ys.length){
      const e=cell(i,j+1)[4],y=ys[j+1],span=[us[i],us[i+1]];
      if(d>e)shelf(out,F,'white',span,span,y,e,d,underside,false);
      if(e>d)shelf(out,F,'white',span,span,y,d,e,side,true);
    }
  }
  for(const [a,b,y0,y1,d,kind,panes] of list)if(kind==='glass'){
    const n=tier===0?1:panes;
    for(let k=0;k<n;k++){
      const p=a+(b-a)*k/n,q=a+(b-a)*(k+1)/n;
      face(out,F,'window',p,q,y0,y1,-d,galleryGlass[k%3]);
      if(k>0)face(out,F,'trim',p-.045,p+.045,y0+.08,y1-.08,-d+.04,mullion);
    }
    if(tier>=2){
      face(out,F,'trim',a,b,y0,y0+.08,-d+.04,frame);
      face(out,F,'trim',a,b,y1-.08,y1,-d+.04,frame);
      face(out,F,'trim',a,a+.08,y0+.08,y1-.08,-d+.04,frame);
      face(out,F,'trim',b-.08,b,y0+.08,y1-.08,-d+.04,frame);
    }
  }
  // Depth of the wall along its lower and upper edge, for the strips that join it.
  return {us,below:us.slice(1).map((_,i)=>cell(i,0)),above:us.slice(1).map((_,i)=>cell(i,ys.length-2)[4])};
}

function boxes(out,tier){
  for(const [i,F] of faces.entries()){
    const tint=i%2?side:white,L=F.length,within=u=>v=>Math.min(L-v,Math.max(v,u));
    const upper=wall(out,F,UPPER[i],HIGH,TOP,tier,tint),lower=wall(out,F,LOWER[i],UNDER,LOW,tier,tint);
    for(let k=0;k+1<upper.us.length;k++){
      const span=[upper.us[k],upper.us[k+1]];
      shelf(out,F,'white',span,span.map(u=>within(u)(RIM)),TOP,upper.above[k],RIM,white,true);
    }
    for(let k=0;k+1<lower.us.length;k++){
      const span=[lower.us[k],lower.us[k+1]];
      shelf(out,F,'white',span,span.map(u=>within(u)(GAP)),LOW,lower.above[k],GAP,side,true);
      if(lower.below[k][5]==='open')continue;
      shelf(out,F,'white',span,span,UNDER,0,inset[i]+.1,underside,false);
    }
    shelf(out,F,'white',[0,L],[GAP,L-GAP],HIGH,0,GAP,underside,false);
    // The gap: white wall with two ribbons of windows on either long side.
    let from=GAP;
    for(const [a,b] of RIBBONS[i]){
      face(out,F,'white',from,a,LOW,HIGH,-GAP,reveal);
      const n=tier===0?1:Math.round((b-a)/2.75);
      for(let k=0;k<n;k++){
        const p=a+(b-a)*k/n,q=a+(b-a)*(k+1)/n;
        face(out,F,'window',p,q,LOW,HIGH,-GAP,slotGlass[k%2]);
        if(k>0)face(out,F,'trim',p-.04,p+.04,LOW,HIGH,-GAP+.04,frame);
      }
      from=b;
    }
    face(out,F,'white',from,L-GAP,LOW,HIGH,-GAP,reveal);
    quad4(out,'white',F.P(L-RIM,ROOF,-RIM),F.P(RIM,ROOF,-RIM),F.P(RIM,TOP,-RIM),F.P(L-RIM,TOP,-RIM),reveal);
  }
  if(tier>=3)for(const [i,u,y0,y1] of JOINTS)face(out,faces[i],'white',u-.02,u+.02,y0,y1,.03,joint);
  if(tier>0){
    // The dark way out of the loggia, in its north side wall.
    const F=faces[0],u=53-.03;
    quad4(out,'window',F.P(u,15.65,-2.45),F.P(u,15.65,-.75),F.P(u,17.75,-.75),F.P(u,17.75,-2.45),dark);
  }
}

// Letters cut into the wall over the entrance from the square, one stroke a line.
const LETTERS=[
  [69,10.2,69,6.2],[69,10.2,69.75,6.2],[69.75,6.2,70.5,10.2],[70.5,10.2,70.5,6.2],
  [72.5,10.2,71,10.2],[71,10.2,71,8.2],[71,8.2,72.5,8.2],[72.5,8.2,72.5,6.2],[72.5,6.2,71,6.2],
  [73.1,6.2,73.1,10.2],[73.1,10.2,77.1,6.2],[77.1,6.2,77.1,10.2],
];
function lettering(out){
  const F=faces[2],t=.045,d=-.4+.03;
  for(const [a,b,c,e] of LETTERS){
    const [p,q,r,s]=a<=c?[a,b,c,e]:[c,e,a,b],l=Math.hypot(r-p,s-q),i=t*(s-q)/l,j=t*(p-r)/l;
    quad4(out,'trim',F.P(p+i,q+j,d),F.P(r+i,s+j,d),F.P(r-i,s-j,d),F.P(p-i,q-j,d),groove);
  }
}

// [x0, x1, z0, z1, depth]: stair skylight, gallery skylight and the grille with two fans.
const PITS=[[-12.5,-2.5,-6.7,1.1,1.7],[-36.7,-30.7,-1.5,5,1.2],[5.3,11.6,-.7,2.3,.3]];
function roof(out,tier){
  const [x0,x1,z0,z1]=[-56.13+RIM,48.1-RIM,-19.87+RIM,19.75-RIM];
  const level=(s,a,b,c,d,y,tint)=>quad4(out,s,[a,y,d],[b,y,d],[b,y,c],[a,y,c],tint);
  if(tier===0){
    level('roof',x0,x1,z0,z1,ROOF,slab);
    for(const [k,[a,b,c,d]] of PITS.entries())level('window',a,b,c,d,ROOF+.12,k===2?grille:skylight);
    return;
  }
  const xs=[...new Set([x0,x1,...PITS.flatMap(p=>[p[0],p[1]])])].sort((a,b)=>a-b);
  const zs=[...new Set([z0,z1,...PITS.flatMap(p=>[p[2],p[3]])])].sort((a,b)=>a-b);
  for(let i=0;i+1<xs.length;i++)for(let j=0;j+1<zs.length;j++){
    const x=(xs[i]+xs[i+1])/2,z=(zs[j]+zs[j+1])/2;
    if(!PITS.some(p=>x>p[0]&&x<p[1]&&z>p[2]&&z<p[3]))level('roof',xs[i],xs[i+1],zs[j],zs[j+1],ROOF,slab);
  }
  for(const [k,[a,b,c,d,deep]] of PITS.entries()){
    const y=ROOF-deep;
    const inner=[[a,c],[b,c],[b,d],[a,d]].map((p,i,r)=>[p,r[(i+1)%4]]);
    for(const [p,q] of inner)quad4(out,'white',xyz(p,y),xyz(q,y),xyz(q,ROOF),xyz(p,ROOF),reveal);
    level(k===1?'window':'white',a,b,c,d,y,k===1?skylight:k===2?grille:side);
    if(k===0){
      const base=[[a+.9,c+.9],[b-.9,c+.9],[b-.9,d-.9],[a+.9,d-.9]].map(p=>xyz(p,y+.12)),top=[(a+b)/2,ROOF-.15,(c+d)/2];
      for(let i=0;i<4;i++)tri(out,'window',base[(i+1)%4],base[i],top,i%2?skylight:galleryGlass[1]);
      for(const p of base)quad4(out,'white',xyz([p[0],p[2]],y),p,base[(base.indexOf(p)+1)%4],[base[(base.indexOf(p)+1)%4][0],y,base[(base.indexOf(p)+1)%4][2]],side);
    }
    if(k===1&&tier>=2)for(let x=a+1.5;x<b-.5;x+=1.5)level('trim',x-.05,x+.05,c,d,y+.05,mullion);
    if(k===2&&tier>=2)for(const x of [a+1.6,b-1.6]){
      const ring=Array.from({length:12},(_,n)=>[x+1.25*Math.cos(n*Math.PI/6),y+.06,.8+1.25*Math.sin(n*Math.PI/6)]);
      for(let n=0;n<12;n++)tri(out,'trim',ring[(n+1)%12],ring[n],[x,y+.06,.8],dark);
    }
  }
}

function supports(out,tier){
  for(const p of columns)for(const [i,a] of p.outline.entries()){
    const b=p.outline[(i+1)%p.outline.length],base=tier===0?FOOT:GROUND+.12;
    if(tier>0)quad4(out,'stone',xyz(a,FOOT),xyz(b,FOOT),xyz(b,base),xyz(a,base),stone);
    quad4(out,'white',xyz(a,base),xyz(b,base),xyz(b,UNDER),xyz(a,UNDER),pier);
  }
}

// Along the glazed forum: the two tall entrances, and the white walls with metal doors on the street side.
const TALL=[[19.8,29.5],null,[62.2,71.9],null], SOLID=[[30.9,44.2],[54.9,99]], DOORS=[32.2,39.4];
function groundForum(out,tier){
  for(const {i,panes,entries} of glazed){
    const F=wallFace(forum[i],forum[(i+1)%forum.length]),tall=TALL[i],solid=i===0?SOLID:[];
    const breakpoints=tier===0?panes.filter((_,j)=>j%2===0||j===panes.length-1):panes;
    const extra=[...(tall??[]),...solid.flat()].filter(u=>u>0&&u<F.length);
    const points=[...breakpoints,...extra,...entries.flatMap(e=>[e.u-e.width*.5,e.u+e.width*.5])].sort((a,b)=>a-b);
    for(let j=0;j<points.length-1;j++){
      const a=points[j],b=points[j+1],center=(a+b)*.5;
      if(b-a<.01)continue;
      const w=entries.find(e=>Math.abs(e.u-center)<e.width*.5),high=tall&&center>tall[0]&&center<tall[1];
      const ceiling=high?SOFFIT:UNDER+.02,depth=w?-.69:0,head=w?(high?3.2:2.95):ceiling;
      const base=GROUND+(w?.075:.15),wallHere=solid.some(([p,q])=>center>p&&center<q);
      const pane=paneColors[(i+j)%paneColors.length];
      if(tier>0)quad4(out,'stone',F.P(a,FOOT,depth),F.P(b,FOOT,depth),F.P(b,base,depth),F.P(a,base,depth),stone);
      const foot=tier>0?base:FOOT;
      quad4(out,w||!wallHere?'window':'white',F.P(a,foot,depth),F.P(b,foot,depth),F.P(b,head,depth),F.P(a,head,depth),w||!wallHere?pane:pier);
      if(w){
        face(out,F,wallHere?'white':'window',a,b,head,ceiling,0,wallHere?pier:paneColors[1]);
        const threshold=GROUND+.077;
        quad4(out,'stone',F.P(a,GROUND+.020,-.007),F.P(b,GROUND+.020,-.007),F.P(b,threshold,-.69),F.P(a,threshold,-.69),paving);
        quad4(out,'trim',F.P(b,head,0),F.P(a,head,0),F.P(a,head,-.69),F.P(b,head,-.69),mullion);
      }
      if(tier>=1&&b-a>.39&&(w||!wallHere)){
        face(out,F,'trim',a,a+.045,base,head,depth+.03,frame);
        face(out,F,'trim',a,b,head-.077,head-.016,depth+.03,frame);
        if(tier>=2)face(out,F,'trim',center-.033,center+.033,base,head,depth+.035,frame);
      }
    }
    if(i===0&&tier>=1)for(const u of DOORS)face(out,F,'trim',u-.6,u+.6,GROUND+.16,GROUND+2.35,.035,metalDoor);
    for(const e of entries){
      const u0=e.u-e.width*.5,u1=e.u+e.width*.5,head=tall&&e.u>tall[0]&&e.u<tall[1]?3.2:2.95;
      quad4(out,'trim',F.P(u0,GROUND+.055,0),F.P(u0,GROUND+.055,-.70),F.P(u0,head,-.70),F.P(u0,head,0),mullion);
      quad4(out,'trim',F.P(u1,GROUND+.055,-.70),F.P(u1,GROUND+.055,0),F.P(u1,head,0),F.P(u1,head,-.70),mullion);
      face(out,F,'trim',e.u-.04,e.u+.04,GROUND+.081,head-.05,-.65,mullion);
      if(tier>=2)for(const [p,q] of [[-.51,-.13],[.13,.51]])
        face(out,F,'trim',e.u+p,e.u+q,GROUND+1.12,GROUND+1.186,-.61,mullion);
    }
  }
}

function build(out,tier){
  supports(out,tier);
  groundForum(out,tier);
  boxes(out,tier);
  if(tier>=2)lettering(out);
  roof(out,tier);
}
// The farthest level draws no surface textures, which darken the other levels; its tints are darker instead.
const FAR={white:.78,stone:.85,trim:.95,roof:.78,window:1};
const muted=out=>Object.fromEntries(['addQuad','addTriangle'].map(name=>[name,(slot,ref,points,normal,uv,color)=>
  out[name](slot,ref,points,normal,uv,color.map((v,k)=>k<3?v*FAR[slot]:v))]));
export const buildSkyline=out=>build(muted(out),0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildMaster=out=>build(out,3);
