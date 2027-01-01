// Cave of the Lakes. Local metres, +X east and +Z south before heading.
import { rgb, tri, quad4, abox, fbox, facade, lathe, gableRoof, extrude } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "cave_of_the_lakes",
  "title": "Cave of the Lakes",
  "anchor": [
    22.13981559,
    37.95970172
  ],
  "heading": 0,
  "description": "Offline interior study. A raised metal footway follows the rims of shallow pools beneath massive fluted flowstone in the Cave of the Lakes.",
  "estimates": [
    "The cutaway is a local study, with inferred dimensions, lighting and unresolved forms. The geographic point denotes only the site, not a surveyed chamber position."
  ],
  "sources": [
    {
      "date": "2026-12-28",
      "creator": "Qualla contributors and Wikipedia contributors",
      "url": "https://qualla.com/cave-of-the-lakes/",
      "license": "CC BY-SA 4.0",
      "facts": "Cave of the Lakes story identification and geographic context."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:Lake_cave_%CF%83%CF%80%CE%B7%CE%BB%CE%B1%CE%B9%CE%BF_%CE%BB%CE%B9%CE%BC%CE%BD%CF%89%CE%BD.JPG",
      "creator": "Ore.mk",
      "license": "CC BY-SA 4.0",
      "facts": "A raised metal footway follows the rims of shallow pools beneath massive fluted flowstone in the Cave of the Lakes."
    },
    {
      "date": "2026-12-28",
      "url": "https://www.openstreetmap.org/node/5097880046",
      "creator": "© OpenStreetMap contributors",
      "license": "ODbL 1.0 (https://www.openstreetmap.org/copyright)",
      "facts": "Mapped Σπήλαιο Λιμνών point for local placement. Qualla world.pmtiles, Protomaps extract of 2026-10-21."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:Lake_cave_(5).JPG",
      "creator": "Ore.mk",
      "license": "CC BY-SA 4.0",
      "facts": "Closely spaced cream ribs along the canopy."
    }
  ],
  "symbolic": true,
  "reason": "Subsurface or sheltered subject. No verified exterior model. Offline-only interpretation of the documented interior, excluded from the world.",
  "camera": [
    -0.24,
    0.32
  ]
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

const [id,W,H,palette,straws,cones,size]=[3430,18,8.7,"996344 a58157 315149",37,4,0.33];
const [rock,lime,soil]=palette.split(' ').map(rgb),clamp=x=>Math.max(0,Math.min(1,x)),blend=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*clamp(t)),tint=(c,t)=>c.map(v=>clamp(v*t));
const noise=(u,v)=>.5*Math.sin(6*u+id+v)*Math.cos(v*4+u)+.25*Math.cos(15*v+Math.cos(7*u))+.125*Math.sin(32*u+21*v)+.075*Math.sin(58*u+v*41)+.05*Math.cos(124*u+104*v);
const stone=id===5861,passage=id===4857;
const n=[7,16,35,77][d],m=[5,13,25,51][d];
const mesh=(point,column,row,colour)=>{
 const a=point(.5,.5),b=point(.6,.5),c=point(.5,.6);
 const e=b.map((x,i)=>x-a[i]),f=c.map((x,i)=>x-a[i]);
 const normal=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];
 const axis=point===face?2:point===floor||point===ceiling||!passage?1:0;
 const direction=Math.sign(normal[axis]),back=axis===2?(stone?-.04:-.48)*W:axis===1?(direction===1?-.06:1.13)*H:-direction*.57*W;
 const pt=(x,y)=>{let p=point(x,y);p[axis]=back;return p};
 const seal=(x,y,X,Y)=>{
 let p=point(x,y),q=point(X,Y),r=pt(x,y),s=pt(X,Y);
 tri(out,'stone',q,p,r,rock);tri(out,'stone',q,r,s,rock);
 tri(out,'stone',s,r,pt(.5,.5),rock)
 };
 for(let i=0;i<column;i++){seal(i/column,0,(i+1)/column,0);seal((i+1)/column,1,i/column,1)}
 for(let j=0;j<row;j++){seal(1,j/row,1,(j+1)/row);seal(0,(j+1)/row,0,j/row)}

 for(let i=0;i<column;i++)for(let j=0;j<row;j++){
 const u=i/column,v=j/row,X=(i+1)/column,Y=(j+1)/row;
 const a=point(u,v),b=point(X,v),c=point(X,Y),e=point(u,Y);
 const q=colour(u,v);
 tri(out,'stone',a,b,c,q);tri(out,'stone',a,c,e,q)
 }
};
const face=(u,v)=>{
 const x=u-.5,t=noise(2*u,v*2),r=.5+.5*Math.cos(v*Math.PI*16+id+.65*t);
 const z=stone?.01+.023*t+.018*r:passage?-.37+.11*x*x+.04*t:-.31+.68*x*x+.045*t;
 return [x*W,H*v,W*z]
};
const ceiling=(u,v)=>[(u-.5)*W,H*(1+noise(u*3,v*1.3)*.032),W*(v*.61-.35)];
const floor=(u,v)=>[(u-.5)*W,.02*H*noise(u*2,v*3),W*(.35-v*.7)];
mesh(face,n,m,(u,v)=>tint(blend(rock,lime,.45+.5*noise(u,v)),.7+.22*noise(u*4,v*4)));
if(!stone){
 if(!passage)mesh(ceiling,n,m,(u,v)=>rock);
 mesh(floor,n,m,(u,v)=>tint(soil,.86+.23*noise(u*2,v*3)));
}
if(passage){
 for(let s of [-1,1])mesh((u,v)=>{
 const z=s*(u-.5)*.78,w=.345+.055*Math.sin(v*9)+.12*Math.cos(z*6)+.033*Math.sin(v*44)+.013*noise(u,2*v);
 return [W*w*s,H*v,z*W];
 },n,m,(u,v)=>tint(lime,.48+.23*Math.sin(v*89)+.2*noise(u*2,v*4)));
}
// Register layout and line families, interpreted individually. This is not a transcription.
if(stone){
 const paths=[
 [[0,1],[.5,0],[1,1],[0,1]],[[0,.2],[.1,1],[.5,.45],[1,1],[.93,0]],[[0,.6],[.23,1],[.67,1],[1,.5],[.6,.21],[.1,.34],[0,.6]],[[.5,0],[.5,.62],[0,1],[.5,.62],[1,1]],[[0,0],[.5,.83],[1,.12]],[[.34,0],[.9,.5],[.6,.95],[.2,.92],[0,.63]],[[.5,0],[.5,1],[0,.7],[1,.8]],[[0,.5],[.3,.8],[.9,.92],[1,.5],[.7,.1]],[[.05,.04],[.2,.57],[.42,.78],[1,.43]],[[.14,.6],[.67,.86],[1,.63],[.74,.31],[.46,.46],[.41,.08]]
 ];
 const signs=[[1,4,3,6,2,9,3,4,8,9,3,8],[2,7,5,3,8,2,9,3,2,6,1,7,9,5,2],[8,6,9,8,2,5,3,5,2,7,0,9,5,0,3]];
 signs.forEach((line,j)=>line.forEach((p,i)=>{
 if(!d&&i%3)return;
 const x=(.47+i)/line.length+.008*Math.sin(i*2+j), y=.83-j*.285+.083*Math.cos(i*3+j);
 const pt=([a,b])=>face(x+(a-.5)*.049,y+(b-.5)*.196);
 for(let k=1;k<paths[p].length;k++){
 const [u,v,z]=pt(paths[p][k-1]),[x1,y1,z1]=pt(paths[p][k]);
 const r=d===3?.019:.024,q=Math.hypot(x1-u,y1-v),dx=(y1-v)/q*r,dy=(u-x1)/q*r;
 const A=[u-dx,v-dy,z+.009],B=[u+dx,v+dy,z+.009],C=[x1+dx,y1+dy,z1+.009],D=[x1-dx,y1-dy,z1+.009];
 tri(out,'stone',A,B,C,soil);tri(out,'stone',C,D,A,soil)
 }
 }));
}

