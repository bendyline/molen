/**
 * The 1964 Indoor Stadium of the National Sports Complex: four concrete umbrellas with gold edges
 * and a gilt spire each over a hall with upright fins, raked concrete frames with outside stairs
 * along the raised deck on the north and south sides, a broad stair and two ramps to the west, and
 * on the east side the main grandstand of the outdoor stadium, which rises under the same roofs.
 *
 * Y = 0 is the level plaza; +Z is west, -Z the outdoor stadium. `site-outline.mjs` keeps the plan.
 */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { platformHeight } from './site-outline.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.91 },
  wall: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.92 },
  precast: { slot: 'trim', graph: 'concrete_plain', roughness: 0.87 },
  apron: { slot: 'trim', graph: 'stone_limestone', roughness: 0.94 },
  footing: { slot: 'foundation', graph: 'stone_granite', roughness: 0.91 },
  metal: { slot: 'trim', graph: 'metal_stainless', metallic: 0.32, roughness: 0.57 },
  eave: { slot: 'trim', graph: 'metal_painted', metallic: 0.08, roughness: 0.7 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.19, roughness: 0.48 },
};
const roof = rgb('cfcdc6');
const warmerRoof = rgb('d6d3ca');
const bone = rgb('bdb6a7');
const chalk = rgb('c7bfad');
const warm = rgb('9c9486');
const concrete = rgb('a49b8b');
const dark = rgb('726c63');
const footing = rgb('756e62');
const shadow = rgb('5d6158');
const gold = rgb('c4a355');
const paleGold = rgb('dccb94');
const spireGold = rgb('cfae5c');
const navy = rgb('2c3f5c');
const teal = rgb('3c8b7c');
const ochre = rgb('c79f55');
const blue = rgb('2f6ca3');
const tiles = rgb('b28d77');
const pebbles = rgb('6b655c');
const greyMetal = rgb('909593');
const windowGrey = rgb('526368');
const greyBlue = rgb('6d7a79');

const q=([x,z],y)=>[x,y,z];
const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
const roofEave=20.3;
const umbrellaCentre=20.32;
const FOUND=-5;
// Blue seats on both sides of a pale middle block, as in 2022.
const seatDark=rgb('2f5d92'),seatLight=rgb('3f78b4'),paleDark=rgb('aaa69c'),paleLight=rgb('c8c4b9'),white=rgb('d9d6cc');
/** The east ends of the deck and of its wall lie inside the grandstand. */
const deckPlan=[[-46.55,-38],[46.55,-38],[46.55,36.8],[41.4,42.4],[37.3,42.4],[37.3,35.6],[31.1,35.6],[31.1,42.4],[17.8,42.4],[17.8,35.4],[-17.8,35.4],[-17.8,42.4],[-31.1,42.4],[-31.1,35.6],[-37.3,35.6],[-37.3,42.4],[-41.4,42.4],[-46.55,36.8]];
const corePlan=[[-42.65,-30],[42.65,-30],[42.65,30.3],[37.8,34.52],[-37.8,34.52],[-42.65,30.3]];
/** Grandstand in section: foot and head of the seats, and its half width. */
const stand={z0:-50.6,y0:3.55,z1:-24,y1:18.5,x:48.8};
/** Head of the raked frames on the north and south sides: distance from the middle, height. */
const APEX=[37.0,11.0];
const seatAt=(z)=>stand.y0+(stand.y1-stand.y0)*((z-stand.z0)/(stand.z1-stand.z0));

function walls(out,slot,lower,upper,tone) {
  for(let i=0;i<lower.length;i++){
    const j=(i+1)%lower.length;
    quad4(out,slot,lower[i],upper[i],upper[j],lower[j],tone);
  }
}

function publicPlatform(out,tier){
  walls(out,'footing',corePlan.map(p=>q(p,FOUND)),corePlan.map(p=>q(p,.9)),footing);
  walls(out,'wall',corePlan.map(p=>q(p,.9)),corePlan.map(p=>q(p,platformHeight-.27)),warm);
  const index=earcut(deckPlan.flat());
  for(let i=0;i<index.length;i+=3){
    const [a,b,c]=[0,1,2].map(k=>deckPlan[index[i+k]]);
    const up=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<0;
    const [d,e]=up?[b,c]:[c,b];
    tri(out,'apron',q(a,platformHeight),q(d,platformHeight),q(e,platformHeight),tiles);
    tri(out,'wall',q(a,platformHeight-.37),q(e,platformHeight-.37),q(d,platformHeight-.37),dark);
  }
  walls(out,'precast',deckPlan.map(p=>q(p,platformHeight-.37)),deckPlan.map(p=>q(p,platformHeight)),bone);
  if(tier===0)return;
  const outer=corePlan.map(p=>q(p,platformHeight-.45));
  for(let i=1;i<outer.length;i++)beam(out,'precast',outer[i],outer[(i+1)%outer.length],.34,.32,bone);
}

