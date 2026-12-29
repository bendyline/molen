// Ruby Falls. Local metres, +X east and +Z south before heading.
import { rgb, tri, quad4, abox, fbox, facade, lathe, gableRoof, extrude } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "ruby_falls",
  "title": "Ruby Falls",
  "anchor": [
    -85.33935357,
    35.01892871
  ],
  "heading": 237.5288,
  "description": "The contemporary Ruby Falls building joins a light grey stone castle with a tall round tower to a much lower timber-framed range with a large projecting gable.",
  "estimates": [
    "The limestone exterior, turret and porch are above ground. The underground falls are omitted. Heights, trim and unseen elevations inferred from the visible exterior."
  ],
  "sources": [
    {
      "date": "2026-12-28",
      "creator": "Qualla contributors and Wikipedia contributors",
      "url": "https://qualla.com/ruby-falls/",
      "license": "CC BY-SA 4.0",
      "facts": "Ruby Falls story identification and geographic context."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:View_of_Ruby_Falls_Park.jpg",
      "creator": "RubyFallsInfo",
      "license": "CC BY-SA 4.0",
      "facts": "The contemporary Ruby Falls building joins a light grey stone castle with a tall round tower to a much lower timber-framed range with a large projecting gable."
    },
    {
      "date": "2026-12-28",
      "url": "https://www.openstreetmap.org/way/86256964",
      "creator": "© OpenStreetMap contributors",
      "license": "ODbL 1.0 (https://www.openstreetmap.org/copyright)",
      "facts": "Building centre, plan and long axis. 54.07 by 39.73 m envelope. Qualla world.pmtiles, Protomaps extract of 2026-10-21."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:Ruby_Falls_Castle.jpg",
      "creator": "Julie Crowell",
      "license": "CC BY 1.0",
      "facts": "Crenellated corners, slim slot openings, block stonework and a front porch with shallow arches."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:LookoutMountainCastleChattanooga.jpg",
      "creator": "Andrew Jameson",
      "license": "CC BY-SA 3.0",
      "facts": "Rough stone tower with projecting corbels."
    }
  ],
  "footprint": [
    54.07,
    39.73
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

const stone='a89e8c',trim='d1caba',timber='956745',slate='405461';
unit(10,0,0,29.8,27,10.81,stone,'707575',trim);
unit(19.56,-12.78,0,14.73,9.38,7.83,stone,'625c56');
unit(-14,-8.63,0,20.3,17.92,5.56,timber,'414b4e');
seamRoof(-14,-8.41,5.73,21.13,18.66,4.6,slate,timber,'293e4c');
unit(-16.17,.23,0,11.87,6.62,6.42,timber,'6c6058');
gableRoof(out,'roof',[-16.17,-11],[-16.17,4.15],12.5,6.48,6.22+6.48,rgb(slate),{overhang:.016,endSlot:'stone',endColor:rgb('ad7e52')});
const g=along(-16.17,4.15,0),main=along(10,13.5,0),right=along(24.9,0,-Math.PI/2);
const greys=['948d81','b4ad9e','aa9f90','958974','cdc0ab'];
blocks(main,29.8,10.72,0,greys);
blocks(right,27,10.63,0,greys);
blocks(along(-16.17,3.54,0),11.86,4.6,0,greys,.87);
bays(main,6,27,1.08,2.39,2.1,trim,3,2,'263036',.05,d?.62:0);
bays(main,6,27,5.46,1.57,1.36,trim,2,2);
bays(main,7,28,8.41,1.93,3.56,'a4957e',3,2);
bays(right,7,24.8,5.53,1.53,1.55,trim,2,2);
bays(right,7,24.8,8.41,1.95,3.28,'746757',3,2);
pane(g,0,6.7,5.5,3.86,'643d27',5,4);
pane(along(-16.17,3.54,0),0,.14,4.87,3.28,'8a5837',5,3,'2c3232',.01,d?.9:0);
bays(along(-14,-17.59,Math.PI),6,19,.95,2.56,1.87,'774a2b',2,2);
for(let [x,z,r,h]of [[-2.43,12.19,3.94,16.3],[23.29,12.18,2.12,11.58]]){
 const n=[10,18,25,48][d];
 turn(x,z,[[0,r],[h-.84,r],[h-.55,r*1.079],[h,r*1.07]],n,'aaa495','stone');
 if(d>0)for(let i=0;i<14;i++){
 let a=i/7*Math.PI;
 const G=along(x-r*1.014*Math.sin(a),z+r*1.014*Math.cos(a),a);
 f(G,0,h,-.26,r*.28,.55,.47,trim,'stone');
 if(i%3===1)pane(G,0,h*.66,.38,1.61,stone,1,2,'272625');
 if(d>1)f(G,0,h-1.36,-.13,.34,.67,.35,'9b917d','stone')
 }
 if(d===3){
 for(let j=0;j<Math.floor(h/.5)-4;j++)for(let i=0;i<32;i++){
 let a=(i+.5*(j%2))/16*Math.PI;
 const G=along(x-r*1.002*Math.sin(a),z+r*1.002*Math.cos(a),a);
 panel(G,0,.22+j*.51,0,r*.183,.47,greys[(i*47+j*13)%5])
 }
 }
}
for(let i=0;i<5;i++){
 let x=2.21+i*4.9;
 box(x,16.39,0,.83,1.1,4.7,stone);
 if(d){
 box(x,16.39,4.02,1.36,1.28,.55,trim);
 box(x,16.39,0,1.14,1.25,.63,'a8a08e')
 }
}
box(12.03,15.16,4.66,21.59,4.19,.63,'847e73');
if(d){
 for(let j=0;j<6;j++)box(12,19-j*.37,0,5.85,.42,.125*(j+1),trim);
 railing(along(11.3,13.48,0),24,11.09,'565253');
 letters(main,'RUBY FALLS',.71,7.52,.57,.08,'812834');
 for(let i=-1;i<=1;i++)f(g,i*2.71,6.53,.16,.22,3.86,.21,'593322');
 for(let i=0;i<8;i++)box(-24.23,-16.17+2.01*i,.28,.34,.32,5.3,'6c442e')
}
if(d){
 for(let i=0;i<4;i++){
 let X=4.7*i, Y=3.11;
 unit(X,Y,10.99,3.4,1.76,.82,'c4bfb6','b2afa6','8f887e');
 if(d>1)for(let j=0;j<18;j++)box(X,2.26+j*.096,12,3,.047,.035,'817e77')
 }
 for(let s of [-1,1])box(10,s*13.39,10.92,29.95,.24,.35,'d8cdbc');
 blocks(along(-4.9,0,Math.PI*.5),27,10.55,0,greys);
 blocks(along(10,-13.5,Math.PI),29.6,10.55,0,greys);
 for(let i=0;i<4;i++)bays(along(10,-13.5,Math.PI),8,28,.8+i*2.55,1.39,1.12,stone,2,2,'323c42',.11);
 for(let s of [-1,1])box(12+s*2.88,18.24,0,.28,2.25,.86,trim)
}
if(d===3)for(let i=0;i<94;i++)box(9.9,-12.85+i*.273,10.991,29,.029,.014,'82807b');

}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
