/** The 1908 Neue Fabrik exhibition building at Hamburg's Museum der Arbeit. */
import {facade,fbox,opening,quad4,rgb,tri,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {beam} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {factory,vestibule,threshold} from './site-outline.mjs';

export const surfaces={
  brick:{slot:'wall',graph:'brick',roughness:.93},
  moldedBrick:{slot:'trim',graph:'brick',roughness:.90},
  stone:{slot:'foundation',graph:'stone_granite',roughness:.95},
  roof:{slot:'roof',graph:'metal_standing_seam',metallic:.08,roughness:.8},
  steel:{slot:'trim',graph:'metal_painted',metallic:.12,roughness:.72},
  banner:{slot:'trim',graph:'plaster_lime',roughness:.92},
  glass:{slot:'window',localRef:'palette:#ffffff',metallic:.11,roughness:.47},
};
const brick=['b66e52','b36b51','b46d52','bc7154','b16a50'].map(rgb);
const archBrick=rgb('96563f');
const sill=rgb('b3967c');
const brickTrim=rgb('a46550');
const base=rgb('99948a');
const frame=rgb('575957');
const banner=rgb('dfdbd0');
const gray=rgb('989d96');
const panel=rgb('989e98');
const coolGlass=['67777a','647779','667779','748386','566b70'].map(rgb);
const upper=16.61;
const roofTop=20.43;
const P=([x,z],y)=>[x,y,z];
const q=({x,z},y)=>[x,y,z];

function cap(out,piece,y,slot,tone){
  for(let i=0;i<piece.triangles.length;i+=3){
    const [a,b,c]=piece.triangles.slice(i,i+3).map(j=>P(piece.outline[j],y));
    tri(out,slot,a,c,b,tone);
  }
}
function panelOn(out,F,slot,u0,u1,y0,y1,d,tone){
  quad4(out,slot,F.P(u0,y0,d),F.P(u1,y0,d),F.P(u1,y1,d),F.P(u0,y1,d),tone);
}
function groundRing(out,piece,top,tier,face){
  const baseRing=tier<2?piece.base.filter(p=>p.edge):piece.base;
  for(const [i,a] of baseRing.entries()){
    const b=baseRing[(i+1)%baseRing.length];
    const doorFace=face==='vestibule'&&a.z>10.68&&b.z>10.68;
    const at=doorFace?threshold.level:a.y+.38,bt=doorFace?threshold.level:b.y+.38;
    quad4(out,'stone',q(a,a.y-.59),q(a,at),q(b,bt),q(b,b.y-.59),base);
    if(doorFace)continue;
    quad4(out,'brick',q(a,at),q(a,top),q(b,top),q(b,bt),brick[i%brick.length]);
  }
}
function sash(out,F,u,y,width,height,tier,entry){
  const options={
    head:'round',rise:width*.42,frameSlot:'moldedBrick',
    glass:coolGlass[Math.round(u*3+y)%coolGlass.length],
    frame:archBrick,frameWidth:tier===3?.125:0,frameDepth:.074,
    sill:false,mullions:tier>=2?2:0,transoms:tier===3?2:0,
    mullionColor:frame,
  };
  opening(out,F,u,y,width,height,options);
  if(tier>=2){
    panelOn(out,F,'moldedBrick',u-width*.54,u+width*.54,y-.14,y-.015,.103,sill);
    if(entry)panelOn(out,F,'steel',u-width*.43,u+width*.43,y+.57,y+.62,.078,frame);
  }
}
function factoryBody(out,tier){
  groundRing(out,factory,upper,tier,'factory');
  cap(out,factory,upper,'roof',gray);
  for(const [i,a] of factory.outline.entries()){
    const b=factory.outline[(i+1)%factory.outline.length],F=wallFace(b,a);
    const W=F.length;
    if(W<1.18)continue;
    const towardOtherAnnex=F.normal[1]<-.90&&a[0]<1.53&&b[0]>-5.56&&W<8.0;
    if(towardOtherAnnex)continue;
    panelOn(out,F,'moldedBrick',0,W,15.94,16.11,.029,brickTrim);
    panelOn(out,F,'moldedBrick',0,W,16.38,16.63,.058,sill);
    if(tier===0)continue;
    const count=Math.max(1,Math.round(W/(tier===1?4.34:3.08)));
    for(const [row,[y,h]] of [[.82,2.85],[4.91,2.68],[8.79,2.67],[12.78,2.49]].entries()){
      if(W<4.15)continue;
      for(let j=0;j<count;j++){
        const u=(j+.5)*W/count;
        const [, ,z]=F.P(u,0,0);
        if(z>8.18&&!row&&((F.P(u,0,0)[0]>-1.25&&F.P(u,0,0)[0]<6.1)))continue;
        sash(out,F,u,y,Math.min(row===0?2.15:1.87,W/count*.67),h,tier,row===0);
      }
      if(tier>=2)
        panelOn(out,F,'moldedBrick',0,W,y+h+.36,y+h+.47,.025,brickTrim);
    }
    if(tier>=2&&W>7){
      for(let u=.43;u<W-.33;u+=.41)
        panelOn(out,F,'moldedBrick',u,u+.142,16.20,16.36,.066,archBrick);
    }
  }
}

function glassEntry(out,tier){
  groundRing(out,vestibule,4.90,tier,'vestibule');
  cap(out,vestibule,4.90,'roof',gray);
  const F=facade(threshold.aperture,[1,.048]);
  const step=threshold.level;
  const apron=-.39;
  const sides=threshold.baseSamples;
  const width=1.58;
  const a=F.P(-width,sides[0][1]+.029,.55),b=F.P(width,sides[2][1]+.029,.55);
  const c=F.P(width,step,-.25),d=F.P(-width,step,-.25);
  quad4(out,'stone',a,b,c,d,base);
  quad4(out,'stone',F.P(-width,apron,.55),F.P(width,apron,.55),b,a,base);
  quad4(out,'stone',F.P(-width,apron,-.25),F.P(-width,apron,.55),a,d,base);
  quad4(out,'stone',F.P(width,apron,.55),F.P(width,apron,-.25),c,b,base);
  fbox(out,'moldedBrick',F,-2.38,-1.59,.14,4.90,-.23,.051,brickTrim);
  fbox(out,'moldedBrick',F,1.59,2.37,.14,4.90,-.23,.051,brickTrim);
  fbox(out,'steel',F,-2.41,2.39,4.58,4.94,-.36,.24,frame);
  panelOn(out,F,'glass',-1.58,1.58,step,4.60,-.12,coolGlass[4]);
  if(tier===0)return;
  for(const u of [-1.59,-.54,.54,1.59])
    fbox(out,'steel',F,u-.043,u+.043,step,4.58,-.112,-.015,frame);
  for(const y of [2.65,3.42])fbox(out,'steel',F,-1.59,1.59,y,y+.072,-.105,-.013,frame);
  if(tier>=2){
    for(const u of [-1.42,.34])panelOn(out,F,'steel',u,u+.24,1.29,1.34,.0,gray);
    const flag=facade([-4.77,8.56],[1,0]);
    fbox(out,'banner',flag,-.75,.75,2.42,12.81,.073,.122,banner);
    for(const [i,y] of [10.62,9.93,9.21,6.81,6.13,5.43].entries()){
      const half=i<3?.57:.47;
      panelOn(out,flag,'steel',-half,half,y,y+.143,.128,frame);
    }
  }
}
function restoredRoof(out,tier){
  const F=facade([-20.67,5.68],[1,0]);
  fbox(out,'roof',F,0,41.57,16.58,17.21,-12.41,0,gray);
  const x0=-20.14,x1=20.52,north=5.19,south=-6.31;
  const frameHeight=20.22;
  quad4(out,'glass',[x0,17.20,north],[x1,17.20,north],
    [x1,frameHeight,north],[x0,frameHeight,north],coolGlass[1]);
  quad4(out,'roof',[x1,17.18,south],[x0,17.18,south],
    [x0,18.81,south],[x1,18.81,south],panel);
  quad4(out,'roof',[x0,17.19,south],[x0,17.19,north],
    [x0,frameHeight,north],[x0,18.83,south],gray);
  quad4(out,'roof',[x1,17.19,north],[x1,17.19,south],
    [x1,18.83,south],[x1,frameHeight,north],gray);
  quad4(out,'roof',[x0,frameHeight,north],[x1,frameHeight,north],
    [x1,18.83,south],[x0,18.83,south],panel);
  fbox(out,'steel',F,.20,41.25,20.13,roofTop,-.50,-.24,gray);
  if(tier===0)return;
  const bays=[10,14,19,24][tier];
  for(let i=0;i<=bays;i++){
    const x=x0+(x1-x0)*i/bays;
    beam(out,'steel',[x,17.19,north+.034],[x,frameHeight,north+.032],.104,.096,frame);
    if(tier>=2)
      beam(out,'steel',[x,frameHeight+.025,north],[x,18.85,south],.072,.070,gray);
  }
  for(const y of [18.31,19.54,20.16])
    beam(out,'steel',[x0,y,north+.036],[x1,y,north+.036],.075,.073,gray);
}
function build(out,tier){
  factoryBody(out,tier);
  glassEntry(out,tier);
  restoredRoof(out,tier);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildMaster=out=>build(out,3);
