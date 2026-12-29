// Beauty Cave. Local metres, +X east and +Z south before heading.
import { rgb, tri, quad4, abox, fbox, facade, lathe, gableRoof, extrude } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "beauty_cave",
  "title": "Beauty Cave",
  "anchor": [
    120.37287229,
    22.35301476
  ],
  "heading": 143,
  "description": "The Little Liuqiu entrance area is a very narrow cleft between vertically fluted, pitted walls in a coral outcrop. Exposed portal and lip only.",
  "estimates": [
    "Aspect inferred from the surrounding slope.",
    "Exterior interpretation from imagery. The profile, slope return and unresolved dimensions are approximate. The dark return behind the entrance does not model subterranean chambers."
  ],
  "sources": [
    {
      "date": "2026-12-28",
      "creator": "Qualla contributors and Wikipedia contributors",
      "url": "https://qualla.com/beauty-cave/",
      "license": "CC BY-SA 4.0",
      "facts": "Beauty Cave story identification and geographic context."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:Cave_in_the_Cave_of_Beautiful_Maiden_Cave,_Lamay_Island_02.JPG",
      "creator": "Taiwania Justo",
      "license": "CC BY-SA 4.0",
      "facts": "The Little Liuqiu entrance area is a very narrow cleft between vertically fluted, pitted walls in a coral outcrop."
    },
    {
      "date": "2026-12-28",
      "url": "https://www.openstreetmap.org/node/12548600530",
      "creator": "© OpenStreetMap contributors",
      "license": "ODbL 1.0 (https://www.openstreetmap.org/copyright)",
      "facts": "Mapped cave_entrance point for local placement. Qualla world.pmtiles, Protomaps extract of 2026-10-21."
    },
    {
      "date": "2026-12-28",
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/27339/14295.png",
      "creator": "Mapzen Terrain Tiles and contributors",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "A 90 m neighbourhood informs an approximate downhill aspect only."
    },
    {
      "date": "2026-12-28",
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/27339/14296.png",
      "creator": "Mapzen Terrain Tiles and contributors",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "A 90 m neighbourhood informs an approximate downhill aspect only."
    },
    {
      "date": "2026-12-28",
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/27340/14295.png",
      "creator": "Mapzen Terrain Tiles and contributors",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "A 90 m neighbourhood informs an approximate downhill aspect only."
    },
    {
      "date": "2026-12-28",
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/27340/14296.png",
      "creator": "Mapzen Terrain Tiles and contributors",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "A 90 m neighbourhood informs an approximate downhill aspect only."
    },
    {
      "date": "2026-12-28",
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/27341/14295.png",
      "creator": "Mapzen Terrain Tiles and contributors",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "A 90 m neighbourhood informs an approximate downhill aspect only."
    },
    {
      "date": "2026-12-28",
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/27341/14296.png",
      "creator": "Mapzen Terrain Tiles and contributors",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "A 90 m neighbourhood informs an approximate downhill aspect only."
    }
  ],
  "camera": [
    0.31,
    0.34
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

const mouth={"width":1.36,"height":3.5,"span":6.8,"rise":5,"profile":[0,0.8888888888888888,1,1,1,1,0.7777777777777778,0.4444444444444444,0],"rock":"998f7f","tint":"71695c","surface":"536028","id":4218,"lean":0.38};
// Irregular profile sampled on the photographed mouth. The rock shell rolls
// back into the slope. A dark return behind the lip suggests passage depth.
const {width:W,height:H,span:B,rise:R,profile,rock,tint,surface,id,lean=0,ledge=0,river,walk,gate}=mouth;
const scale=Math.min(W,H),N=(walk?[20,40,72,165]:[20,40,86,174])[d],J=[14,29,72,149][d],seed=id%31;
const noise=(u,v)=>.48*Math.sin(4*u+1.4*Math.sin(v*6)+seed)*Math.cos(v*3.7+seed)+.25*Math.cos(13*v+Math.sin(u*5.4)+7*u)+.17*Math.sin(24*u+9*v)*Math.cos(17*v+3*u)+.066*Math.sin(u*57+Math.sin(v*29))*Math.sin(v*53+seed)+.034*Math.cos(u*111+seed+v*107)+.017*Math.cos(u*173-3*seed+v*189);
const fade=(q,s)=>q.map(v=>Math.min(1,v*Math.max(0,s))),mix=(a,b,s)=>a.map((v,i)=>v+(b[i]-v)*Math.max(0,Math.min(1,s)));
const stone=rgb(rock),stain=rgb(tint),cap=rgb(surface);
const shape=u=>{const k=(u+1)*.5*(profile.length-1),i=Math.min(profile.length-2,Math.floor(k)),t=k-i;return profile[i]*(1-t)+profile[i+1]*t};
const p=(u,j)=>{
 const a=Math.cos((1-u)*Math.PI/2),b=shape(a),k=1-a*a,f=seed+.7,depth=Math.min(.43*W,.29*W+.08*R);
 const flake=noise(a*2+f,j*1.7);
 const x=W*.5*a+lean*b+scale*.093*flake;
 const y=H*(b+.104*k*noise(a*2+f,0))-.035*H;
 let z=scale*(.12*Math.sin(a*7+seed)+.085*noise(a,0)+ledge*k);
 if(j<0){
 const l=-j;
 return [x*(1-.18*l)+.13*W*l*Math.sin(l*2+seed),y*(1-.33*l)+k*scale*.14*l*noise(a*2,j),z-depth*l]
 }
 let v=Math.min(1,j),t=Math.max(0,j-1);
 const shoulder=Math.max(0,k)**.48*(1+.15*noise(a*2+seed,1.3));
 const dx=x+(B-W)*.5*a*v+.042*W*v*noise(a*1.4,j*.6)+-.23*B*t*a;
 const dy=y*(1-v)+v*(R*shoulder-.065*H);
 const rift=Math.sin(26*dy/R+3*a+1.3*noise(a,dy/R))+ .6*Math.sin(dy/R*95+a*7);
 const dz=z*(1-.68*v)+scale*v*(.17*flake+.07*rift-.05)-.11*B*v*a*a+.05*W*v*Math.sin(a*11+seed);
 const m=t**1.7;
 return [dx,(dy+.093*scale*flake*Math.min(v,1))*(1-m)-.08*H*t,dz-((.39*B+.14*R)+Math.abs(dz)*.75)*t];
};
const face=(a,b,c,q)=>tri(out,'stone',a,b,c,q);
let prev;
for(let j=0;j<=J;j++){
 const step=Math.round(J*.29),crest=Math.round(J*.74),v=j<=step?(j-step)/step:j<=crest?(j-step)/(crest-step):1+(j-crest)/(J-crest);
 const row=Array.from({length:N+1},(_,i)=>p(i*2/N-1,v));
 for(let i=0;i<N;i++){
  const a=row[i],b=row[i+1],x=a[0]/B*3,y=a[1]/R;
  if(!prev){face(b,a,[b[0],-.05*H,b[2]],rgb('170f0b'));face(a,[a[0],-.05*H,a[2]],[b[0],-.05*H,b[2]],rgb('170f0b'));continue}
  const fol=Math.min(1,Math.max(0,(v-.81)*3.8+noise(x*3,v*2.65)*.89));
  const rub=.84+.18*noise(x*4,v*7)+.12*Math.sin(y*64+1.5*x+noise(x*4,y));
  const strata=.37+.18*Math.cos(y*33+x*3)+.46*noise(x*2+seed,y*2.1);
  const colour=fade(mix(mix(stone,stain,strata),cap,fol),rub*(v<0?.035+.46*(1+v)**3:1));
  face(prev[i],prev[i+1],b,colour);face(prev[i],b,a,colour);
 }
 prev=row;
}
// Shadow under the lip runs out into an irregular threshold of matching scree.
box(0,-.31*W,-.08,.96*W,.012*W,.77*H,'221e1b');const I=[8,14,24,46][d],K=[4,8,15,24][d],sill=(i,j)=>{
 const u=i/I-.5,v=j/K,t=(1+.28*noise(u*4,0))*Math.sqrt(Math.max(.04,1-u*u*3.65));
 return [u*W*1.31,.007+.001*scale*noise(u*8,v*4),-.46*W*(1-v)+v*(.32*scale+.074*W)*t];
};
for(let j=0;j<K;j++)for(let i=0;i<I;i++){
 const a=sill(i,j),b=sill(i,j+1),c=sill(i+1,j+1),e=sill(i+1,j);
 const t=(a[2]+c[2])/(2*scale),q=Math.max(0,Math.min(.94,.19+1.4*t+.09*noise(i/I*5,j/K*5)));
 const floor=mix(rgb('241d19'),stain,q);
 face(a,b,c,floor);face(a,c,e,floor);
}

if(river){
 const [centre,w,shade]=river,L=[4,9,18,34][d],M=2*L;
 const pt=(i,j)=>{const u=i/L-.5,v=j/M-.55;return [centre+w*(u+.085*Math.sin(5*v+seed)+.05*noise(u,v*2)),.035+scale*(.004+.003*noise(3*u,11*v)),v*W*.99]};
 for(let j=0;j<M;j++)for(let i=0;i<L;i++){
 let a=pt(i,j),b=pt(i,j+1),c=pt(i+1,j+1),e=pt(i+1,j);
 const clr=fade(rgb(shade),(.85+.35*noise(i/L,21*j/M))*(.17+.83*Math.min(1,j/M*2)));
 face(a,b,c,clr);face(c,e,a,clr)
 }
}
if(walk){
 const [X,Y,U,T]=walk,posts=Math.max(2,Math.round(T/1.75));
 box(X,T*.18,Y-.21,U,T,.2,'85725a');
 for(let side of [-1,1]){
 let x=X+side*(U*.5-.07);
 box(x,.18*T,Y+.94,.112,T,.097,'847664');
 if(d)for(let i=0;i<=posts;i++)box(x,T*(i/posts-.32),-.12,.1,.1,Y+1.12,'67594d');
 if(d>1){for(let u=1;u<4;u++)box(x,.18*T,Y+.24*u,.06,T,.055,'796753');
 for(let i=0;i<3*posts;i++)box(x,T*(i/(posts*3)-.32),Y,.048,.04,.95,'574b41')}
 }
 if(d>1)for(let i=0;i<7*posts;i++)box(X,T*(i/(7*posts)-.32),Y-.02,U,T/(posts*7)*.97,.04,i%2?'988467':'947d5f')
}
if(gate){
 const [col,U,Y]=gate;
 for(let i=0;i<=(d?16:4);i++)box((i/(d?16:4)-.5)*U,0,-.12,.055,.05,Y+.12,col,'roof');
 for(let i=0;i<3;i++)box(0,-.03,(i+.12)*Y*.32,U,.055,.055,col,'roof');
}
if(id===3033){
 const M=[4,10,26,50][d];
 for(let i=0;i<M;i++){
 const a=i/M;
 const pt=(l,t)=>[(a-.5)*1.65+W*.073+.21*t*Math.sin(i*4)+l,R*(.89-.9*t),.32+scale*(.2+.21*t+.046*Math.cos(i*5))+Math.sin(i*7)*.24*t];
 const q=rgb(i%3?'afd2de':'e1f1ed');
 for(let j=0;j<1+3*d;j++){
 let t=j/(1+3*d),s=(j+1)/(1+3*d);
 face(pt(0,t),pt(0,s),pt(1/M,s),q);face(pt(1/M,s),pt(1/M,t),pt(0,t),q)
 }
 }
}
if(id===5688||id===5489){
 const step=d?(id===5688?10:4):1;
 for(let i=0;i<step;i++)box(0,i*.28,0,2.46,.295,.16*(step-i),'888178');
 for(let k of [-1,1])for(let i=0;i<step;i++)box(1.14*k,i*.28,.16*(step-i),.047,.048,.9,'704238','roof');
 for(let k of [-1,1])for(let i=0;i<step;i++)box(1.14*k,i*.28,.16*(step-i)+.84,.058,.29,.08,'956153','roof');
 if(id===5688){
 for(let k of [-1,1])box(1.13*k,-.18,.5,.27,.56,3.7,'76746a');
 box(0,-.21,4.03,2.58,.6,.57,'dddacf');
 for(let k=-3;k<=3;k++)box(k*.32,.11,4.17,.14,.022,.24,'334153');
 }
}
if(id===3036){
 box(14,2,.12,6,51,.27,'777371');
 for(let x of [11,17])box(x,2,.2,.32,51,.69,'ac9e87');
 if(d)for(let j=-5;j<=4;j++)box(14,j*5,.391,.105,2.6,.012,'f2e2bc');
}
if(id===2942){
 for(let i=0;i<[3,8,17,26][d];i++){
 let x=W*.62+Math.sin(i*4)*.38,h=R*(.49+.15*Math.cos(i*2.5)),r=.02+.05*Math.sin(i*5)**2;
 turn(x,.3+.4*Math.sin(i*4.4),[[0,.6*r],[h*.22,r],[h,1.6*r]],d>1?9:4,'63573e','stone')
 }
}
if(d){
 const count=[0,5,15,37][d],M=[0,6,8,12][d];
 for(let i=0;i<count;i++){
 const k=Math.sin(i*5.7+seed),x=(.26+Math.abs(k)*.3)*W*(i%2?1:-1),z=scale*(.13+.33*Math.cos(i*4+seed)**2);
 if(river&&Math.abs(x-river[0])<river[1]*.46||walk&&Math.abs(x-walk[0])<walk[2]*.57)continue;
 const r=scale*(.009+.059*Math.sin(i*1.7+seed)**6);
 turn(x,z,[[-r*.5,r,r*.84],[r*.45,r*1.2,r*.91],[r*1.06,r*.61,r*.57],[r*1.17,r*.31]],M,fade(stone,.56+.6*Math.abs(k)),'stone')
 }
}

}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
