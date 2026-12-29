// Makauwahi Cave. Local metres, +X east and +Z south before heading.
import { rgb, tri, quad4, abox, fbox, facade, lathe, gableRoof, extrude } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "makauwahi_cave",
  "title": "Makauwahi Cave",
  "anchor": [
    -159.41876766,
    21.88842576
  ],
  "heading": -23,
  "description": "A low tawny limestone wall surrounds a grassy, open collapse with an overhanging edge on one side and palms within the hollow. An open surface pit, with no modelled deep chamber.",
  "estimates": [
    "Rim irregularities, depth of visible daylight, orientation and unsurveyed dimensions estimated from the available view. Shadow closes the model below the opening. No underground geometry is inferred."
  ],
  "sources": [
    {
      "date": "2026-12-28",
      "creator": "Qualla contributors and Wikipedia contributors",
      "url": "https://qualla.com/makauwahi-cave/",
      "license": "CC BY-SA 4.0",
      "facts": "Makauwahi Cave story identification and geographic context."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:Makauwahi_Cave_crop.jpg",
      "creator": "Anthony Crider",
      "license": "CC BY 2.0",
      "facts": "A low tawny limestone wall surrounds a grassy, open collapse with an overhanging edge on one side and palms within the hollow."
    },
    {
      "date": "2026-12-28",
      "url": "https://www.openstreetmap.org/node/2388034506",
      "creator": "© OpenStreetMap contributors",
      "license": "ODbL 1.0 (https://www.openstreetmap.org/copyright)",
      "facts": "Mapped Makauwahi Cave point for local placement. Qualla world.pmtiles, Protomaps extract of 2026-10-21."
    },
    {
      "date": "2026-12-28",
      "url": "https://www.openstreetmap.org/way/658354313",
      "creator": "© OpenStreetMap contributors",
      "license": "ODbL 1.0 (https://www.openstreetmap.org/copyright)",
      "facts": "Curving Rim Trail constrains the upper extent of the sink. Qualla world.pmtiles, Protomaps extract of 2026-10-21."
    }
  ],
  "camera": [
    -0.54,
    1.23
  ],
  "groundCutout": {
    "outline": [
      [
        21.09,
        0
      ],
      [
        20.3714,
        6.7513
      ],
      [
        18.2645,
        13.0425
      ],
      [
        14.9129,
        18.4449
      ],
      [
        10.545,
        22.5903
      ],
      [
        5.4585,
        25.1962
      ],
      [
        0,
        26.085
      ],
      [
        -5.4585,
        25.1962
      ],
      [
        -10.545,
        22.5903
      ],
      [
        -14.9129,
        18.4449
      ],
      [
        -18.2645,
        13.0425
      ],
      [
        -20.3714,
        6.7513
      ],
      [
        -21.09,
        0
      ],
      [
        -20.3714,
        -6.7513
      ],
      [
        -18.2645,
        -13.0425
      ],
      [
        -14.9129,
        -18.4449
      ],
      [
        -10.545,
        -22.5903
      ],
      [
        -5.4585,
        -25.1962
      ],
      [
        0,
        -26.085
      ],
      [
        5.4585,
        -25.1962
      ],
      [
        10.545,
        -22.5903
      ],
      [
        14.9129,
        -18.4449
      ],
      [
        18.2645,
        -13.0425
      ],
      [
        20.3714,
        -6.7513
      ]
    ],
    "basis": "Visible surface opening. A solid lip wider than this cutout overlaps the terrain on all sides."
  }
};
export const surfaces = {
  "stone": {
    "slot": "wall",
    "graph": "stone_ashlar",
    "roughness": 0.88,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "concrete_plain",
    "roughness": 0.84,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "metal_painted",
    "roughness": 0.72,
    "metallic": 0.15
  }
};

export function build(out,d){
const col=s=>Array.isArray(s)?s:rgb(s);
const box=(x,z,y,w,t,h,c,slot='stone')=>abox(out,slot,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],col(c));
const along=(x,z,a)=>facade([x,z],[Math.cos(a),Math.sin(a)]);
const f=(F,u,y,D,w,h,t,c,slot='trim')=>fbox(out,slot,F,u-w/2,u+w/2,y,y+h,D,D+t,col(c),{bottom:true});
const panel=(F,u,y,D,w,h,c,slot='trim')=>quad4(out,slot,F.P(u-w/2,y,D),F.P(u+w/2,y,D),F.P(u+w/2,y+h,D),F.P(u-w/2,y+h,D),col(c));
const turn=(x,z,layers,n,c,slot='roof')=>lathe(out,slot,[x,z],layers.map(([y,r,b=r])=>[y,r,b]),n,col(c),{capBottom:true});
const gable=(x,z,y,w,t,h,c,edge='c8bca8')=>gableRoof(out,'roof',[x-w/2,z],[x+w/2,z],t,y,y+h,col(c),{endSlot:'stone',endColor:col(edge)});

