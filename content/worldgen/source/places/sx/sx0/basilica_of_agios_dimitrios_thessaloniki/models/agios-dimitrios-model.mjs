import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,fan,fbox,gableRoof,outwardRing,quad4,rgb,roundArch,tri,wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with {type:'json'};

export const surfaces={
  wall:{slot:'wall',graph:'stone_ashlar',roughness:.96},
  brick:{slot:'trim',graph:'brick',roughness:.95},
  sill:{slot:'trim',graph:'stone_limestone_raw',roughness:.94},
  roof:{slot:'roof',graph:'tile_ceramic',roughness:.94},
  wood:{slot:'door',graph:'wood_plain',roughness:.93},
  glass:{slot:'window',localRef:'palette:#ffffff',roughness:.72},
};
const {nave,towers,grade,foundation}=site;
const F=wallFace(...site.front),Y=h=>grade+h;
const xz=([x,,z])=>[x,z];
const stone=rgb('c3ae95'), chalk=rgb('c1b6a5'), brick=rgb('ad785e');
const roof=rgb('aa7c64'), glass=rgb('637372'), wood=rgb('786050');

function blocks(mesh,shapes,a,b,tint=stone){
  for(const [ring,...holes] of shapes)
    extrude(mesh,'wall',ring,a,b,tint,{holes,topSlot:'roof',topColor:roof});
}

function grid(out,F,u,lo,w,h,depth,level,{door=false}={}){
  const P=(s,y,d)=>F.P(u+s,Y(lo+y),d);
  const r=w*.5,s=h-r,steps=[4,6,8,12][level];
  const arch=roundArch(r,steps), head=arch.toReversed().map(([u,y])=>P(u,s+y,depth));
  fan(out,door?'wood':'glass',[P(-r,0,depth),P(r,0,depth),...head],door?wood:glass);
  if(level===0)return;
  const top=roundArch(r+.235,steps);
  for(const [i,[x,y]] of arch.slice(0,-1).entries()){
    const [j,z]=arch[i+1], [a,b]=top[i], [c,e]=top[i+1];
    quad4(out,'brick',P(x,s+y,depth+.072),P(j,s+z,depth+.072),
      P(c,s+e,depth+.072),P(a,s+b,depth+.072),brick);
  }
  const sw=door?.17:.12;
  for(const sign of [-1,1])
    fbox(out,'sill',F,u+sign*r-sw,u+sign*r+sw,Y(lo-.04),Y(lo+s),depth-.09,depth+.12,chalk);
  fbox(out,'sill',F,u-r-.24,u+r+.24,Y(lo-.14),Y(lo+.032),depth-.09,depth+.26,chalk);
  if(door)return;
  const divisions=[0,3,5,7][level], bar=level===1?.077:.045;
  for(let j=1;j<divisions;j++){
    const x=(j*2/divisions-1)*r, top=s+Math.sqrt(r*r-x*x)-.12;
    quad4(out,'sill',P(x-bar,.04,depth+.053),P(x+bar,.04,depth+.053),
      P(x+bar,top,depth+.053),P(x-bar,top,depth+.053),chalk);
  }
  for(let j=1;j<=divisions+1;j++){
    const y=h*j/(divisions+2);
    const half=y<s?r:Math.sqrt(Math.max(0,r*r-Math.pow(y-s,2)));
    quad4(out,'sill',P(-half,y-bar,depth+.057),P(half,y-bar,depth+.057),
      P(half,y+bar,depth+.057),P(-half,y+bar,depth+.057),chalk);
  }
}

function gabled(out,section,level){
  const [a,b]=section.u,[front,back]=section.d;
  const c=(a+b)*.5;
  gableRoof(out,'roof',xz(F.P(c,0,front)),xz(F.P(c,0,back)),b-a,Y(section.eave),Y(section.ridge),roof,{
    overhang:level===0?.07:.19,endSlot:'wall',endColor:stone,
  });
}