function stairAndRamps(out,tier){
  const x=17.8,z0=35.4,z1=50.6,steps=tier===0?5:tier===1?10:tier===2?17:34;
  for(let i=0;i<steps;i++){
    const a=z0+(z1-z0)*i/steps,b=z0+(z1-z0)*(i+1)/steps;
    const back=platformHeight*(1-i/steps),y=platformHeight*(1-(i+1)/steps);
    quad4(out,'apron',[-x,y,b],[x,y,b],[x,y,a],[-x,y,a],chalk);
    quad4(out,'precast',[-x,y,a],[x,y,a],[x,back,a],[-x,back,a],concrete);
    if(y>0)for(const s of [-1,1]){
      const p=[[s*x,FOUND,a],[s*x,FOUND,b],[s*x,y,b],[s*x,y,a]];
      quad4(out,'footing',...(s>0?p.reverse():p),dark);
    }
  }
  quad4(out,'footing',[-x,FOUND,z1],[x,FOUND,z1],[x,0,z1],[-x,0,z1],dark);
  quad4(out,'footing',[-x,FOUND,z0],[x,FOUND,z0],[x,FOUND,z1],[-x,FOUND,z1],dark);
  for(const [left,right] of [[-37.3,-31.1],[31.1,37.3]]){
    const near=35.6,far=50.6;
    quad4(out,'apron',[left,0,far],[right,0,far],[right,platformHeight,near],[left,platformHeight,near],concrete);
    for(const [x,s] of [[left,-1],[right,1]]){
      const p=[[x,FOUND,near],[x,FOUND,far],[x,0,far],[x,platformHeight,near]];
      quad4(out,'footing',...(s>0?p.reverse():p),dark);
      if(tier<2)continue;
      const u=x-s*.12,n=tier===2?4:8;
      beam(out,'metal',[u,platformHeight+.9,near],[u,.9,far],.082,.09,greyMetal);
      for(let i=0;i<=n;i++){
        const z=near+(far-near)*i/n,y=platformHeight*(1-i/n);
        box(out,'metal',[u-.04,Math.max(-.2,y-.1),z-.05],[u+.04,y+.9,z+.05],greyMetal);
      }
    }
    quad4(out,'footing',[left,FOUND,far],[right,FOUND,far],[right,0,far],[left,0,far],dark);
  }
}

