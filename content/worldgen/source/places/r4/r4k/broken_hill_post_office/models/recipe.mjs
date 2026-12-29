// Broken Hill Post Office. Local metres, +X east and +Z south before heading.
import { rgb, tri, quad4, abox, fbox, facade, lathe, gableRoof, extrude } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "broken_hill_post_office",
  "title": "Broken Hill Post Office",
  "anchor": [
    141.46530645,
    -31.95813651
  ],
  "heading": -35.2176,
  "description": "The red brick post office has a pale hipped roof, a shaded green-post veranda, clock with light dial and steep pale tower cap.",
  "estimates": [
    "Front facing Argent Street. Rear service spaces follow stepped plan. Unseen detail, levels and trim inferred. For medium-fidelity visualization only."
  ],
  "sources": [
    {
      "date": "2026-12-28",
      "creator": "Qualla contributors and Wikipedia contributors",
      "url": "https://qualla.com/broken-hill-post-office/",
      "license": "CC BY-SA 4.0",
      "facts": "Broken Hill Post Office story identification and geographic context."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:Broken_Hill._NSW_(3441802961).jpg",
      "creator": "Amanda Slater from Coventry, West Midlands, UK",
      "license": "CC BY-SA 2.0",
      "facts": "The red brick post office has a pale hipped roof, a shaded green-post veranda, clock with light dial and steep pale tower cap."
    },
    {
      "date": "2026-12-28",
      "url": "https://www.openstreetmap.org/way/775435771",
      "creator": "© OpenStreetMap contributors",
      "license": "ODbL 1.0 (https://www.openstreetmap.org/copyright)",
      "facts": "Building centre, plan and long axis. 41.81 by 28.83 m envelope. Qualla world.pmtiles, Protomaps extract of 2026-10-21."
    }
  ],
  "footprint": [
    41.81,
    28.83
  ],
  "camera": [
    -0.43,
    0.39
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

const beam=(a,b,width,c,slot='trim')=>{
 let [u,v,w]=b.map((k,i)=>k-a[i]);
 const L=Math.hypot(u,v,w),Q=Math.hypot(u,w);
 if(Q<.0001){box(a[0],a[2],Math.min(a[1],b[1]),width,width,Math.abs(v),c,slot);return}
 const x=[w/Q,0,-u/Q],y=[-u*v/Q/L,Q/L,-w*v/Q/L];
 const rect=P=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>P.map((k,i)=>k+.5*width*(x[i]*s+y[i]*t)));
 const A=rect(a),B=rect(b);
 for(let i=0;i<4;i++){let j=(i+1)%4;quad4(out,slot,A[i],A[j],B[j],B[i],col(c))}
 quad4(out,slot,...B,col(c));quad4(out,slot,...A.reverse(),col(c));
};

const solid=(ring,y,h,c,roof=c)=>{
 extrude(out,'stone',ring,y,y+h,col(c),{bottom:false,top:false});
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 let poly=ring.map(v=>v);
 if(poly.reduce((sum,p,i)=>sum+cross([0,0],p,poly[(i+1)%poly.length]),0)<0)poly.reverse();
 const pt=([x,z],e)=>[x,y+e,z];
 while(poly.length>=3){
 let ok=false;
 for(let i=0;i<poly.length;i++){
 let a=poly.at(i-1),b=poly[i],e=poly[(i+1)%poly.length];
 if(cross(a,b,e)<=0||poly.some(v=>v!==a&&v!==b&&v!==e&&Math.min(cross(a,b,v),cross(b,e,v),cross(e,a,v))>=0))continue;
 tri(out,'stone',pt(a,0),pt(b,0),pt(e,0),col(c));tri(out,'roof',pt(e,h),pt(b,h),pt(a,h),col(roof));poly.splice(i,1);ok=true;break
 }
 if(!ok)throw Error('polygon')
 }
};
const rims=(x,z,w,t)=>[along(x,z+t/2,0),along(x-w/2,z,Math.PI/2),along(x,z-t/2,Math.PI),along(x+w/2,z,-Math.PI/2)];

