// Narusawa Ice Cave. Local metres, +X east and +Z south before heading.
import { rgb, tri, quad4, abox, fbox, facade, lathe, gableRoof, extrude } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "narusawa_ice_cave",
  "title": "Narusawa Ice Cave",
  "anchor": [
    138.66691285,
    35.47492883
  ],
  "heading": -36.4692,
  "description": "Dark timber ground floor, light plaster and diagonal bracing in the gables. The pale metal roof turns through a right angle at the main entry and has a small dormer.",
  "estimates": [
    "Ticket and gift building only, including a recessed front corner. Heights, trim and unseen elevations inferred from the visible exterior."
  ],
  "sources": [
    {
      "date": "2026-12-28",
      "creator": "Qualla contributors and Wikipedia contributors",
      "url": "https://qualla.com/narusawa-ice-cave/",
      "license": "CC BY-SA 4.0",
      "facts": "Narusawa Ice Cave story identification and geographic context."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:Narusawa_Hyoketsu_Entrance_20161025.jpg",
      "creator": "Kounoichi",
      "license": "CC BY-SA 4.0",
      "facts": "Dark timber ground floor, light plaster and diagonal bracing in the gables. The pale metal roof turns through a right angle at the main entry and has a small dormer."
    },
    {
      "date": "2026-12-28",
      "url": "https://www.openstreetmap.org/way/1089880028",
      "creator": "© OpenStreetMap contributors",
      "license": "ODbL 1.0 (https://www.openstreetmap.org/copyright)",
      "facts": "Building centre, plan and long axis. 29.47 by 18.01 m envelope. Qualla world.pmtiles, Protomaps extract of 2026-10-21."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:Narusawa-Hyoketsu-entrance.JPG",
      "creator": "TF1124 (talk)",
      "license": "Public domain",
      "facts": "Lower timber entrance front has a white sign panel and a dark roof."
    }
  ],
  "footprint": [
    29.47,
    18.01
  ],
  "camera": [
    -0.43,
    0.43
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
const gable=(x,z,y,w,t,h,c,edge='c8bca8')=>gableRoof(out,'roof',[x-w/2,z],[x+w/2,z],t,y,y+h,col(c),{overhang:.016,endSlot:'stone',endColor:col(edge)});

const unit=(x,z,y,w,t,h,c,roof='736d62',corn='bcaf95')=>{
 box(x,z,y,w,t,h,c);
 box(x,z,y+h,w+.34,t+.34,.17,roof,'roof');
 if(d){
 box(x,z,y+.05,w+.14,t+.14,.22,corn);
 box(x,z,y+h-.19,w+.22,t+.22,.15,corn);
 }
};
const pane=(F,u,y,w,h,c='c6bba3',m=2,n=2,g='293c43',p=.018,arch=0)=>{
 panel(F,u,y,p,w,h,g);
 if(!d)return;
 const t=Math.min(.079,w*.089,h*.078);
 const trim=(x,Y,a,b,C,dep=.034)=>d===1?panel(F,x,Y,p+dep,a,b,C):f(F,x,Y,p+dep,a,b,.046,C);
 trim(u,y-.11,w+.22,.12,c,.087);
 trim(u,y+h-t,w+.07,t*1.7,c);
 for(let sign of [-1,1])trim(u+sign*w*.5,y,t*1.66,h,c);
 if(arch){
 const N=[4,6,12,20][d];
 for(let i=0;i<N;i++){
 const a=(i+.5)*Math.PI/N;
 trim(u+Math.cos(a)*(w*.5-.025),y+h-.1+Math.sin(a)*arch,w*1.7/N,.17,c);
 const b=Math.max(.001,Math.sin(a)*arch);
 panel(F,u+Math.cos(a)*w*.45,y+h,p,w*1.5/N,b,g)
 }
 }
 if(d>1){
 for(let i=1;i<m;i++)trim(u+(i/m-.5)*w,y,t*.84,h,c);
 for(let j=1;j<n;j++)trim(u,y+j*h/n,w,t*.77,c,.043);
 if(d>2)for(let i=0;i<m;i++)for(let j=0;j<n;j++){
 let a=u+((i+.5)/m-.5)*w,b=y+j*h/n;
 panel(F,a,b+.04,p+.004,w/m-.054,h/n-.06,(i+j)%3===0?'3c5259':'32434a');
 panel(F,a,b+h/n-.075,p+.005,w/m-.06,.032,'678087')
 }
 }
};
const bays=(F,count,span,y,h,w,trim,m=2,n=2,g='2c4148',p=.016,arch=0)=>{
 for(let i=0;i<count;i++)pane(F,((i+.5)/count-.5)*span,y,w,h,trim,m,n,g,p,arch)
};
const blocks=(F,w,h,y,colors,scale=1,dep=.001)=>{
 if(d<2)return;
 const m=Math.ceil(h/(d===2?.58:.28)/scale),n=Math.ceil(w/(d===2?1.1:.58)/scale);
 for(let j=0;j<m;j++){
 let a=-w/2,b;
 for(let i=0;i<=n;i++){
 b=Math.min(w/2,a+w/n*(i===0&&j%2?.47:1+.146*Math.cos(i*4+j*3)));
 if(b-a>.076)panel(F,(a+b)*.5,y+j*h/m,dep,b-a-.019,h/m-.022,colors[Math.floor(Math.abs(Math.sin(i*3+j*4))*81)%colors.length]);
 a=b
 }
 }
};
const railing=(F,w,y,tint='594a3a',z=.06)=>{
 f(F,0,y+.96,z,w,.08,.085,tint);
 if(d){
 const n=Math.max(2,Math.floor(w/(d===1?2:d===2?.8:.19)));
 for(let i=0;i<=n;i++)f(F,(i/n-.5)*w,y,z,.043,.99,.046,tint);
 if(d>1)for(let i=0;i<3;i++)f(F,0,y+.16+i*.25,z,w,.035,.04,tint)
 }
};
const seamRoof=(x,z,y,w,t,h,c,b='bba384',ac='6b6e68')=>{
 gable(x,z,y,w,t,h,c,b);
 if(d<2)return;
 const n=Math.ceil(w/(d===3?.52:1.12));
 for(let i=0;i<n;i++)gable(x+(i+.5)*w/n-w*.5,z,y+.029,.054,t+.08,h,ac,b);
 box(x,z,y+h-.018,w+.15,.165,.14,ac,'roof');
 for(let s of [-1,1])box(x,z+s*t*.5,y-.124,w+.044,.125,.19,ac,'roof')
};
const hip=(x,z,y,w,t,h,c)=>{
 const A=[x-w*.5,y,z+t*.5],B=[x+w*.5,y,z+t*.5],C=[x+w*.5,y,z-t*.5],D=[x-w*.5,y,z-t*.5],p=[x-w*.22,y+h,z],q=[x+w*.22,y+h,z];
 quad4(out,'roof',A,B,q,p,rgb(c));tri(out,'roof',B,C,q,rgb(c));quad4(out,'roof',C,D,p,q,rgb(c));tri(out,'roof',D,A,p,rgb(c));
 box(x,z,y+h-.047,w*.44,.14,.14,c,'roof')
};

const letters=(F,title,cx,y,h,offset,colour,vertical=false)=>{
 const chars={A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31]};
 if(d<2)return;
 const q=h/7;
 [...title].forEach((s,i)=>chars[s]?.forEach((row,j)=>{
 for(let k=0;k<5;k++)if(row&(1<<(4-k))){
 const u=cx+(k-2)*q+(vertical?0:(i-(title.length-1)*.5)*6.3*q),v=y+q*(6-j-(vertical?i*8.25:0));
 if(d===2)panel(F,u,v,offset,q,q,colour);else f(F,u,v,offset,q,q,.012,colour)
 }
 }))
};