/** The outdoor stadium's main stand: rows of concrete seats on open ends, six cuts, press box. */
function grandstand(out,tier){
  const {z0,y0,z1,y1,x}=stand;
  const doors=[-42,-27.5,-11.5,11.5,27.5,42],half=1.75,low=5.1,high=8.05;
  const zAt=(y)=>z0+(z1-z0)*((y-y0)/(y1-y0));
  const rows=tier===0?1:tier===1?6:tier===2?18:36;
  const strip=(from,to,za,zb,ya,yb)=>{
    for(const [u,v,low,flat] of [[-x,-16.5,seatDark,seatLight],[-16.5,16.5,paleDark,paleLight],[16.5,x,seatDark,seatLight]]){
      const a=Math.max(from,u),b=Math.min(to,v);
      if(b-a<.01)continue;
      if(tier<2){quad4(out,'wall',[b,ya,za],[a,ya,za],[a,yb,zb],[b,yb,zb],flat);continue;}
      quad4(out,'wall',[b,ya,za],[a,ya,za],[a,yb,za],[b,yb,za],low);
      quad4(out,'wall',[b,yb,za],[a,yb,za],[a,yb,zb],[b,yb,zb],flat);
    }
  };
  const inner=36,ledge=15.7;
  for(let i=0;i<rows;i++){
    const za=z0+(z1-z0)*i/rows,zb=z0+(z1-z0)*(i+1)/rows,ya=seatAt(za),yb=seatAt(zb);
    if(tier>=2&&yb>low&&ya<high-.4){
      let from=-x;
      for(const c of doors){strip(from,c-half,za,zb,ya,yb);from=c+half;}
      strip(from,x,za,zb,ya,yb);
    }else if(tier&&ya>ledge-.3){strip(-x,-inner,za,zb,ya,yb);strip(inner,x,za,zb,ya,yb);}
    else strip(-x,x,za,zb,ya,yb);
  }
  if(tier>=2)for(const c of doors){
    const f=zAt(low)-.1,g=zAt(high)+.6,rise=.95;
    // Raked white parapets on both sides of an open cut; the gate stands under the wall at its head.
    for(const s of [-1,1]){
      const at=(d,y,z)=>[c+s*(half+d),y,z],fy=low+rise,gy=seatAt(g)+rise,t=.3;
      const face=(pts)=>quad4(out,'precast',...(s>0?pts:pts.slice().reverse()),white);
      face([at(t,low-.5,g),at(t,low-.5,f),at(t,fy,f),at(t,gy,g)]);
      face([at(0,low-.5,f),at(0,low-.5,g),at(0,gy,g),at(0,fy,f)]);
      face([at(t,fy,f),at(0,fy,f),at(0,gy,g),at(t,gy,g)]);
      face([at(t,low-.5,f),at(0,low-.5,f),at(0,fy,f),at(t,fy,f)]);
      face([at(0,low-.5,g),at(t,low-.5,g),at(t,gy,g),at(0,gy,g)]);
    }
    box(out,'precast',[c-half,high-.55,g-.95],[c+half,seatAt(g)+rise,g],white);
    quad4(out,'glazing',[c+half,low-.5,g-.5],[c-half,low-.5,g-.5],[c-half,high-.55,g-.5],[c+half,high-.55,g-.5],shadow);
    for(let i=0;i<=4;i++){const u=c-half+.06+i*(2*half-.12)/4;box(out,'eave',[u-.06,low,g-.66],[u+.06,high-.55,g-.56],blue);}
    for(const y of [low+.1,6.3])box(out,'eave',[c-half,y-.06,g-.68],[c+half,y+.06,g-.56],blue);
    quad4(out,'apron',[c-half,low-.05,g-.5],[c+half,low-.05,g-.5],[c+half,low-.05,f],[c-half,low-.05,f],concrete);
  }else if(tier===1)for(const c of doors)box(out,'precast',[c-half,low,zAt(low)-.1],[c+half,high,zAt(high)-.3],white);
  // Fascia, soffit and the ground floor set back under the seats.
  quad4(out,'precast',[x,y0-.75,z0-.15],[-x,y0-.75,z0-.15],[-x,y0+.05,z0-.15],[x,y0+.05,z0-.15],bone);
  quad4(out,'precast',[x,y0+.05,z0-.15],[-x,y0+.05,z0-.15],[-x,y0,z0],[x,y0,z0],bone);
  const under=(z)=>seatAt(z)-.75,m=46.2;
  quad4(out,'wall',[-x,under(-45.6),-45.6],[-x,y0-.75,z0-.15],[x,y0-.75,z0-.15],[x,under(-45.6),-45.6],dark);
  quad4(out,'glazing',[m,0,-45.6],[-m,0,-45.6],[-m,under(-45.6),-45.6],[m,under(-45.6),-45.6],shadow);
  quad4(out,'footing',[m,FOUND,-45.6],[-m,FOUND,-45.6],[-m,0,-45.6],[m,0,-45.6],footing);
  if(tier>=1)for(let i=0;i<=10;i++){
    const u=-46.5+9.3*i;
    box(out,'wall',[u-.3,FOUND,-49.6],[u+.3,y0-.7,-49],warm);
  }
  // The ends are open: a raked beam with a rail, and two floors set back below it.
  for(const s of [-1,1]){
    const back=z1-.4;
    const p=(d,y,z)=>[s*d,y,z];
    const face=(slot,pts,color)=>quad4(out,slot,...(s>0?pts:pts.slice().reverse()),color);
    face('wall',[p(x,y0-.75,z0-.15),p(x,y0+.05,z0-.15),p(x,seatAt(back)+.05,back),p(x,under(back),back)],warm);
    face('wall',[p(m,under(-45.6),-45.6),p(x,under(-45.6),-45.6),p(x,under(back),back),p(m,under(back),back)],dark);
    face('wall',[p(m,FOUND,back),p(m,FOUND,-45.6),p(m,under(-45.6),-45.6),p(m,under(back),back)],warm);
    if(!tier)continue;
    const slab=(y,Y,za)=>box(out,'precast',[Math.min(s*m,s*(x-.3)),y,za],[Math.max(s*m,s*(x-.3)),Y,back],bone);
    slab(2.75,3.15,-44.4);
    slab(platformHeight-.35,platformHeight,-39.6);
    const patch=(slot,za,zb,y,Y,d,color)=>face(slot,[p(m+d,y,zb),p(m+d,y,za),p(m+d,Y,za),p(m+d,Y,zb)],color);
    patch('precast',-43.6,back,3.15,5.4,.05,chalk);
    patch('glazing',-37.6,back-.6,5.85,8.3,.05,shadow);
    patch('glazing',-31.4,back-.6,8.7,11.7,.05,shadow);
    patch('precast',-44.6,back,0,2.7,.05,white);
    if(tier<2)continue;
    for(let i=0;i<5;i++){
      const z=-42.6+i*3.7;
      patch('glazing',z,z+2.4,.1,2.35,.09,shadow);
      patch('glazing',z+.1,z+2.3,3.7,5.0,.09,windowGrey);
      for(const u of [z,z+1.15,z+2.3])patch('eave',u,u+.12,3.6,5.1,.13,blue);
    }
    patch('eave',-43.4,back-.4,3.95,4.05,.17,blue);
    for(const z of [-37.7,-32.6,-27.6])box(out,'precast',[Math.min(s*m,s*(m+.35)),platformHeight,z-.2],[Math.max(s*m,s*(m+.35)),under(z),z+.2],white);
    const c=tier===3?12:6;
    for(let i=0;i<c;i++){
      const z=-39.3+14.4*i/c,w=14.4/c*.74;
      for(const f of [face,(slot,pts,color)=>face(slot,pts.slice().reverse(),color)])
        f('eave',[p(x-.35,platformHeight+.15,z+w),p(x-.35,platformHeight+.15,z),p(x-.35,platformHeight+.8,z),p(x-.35,platformHeight+.8,z+w)],ochre);
    }
    // Rail on the raked beam.
    const h=(z)=>seatAt(z)+.05,k=tier===3?20:10;
    beam(out,'eave',p(x-.12,h(z0)+1,z0),p(x-.12,h(back-2.6)+1,back-2.6),.09,.09,teal);
    for(let i=0;i<k;i++){
      const za=z0+.3+(back-3-z0)*i/k,zb=za+(back-3-z0)/k*.62;
      for(const f of [face,(slot,pts,color)=>face(slot,pts.slice().reverse(),color)])
        f('eave',[p(x-.12,h(za)+.15,zb),p(x-.12,h(za)+.15,za),p(x-.12,h(za)+.85,za),p(x-.12,h(za)+.85,zb)],ochre);
    }
  }
  if(tier>=2){
    beam(out,'eave',[-x,y0+.95,z0+.1],[x,y0+.95,z0+.1],.1,.12,teal);
    for(const u of [-21,21])beam(out,'eave',[u,seatAt(z0)+1,z0+.1],[u,seatAt(-36)+1,-36],.12,.12,teal);
  }
  // Back wall with splayed ends, and a block on the head of the stand at each end.
  for(const s of [-1,1]){
    const front=z1-.4,ring=[[inner,FOUND],[53.1,FOUND],[48.4,20.9],[41.6,20.9],[41.6,19.4],[inner,19.4]];
    for(const [z,on] of [[front,s<0],[z1,s>0]]){
      const v=(i)=>[s*ring[i][0],ring[i][1],z];
      for(const [i,j,k] of [[0,1,4],[1,2,4],[2,3,4],[0,4,5]])tri(out,'wall',...(on?[v(i),v(j),v(k)]:[v(i),v(k),v(j)]),warm);
    }
    for(let i=0;i<ring.length;i++){
      const [a,ya]=ring[i],[b,yb]=ring[(i+1)%ring.length];
      const q4=[[s*a,ya,z1],[s*a,ya,front],[s*b,yb,front],[s*b,yb,z1]];
      quad4(out,'wall',...(s>0?q4:q4.reverse()),warm);
    }
    if(tier)box(out,'wall',[Math.min(s*41.6,s*48.4),17.2,-27.2],[Math.max(s*41.6,s*48.4),20.9,front],warm);
  }
  // The commentators' box on a raked arm over the south end of the seats.
  if(tier){
    const c=42.2,za=-39.6,zb=-34.8;
    beam(out,'wall',[c,14.4,-30.4],[c,16.3,-36.6],1.3,.9,warm);
    box(out,'wall',[c-2.8,16.1,za],[c+2.8,16.6,zb],warm);
    box(out,'glazing',[c-2.6,16.6,za+.2],[c+2.6,18.6,zb-.2],teal);
    box(out,'wall',[c-2.8,18.6,za],[c+2.8,19.05,zb],bone);
    if(tier>1)for(const u of [-2.65,-1.3,0,1.3,2.65])for(const z of [za+.12,zb-.12])box(out,'wall',[c+u-.1,16.6,z-.08],[c+u+.1,18.6,z+.08],bone);
  }
  box(out,'wall',[-inner,FOUND,z1-.4],[inner,17.7,z1],warm);
  if(tier)quad4(out,'glazing',[inner,ledge,-28.4],[-inner,ledge,-28.4],[-inner,18,-28.4],[inner,18,-28.4],shadow);
  if(tier)for(const s of [-1,1])box(out,'wall',[s*inner-.2,ledge-1.2,-29.3],[s*inner+.2,y1+.9,z1],warm);
  // Press box and the light seats of honor below it.
  const w=24.5,f=-33.4;
  quad4(out,'glazing',[w,13.1,f],[-w,13.1,f],[-w,15.6,f],[w,15.6,f],rgb('c9c3ae'));
  for(const s of [-1,1]){
    const p=[[s*w,12.6,f],[s*w,12.6,-27],[s*w,15.6,-27],[s*w,15.6,f]];
    quad4(out,'wall',...(s>0?p.reverse():p),bone);
  }
  quad4(out,'roof',[-w,15.6,f],[-w,15.6,-28],[w,15.6,-28],[w,15.6,f],dark);
  if(tier){
    const n=tier===1?8:20;
    for(let i=0;i<=n;i++){const u=-w+2*w*i/n;quad4(out,'precast',[u+.15,13.1,f-.08],[u-.15,13.1,f-.08],[u-.15,15.6,f-.08],[u+.15,15.6,f-.08],blue);}
    box(out,'precast',[-w,15.35,f-.3],[w,15.7,f],white);
    box(out,'precast',[-w,12.75,f-.3],[w,13.2,f],white);
    for(let j=0;j<3;j++){
      const za=zAt(8.7)+j*1.9;
      for(const [u,v] of tier===1?[[-12.7,12.7]]:[[-12.7,-9.2],[-8.9,-1.9],[1.9,8.9],[9.2,12.7]])
        box(out,'precast',[u,seatAt(za)-.1,za],[v,seatAt(za)+1.35,za+1.5],white);
    }
    for(const s of [-1,1]){
      // Two flights from the seats down to the track.
      if(tier>1)beam(out,'precast',[0,3.3,-50.95],[s*5.6,.1,-50.95],.5,.3,white);
    }
  }
}