const spike=(x,z,base,h,r,mat)=>{
 const M=[4,5,7,11][d],K=[3,4,5,8][d];
 const layers=Array.from({length:K+1},(_,i)=>{
 const t=i/K;
 const a=h>0?1-t:t;
 const q=r*(.035+a**.93*(1+.2*noise(x,t*2)));
 return [base+Math.min(0,h)+t*Math.abs(h),q,q*.83]
 });
 turn(x,z,layers,M,mat,'stone')
};
if(straws){
 const count=[3,10,32,120][d],num=Math.min(straws,count);
 for(let i=0;i<num;i++){
 const u=.48+.45*Math.sin(id+i*4.84),v=.61+.28*Math.sin(id+i*7);
 const [x,y,z]=ceiling(u,v),q=.34+.65*Math.sin(i*442.3+id)**2;
 spike(x,z,y+.04*H,-H*(.095+size*q),H*(.012+.057*q*q),tint(lime,.73+.52*q))
 }
 for(let i=0;i<Math.min(cones,count);i++){
 let x=W*.42*Math.cos(i*6.91+id),z=W*(.1+.17*Math.cos(i+id)),t=.15+.45*Math.cos(i*2.1)**2;
 spike(x,z,-.04*H,H*(t+.05),.11*H*t,lime)
 }
}
if(id===3430){
 const posts=[3,5,11,22][d];
 box(W*.24,.06*W,.72,1.25,.55*W,.11,'714b2f');
 for(let x of [W*.24-.57,W*.24+.57]){
 box(x,.06*W,1.72,.06,.55*W,.06,'d6ab77');
 if(d)for(let i=0;i<posts;i++)box(x,(i/posts-.39)*.55*W,.04,.05,.05,1.74,'815a36')
 }
}
if(id===4280){
 for(let [x,z,r]of [[-1.25,1.5,.81],[1.33,1.2,1.12]]){
 const count=4+5*d;
 const layers=Array.from({length:count+1},(_,j)=>{
 const v=j/count,k=r*(.86+Math.cos(v*6.29)*.11+.089*Math.sin(v*74+x)+.06*Math.sin(v*44));
 return [H*(v*1.06-.03),k,.84*k]
 });
 turn(x,z,layers,n,tint(lime,.94),'stone');
 }
}

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
