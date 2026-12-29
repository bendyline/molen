// Bogenfels. Local metres, +X east and +Z south before heading.
import { rgb, tri, quad4, abox, fbox, facade, lathe, gableRoof, extrude } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "bogenfels",
  "title": "Bogenfels",
  "anchor": [
    15.391952,
    -27.460855
  ],
  "heading": 90,
  "description": "A crooked near-triangular arch rises from a pale mainland ledge and lands in the sea. Its seaward leg is narrow and dark, with sharp joints visible across the crown.",
  "estimates": [
    "The marine foot, tilted arch span and fractures are inferred from the photograph and shore geometry."
  ],
  "sources": [
    {
      "date": "2026-12-28",
      "creator": "Qualla contributors and Wikipedia contributors",
      "url": "https://qualla.com/bogenfels/",
      "license": "CC BY-SA 4.0",
      "facts": "Bogenfels story identification and geographic context. Rise 55 m above the waves."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:Bogenfels.jpg",
      "creator": "Plastic pony",
      "license": "CC BY-SA 4.0",
      "facts": "A crooked near-triangular arch rises from a pale mainland ledge and lands in the sea. Its seaward leg is narrow and dark, with sharp joints visible across the crown."
    },
    {
      "date": "2026-12-28",
      "url": "https://www.openstreetmap.org/node/2848389404",
      "creator": "© OpenStreetMap contributors",
      "license": "ODbL 1.0 (https://www.openstreetmap.org/copyright)",
      "facts": "Arch site and landward end. Qualla world.pmtiles, Protomaps extract of 2026-10-21."
    },
    {
      "date": "2026-12-28",
      "url": "https://www.openstreetmap.org/#map=15/-27.460855/15.391952",
      "creator": "© OpenStreetMap contributors",
      "license": "ODbL 1.0 (https://www.openstreetmap.org/copyright)",
      "facts": "The mapped shore rounds a narrow spur extending roughly 80 m south. Qualla world.pmtiles, Protomaps extract of 2026-10-21."
    },
    {
      "date": "2026-12-28",
      "url": "https://tiles.maps.eox.at/wms?service=WMS&request=GetMap&version=1.1.1&layers=s2cloudless&styles=&format=image/jpeg&srs=EPSG:4326&width=320&height=320&bbox=15.3881480,-27.4639242,15.3957409,-27.4571869",
      "creator": "EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016)",
      "license": "CC BY 4.0",
      "facts": "Surf traces the coast and bends around the spur south of the sand plateau."
    }
  ],
  "camera": [
    -0.34,
    0.41
  ],
  "elevation": 0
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

const m=[12,26,54,111][d],n=[32,67,139,278][d];
const stone=col('8b735a'),dark=col('4a4034'),face=(a,b,c,t)=>tri(out,'stone',a,b,c,t);
const track=[[-31,-2,16,11],[-30,11,15,11],[-26,27,12,10],[-17,37,10,10],[-4,44,8,8],[7,47,7,8],[14,40,6,7],[22,31,5.6,7.5],[30,14,5.9,8],[33,-3,7.4,9]];
const knot=u=>{
 const k=Math.max(0,Math.min(1,u))*(track.length-1),i=Math.min(track.length-2,Math.floor(k));
 return track[i].map((q,j)=>q+(track[i+1][j]-q)*(k-i))
};
const spin=x=>Math.sign(x)*Math.abs(x)**.71;
let prev;
for(let i=0;i<=n;i++){
 let u=i/n,[x,y,w,h]=knot(u),[a,b]=knot(u-.061),[c,e]=knot(u+.061);
 const L=Math.hypot(c-a,e-b);
 let row=Array.from({length:m},(_,j)=>{
 const r=j/m*Math.PI*2;
 const jag=.113*Math.sin(54*u+Math.cos(4*r))+.068*Math.cos(88*u+r*5)+.034*Math.sin(21*r+u*42)+.028*Math.sin(271*u+31*r)+.019*Math.cos(467*u+43*r);
 const s=spin(Math.cos(r))*(1+jag);
 return [x-s*w*(e-b)/L,y+s*w*(c-a)/L,2.45*Math.sin(u*8)+h*spin(Math.sin(r))*(1+jag)]
 });
 if(prev)for(let j=0;j<m;j++){
 let k=(j+1)%m,q=.46+.26*Math.sin(i/n*53)+.14*Math.cos(row[j][1]*1.68)+.13*Math.sin(j*7+i*.44),tone=stone.map((v,k)=>v*(1-q)+q*dark[k]);
 face(prev[j],prev[k],row[k],tone);face(prev[j],row[k],row[j],tone)
 }
 prev=row
}

}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