function fromFace(face,u,y,depth=0){
  const [a,b]=face;
  const v=mix(a,b,u),dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz);
  return [v[0]+dz/n*depth,y,v[1]-dx/n*depth];
}

const faces=[
  [[34.4,-24],[34.4,34.4]],
  [[34.4,34.4],[-34.4,34.4]],
  [[-34.4,34.4],[-34.4,-24]],
];

function facade(out,tier){
  for(let s=0;s<faces.length;s++){
    const face=faces[s],p=(t,y,d=0)=>fromFace(face,t,y,d);
    const top=17.25,low=s===1?8.14:APEX[1]+.3;
    quad4(out,'glazing',p(0,low,-1.23),p(0,top,-1.23),p(1,top,-1.23),p(1,low,-1.23),shadow);
    for(const y of s===1?[7.66,16.51,17.56]:[low,16.51,17.56])
      beam(out,'precast',p(0,y,.12),p(1,y,.12),.61,.81,bone);
    const units=Math.round((tier===0?11:tier===1?24:tier===2?37:52)*Math.hypot(face[1][0]-face[0][0],face[1][1]-face[0][1])/68.8);
    for(let i=0;i<units;i++){
      const start=i/units,end=(i+1)/units,mid=(i+.47)/units;
      // The farthest level has few fins; darker tones stand for the shade between them.
      const shade=(color)=>tier?color:color.map((v)=>v*.66);
      const tone=shade(i%3===0?chalk:bone);
      const open=1;
      quad4(out,'wall',p(start,low,-.36),p(start,top,-.36),p(mid,top,open),p(mid,low,open),tone);
      quad4(out,'precast',p(mid,low,open),p(mid,top,open),p(end-.31/units,top,-.42),p(end-.31/units,low,-.42),shade(concrete));
      if(tier>=2 && (i%2===0||tier===3)) {
        const f=(i+.25)/units;
        beam(out,'metal',p(f,low,.19),p(f,top,.19),.095,.09,greyMetal);
      }
    }
  }
  for(const side of [-1,1]){
    const x=side*34.28,z=34.28;
    box(out,'eave',[x-1.2,8.16,z-1.18],[x+1.2,17.51,z+1.18],greyMetal);
    if(tier>=1)for(let i=0;i<6;i++){
      const y=8.64+i*1.46;
      beam(out,'eave',[x-1.15,y,z+1.18],[x+1.15,y,z+1.18],.11,.18,greyMetal);
    }
  }
  const e=34.51;
  for(const baseX of [-27.7,-8.8,8.8,27.7]){
    box(out,'glazing',[baseX-5.2,platformHeight,e],[baseX+5.2,7.75,e+.11],windowGrey);
    if(tier>=1)for(let j=-3;j<=3;j++) {
      const x=baseX+j*1.58;
      box(out,'metal',[x-.045,platformHeight,e+.09],[x+.045,7.84,e+.18],greyMetal);
    }
  }
}

