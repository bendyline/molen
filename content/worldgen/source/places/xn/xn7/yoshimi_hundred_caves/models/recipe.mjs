// Yoshimi Hundred Caves. Local metres, +X east and +Z south before heading.
import { rgb, tri, quad4, abox, fbox, facade, lathe, gableRoof, extrude } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "yoshimi_hundred_caves",
  "title": "Yoshimi Hundred Caves",
  "anchor": [
    139.42132228,
    36.03974159
  ],
  "heading": 68,
  "description": "Several staggered tiers of dark, roughly square tomb apertures puncture a low tuff slope, below a scrubby crest.",
  "estimates": [
    "Irregular rock surface, distribution and depth of openings, extent and orientation interpreted from available references. Internal rooms omitted."
  ],
  "sources": [
    {
      "date": "2026-12-28",
      "creator": "Qualla contributors and Wikipedia contributors",
      "url": "https://qualla.com/yoshimi-hundred-caves/",
      "license": "CC BY-SA 4.0",
      "facts": "Yoshimi Hundred Caves story identification and geographic context. 219 openings roughly one metre across."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:Hundred_Caves_of_Yoshimi_-_front_b_-_2018-4-1.jpg",
      "creator": "Nesnad",
      "license": "CC BY 4.0",
      "facts": "Several staggered tiers of dark, roughly square tomb apertures puncture a low tuff slope, below a scrubby crest."
    },
    {
      "date": "2026-12-28",
      "url": "https://www.openstreetmap.org/node/2015061934",
      "creator": "© OpenStreetMap contributors",
      "license": "ODbL 1.0 (https://www.openstreetmap.org/copyright)",
      "facts": "Mapped 吉見百穴 point for local placement. Qualla world.pmtiles, Protomaps extract of 2026-10-21."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:Hundred_Caves_of_Yoshimi_-_cave_entrance_-_2018-4-1.jpg",
      "creator": "Nesnad",
      "license": "CC BY 4.0",
      "facts": "Apertures have irregular rough corners and short inward returns."
    }
  ],
  "camera": [
    0.34,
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
const gable=(x,z,y,w,t,h,c,edge='c8bca8')=>gableRoof(out,'roof',[x-w/2,z],[x+w/2,z],t,y,y+h,col(c),{endSlot:'stone',endColor:col(edge)});

const id=4484;
const jp=id===4484,W=jp?111:42,H=jp?20:23,shift=jp?.57:.23;
const tiers=jp?[20,30,41,42,36,23,18,9]:[5,7,8,7,5,3];
const offsets=jp?[5,0,-2,-2,-4,-6,-9,-14]:[-2,-2,0,1,1,-2],holes=[];
for(let j=0;j<tiers.length;j++){
 const count=tiers[j];
 for(let i=0;i<count;i++){
 const x=offsets[j]+(i+.5-count*.5)*(jp?2.02:3.73)+.4*Math.sin(23*i+j);
 const y=(jp?1.2:2)+j*(jp?1.93:2.65)+.32*Math.sin(i+3*j);
 holes.push([x,y,(jp?.53:.86)*(1+.16*Math.cos(i*64)),(jp?.48:.79)*(1+.17*Math.sin(i*6.37))])
 }
}
const rock=rgb(jp?'b39c77':'b59d7d'),top=rgb(jp?'5b6630':'8c8e56'),hole=rgb('2b221c');
const n=[22,53,110,220][d],m=[11,25,52,105][d];
const noise=(x,y)=>.42*Math.sin(x*1.36+id)*Math.cos(y*.77)+.24*Math.sin(y*2.9+x*.46)+.13*Math.cos(x*3.3+Math.sin(y*4))+.082*Math.sin(x*7.2-y*4.8);
const yAt=x=>H*(.96-.26*(x/W*2)**4+.053*Math.sin(.4*x)+.083*Math.sin(.15*x));
function point(i,j){
 const u=i/n-.5,v=j/m,x=W*u,k=Math.min(1,v*1.31),t=Math.max(0,(v-.76336)/.23664);
 let y=(yAt(x)*k-.15)*(1-t)-.4*t;
 const a=noise(x,y),z=-yAt(x)*k*shift+.94*a+.058*W*Math.sin(u*11)-H*t*.93;
 let q=0;
 if(v<.76)for(const [cx,cy,w,h]of holes){
 const dist=Math.max(Math.abs(x-cx)/w,Math.abs(y-cy)/h);
 if(dist<1.3)q=Math.max(q,Math.min(1,(1.27-dist)*2.3))
 }
 return [[x,y,z-q*(jp?1.18:1.92)],q,k,a]
}
let last;
for(let j=0;j<=m;j++){
 const row=Array.from({length:n+1},(_,i)=>point(i,j));
 if(last)for(let i=0;i<n;i++){
 let a=last[i],b=last[i+1],c=row[i+1],e=row[i];
 const q=Math.min(1,(a[1]+b[1]+c[1]+e[1])*.36),green=Math.max(0,Math.min(1,(a[2]-.82)*5+.27*a[3]));
 const clr=rock.map((v,k)=>((1-green)*v+green*top[k])*(1-q)*(.91+.22*a[3])+hole[k]*q);
 tri(out,'stone',a[0],b[0],c[0],clr);tri(out,'stone',a[0],c[0],e[0],clr)
 }
 last=row
}
if(!jp&&d){
 for(let n=0;n<23;n++)box(-8+n*.25,-1.09+n*.085,n*.18,.32,3,.25,'b19772')
}
for(let k of [0,n])for(let j=0;j<m;j++){
 let a=point(k,j)[0],b=point(k,j+1)[0],o=[a[0],-.33,-H*.66];
 tri(out,'stone',o,k?b:a,k?a:b,rock)
}

}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
