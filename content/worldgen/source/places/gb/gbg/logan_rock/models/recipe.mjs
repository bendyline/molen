// Logan Rock. Local metres, +X east and +Z south before heading.
import { rgb, tri, quad4, abox, fbox, facade, lathe, gableRoof, extrude } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "logan_rock",
  "title": "Logan Rock",
  "anchor": [
    -5.63688762,
    50.04091184
  ],
  "heading": 45,
  "description": "An angular, relatively flat granite block rests at a narrow contact on the broad granite spine of Treryn Dinas.",
  "estimates": [
    "Profiles are inferred from the exposed faces. Orientation, hidden flanks, weathering and minor outcrops are approximate."
  ],
  "sources": [
    {
      "date": "2026-12-28",
      "creator": "Qualla contributors and Wikipedia contributors",
      "url": "https://qualla.com/logan-rock/",
      "license": "CC BY-SA 4.0",
      "facts": "Logan Rock story identification and geographic context. Rock estimated at 80 tons."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:Logan_Rock_Treen_closeup.jpg",
      "creator": "Jim Champion",
      "license": "CC BY-SA 3.0",
      "facts": "An angular, relatively flat granite block rests at a narrow contact on the broad granite spine of Treryn Dinas."
    },
    {
      "date": "2026-12-28",
      "url": "https://www.openstreetmap.org/node/2927717592",
      "creator": "© OpenStreetMap contributors",
      "license": "ODbL 1.0 (https://www.openstreetmap.org/copyright)",
      "facts": "Mapped Logan Rock point for local placement. Qualla world.pmtiles, Protomaps extract of 2026-10-21."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:Logan_Rock_from_below.jpg",
      "creator": "Jim Champion",
      "license": "CC BY-SA 3.0",
      "facts": "Stacked rectangular blocks separated by sharp vertical joints."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:PednVounderBeach.JPG",
      "creator": "No machine-readable author provided. ChrisAngove~commonswiki assumed (based on copyright claims).",
      "license": "Public domain",
      "facts": "Location at the end of the granite headland."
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

const [id,tones,stones,profiles]=[4346,"a69682 726a60 8b875e",[[0,0,0.013,6.32,2.42,5.25,0,0.46,0.12,"platform"],[0.31,0.05,2.23,4.46,2.85,3.31,-0.24,0.42,0.07,"shelf"],[-3.44,-0.83,0,3.61,2.29,4.83,0.63,0.56,0.15,"platform"],[1.17,-2.41,0,3.6,2.47,4.33,0.31,0.56,0.07,"platform"],[2.04,-2.41,2.13,3.86,1.84,2.56,0.6,0.48,0.073,"shelf"]],{"platform":[[-0.045,0,0,0.48,0.5],[0.14,-0.025,0.01,0.43,0.43],[0.37,-0.037,0,0.465,0.459],[0.52,-0.031,0.005,0.421,0.442],[0.59,-0.04,0.011,0.464,0.46],[0.77,-0.05,0.013,0.442,0.445],[0.92,-0.056,0.021,0.422,0.391],[0.974,-0.075,0.024,0.28,0.27],[1,-0.092,0.024,0.036,0.06]],"shelf":[[0,0,0,0.12,0.15],[0.07,-0.013,0,0.28,0.33],[0.207,0.013,0,0.47,0.439],[0.58,0.035,0.016,0.51,0.509],[0.86,0.071,0.005,0.39,0.41],[0.982,0.043,0.013,0.186,0.19],[1,0.036,0.022,0.035,0.036]]}];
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
 let groove=0;
 if(id===5656)for(let [x0,y0,r0]of [[1.21,.723,.13],[1.0,.72,.13],[1.12,.61,.32],[1.12,.48,.31],[2.31,.61,.11],[2.09,.61,.11],[2.21,.51,.29]]){
 const q=Math.hypot((a-x0)*.9,(Y-y0)*1.8);
 groove+=Math.exp(-2700*(q-r0*.43)**2)
 }
 const cup=groove*.026+(id===5656?.086*([-.42,.23,1.43,2.31,3.21].reduce((s,p)=>s+Math.exp(-1*((Math.cos(a)-Math.cos(p))**2+(Math.sin(a)-Math.sin(p))**2)*69-185*(Y-.81-.13*Math.cos(p))**2),0)):0);const level=y-cup+h*(Y+noise*(.087*rough(U/w*3+seed,V/t*9+Y*2)+.065*rip*apex)*Math.min(1,15*W));
 let shade=.48+groove*.6+(stratified?.24:.023)*Math.sin(dip*.59)+.38*rough(a*2+seed,Y*6)+.23*rough(a*7+Y*2,37*Y)+.135*Math.sin(17*a+Y*3.66);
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


}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