/**
 * North and south sides: the seats of the hall lean out over the deck on raked frames. An outer leg
 * runs down from the head of every frame to the edge of the deck; every second one carries a stair.
 */
function flank(out,side,tier){
  const from=-23.4,to=33.4,[ax,ay]=APEX,ix=33.12,iy=8.05,fx=45.7,fy=platformHeight-.25;
  const p=(x,y,z)=>[side*x,y,z];
  const face=(slot,pts,color,on=true)=>quad4(out,slot,...((side>0)===on?pts:pts.slice().reverse()),color);
  const deck=platformHeight;
  // Inner wall, leaning soffit, edge and landing.
  face('wall',[p(ix,deck,to),p(ix,deck,from),p(ix,iy,from),p(ix,iy,to)],warm);
  face('wall',[p(ix,iy,to),p(ix,iy,from),p(ax,ay-.7,from),p(ax,ay-.7,to)],dark);
  face('precast',[p(ax,ay-.7,to),p(ax,ay-.7,from),p(ax,ay,from),p(ax,ay,to)],bone);
  face('precast',[p(ax,ay,to),p(ax,ay,from),p(ix,ay,from),p(ix,ay,to)],bone);
  for(const [z,on] of [[to,true],[from,false]])face('wall',[p(ax,ay-.7,z),p(ax,ay,z),p(ix,ay,z),p(ix,iy,z)],warm,on);
  face('wall',[p(ix,iy,to),p(ix,iy,from),p(ix,ay,from),p(ix,ay,to)],dark,false);
  if(!tier)return;
  const n=8,step=(to-from-1.6)/(n-1);
  const slope=(fy-ay)/(fx-ax);
  for(let i=0;i<n;i++){
    const z=from+.8+i*step;
    beam(out,'wall',p(ax-.4,ay-.45,z),p(fx,fy,z),1.0,.85,warm);
    box(out,'wall',[Math.min(side*(fx-1.3),side*(fx+.15)),FOUND,z-.5],[Math.max(side*(fx-1.3),side*(fx+.15)),deck-.37,z+.5],warm);
    if(tier<2||i%2)continue;
    // Stair on the leg: treads, then rails with ochre panels.
    const m=tier===3?19:9;
    for(let k=0;k<m;k++){
      const x=ax+.5+(fx-ax-.9)*(k+.5)/m,y=ay+slope*(x-ax)+.42;
      box(out,'precast',[side*x-.24,y,z-.9],[side*x+.24,y+.1,z+.9],chalk);
    }
    for(const w of [-.95,.95]){
      const y=(x)=>ay+slope*(x-ax)+.5;
      beam(out,'eave',p(ax+.3,y(ax+.3)+.98,z+w),p(fx-.3,y(fx-.3)+.98,z+w),.09,.09,blue);
      const c=tier===3?8:4;
      for(let k=0;k<c;k++){
        const x0=ax+.7+(fx-ax-1.4)*k/c,x1=x0+(fx-ax-1.4)/c*.66;
        for(const on of [true,false])face('eave',[p(x0,y(x0)+.22,z+w),p(x1,y(x1)+.22,z+w),p(x1,y(x1)+.84,z+w),p(x0,y(x0)+.84,z+w)],ochre,on);
      }
    }
  }
  if(tier<2)return;
  // Ribs under the seats, doors, open wells in the deck behind a rail.
  const ribs=tier===3?24:12;
  for(let i=0;i<ribs;i++){
    const z=from+.6+(to-from-1.2)*i/(ribs-1);
    beam(out,'wall',p(ix+.1,iy-.12,z),p(ax-.1,ay-.82,z),.3,.42,warm);
  }
  for(let i=0;i<n-1;i++){
    const z=from+.8+(i+.5)*step;
    face('eave',[p(ix+.05,deck,z+1.1),p(ix+.05,deck,z-1.1),p(ix+.05,deck+2.05,z-1.1),p(ix+.05,deck+2.05,z+1.1)],blue);
    face('apron',[p(39.3,deck+.04,z+2.7),p(39.3,deck+.04,z-2.7),p(34.6,deck+.04,z-2.7),p(34.6,deck+.04,z+2.7)],white);
    face('apron',[p(39.0,deck+.08,z+2.45),p(39.0,deck+.08,z-2.45),p(34.9,deck+.08,z-2.45),p(34.9,deck+.08,z+2.45)],pebbles);
  }
  const x=39.7,L=to-from-2,c=tier===3?36:18;
  beam(out,'eave',p(x,deck+1.02,from+1),p(x,deck+1.02,to-1),.09,.09,blue);
  beam(out,'eave',p(x,deck+.14,from+1),p(x,deck+.14,to-1),.07,.07,blue);
  for(let k=0;k<c;k++){
    const z0=from+1+L*k/c,z1=z0+L/c*.72;
    for(const on of [true,false])face('eave',[p(x,deck+.24,z1),p(x,deck+.24,z0),p(x,deck+.9,z0),p(x,deck+.9,z1)],ochre,on);
  }
  box(out,'precast',[Math.min(side*46.1,side*46.5),deck,from],[Math.max(side*46.1,side*46.5),deck+.75,to],white);
}

