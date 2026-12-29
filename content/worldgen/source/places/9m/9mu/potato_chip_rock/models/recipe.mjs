// Potato Chip Rock. Local metres, +X east and +Z south before heading.
import { rgb, tri, quad4, abox, fbox, facade, lathe, gableRoof, extrude } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "potato_chip_rock",
  "title": "Potato Chip Rock",
  "anchor": [
    -116.97422056,
    33.0092209
  ],
  "heading": 11,
  "description": "A paper-thin granite edge sweeps out from the summit boulder, rising to a narrow unsupported tip.",
  "estimates": [
    "Profiles are inferred from the exposed faces. Orientation, hidden flanks, weathering and minor outcrops are approximate."
  ],
  "sources": [
    {
      "date": "2026-12-28",
      "creator": "Qualla contributors and Wikipedia contributors",
      "url": "https://qualla.com/potato-chip-rock/",
      "license": "CC BY-SA 4.0",
      "facts": "Potato Chip Rock story identification and geographic context. Fourteen feet of unsupported granite."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:Potato_Chip_Rock.jpg",
      "creator": "Hpolaris",
      "license": "CC BY-SA 4.0",
      "facts": "A paper-thin granite edge sweeps out from the summit boulder, rising to a narrow unsupported tip."
    },
    {
      "date": "2026-12-28",
      "url": "https://www.openstreetmap.org/node/4476432892",
      "creator": "© OpenStreetMap contributors",
      "license": "ODbL 1.0 (https://www.openstreetmap.org/copyright)",
      "facts": "Mapped Potato Chip Rock point for local placement. Qualla world.pmtiles, Protomaps extract of 2026-10-21."
    }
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

const [id,tones,stones,profiles]=[5259,"d8bf9a b29e81 dbcaad",[[1.7,0,0,6.3,3.83,5.56,-0.24,0.76,0.115,"granite"],[3.16,-1.15,0,4.42,4.4,5.37,0.15,0.76,0.1,"granite"]],{"granite":[[-0.11,0,0,0.43,0.415],[0.09,0.005,0.015,0.48,0.484],[0.29,0.022,0.014,0.51,0.49],[0.59,0.045,0,0.46,0.44],[0.73,0.065,-0.034,0.419,0.395],[0.89,0.083,-0.067,0.279,0.31],[0.975,0.115,-0.066,0.14,0.15],[1,0.142,-0.073,0.015,0.018]]}];
// Each ring lists height, east and south offset, and radii along X and Z.
// Low-frequency displacement sets the major fractures. Smaller harmonics
// follow the dip of each bed while keeping a shared ring across the seam.
const face=(a,b,c,q)=>tri(out,'stone',a,b,c,q);
const clamp=x=>Math.max(0,Math.min(1,x));
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*clamp(t));
const [base,fracture,lichens]=tones.split(' ').map(rgb);
const rough=(u,v)=>.38*Math.sin(3*u+id+v)*Math.cos(v*.4)+.23*Math.sin(7*u-2+v*2)+.17*Math.cos(13*u+v*.5)+.095*Math.cos(21*u+v*8)+.07*Math.sin(35*u-v*15)+.034*Math.cos(67*u+12*v)+.021*Math.sin(113*u-v*49);
const R=(v,p)=>Math.sign(v)*Math.abs(v)**p;
function rock([x,z,y,w,h,t,angle,power,noise,profile],index){
 const count=stones.length;
 const K=id===5259?[290,1320,6300,28000][d]:[360,1750,7340,30800][d];
 const weight=Math.sqrt((Math.abs(w)+Math.abs(t))*h),sum=stones.reduce((a,c)=>a+Math.sqrt((Math.abs(c[3])+Math.abs(c[5]))*c[4]),0);
 const allot=K*(weight*.67/sum+.33/count);
 const N=Math.max(5,Math.floor(Math.sqrt(2.15*allot))),M=Math.max(3,Math.floor(allot/N)-1);
 const c=Math.cos(angle),s=Math.sin(angle),layer=profiles[profile],seed=index*5.49;
 const point=(i,j)=>{
 const a=i/N*Math.PI*2,l=j/M*(layer.length-1),k=Math.min(layer.length-2,Math.floor(l));
 const [Y,X,Z,W,T]=layer[k].map((v,m)=>v+(layer[k+1][m]-v)*(l-k));
 const rip=rough(a+seed,Y*2.3),dip=Y*47+Math.sin(a+seed)*2;
 const ridge=.1*Math.sin(5*a+Math.sin(Y*4))+.43*Math.cos(11*a+seed)+.18*Math.cos(27*a-.6*Y)+.23*Math.cos(dip)+.1*Math.sin(dip*4);
 const stratified=id===3828||id===4121;
 const apex=clamp(W*4);
 const taper=1+noise*(rip*.75+(stratified?.32:.13)*ridge)*apex;
 
 const U=(X+W*R(Math.cos(a),power)*taper)*w,V=(Z+T*R(Math.sin(a),power)*taper)*t;
 const cup=id===5656?.086*([-.42,.23,1.43,2.31,3.21].reduce((s,p)=>s+Math.exp(-1*((Math.cos(a)-Math.cos(p))**2+(Math.sin(a)-Math.sin(p))**2)*69-185*(Y-.81-.13*Math.cos(p))**2),0)):0;const level=y-cup+h*(Y+noise*(.087*rough(U/w*3+seed,V/t*9+Y*2)+.065*rip*apex)*Math.min(1,15*W));
 let shade=.48+(stratified?.24:.023)*Math.sin(dip*.59)+.38*rough(a*2+seed,Y*6)+.23*rough(a*7+Y*2,37*Y)+.135*Math.sin(17*a+Y*3.66);
 if(id===3107)shade+=.22*Math.cos(a*13+.8*Math.sin(Y*8))+Math.max(0,.27-Y)*1.63;
 if(id===4121)shade+=.15*Math.cos(dip*1.4);
 shade=shade*apex+(.48+.32*rough(U/w*7,V/t*24))*(1-apex);const moss=clamp((Y-.8)*3+.78*rough(U/w*4,V/t*13)*.72-.14);
 return [[x+c*U-s*V,level,z+s*U+c*V],blend(blend(base,fracture,shade),lichens,moss)]
 };
 let prev;
 for(let j=0;j<=M;j++){
 const row=Array.from({length:N},(_,i)=>point(i,j));
 for(let i=0;i<N;i++){
 const k=(i+1)%N,a=row[i][0],b=row[k][0],colour=row[i][1];
 if(prev){face(prev[i][0],a,b,colour);face(prev[i][0],b,prev[k][0],blend(colour,prev[k][1],.27))}
 if(!j||j===M){
 const [Y,X,Z]=j?layer.at(-1):layer[0],centre=[x+c*X*w-s*Z*t,y+h*Y,z+s*X*w+c*Z*t];
 face(centre,j?b:a,j?a:b,colour)
 }
 }
 prev=row;
 }
}
stones.forEach(rock);

