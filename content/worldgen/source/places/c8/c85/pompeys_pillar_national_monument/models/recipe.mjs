// Pompeys Pillar National Monument. Local metres, +X east and +Z south before heading.
import { rgb, tri, quad4, abox, fbox, facade, lathe, gableRoof, extrude } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "pompeys_pillar_national_monument",
  "title": "Pompeys Pillar National Monument",
  "anchor": [
    -108.00532333333332,
    45.99534977777778
  ],
  "heading": 0,
  "description": "Pompeys Pillar is a buff sandstone mass with strong near-level ledges and darker vertical breaks. The sheer west face gives way to a long talus slope at right.",
  "estimates": [
    "Profiles are inferred from the exposed faces. Orientation, hidden flanks, weathering and minor outcrops are approximate."
  ],
  "sources": [
    {
      "date": "2026-12-28",
      "creator": "Qualla contributors and Wikipedia contributors",
      "url": "https://qualla.com/pompeys-pillar-national-monument/",
      "license": "CC BY-SA 4.0",
      "facts": "Pompeys Pillar National Monument story identification and geographic context. The story gives 150 feet above the river."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:Pompeys_Pillar_NM_(9424545304).jpg",
      "creator": "Bureau of Land Management",
      "license": "Public domain",
      "facts": "Pompeys Pillar is a buff sandstone mass with strong near-level ledges and darker vertical breaks. The sheer west face gives way to a long talus slope at right."
    },
    {
      "date": "2026-12-28",
      "url": "https://tiles.maps.eox.at/wms?service=WMS&request=GetMap&version=1.1.1&layers=s2cloudless&styles=&format=image/jpeg&srs=EPSG:4326&width=320&height=320&bbox=-108.0135917,45.9898879,-107.9980749,46.0006677",
      "creator": "EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016)",
      "license": "CC BY 4.0",
      "facts": "The pale rock crescent stands just south of a wooded bank. Main shoulder on the east."
    },
    {
      "date": "2026-12-28",
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/6552/11657.png",
      "creator": "Mapzen Terrain Tiles and contributors",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "River terrace near 879 m. Summit cells just east of the story point around 916 m, on a crest roughly 130 m across."
    },
    {
      "date": "2026-12-28",
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/6552/11658.png",
      "creator": "Mapzen Terrain Tiles and contributors",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "River terrace near 879 m. Summit cells just east of the story point around 916 m, on a crest roughly 130 m across."
    },
    {
      "date": "2026-12-28",
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/6553/11657.png",
      "creator": "Mapzen Terrain Tiles and contributors",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "River terrace near 879 m. Summit cells just east of the story point around 916 m, on a crest roughly 130 m across."
    },
    {
      "date": "2026-12-28",
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/6553/11658.png",
      "creator": "Mapzen Terrain Tiles and contributors",
      "license": "Mapzen Terrain Tiles, modified. 3DEP, SRTM and GMTED2010 courtesy of the US Geological Survey, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU, EU-DEM. Canadian terrain under the Open Government Licence – Canada. Australian terrain © Commonwealth of Australia (Geoscience Australia) 2017. ArcticDEM created from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "River terrace near 879 m. Summit cells just east of the story point around 916 m, on a crest roughly 130 m across."
    }
  ],
  "elevation": 879,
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

const [id,tones,stones,profiles]=[4121,"dbad77 946c4e aba169",[[0,0,-2,142,47.7,98,-0.03,0.62,0.125,"bluff"],[36,9,-2,83,25.8,63,-0.1,0.7,0.15,"bluff"]],{"bluff":[[-0.05,0,0,0.55,0.53],[0.12,-0.036,0,0.49,0.46],[0.29,-0.084,0,0.425,0.44],[0.43,-0.093,0.016,0.398,0.42],[0.56,-0.096,0.01,0.417,0.403],[0.69,-0.103,0.005,0.368,0.373],[0.88,-0.14,0.01,0.33,0.34],[0.95,-0.174,0,0.24,0.28],[1,-0.18,0,0.022,0.028]]}];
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


}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
