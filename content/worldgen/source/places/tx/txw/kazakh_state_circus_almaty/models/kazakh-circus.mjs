/** Original exterior of the Kazakh State Circus arena and attached rear administration wing. */
import {
  fbox,
  facade,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {beam} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {center,entry,drum,wings} from './site-outline.mjs';

export const surfaces={
  plaster:{slot:'wall',graph:'concrete_plain',roughness:.90},
  granite:{slot:'foundation',graph:'stone_granite',roughness:.92},
  trim:{slot:'trim',graph:'concrete_boardformed',roughness:.86},
  sheet:{slot:'roof',graph:'metal_standing_seam',metallic:.13,roughness:.82},
  steel:{slot:'trim',graph:'metal_painted',metallic:.14,roughness:.78},
  glass:{slot:'window',localRef:'palette:#ffffff',metallic:.20,roughness:.44},
};
const pale=rgb('e2e1da');
const light=rgb('d3d2ca');
const plaster=rgb('cbcac2');
const shade=rgb('a9aaa3');
const stone=rgb('8f9088');
const darkStone=rgb('7b7f77');
const brown=rgb('5e473d');
const dark=rgb('3b3f40');
const roofTone=[rgb('e8e6de'),rgb('d9d8d0')];
const roofShade=rgb('8f928e');
const wingRoof=rgb('8a8c89');
const glassTone=[rgb('46555a'),rgb('5b6b6f')];
const rearGlass=rgb('606c6c');
const gray=rgb('91968d');
/** The skyline level has no textures to darken it, so its paint is toned down to match the nearer levels. */
const paint=(tier,color)=>tier===0?color.map(v=>v*.8):color;
const P=([x,z],y)=>[x,y,z];
const planar=([x,,z])=>[x,z];
const depthRef=piece=>piece.base.reduce((sum,p)=>sum+p[1]+.72,0)/piece.base.length;

function cap(out,piece,y,slot,color,reverse=false){
  for(let i=0;i<piece.triangles.length;i+=3){
    const [a,b,c]=piece.triangles.slice(i,i+3).map(index=>P(piece.points[index],y));
    tri(out,slot,a,reverse?b:c,reverse?c:b,color);
  }
}
/** One metre more than the mapped ground needs, down to the lowest foundation of the plan. */
const footing=y=>Math.min(y,Math.max(-5.822,y-1));
function groundWalls(out,piece,wallY,tier){
  const points=tier<=1?piece.outer.map(([x,z])=>piece.base.find(p=>Math.hypot(x-p[0],z-p[2])<.002)??[x,-3.2,z]):piece.base;
  for(const [i,a] of points.entries()){
    const b=points[(i+1)%points.length];
    const yA=Math.min(wallY-.05,footing(a[1])),yB=Math.min(wallY-.05,footing(b[1]));
    quad4(out,'granite',P(planar(a),yA),P(planar(a),wallY),P(planar(b),wallY),P(planar(b),yB),stone);
  }
}
function vertical(out,loop,lo,hi,slot,color){
  for(const [i,a] of loop.entries()){
    const b=loop[(i+1)%loop.length];
    quad4(out,slot,P(a,lo),P(a,hi),P(b,hi),P(b,lo),color);
  }
}
function rectangle(out,slot,F,u0,u1,y0,y1,depth,tone){
  quad4(out,slot,F.P(u0,y0,depth),F.P(u1,y0,depth),F.P(u1,y1,depth),F.P(u0,y1,depth),tone);
}
/** The round hall. Heights are the photograph's proportions over the mapped radius. */
const floor=-.9,balconyFoot=3,balconyTop=5.35,glassTop=12.45,rim=15.45,bays=20;
const ringAt=(r,a,y)=>[center[0]+r*Math.cos(a),y,center[1]+r*Math.sin(a)];
const turned=(out,slot,rows,n,color,options={capTop:false})=>
  lathe(out,slot,center,rows.map(([y,r])=>[y,r,r]),n,color,options);
function arena(out,tier){
  const n=[16,40,60,80][tier],lowest=Math.min(...drum[0].base.map(p=>p[1]))-.7;
  turned(out,'granite',[[lowest,33.3],[floor+.15,33.3],[floor+.15,31.2]],n,stone);
  turned(out,'granite',[[floor+.1,31.3],[balconyFoot+.05,31.3]],n,brown);
  turned(out,'plaster',[[balconyFoot,31.2],[balconyFoot,33],[balconyTop,33.15],[balconyTop,31.8]],n,paint(tier,pale));
  turned(out,'glass',[[balconyTop-.05,31.9],[glassTop+.05,31.9]],n,glassTone[0]);
  turned(out,'plaster',[[glassTop,31.8],[glassTop,33.35],[rim,33.6],[rim,32.6]],n,paint(tier,pale));
  if(tier===0)return;
  turned(out,'trim',[[rim-.05,32.95],[rim+.22,32.95],[rim+.22,31.9]],n,shade);
  // Twenty bays: pillars below the balcony, leaning columns before the glass.
  for(let i=0;i<bays;i++){
    const a=(i+.5)/bays*2*Math.PI;
    beam(out,'plaster',ringAt(32.35,a,floor),ringAt(32.35,a,balconyFoot+.05),.8,.8,light);
    beam(out,'plaster',ringAt(32.3,a,balconyTop-.05),ringAt(32.85,a,glassTop+.05),.72,1,pale);
  }
  const fins=tier===1?[9.3]:[8.6,9.35,10.1];
  for(const y of fins)
    turned(out,'plaster',[[y,32.5],[y,32.95],[y+.17,32.95],[y+.17,32.5]],n,pale);
  if(tier<2)return;
  for(let i=0;i<bays*4;i++){
    if(i%4===2)continue;
    const a=i/bays/4*2*Math.PI;
    beam(out,'steel',ringAt(31.95,a,balconyTop),ringAt(31.95,a,glassTop),.12,.12,gray);
  }
  for(const y of [7.55,11.1])turned(out,'steel',[[y,31.95],[y,32.03],[y+.12,32.03],[y+.12,31.95]],n,gray);
  if(tier<3)return;
  for(let i=0;i<bays;i++){
    const a=i/bays*2*Math.PI;
    for(const o of [-.09,.09])
      beam(out,'steel',ringAt(31.4,a+o,floor+.1),ringAt(31.4,a+o,balconyFoot),.14,.14,gray);
  }
}
/** The entrance block below the balcony, faced with a bright mosaic. */
const mosaic=['c9762f','d9a53b','3f7f78','a8473a','5d8f4a','cf8f52','426a93','b9b04a','8c5a7a','d0c3a0'].map(v=>rgb(v));
function publicEntry(out,tier){
  const F=facade([entry.x+1.2,34.35],[1,0]),half=8.6,top=4.5;
  const lo=Math.min(entry.grade-.6,-2.6);
  fbox(out,'plaster',F,-half,half,lo,top,-4.6,0,light);
  // Steps from the door to the forecourt.
  const n=tier===0?1:4;
  for(let i=0;i<n;i++)
    fbox(out,'granite',F,-half+.6,half-.6,lo,floor-i*.28,i*.42,(i+1)*.42,i%2?stone:darkStone);
  if(tier===0)return;
  const [cols,rows]=[[0,0],[6,2],[11,4],[22,7]][tier];
  const w=(2*half-.3)/cols,h=(top-.3-floor)/rows;
  for(let i=0;i<cols;i++)
    for(let j=0;j<rows;j++)
      rectangle(out,'trim',F,-half+.15+i*w,-half+.15+(i+1)*w,floor+.08+j*h,floor+.08+(j+1)*h,.04,
        mosaic[(i*7+j*3+((i*j)%4))%mosaic.length]);
  for(const x of [-3.4,3.4]){
    fbox(out,'steel',F,x-1.3,x+1.3,floor,floor+2.75,0,.12,rgb('dcdcd6'));
    for(const s of [-.6,.6])rectangle(out,'glass',F,x+s-.5,x+s+.5,floor+.1,floor+2.55,.16,glassTone[1]);
  }
}
function services(out,tier){
  for(const wing of wings){
    if(tier===0&&![1456279297,1456279298,1456279300,1456279302].includes(wing.osm))continue;
    const datum=depthRef(wing);
    const elevated=wing.lower!==null;
    const start=wing.osm===1456279298?7.92:wing.osm===1456279300?14.92:wing.lower??.92;
    const lo=elevated||start>1?datum+start:datum+.91;
    const hi=datum+wing.top;
    if(hi-lo<.12)continue;
    if(!elevated&&start<1)groundWalls(out,wing,lo,tier);
    vertical(out,wing.outer,lo,hi,'plaster',paint(tier,wing.top<4?shade:plaster));
    for(const hole of wing.inner)vertical(out,hole,lo,hi,'plaster',paint(tier,shade));
    cap(out,wing,hi,'sheet',paint(tier,wingRoof));
    if(elevated)cap(out,wing,lo,'plaster',light,true);
    if(tier===0||wing.top<5)continue;
    for(const [i,a] of wing.outer.entries()){
      const b=wing.outer[(i+1)%wing.outer.length],F=wallFace(b,a);
      const width=F.length;
      if(width<6.8)continue;
      for(const y of hi-lo>5?[lo+1.62,hi-2.1]:[hi-2.42]){
        rectangle(out,'glass',F,.54,width-.54,y,Math.min(hi-.26,y+1.15),.037,rearGlass);
        if(tier>=2){
          const n=Math.ceil(width/2.5);
          for(let j=1;j<n;j++){
            const x=j*width/n;
            rectangle(out,'trim',F,x-.081,x+.081,y-.06,Math.min(hi-.22,y+1.22),.054,light);
          }
        }
      }
      if(tier>=2)
        rectangle(out,'trim',F,0,width,hi-.42,hi-.06,.079,pale);
    }
  }
}
/** The roof: a concave tent of white scales, a striped neck and a flared crown. */
const roofLine=[
  [32.2,15.6],[31,16.1],[28,17.35],[24.7,18.7],[21.5,19.8],[18.3,20.9],[15.8,21.9],[13.3,23.1],
  [11,24.25],[9,25.3],[7.6,26.1],[6.45,26.9],
];
function roofY(r){
  const i=Math.max(1,roofLine.findIndex(([q])=>q<=r+1e-9));
  const [a,A]=roofLine[i-1],[b,B]=roofLine[i];
  return A+(B-A)*(a-r)/(a-b);
}
const rowRadius=(j,rows)=>32.2*(6.45/32.2)**(j/rows);
function crown(out,tier){
  const n=[16,40,40,64][tier],rows=[4,9,20,32][tier];
  if(tier<2){
    for(let j=0;j<rows;j++){
      const [r,R]=[rowRadius(j,rows),rowRadius(j+1,rows)];
      if(tier===0){turned(out,'sheet',[[roofY(r),r],[roofY(R),R]],n,paint(tier,roofTone[j%2]));continue;}
      for(let i=0;i<n;i++){
        const a=i/n*2*Math.PI,b=(i+1)/n*2*Math.PI;
        quad4(out,'sheet',ringAt(r,a,roofY(r)),ringAt(R,a,roofY(R)),ringAt(R,b,roofY(R)),ringAt(r,b,roofY(r)),
          roofTone[(i+j)%2]);
      }
    }
  }else{
    // A grey bed; on it the diamond scales, each lifted at its lower tip.
    turned(out,'sheet',Array.from({length:rows/2+1},(_,j)=>{
      const r=rowRadius(2*j,rows);return[roofY(r)-.06,r];}),n,roofShade);
    for(let j=0;j<rows-1;j++)
      for(let i=0;i<n;i++){
        const a=(i+(j%2)/2)/n*2*Math.PI,w=.5/n*2*Math.PI*.94;
        const lift=.0125*rowRadius(j,rows)*(tier===2?1.5:1)+.03;
        const at=(row,angle,up)=>{const r=rowRadius(row,rows);return ringAt(r,angle,roofY(r)+up);};
        const foot=at(j+.06,a,lift),left=at(j+1,a+w,.03),right=at(j+1,a-w,.03),head=at(Math.min(j+1.94,rows),a,.03);
        tri(out,'sheet',foot,right,head,roofTone[0]);
        tri(out,'sheet',foot,head,left,roofTone[1]);
        const bed=at(j+.06,a,-.05);
        tri(out,'sheet',foot,bed,right,roofShade);
        tri(out,'sheet',foot,left,bed,roofShade);
      }
  }
  const m=[9,20,32,48][tier];
  // Neck: dark, with white rings round it.
  turned(out,'steel',[[26.8,6.5],[27.6,5.75],[28.6,5],[30.1,4.35]],m,dark);
  const rings=[0,3,6,7][tier];
  for(let i=0;i<rings;i++){
    const t=(i+.15)/rings,y=26.85+t*3.15,r=6.55-2.2*(1-(1-t)**1.6),h=3.15/rings*.55;
    turned(out,'sheet',[[y,r-.35],[y,r+.05],[y+h,r-.02],[y+h,r-.4]],m,roofTone[0]);
  }
  turned(out,'sheet',[[29.95,4.3],[30.35,4.38],[31.05,4.72],[31.6,5.25],[31.95,5.8],[32.05,5.72],[31.7,4.9]]
    .filter((_,i)=>tier>1||i%2===0||i===5),m,paint(tier,roofTone[0]),{capTop:true});
}
function build(out,tier){
  arena(out,tier);
  publicEntry(out,tier);
  services(out,tier);
  crown(out,tier);
}
export function buildSkyline(out){build(out,0);}
export function buildDistrict(out){build(out,1);}
export function buildStreet(out){build(out,2);}
export function buildMaster(out){build(out,3);}