function recessedBelfry(out,face,b,t,level){
  const n=face.length>5?2:1;
  for(let i=0;i<n;i++){
    const w=face.length/n,u=(i+.5)*w,R=w*.309;
    const arch=roundArch(R,[4,6,8,10][level]), spring=t-R-.42;
    const P=(s,y,d)=>face.P(u+s,Y(y),d);
    for(const [l,r] of [[i*w,u-R],[u+R,(i+1)*w]])
      fbox(out,'wall',face,l,r,Y(b),Y(t),-.55,0,stone);
    for(const [i,[x,y]] of arch.slice(0,-1).entries()){
      const [a,z]=arch[i+1],q=spring+y,k=spring+z;
      quad4(out,'wall',P(x,q,0),P(a,k,0),P(a,t,0),P(x,t,0),stone);
      quad4(out,'wall',P(a,k,-.55),P(x,q,-.55),P(x,t,-.55),P(a,t,-.55),stone);
      quad4(out,'brick',P(a,k,0),P(x,q,0),P(x,q,-.55),P(a,k,-.55),brick);
    }
  }
}

function tower(out,mesh,t,west,level){
  const [l,r]=t.u,[a,b]=t.d;
  const ring=outwardRing([[l,a],[r,a],[r,b],[l,b]].map(([x,z])=>xz(F.P(x,0,z))));
  const floor=west?t.height-4.11:t.height;
  extrude(mesh,'wall',ring,Y(-.09),Y(floor),stone);
  for(const [i,p] of ring.entries()){
    const S=wallFace(p,ring[(i+1)%ring.length]);
    if(west)recessedBelfry(out,S,floor,t.height,level);
    if(S.normal[0]*F.normal[0]+S.normal[1]*F.normal[1]>.95){
      grid(out,S,S.length*.48,8.18,1.53,2.94,.05,level);
      if(!west){
        for(const u of [.236,.5,.764])
          grid(out,S,S.length*u,13.45,1.26,3.67,.047,level);
        grid(out,S,S.length*.30,.63,1.41,3.67,.056,level,{door:true});
      }else{
        grid(out,S,S.length*.5,12.24,1.63,3.23,.047,level);
      }
    }
  }
  gabled(out,{u:t.u,d:t.d,eave:t.height,ridge:t.height+.67},level);
}

function facade(out,level){
  for(const [l,r] of [[6.09,8.78],[25.16,27.02]])
    fbox(out,'wall',F,l,r,Y(0),Y(14.10),-3.23,.168,stone);
  const bands=[[3.11,5.07,[12.28,16.9,21.52],3.32],
    [9.71,5.14,[12.37,16.91,21.45],3.45],[16.45,2.13,[10.91,13.92,16.92,19.92,22.93],2.13]];
  for(const [b,h,mids,w] of bands)
    for(const u of mids)grid(out,F,u,b,w,h,.39,level);
  for(const u of [7.31,25.76])
    grid(out,F,u,.67,1.58,3.43,.26,level,{door:true});
  for(const y of [8.56,15.31])
    fbox(out,'brick',F,8.59,25.36,Y(y),Y(y+.21),-.05,.47,brick);
}

function draw(out,level){
  const mesh=withFootprintCaps(out);
  blocks(mesh,[[site.outline]],foundation,Y(7.25));
  blocks(mesh,site.upper,Y(6.95),Y(nave.eave),stone);
  fbox(out,'wall',F,nave.u[0],nave.u[1],Y(.1),Y(nave.eave),-.90,.33,stone);
  const roofFace=(u,h)=>F.P(u,Y(h),.33);
  tri(out,'wall',roofFace(nave.u[0],nave.eave),roofFace(nave.u[1],nave.eave),
    roofFace((nave.u[0]+nave.u[1])*.5,nave.ridge-.035),stone);
  for(const part of [...site.aisles,nave])gabled(out,part,level);
  tower(out,mesh,towers[0],true,level);
  tower(out,mesh,towers[1],false,level);
  facade(out,level);
  const arc=site.outline.slice(24,33),apex=F.P(17.6,Y(11.52),-52.46);
  for(const [i,p] of arc.slice(0,-1).entries()){
    const q=arc[i+1];
    tri(out,'roof',[q[0],Y(7.24),q[1]],[p[0],Y(7.24),p[1]],apex,roof);
  }
  if(level>=1)
    for(const side of [0,1]){
      const a=side===0?nave.u[0]:nave.u[1],d=side===0?[-1,-51]:[-51,-1];
      const S=wallFace(...d.map(v=>xz(F.P(a,0,v))));
      const n=level===1?7:10;
      for(let i=0;i<n;i++)grid(out,S,S.length*(i+.6)/n,13.61,1.28,3.2,.043,level);
    }
}

export const buildSkyline=out=>draw(out,0);
export const buildDistrict=out=>draw(out,1);
export const buildStreet=out=>draw(out,2);
export const buildCloseup=out=>draw(out,3);
export const buildMaster=buildCloseup;
