// Daskalopetra monument — Qualla 4558
export const site={
  "id": "daskalopetra_monument",
  "title": "Daskalopetra monument",
  "anchor": [
    26.13424796,
    38.42221966
  ],
  "heading": -90,
  "description": "The rock shrine at Daskalopetra. East-facing niche worn into a battered monolith on a pitted bench of fractured grey rock. Represents the surviving form, without restoring the reliefs.",
  "estimates": [
    "The mapped node is site control. The adjacent story coordinate is about 58 m west. Approximate shelf extent, profile and fractures interpreted from oblique imagery. No retaining wall or nearby trees included.",
    "Bench edges, face recess, erosion and exposed height above ground estimated. No identifiable features added to worn relief."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/daskalopetra-monument-wp",
      "license": "Qualla story overlay, textual facts",
      "date": "2026-12-28",
      "facts": "A rock-cut shrine above the sea near Vrontados, traditionally remembered as the seat where Homer taught, and quite possibly the oldest known sanctuary of the goddess Cybele in the Greek world."
    },
    {
      "url": "https://commons.wikimedia.org/wiki/File:%CE%94%CE%91%CE%A3%CE%9A%CE%91%CE%9B%CE%9F%CE%A0%CE%95%CE%A4%CE%A1%CE%91_%CE%A0%CE%95%CE%A4%CE%A1%CE%91_%CE%9F%CE%9C%CE%97%CE%A1%CE%9F%CE%A5.jpg",
      "creator": "FLIOUKAS",
      "license": "CC BY-SA 4.0",
      "date": "2026-12-28",
      "facts": "Worn squared boss, high back and left corner chipping, broad basal apron, vertical grooves either side of the faint central projection, low fractured slab, earth-filled angular channels and mottled light grey stone."
    },
    {
      "url": "https://www.openstreetmap.org/node/4428715508",
      "license": "ODbL 1.0 © OpenStreetMap contributors, Qualla Protomaps z15 (2026-10-21)",
      "date": "2026-12-28",
      "facts": "Site position from the mapped label for Δασκαλόπετρα."
    },
    {
      "url": "https://en.wikipedia.org/wiki/Daskalopetra_monument",
      "license": "CC BY-SA 4.0",
      "creator": "Wikipedia contributors",
      "date": "2026-12-28",
      "facts": "Shrine niche opens east, with low benches opposing and flanking it."
    },
    {
      "url": "https://www.academia.edu/130293068/Carving_yourself_a_niche_in_Anatolia_Phrygian_rock_cut_monuments_in_a_regional_context",
      "date": "2026-12-28",
      "license": "Published dimension only. No imagery reproduced.",
      "facts": "Surviving block projects approximately 80 cm above the platform."
    }
  ]
};
import {rgb,tri} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces={rock:{slot:'wall',graph:'stone_sandstone_raw',roughness:.96,metallic:0}};
export function build(out,level) {
 const {sin,cos,abs,pow,min,max,exp}=Math;
 const n=20<<level,k=1<<level,clamp=x=>min(1,max(0,x)),bell=x=>exp(-x*x),rock=rgb('b7b2ac'),earth=rgb('91765a');
 const grain=(x,y,z)=>.45*sin(x*22+y*18-z*9+2.7*sin(z*17+4*x))*cos(z*15+2*y+2*sin(x*24-y*11))+.33*cos(x*37+z*48+y*36+2*sin(z*29+y*12-x*7))*sin(z*21+y*16)+.22*sin(x*89+y*61+z*66+2*sin(y*37+x*98+z*31));
 const irregular=(t)=>.028*sin(7*t)+.034*cos(5*t+.5)+.037*cos(3*t+.2)+.018*sin(22*t);
 function node(i,j){
   const t=i*Math.PI*2/n,c=cos(t),s=sin(t);
   const cuboid=1/pow(c**5*c+s**5*s,1/6),weather=irregular(t);
   const shell=cuboid*(1+weather*.76),top=.813-.033*c-.031*s;
   let u=j/k,x,z,h,soil=0;
   if(u<=10){
     // A worn pediment, a shallow protected recess and squared flanks blend into the outcrop.
     let a=min(1,u/3),v=clamp((u-3)/6),foot=clamp(u-9),q=a*shell*(.91+.08*clamp(u-3)+.05*v+.45*foot);
     x=.467*c*q;z=.428*s*q;
     h=top-.072*a*a-.661*v-.057*foot;
     const recess=clamp((s-.53)*3)*clamp(1.95-abs(x)*4.3)*sin(v*Math.PI);
     z+=recess*(-.096+.081*bell(x/.076)+.03*bell((v-.72)/.15));
     x+=v*.022;
     if(u<4)h-=.068*bell((x+.29)/.08)*bell((z-.14)/.16);
     if(u>=3&&u<=9){let p=grain(x,h,z)*.016*sin(v*Math.PI);x+=c*p;z+=s*p;}
   }else{
     const a=(u-10)/13,q=shell*1.515;
     const rim=1/pow(c**4+s**4,.25)*(1+clamp((a-.54)*2.2)*(weather+.029*sin(17*t+.4)+.035*cos(10*t)-.123*bell((t-2.2)/.1)-.148*bell((t-1.03)/.107)));
     x=(.467*c*q+.022)*(1-a)+3.18*c*rim*a;
     z=.428*s*q*(1-a)+(3.87*s*rim+.77)*a;
     const g=(d,w)=>bell(d/w);
     const cuts=max(g(abs(x)-1.59+.043*sin(z*9)-.31*max(0,z-2.9),.105)*clamp(z+.75),
       g(z-3.14+.155*x+.06*sin(6*x),.122)*clamp(2.32-abs(x)),
       g(x+.33*z-.26+.067*cos(z*10),.095)*clamp(z-1.32),
       g(z-.67*x+1.42+.09*sin(x*9),.11)*clamp(a*3));
     const bench=max(g(abs(x)-1.87,.235)*clamp(z+.1)*clamp(4-z),g(z-3.58,.266)*clamp(2.33-abs(x)));
     h=.021+.06*sin(x*5+z)*cos(z*3)*a+.073*bench-.14*cuts-.16*clamp((a-.83)*6)+.035*sin(x*4-z*3)*a;
     soil=clamp(1.5*cuts-.21);
   }
   const rough=grain(x,h,z),shade=grain(z*1.71,x*2.9,h*2.1);
   h+=rough*(u<10?.017:.021)+.007*shade;
   const tone=.90+.17*rough+.29*shade-.28*clamp(4*(.39-rough*shade)-1.89);
   return [[x,h+.21,z],rock.map((v,l)=>tone*((1-soil)*v+soil*earth[l]))];
 }
 function face(a,b,c){
   tri(out,'rock',a[0],b[0],c[0],a[1].map((x,l)=>.45*x+.3*b[1][l]+.25*c[1][l]));
 }
 const crown=node(0,0),bed=[[0,-.157,0],earth];
 let last;
 for(let j=1;j<=23*k+1;j++){
   const ring=Array.from({length:n},(_,i)=>j>23*k?[[last[i][0][0],-.157,last[i][0][2]],earth]:node(i,j));
   for(let i=0;i<n;i++){
     const f=(i+1)%n;
     if(last){face(last[i],last[f],ring[i]);face(last[f],ring[f],ring[i]);}
     else face(crown,ring[f],ring[i]);
     if(j>23*k)face(bed,ring[i],ring[f]);
   }
   last=ring;
 }
}




export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