/** Gilt spire on the middle of each umbrella: a tall square shaft with navy facets, rings, a needle. */
function spire(out,x,z,tier){
  const levels=[[19.0,1.15],[21.6,1.1],[21.75,.88],[29.9,.38]];
  const turn=(rows,n,c,start)=>{
    const ring=([y,w])=>Array.from({length:n},(_,i)=>{const a=start+i*2*Math.PI/n,k=w/Math.cos(Math.PI/n);return [x+k*Math.cos(a),y,z+k*Math.sin(a)];});
    for(let j=1;j<rows.length;j++){
      const a=ring(rows[j-1]),b=ring(rows[j]);
      for(let i=0;i<n;i++){
        const k=(i+1)%n;
        if(rows[j][1]<.001)tri(out,'eave',a[k],a[i],b[i],c);
        else quad4(out,'eave',a[k],a[i],b[i],b[k],c);
      }
    }
  };
  if(tier===0){turn([[20,.85],[30.2,.42],[35.2,0]],4,spireGold,Math.PI/4);return;}
  turn(levels,4,spireGold,Math.PI/4);
  const tip=[[29.9,.56],[30.35,.56],[30.45,.36],[31.1,.34],[31.2,.5],[31.55,.5],[31.65,.27],[32.2,.25],[32.3,.34],[32.5,.34],[32.6,.17],[35.2,0]];
  turn(tier===1?[[29.9,.5],[31.6,.4],[35.2,0]]:tip,tier===3?8:4,spireGold,Math.PI/4);
  if(tier<2)return;
  for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
    const d=1.0,e=.76,u=[dz,-dx];
    const at=(w,y,k)=>[x+dx*k+u[0]*w,y,z+dz*k+u[1]*w];
    tri(out,'glazing',at(.62,21.8,d-.06),at(0,25.2,e),at(-.62,21.8,d-.06),navy);
    tri(out,'glazing',at(-.62,21.8,d-.06),at(0,25.2,e),at(.62,21.8,d-.06),navy);
  }
}