const n=[8,18,38,72][d],m=[3,5,11,17][d];
const vertex=(i,j,top)=>{
 const v=i/n,t=j/m-.5;
 return [-4.71+6.31*v+Math.abs(t)**3*.66,4.62-1.08*v+.22*Math.sin(v*3.36)+.1*t+.037*Math.sin(14*v)-(!top?(.067+.53*v**1.7):0),t*(.91+1.92*v)+Math.sin(v*5)*.222]
};
const q=(a,b,c,d,shade=base)=>{face(a,b,c,shade);face(c,d,a,shade)};
for(let i=0;i<n;i++){
 for(let j=0;j<m;j++){
 q(vertex(i,j,1),vertex(i,j+1,1),vertex(i+1,j+1,1),vertex(i+1,j,1));
 q(vertex(i,j,0),vertex(i+1,j,0),vertex(i+1,j+1,0),vertex(i,j+1,0),fracture);
 if(!i)q(vertex(0,j,0),vertex(0,j+1,0),vertex(0,j+1,1),vertex(0,j,1))
 }
 q(vertex(i,m,0),vertex(i+1,m,0),vertex(i+1,m,1),vertex(i,m,1));
 q(vertex(i,0,0),vertex(i,0,1),vertex(i+1,0,1),vertex(i+1,0,0))
}

}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