const och='a4503e',cream='d4c39c',green='364d3f',roof='a09374';
box(0,1,-.55,38.8,18.94,10.2,och);
box(9.1,-9,0,20.67,10,8.74,och);
const bonnet=(x,z,y,w,t,h)=>{
 box(x,z,y-.21,w,t,.24,cream);hip(x,z,y,w,t,h,roof);
 if(d>2)for(let s of [-1,1])for(let j=-17;j<=17;j++){
 let u=j*w/35,v=Math.max(-.22*w,Math.min(.22*w,u));
 beam([x+u,y+.027,z+s*t/2],[x+v,y+h+.027,z],.075,'bfb395')
 }
};
bonnet(0,1,9.65,39.93,19.9,4.31);bonnet(9,-9,8.74,21.5,10.18,2.98);
for(let [i,F]of rims(0,1,38.8,18.94).entries()){
 let n=i%2?4:9,w=i%2?18.94:38.8;
 for(let y of [.61,5.84])bays(F,n,w,y,2.57,1.67,cream,3,4,'36302d',.024,d===3?.22:0);
 blocks(F,w,8.93,.4,['a85a49','a35442','a95344','ae5b48'],1.65);
 f(F,0,9.02,.025,w,.28,.2,cream);
}
for(let [F,w,n]of [[along(0,13.53,0),43,10],[along(-21.46,2.6,Math.PI/2),22,5]]){
 f(F,0,4.18,-3.38,w,.43,3.55,cream);
 f(F,0,4.67,-3.47,w+.21,.19,3.73,'aca27d');
 for(let j=0;j<=n;j++){
 let x=w*(j/n-.5);
 f(F,x,-.11,.01,.17,4.33,.17,green);
 if(d>1){
 for(let [y,t,h]of [[0,.34,.33],[.37,.24,.81],[3.47,.27,.42],[3.94,.4,.32]])f(F,x,y,-.11,t,h,t,green);
 for(let s of [-1,1])beam(F.P(x,3.37,.102),F.P(x+s*.83,4.18,.102),.11,green)
 }
 if(d===3)for(let s of [-1,1])for(let k=1;k<8;k++)f(F,x+s*k*.097,3.52+.072*k,.06,.043,.63-.072*k,.07,'76816b')
 }
}
const x=-13,z=4.7;
box(x,z,8.4,7.31,7.3,15.2,och);
for(let [i,F] of rims(x,z,7.31,7.3).entries()){
 for(let s of [-1,1])f(F,s*3.31,10,.01,.58,13.6,.25,'974632');
 for(let y of [19.16,22.56,23])f(F,0,y,.01,7.56,.27,.35,cream);
 pane(F,0,13.45,.83,2.49,cream,2,3,'514136',.065,.44);
 f(F,0,19.51,.03,2.62,2.62,.061,'e8e2c6');
 if(d>1){
 let count=d===1?12:d===2?24:60;
 for(let k=0;k<count;k++){
 let a=k*Math.PI*2/count;
 f(F,Math.sin(a)*1.091,20.75+Math.cos(a)*1.091,.106,.046,k%(count/12)?.064:.182,.043,'493d33')
 }
 beam(F.P(0,20.81,.18),F.P(-.61,21.31,.18),.106,'2e2925');beam(F.P(0,20.81,.18),F.P(.71,21.34,.18),.107,'2e2925')
 }
}
box(x,z,23.6,7.97,7.97,.52,cream);
lathe(out,'roof',[x,z],[[24.12,5.38,5.38],[24.91,4.11,4.11],[28.97,.24,.24]],4,col('bac2ae'),{rotation:Math.PI/4,capBottom:true});
turn(x,z,[[28.93,.22],[29.32,.38],[29.78,.1],[31.74,.047]],d?10:4,'806b4d');
for(let j of [-4,10])box(j,-2,10,.89,1.13,4.21,'af6144')



}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
