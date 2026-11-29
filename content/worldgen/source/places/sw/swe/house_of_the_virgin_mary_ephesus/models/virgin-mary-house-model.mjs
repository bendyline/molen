import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: .99 },
  voussoir: { slot: 'trim', graph: 'brick', roughness: .96 },
  coping: { slot: 'trim', graph: 'stone_limestone_raw', roughness: .97 },
  vault:{slot:'roof',graph:'metal_standing_seam',roughness:.91},
  wood:{slot:'door',graph:'wood_plain',roughness:.94},
  shadow:{slot:'window',localRef:'palette:#ffffff',roughness:.97},
};
const {grade,foundation,nave,wing}=site;
const rock=rgb('b9ac94'), older=rgb('958b76'), limestone=rgb('bfb29b');
const clay=rgb('af8e74'), paleClay=rgb('bfa089'), zinc=rgb('888b83'), timber=rgb('635e54');
const F=wallFace(...site.front), W=F.length;
const Y=h=>grade+h;

function arch(out,c,r,base,spring,level,passage) {
  const count=[5,7,11,15][level];
  const d=passage?.045:.058;
  const P=(u,h,b)=>F.P(c+u,Y(h),b);
  const edge=roundArch(r,count);
  const arch=roundArch(r+.175,count);
  const head=base+spring;
  for(const [i,[u,h]] of edge.slice(0,-1).entries()){
    const [v,k]=edge[i+1], [a,b]=arch[i], [x,z]=arch[i+1];
    const face=h+head, next=k+head;
    const color=level>=2&&i%3===1?paleClay:clay;
    quad4(out,'voussoir',P(u,face,d),P(v,next,d),P(x,head+z,d),P(a,head+b,d),color);
    if(passage){
      quad4(out,'rubble',P(u,face,0),P(v,next,0),P(v,4.62,0),P(u,4.62,0),rock);
      quad4(out,'coping',P(v,next,0),P(u,face,0),P(u,face,-1.04),P(v,next,-1.04),older);
    }
    if(level>=2)
      quad4(out,'voussoir',P(a,head+b,.089),P(x,head+z,.089),
        P(x,head+z+.092,.089),P(a,head+b+.092,.089),paleClay);
  }
  for(const side of [-1,1]){
    const lo=c+side*r-.098, hi=c+side*r+.098;
    fbox(out,'voussoir',F,lo,hi,Y(base),Y(head),-.125,d,clay);
  }
}

function roof(out,frame,width,front,back,eave,rise,level) {
  const arc=roundArch(width/2,[5,7,10,14][level]);
  const P=([x,h],d)=>frame.P(frame.length/2+x,Y(eave+h*rise/(width/2)),d);
  for(const [i,a] of arc.slice(0,-1).entries()){
    const b=arc[i+1];
    quad4(out,'vault',P(a,front),P(b,front),P(b,back),P(a,back),zinc);
  }
  fan(out,'rubble',arc.toReversed().map(p=>P(p,front)),older);
  fan(out,'rubble',arc.map(p=>P(p,back)),older);
}

function draw(out,level) {
  const mesh=withFootprintCaps(out);
  const cut=nave.map((p,i)=>i<2?p.map((x,j)=>x-F.normal[j]*1.03):p);
  extrude(mesh,'rubble',cut,foundation,Y(4.02),rock);
  extrude(mesh,'rubble',wing,foundation,Y(3.64),older);
  roof(out,F,W-.39,-.47,-6.56,3.99,.98,level);
  const G=wallFace(wing[0],wing.at(-1));
  roof(out,G,G.length-.13,-.12,-5.74,3.61,.72,level);

  const c=W*.51,r=1.02;
  for(const [l,R] of [[0,c-r],[c+r,W]])
    fbox(out,'rubble',F,l,R,foundation,Y(4.64),-1.07,0,rock);
  fbox(out,'rubble',F,c-r,c+r,foundation,Y(.012),-1.07,.028,rock);
  arch(out,c,r,.012,1.95,level,true);
  arch(out,W*.20,.71,.24,1.81,level,false);
  arch(out,W*.818,.72,.24,1.82,level,false);
  fbox(out,'coping',F,-.064,W+.067,Y(4.58),Y(4.85),-1.18,.145,limestone);
  fbox(out,'coping',F,c-r-.12,c+r+.14,Y(-.17),Y(.015),-1.02,.68,limestone);
  fbox(out,'wood',F,c-.92,c+.92,Y(.054),Y(2.72),-1.046,-.996,timber);
  if(level>=1){
    for(const [l,R] of [[0,c-r-.18],[c+r+.18,W]])
      fbox(out,'coping',F,l,R,Y(3.98),Y(4.13),-.021,.06,limestone);
    for(const d of [.33,.86])
      fbox(out,'coping',F,c-1.29,c+1.29,Y(-.18),Y(-.055-d*.11),.04,d,limestone);
  }
  if(level>=2){
    const shade=rgb('766755');
    for(const a of [-.62,-.21,.21,.62])
      fbox(out,'wood',F,c+a-.021,c+a+.021,Y(.15),Y(2.074),-.997,-.965,shade);
    for(const h of [.77,1.76])
      fbox(out,'wood',F,c-.83,c+.83,Y(h-.056),Y(h+.056),-.995,-.935,shade);
  }
}

export const buildSkyline = out => draw(out,0);
export const buildDistrict = out => draw(out,1);
export const buildStreet = out => draw(out,2);
export const buildCloseup = out => draw(out,3);
export const buildMaster = buildCloseup;