function umbrella(out,x,z,tier,index){
  const h=17;
  const ring=[[-h,-h],[0,-h],[h,-h],[h,0],[h,h],[0,h],[-h,h],[-h,0]].map(([a,b],i)=>[x+a,roofEave+(i%2===0?.23:-.18),z+b]);
  const center=[x,19.05,z];
  const bottom=ring.map(([X,y,Z])=>[X,y-1.2,Z]);
  const inner=[x,17.4,z];
  for(let i=0;i<ring.length;i++){
    const j=(i+1)%ring.length;
    tri(out,'roof',center,ring[j],ring[i],index%2?warmerRoof:roof);
    tri(out,'wall',inner,bottom[i],bottom[j],dark);
    quad4(out,'eave',bottom[i],ring[i],ring[j],bottom[j],gold);
    if(tier>=2){
      const a=[ring[i][0],ring[i][1]-.15,ring[i][2]];
      const b=[ring[j][0],ring[j][1]-.15,ring[j][2]];
      beam(out,'eave',a,b,.16,.16,paleGold);
    }
  }
  box(out,'wall',[x-1,5.78,z-1],[x+1,18.7,z+1],warm);
  spire(out,x,z,tier);
  if(tier<2)return;
  const lines=tier===2?5:8;
  for(let i=1;i<lines;i++) {
    const t=i/lines;
    const a=x-h+2*h*t,b=z-h+2*h*t;
    const y=19.7-Math.sin(t*Math.PI)*1.19;
    beam(out,'wall',[a,y,z-h+.61],[a,y,z+h-.61],tier===2?.21:.32,.31,dark);
    beam(out,'wall',[x-h+.61,y,b],[x+h-.61,y,b],tier===2?.21:.32,.31,dark);
  }
}