const [id,W,L,H,pal,rough,shrink]=[4660,38,47,7.7,"b07c53 697137 556633",0.074,0.23];
const [limestone,grass,dark]=pal.split(' ').map(col),N=(id===5378?[24,30,90,180]:[24,48,100,200])[d],M=[14,34,72,148][d],phase=id%23;
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*Math.max(0,Math.min(1,t)));
const noise=(a,v)=>.49*Math.sin(3*a+phase+v*2)+.29*Math.cos(7*a-v*6)+.12*Math.cos(19*a+Math.sin(a*10)+v*18)+.074*Math.sin(40*a-v*48)+.036*Math.sin(83*a+v*146);
const point=(i,j)=>{
 const t=j/M,a=i*2*Math.PI/N,f=Math.max(0,Math.min(1,(t-.11)/.59)),s=noise(a,t);
 const r=.5*(1+rough*noise(a,0)*1.42-shrink*(1-f)**1.26+.035*s+.018*Math.sin(t*96+s))*(1-.39*Math.max(0,1-t/.12));
 const radius=t>.7?r+(t-.7)*.75:r,k=(1-f)**.68;
 const h=H*(.032+.038*s-(.79+.18*noise(a,.12))*k-1.55*Math.max(0,t-.91))-.05*Math.max(0,10*t-9);
 return [W*(radius*Math.cos(a)+.023*s),h,L*(radius*Math.sin(a)+.013*s)];
};
let prev;
for(let j=0;j<=M;j++){
 let row=Array.from({length:N},(_,i)=>point(i,j));
 for(let i=0;i<N;i++){
 const k=(i+1)%N,t=j/M,a=i/N*Math.PI*2,s=noise(a*2,t);
 const soil=blend(limestone,grass,Math.max(0,(t-.68)*4)+s*.49),shade=.7+.17*Math.sin(86*t+2*s+phase)+.25*noise(2*a,3*t);
 const clr=blend(dark,soil.map(v=>v*shade),t*1.94-.22);
 if(prev){
 tri(out,'stone',prev[i],row[k],row[i],clr);
 tri(out,'stone',prev[i],prev[k],row[k],clr)
 }else tri(out,'stone',[0,-H,0],row[k],row[i],dark)
 }
 prev=row;
}
if(id===4263||id===4660){
 const h=id===4660?-.51*H:-.57*H;
 turn(0,0,[[h-.25,W*.45,L*.45],[h,W*.46,L*.46]],N,dark,'stone');
 if(id===4660&&d)for(let i=0;i<3;i++){
 const x=-7+i*4,z=-6-Math.cos(5*i)*3,y=i+2;
 turn(x,z,[[h-.3,.28],[y,.16]],10,'766042','stone');
 for(let j=0;j<6*d;j++){
 const a=j*2*Math.PI/(6*d),u=Math.cos(a),v=Math.sin(a),t=3+.5*Math.sin(j*4);
 let A=[x,y+.05,z],B=[x+t*u*.5-.31*v,y+.77,z+t*v*.5+.31*u],C=[x+t*u,y-.6,z+t*v],D=[x+t*u*.5+.31*v,y+.77,z+t*v*.5-.31*u];
 tri(out,'stone',A,B,D,grass);tri(out,'stone',B,C,D,grass);
 }
 }
}
if(id===3755)for(let i=0;i<3;i++){
 let x=[-.57,.63,.15][i],z=[.04,.2,-.81][i],y=[.43,.57,.37][i];
 turn(x,z,[[-.16,.4,.51],[y*.55,.41,.55],[y*.94,.28,.4],[y,.19,.3]],N/4,blend(limestone,grass,i*.27),'stone')
}
if(id===5378){
 // Short section of switchbacks. The wider trail disappears beneath the east lip.
 const path=[[-17,2,15],[-14,-2,-5],[-10,-3.3,-11],[-6,-4,-12],[-7,-6,6],[-5,-7.6,12],[-2,-8.1,12],[-3,-9.4,0],[0,-10.8,-6],[4,-11.8,-9],[3,-14,5],[7,-16,11],[10,-16.6,11],[9,-18,0]];
 for(let i=1;i<path.length;i++){
 const [x,y,z]=path[i-1],[X,Y,Z]=path[i],w=Math.hypot(X-x,Z-z),a=(Z-z)/w,b=(x-X)/w;
 for(let edge of [-1,0,1]){
 const c=col(edge?'b29a7b':'9e8a73');
 const level=edge?.77:0;
 let A=[x-a,y+level,z-b],B=[X-a,Y+level,Z-b],C=[X+a,Y+level,Z+b],D=[x+a,y+level,z+b];
 if(!edge){tri(out,'stone',A,B,C,c);tri(out,'stone',A,C,D,c)}
 else{
 let [p,q]=edge<0?[A,B]:[C,D];
 let bottom=P=>[P[0],-H,P[2]];
 tri(out,'stone',p,bottom(q),q,c);tri(out,'stone',p,bottom(p),bottom(q),c);
 if(d){
 let n=Math.max(1,Math.round(w/(d===3?.64:d===1?4:1.8)));
 for(let j=0;j<n;j++){
 const t=(j+.5)/n;
 const F=along(x+(X-x)*t+a*edge,z+(Z-z)*t+b*edge,Math.atan2(Z-z,X-x));
 f(F,0,y+(Y-y)*t+.63,-.118,w/n+.03,.18,.236,'d2b791')
 }
 }
 }
 }
 }
}

}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
