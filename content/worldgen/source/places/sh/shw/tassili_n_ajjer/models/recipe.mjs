// Tassili n'Ajjer — A section of Tassili n’Ajjer’s stone forest. Jointed red sandstone stacks and natural arches rise from a gently sloping plateau.
export const site = {
  "id": "tassili_n_ajjer",
  "title": "Tassili n'Ajjer",
  "anchor": [
    9,
    25.66666667
  ],
  "heading": 0,
  "description": "A section of Tassili n’Ajjer’s stone forest. Jointed red sandstone stacks and natural arches rise from a gently sloping plateau.",
  "estimates": [
    "Regional sample at the story point. The 33 by 33 height samples constrain broad ground slope only. Add illustrative narrow joint corridors, erosional fluting and arches using staggered rows. No individual rock art site is marked."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/tassili-n-ajjer-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "A vast Algerian sandstone plateau whose name means 'plateau of rivers' - now bone dry, but carved into a stone forest and painted with one of the greatest galleries of prehistoric art on Earth."
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/8601/6982.png",
      "license": "Mapzen Terrain Tiles, open data. See https://github.com/tilezen/joerd/blob/master/docs/attribution.md",
      "facts": "33 × 33 terrain height samples in metres at the story site."
    }
  ],
  "elevation": 916,
  "groundCutout": {
    "outline": [
      [
        -486,
        -486
      ],
      [
        486,
        -486
      ],
      [
        486,
        486
      ],
      [
        -486,
        486
      ]
    ],
    "basis": "The solid model overlaps the interior opening along all four edges."
  }
};
export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_sandstone_raw",
    "roughness": 0.83,
    "metallic": 0
  }
};
import { abox, extrude, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// Local metres. Profiles run from the bottom up with two horizontal radii.
export function build(out, level) {
 const L=level,S=(a,b,c,d)=>[a,b,c,d][L],tau=2*Math.PI,cos=Math.cos,sin=Math.sin;
 const shade=(color,f=1)=>rgb(color).map(v=>Math.min(1,v*f))
 function profile(x,z,bands,c,n=8,jitter=0,slot='wall',phase=0){
   const rings=bands.map(([y,a,b=a,u=0,v=0],j)=>Array.from({length:n},(_,i)=>{
     const t=phase+tau*i/n,k=1+jitter*(.6*sin(3*t+x)+.3*cos(5*t-z)+.1*cos(j+t*2))
     return [x+u+a*k*cos(t),y,z+v+b*k*sin(t)]
   }))
   for(let i=0;i<n;i++){
     const k=(i+1)%n
     for(let j=1;j<rings.length;j++){
       const a=rings[j-1],b=rings[j],v=shade(Array.isArray(c)?c[(j-1)%c.length]:c,1+jitter*cos(3*i))
       tri(out,slot,a[i],b[i],b[k],v);tri(out,slot,a[i],b[k],a[k],v)
     }
     if(i>0&&i<n-1){
       const a=rings[0],b=rings.at(-1)
       tri(out,slot,a[0],a[i],a[k],shade(Array.isArray(c)?c[0]:c))
       tri(out,slot,b[0],b[k],b[i],shade(Array.isArray(c)?c[(rings.length-2)%c.length]:c))
     }
   }
 }
 function rock(x,y,z,a,h,b,c,n=S(5,8,11,16),j=.14){
   profile(x,z,[[y,a*.92,b*.87],[y+.52*h,a,b],[y+.86*h,a*.79,b*.8,a*.07],[y+h,a*.42,b*.36]],c,n,j)
 }

 const rows=[[906,908,907,907,908,910,911,910,908,906,906,907,908,908,908,908,908,908,907,908,909,908,908,907,906,907,908,907,907,905,903,905,907],[907,909,908,909,908,909,910,909,907,906,906,907,910,910,909,908,909,909,908,910,910,910,909,908,908,909,910,910,909,907,904,905,906],[910,910,909,910,909,909,909,908,908,906,906,909,911,910,909,909,909,909,909,909,910,910,910,909,909,910,911,911,911,909,906,907,909],[911,910,909,910,910,910,909,909,909,908,906,909,911,910,909,909,909,909,909,909,910,911,911,910,910,911,911,912,911,910,910,910,910],[913,910,910,910,911,911,910,910,911,909,909,908,910,910,910,909,911,910,909,911,912,912,910,910,911,912,912,913,912,912,912,912,911],[913,913,912,911,913,913,911,911,911,910,909,908,909,910,912,912,912,911,911,913,913,913,911,911,912,913,912,913,912,912,913,912,911],[914,915,913,912,913,913,912,911,911,910,909,909,911,912,913,914,913,913,912,912,913,913,913,913,913,913,913,913,913,913,914,913,912],[914,914,914,912,913,915,914,912,910,909,909,911,913,914,915,914,915,915,913,912,913,913,915,915,915,914,914,915,915,915,915,914,914],[914,914,913,913,914,915,914,912,909,909,910,911,913,914,914,915,915,916,915,912,913,914,916,916,915,914,915,916,917,916,915,914,914],[915,914,913,913,914,915,914,911,910,910,911,912,913,914,915,915,916,917,916,913,913,913,915,915,914,913,914,915,916,916,915,913,913],[916,915,915,913,913,913,913,912,912,912,912,914,915,915,914,914,915,917,916,915,913,913,914,914,914,914,914,915,916,915,914,913,912],[916,916,915,913,913,913,913,913,913,914,913,914,916,915,914,913,915,917,917,916,915,916,915,914,914,914,915,916,917,916,915,913,912],[915,915,914,913,913,913,914,914,915,914,913,914,916,915,914,914,916,918,917,918,917,917,916,916,916,916,915,915,916,916,915,913,912],[915,915,914,913,914,915,916,917,916,914,913,916,917,917,914,914,916,917,916,916,917,918,919,917,916,915,914,915,917,917,917,916,914],[915,915,915,915,916,916,916,919,919,917,916,917,918,917,915,915,917,918,916,916,918,920,921,918,916,915,915,916,917,918,919,918,916],[913,914,915,917,918,918,918,921,922,921,920,919,919,918,917,916,919,919,919,919,920,921,921,918,917,915,916,916,918,919,919,918,916],[915,914,916,918,920,920,921,922,923,922,921,920,921,921,918,918,919,920,920,920,919,919,920,918,916,916,915,917,918,920,919,917,917],[916,916,917,919,921,921,922,922,923,922,920,920,921,920,919,919,919,919,920,919,919,919,920,919,918,917,917,917,919,920,918,917,917],[918,918,919,920,921,922,922,923,923,922,922,921,922,922,920,919,919,920,920,920,919,919,921,921,920,919,918,918,919,919,918,917,917],[920,919,919,921,922,922,923,924,924,923,922,922,922,922,920,919,919,920,920,920,919,919,920,921,919,918,918,919,919,919,919,918,917],[921,920,919,920,921,922,923,925,926,923,922,922,922,922,921,920,919,920,921,921,920,918,919,919,919,919,919,919,920,920,920,919,919],[923,922,920,921,922,922,923,925,925,923,923,923,923,923,922,921,921,921,921,922,921,919,919,920,919,920,920,920,920,920,920,920,920],[925,923,922,922,924,924,925,926,925,924,923,922,922,922,922,923,924,922,922,921,922,922,922,921,921,922,922,921,920,920,920,921,921],[927,925,924,924,925,925,926,926,926,924,923,921,922,923,923,924,924,923,923,923,922,922,922,922,924,925,925,924,922,922,923,923,922],[929,927,926,925,925,925,926,926,926,924,924,923,925,926,926,926,925,924,924,924,922,922,922,923,925,927,926,925,923,923,924,923,922],[930,929,926,925,926,926,926,926,926,924,924,925,925,926,926,926,925,925,925,925,923,921,921,923,924,925,925,924,923,924,924,923,921],[928,926,926,927,927,927,927,927,926,927,927,926,926,926,926,926,926,925,925,926,924,923,923,922,922,923,924,924,924,925,925,924,924],[927,925,926,926,926,926,928,927,927,927,928,927,926,927,927,927,925,924,924,924,924,924,924,923,921,922,924,925,924,925,925,925,927],[927,927,928,928,926,926,927,927,927,926,926,927,927,927,927,927,925,924,924,925,926,926,925,924,923,923,925,926,925,924,924,926,928],[929,930,929,929,928,927,928,929,928,927,926,926,928,928,928,928,928,925,925,926,928,928,926,926,925,925,926,926,925,925,925,926,928],[931,931,929,929,928,928,929,930,930,928,927,926,928,928,928,928,928,926,925,926,928,928,927,926,925,925,925,925,924,926,927,928,928],[931,931,930,929,929,929,929,930,931,931,930,928,927,927,927,927,927,927,926,927,928,928,926,925,925,924,924,923,923,925,928,928,927],[930,931,932,930,929,929,930,930,931,932,931,929,928,926,926,926,926,926,926,926,926,926,926,925,925,924,923,923,923,925,927,927,925]]
 const w=1000,d=1000
 const N=S(8,23,64,128)
 const height=(x,z)=>{
  const u=32*(x/w+.5),v=32*(z/d+.5),i=Math.min(31,Math.floor(u)),j=Math.min(31,Math.floor(v))
  const interp=a=>a[i]+(a[i+1]-a[i])*(u-i)
  const h=interp(rows[j])*(1+j-v)+interp(rows[j+1])*(v-j)
  return h-site.elevation
 }
 const pt=(i,j)=>{let x=(i/N-.5)*w,z=(j/N-.5)*d;return [x,height(x,z),z]}
 const base=p=>[p[0],-28,p[2]]
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){
   const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),e=pt(i,j+1)
   const hue=a[1]<1?'d69562':'c2824e'
   const tone=shade(hue,.965+.035*sin(a[0]*.73+a[2]*.32))
   tri(out,'wall',a,e,c,tone);tri(out,'wall',a,c,b,tone)
   function edge(p,q){quad4(out,'wall',p,q,base(q),base(p),rgb('966741'))
     tri(out,'wall',base(p),base(q),[0,-28,0],rgb('755138'))}
   if(!i)edge(e,a)
   if(!j)edge(a,b)
   if(i===N-1)edge(b,c)
   if(j===N-1)edge(c,e)
 }

 for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
   const theta=3.12*sin(i*11.19+j*13.03+1)
   const x=i*142+53*sin(1.83*i+3.93*j)+j*42,z=j*207+57*cos(i*4.8+j*1.21)-i*11,y=height(x,z)-11,h=61+34*sin(3.8*j+i*5.1)
   const stacks=S(1,2,4,8)
   for(let k=0;k<stacks;k++){
     const t=theta+2.39*k
     const u=x+(k?60+23*cos(k*7+theta):0)*cos(t),v=z+(k?68+32*sin(k+theta):0)*sin(t)
     const a=k?24+11*cos(t):48+13*sin(theta),b=k?29+15*sin(t*3):56+17*cos(theta),H=h*(k?.73+.32*cos(k+theta):1)
     profile(u,v,[[y,a,b],[y+H*.36,a*.85,b*.82],[y+H*.91,a*.66,b*.69],[y+H,a*.49,b*.54]],['7c6051','68504a','8d7260'],S(4,7,11,19),.22)
   }
 }
 for(let i of [-1,1]){
   let x=i*186,z=337,y=height(x,z)
   for(let s of [-1,1])rock(x+35*s,y-9,z,24,85,31,'6b5950',S(5,9,14,26))
   rock(x,y+48,z,46,27,18,'806358',S(5,9,14,26))
 }



 if(L>1)for(let j=0;j<S(0,0,18,110);j++){
  let x=278*cos(7*j),z=309*sin(j*4),y=height(x,z),r=11+6*sin(j*2)
  rock(x,y-r*.32,z,r,r*.99,r*.87,j%2?'705c4d':'887366',S(5,5,7,11))
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