unit(0,1.74,0,29.2,14.35,3.67,'4e3c31','564b42');
unit(6,-6.72,0,16.6,4.4,3.64,'4c3930','332b25');
seamRoof(3,0,3.87,24.32,19.62,6.16,'bbbcb6','eee8dc','777670');
const left=along(-9.61,1.67,Math.PI*.5);
gableRoof(out,'roof',[-9.61,-6.55],[-9.61,9.79],11.04,3.85,8.11,rgb('cacbc7'),{overhang:.016,endSlot:'stone',endColor:rgb('ece9df')});
const g=along(-9.61,9.79,0),side=along(15.16,0,-Math.PI*.5);
for(let S of [g,side]){
 const w=S===g?10.96:19.37,h=S===g?4.25:6.08;
 f(S,0,3.89,.05,w,.17,.14,'3a2c24');f(S,0,3.89,.05,.16,h,.13,'3b2b23');
 if(d)for(let i=1;i<=4;i++){
 const x=(i-2.5)*w*.19;
 f(S,x,3.98,.05,.113,h*(1-Math.abs(x)*2/w)-.1,.14,'46392f');
 }
 if(d>1)for(let j=0;j<2;j++)for(let s of [-1,1]){
 let n=d===3?68:23;
 for(let i=0;i<n;i++){
 let u=(i+.5)/n*.5;
 f(S,s*w*.5*(u+j*.5),4+h*(j===0?u:.5-u),.08,w*.25/n+.024,.23,.1,'3c2d24')
 }
 }
}
for(let s of [-1,1]){
 let P=along(0,s===1?8.915:-5.435,s===1?0:Math.PI);
 bays(P,10,28.5,.84,2.34,2.51,'45372e',3,3,'2f2926');
 if(s===1){
 f(P,-8,1.47,.19,6.46,1.27,.13,'dddcd3');
 for(let i=0;i<6;i++){
 const x=-10.49+i;
 for(let j=0;j<3;j++)f(P,x,1.79+j*.19,.33,.56,.052,.047,'162331');
 f(P,x-.12,1.66,.33,.065,.84,.043,'172433')
 }
 }
}
unit(1.77,5.48,6.87,3.52,1.59,1.6,'dcccb9','6a5744');
gableRoof(out,'roof',[1.77,3.53],[1.77,6.72],3.89,8.48,1.14+8.48,rgb('aaaaa1'),{overhang:.016,endSlot:'stone',endColor:rgb('dfdfd1')});
pane(along(1.77,6.275,0),0,7.15,2.45,1.16,'4d3428');
if(d){
 const F=along(0,8.91,0);
 railing(F,27.4,.12,'564336',.95);
 for(let i=0;i<11;i++)f(F,(i-5)*2.78,.04,.52,.16,3.8,.18,'3f312a');
 box(0,9.64,.01,29.4,1.6,.13,'594838')
}

}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