function lantern(out,tier){
  for(const axis of [0,1]){
    const map=(u,y,d)=>axis===0?[u,y,d]:[d,y,u];
    const top=22.9,base=19.1,half=3.18,ext=37.0;
    for(const sign of [-1,1]){
      const a=map(-ext,base,sign*half),b=map(ext,base,sign*half),c=map(ext,top,sign*.34),d=map(-ext,top,sign*.34);
      tri(out,'glazing',a,b,c,greyBlue);
      tri(out,'glazing',a,c,d,greyBlue);
      tri(out,'glazing',a,c,b,greyBlue);
      tri(out,'glazing',a,d,c,greyBlue);
      if(tier>=1){
        beam(out,'metal',map(-ext,base,sign*half),map(ext,base,sign*half),.23,.26,greyMetal);
        const every=tier===1?9.2:tier===2?5.9:3.9;
        for(let u=-ext+.2;u<ext;u+=every)
          beam(out,'metal',map(u,base,sign*half),map(u,top,sign*.33),.12,.13,greyMetal);
      }
    }
    beam(out,'metal',map(-ext,top,0),map(ext,top,0),.33,.22,greyMetal);
    for(const sign of [-1,1]){
      const stop=sign*ext;
      // Crest: two pale petals that meet in a point below the roof edge, a darker one behind them.
      const two=(slot,pts,color)=>{
        for(let i=2;i<pts.length;i++){tri(out,slot,pts[0],pts[i-1],pts[i],color);tri(out,slot,pts[0],pts[i],pts[i-1],color);}
      };
      two('eave',[map(stop+sign*.3,18.9,0),map(stop+sign*.3,22.5,-1.35),map(stop+sign*.3,23.6,0),map(stop+sign*.3,22.5,1.35)],gold);
      for(const w of [-1,1])
        two('eave',[map(stop+sign*.95,18.9,0),map(stop+sign*.45,19.7,w*2.6),map(stop+sign*.4,23.3,w*1.55)],paleGold);
      if(tier>=2)for(let j=0;j<5;j++){
        const y=20.6+j*.55,d=.62-.1*Math.abs(j-1.5);
        beam(out,'eave',map(stop+sign*.36,y,-d),map(stop+sign*.36,y,d),.1,.16,ochre);
      }
    }
  }
}

function build(out,tier){
  publicPlatform(out,tier);
  grandstand(out,tier);
  stairAndRamps(out,tier);
  facade(out,tier);
  for(const side of [-1,1])flank(out,side,tier);
  let index=0;
  for(const x of [-umbrellaCentre,umbrellaCentre])
    for(const z of [-umbrellaCentre,umbrellaCentre])
      umbrella(out,x,z,tier,index++);
  lantern(out,tier);
}
export const buildSkyline = layered(outward(function buildSkyline(out){build(out,0);}, { ground: ['apron'], grade: -5, maxTriangles: 1000 }));
export const buildDistrict = layered(outward(function buildDistrict(out){build(out,1);}, { ground: ['apron'], grade: -5, maxTriangles: 4000 }));
export const buildStreet = layered(outward(function buildStreet(out){build(out,2);}, { ground: ['apron'], grade: -5, maxTriangles: 16000 }));
export const buildMaster = layered(outward(function buildMaster(out){build(out,3);}, { ground: ['apron'], grade: -5 }));
