"use strict";

// Preview-only compound curved loop. Validate continuity and sampled simplicity
// before passing the bounded tessellation to the existing even-odd renderer.
function hatchCompoundCurve(take,size){
 if(!Number.isInteger(size)||size<2||size>8)return null;
 const points=[],turn=2*Math.PI,eps=1e-7;
 let first=null,last=null;
 for(let j=0;j<size;j++){
  const type=take(72);
  if(type!==2&&type!==3)return null;
  const x=take(10),y=take(20);
  let ux,uy,ratio;
  if(type===2){ux=take(40);uy=0;ratio=1;if(!(ux>0))return null;}
  else{ux=take(11);uy=take(21);ratio=take(40);}
  const a=take(50),b=take(51),ccw=take(73),radius=Math.hypot(ux,uy);
  if(![x,y,radius,a,b,ratio].every(Number.isFinite)||radius<eps||ratio<=eps||ratio>1||
     ![0,1].includes(ccw)||Math.abs(b-a)>=360-eps)return null;
  const param=d=>Math.atan2(Math.sin(d*Math.PI/180)/ratio,Math.cos(d*Math.PI/180));
  const from=param(ccw?a:360-b),to=param(ccw?b:360-a);
  const span=((to-from)%turn+turn)%turn;
  if(span<=eps||span>=turn-eps)return null;
  const tolerance=Math.min(0.001,radius*0.00002);
  const n=Math.ceil(span/Math.sqrt(8*tolerance/radius));
  if(n<1||points.length+n>1024)return null;
  const point=t=>[x+ux*Math.cos(t)-uy*ratio*Math.sin(t),y+uy*Math.cos(t)+ux*ratio*Math.sin(t),0];
  const start=point(ccw?from:from+span),end=point(ccw?from+span:from);
  if(last&&Math.hypot(last[0]-start[0],last[1]-start[1])>eps)return null;
  first??=start;last=end;
  for(let k=0;k<n;k++)points.push(point(from+span*(ccw?k/n:1-k/n)));
 }
 if(points.length<3||Math.hypot(last[0]-first[0],last[1]-first[1])>eps)return null;
 let area=0;
 const edges=points.map((a,i)=>{
  const b=points[(i+1)%points.length];
  area+=(a[0]-first[0])*(b[1]-first[1])-(a[1]-first[1])*(b[0]-first[0]);
  return {a,b,i,x:Math.min(a[0],b[0]),xx:Math.max(a[0],b[0]),y:Math.min(a[1],b[1]),yy:Math.max(a[1],b[1])};
 }).sort((a,b)=>a.x-b.x);
 if(!Number.isFinite(area)||Math.abs(area)<=eps*eps)return null;
 const side=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
 let checks=0;
 for(let j=0;j<edges.length;j++)for(let k=j+1;k<edges.length&&edges[k].x<=edges[j].xx+eps;k++){
  if(++checks>50000)return null;
  const {a,b,i,y,yy}=edges[j],{a:c,b:d,i:l,y:z,yy:zz}=edges[k];
  if(Math.abs(i-l)===1||Math.abs(i-l)===edges.length-1||yy+eps<z||zz+eps<y)continue;
  if(side(a,b,c)*side(a,b,d)<=0&&side(c,d,a)*side(c,d,b)<=0)return null;
 }
 return points;
}

function hatchLoops(r,{preview=false}={}){
 const val=(k,d)=>r.find(row=>row[0]===k)?.[1]?.toString().trim()??d;
 if(val(2)!=='SOLID'||Number(val(70))!==1||(!preview&&Number(val(71,0))!==0)||
    Number(val(75,0))!==0||Number(val(30,0))!==0||Number(val(450,0))!==0)return null;
 let i=r.findIndex(row=>row[0]===91);
 if(i<0)return null;
 const count=Number(r[i++][1]),loops=[];
 let circularPair=false;
 if(!Number.isInteger(count)||count<1||count>64)return null;
 const take=k=>r[i]?.[0]===k?Number(r[i++][1]):NaN;
 for(let n=0;n<count;n++){
  const flags=take(92);let vertices=[];const bulges=[];
  if(!Number.isInteger(flags)||flags<0||flags>31)return null;
  if(preview&&circularPair&&n===1){
   if(![0,1,16,17].includes(flags)||take(93)!==1||take(72)!==2)return null;
   const x=take(10),y=take(20),radius=take(40),a=take(50),b=take(51),ccw=take(73);
   if(![x,y,radius,a,b].every(Number.isFinite)||radius<=1e-8||
      Math.abs(Math.abs(b-a)-360)>1e-7||![0,1].includes(ccw))return null;
   const outer=loops[0].vertices;
   let inside=0,nested=true;
   for(let j=0;j<outer.length;j++){
    const [u,v]=outer[j],[w,z]=outer[(j+1)%outer.length];
    const dx=w-u,dy=z-v,d=(dx*(y-v)-dy*(x-u))/Math.hypot(dx,dy);
    if(!Number.isFinite(d))return null;
    if(Math.abs(d)<=radius+1e-7||(inside&&Math.sign(d)!==inside))nested=false;
    inside=Math.sign(d);
   }
   // DXF loops need not arrive exterior-first. A convex polygon whose
   // vertices all fit inside the inscribed tessellation is a safe inner loop.
   if(!nested&&!outer.every(([u,v])=>Math.hypot(u-x,v-y)<radius*Math.cos(Math.PI/256)-1e-7))return null;
   // 256 sides bound the sagitta to 0.00753% of the original circle radius.
   // Display tessellation only: DXF roundtrips retain the complete ARC edge.
   for(let j=0;j<256;j++){
    const t=j*Math.PI/128;
    vertices.push([x+radius*Math.cos(t),y+radius*Math.sin(t),0]);
   }
  }else if(flags&2){
   const bulgeFlag=take(72),closed=take(73),size=take(93);
   if(![0,1].includes(bulgeFlag)||closed!==1||!Number.isInteger(size)||size<2||size>r.length)return null;
   for(let j=0;j<size;j++){
    vertices.push([take(10),take(20),0]);
    bulges.push(r[i]?.[0]===42?take(42):0);
   }
  }else{
   // Display a convex line-edge boundary, optionally paired with one nested full circle.
   // Keep original edge tags and associations; never make them editable here.
   if(!preview||n!==0||(count!==1&&count!==2)||![0,1,16,17].includes(flags))return null;
   circularPair=count===2;
   const size=take(93),ends=[];
   if(!circularPair&&[2,3].includes(Number(r[i]?.[1]))&&r[i]?.[0]===72){
    vertices=hatchCompoundCurve(take,size);
    if(!vertices)return null;
   }else{
   if(!Number.isInteger(size)||size<3||size>64)return null;
   for(let j=0;j<size;j++){
    if(take(72)!==1)return null;
    vertices.push([take(10),take(20),0]);ends.push([take(11),take(21)]);
   }
   if(ends.some(([x,y],j)=>{
    const k=vertices[(j+1)%size];
    return !Number.isFinite(x)||!Number.isFinite(y)||Math.hypot(x-k[0],y-k[1])>1e-7;
   }))return null;
   let side=0;
   for(let j=0;j<size;j++){
    const [x,y]=vertices[j],k=(j+1)%size,[nx,ny]=vertices[k],dx=nx-x,dy=ny-y;
    if(Math.hypot(dx,dy)<=1e-8)return null;
    for(let q=0;q<size;q++){
     if(q===j||q===k)continue;
     const [u,v]=vertices[q],cross=dx*(v-y)-dy*(u-x);
     if(!Number.isFinite(cross)||Math.abs(cross)<=1e-10||(side&&Math.sign(cross)!==side))return null;
     side=Math.sign(cross);
    }
   }
   }
  }
  if(vertices.some(p=>!p.every(Number.isFinite))||!bulges.every(Number.isFinite))return null;
  const refs=take(97);
  if(!Number.isInteger(refs)||refs<0||refs>r.length||(!preview&&refs))return null;
  for(let j=0;j<refs;j++){if(r[i++]?.[0]!==330)return null;}
  loops.push({type:'LWPOLYLINE',vertices,closed:true,hatchFlags:flags,...(bulges.some(Boolean)?{bulges}:{})});
 }
 return {loops,start:r.findIndex(row=>row[0]===91),end:i};
}

// A bounded, display-only subset: one continuous line family in planar line/elliptic edge loops.
function hatchParallelPreview(r){
 const get=k=>r.find(([c])=>c===k)?.[1]?.trim();
 if(get(70)!=='0'||Number(get(75)??0)!==0||Number(get(30)??0)!==0||
    Number(get(450)??0)!==0||Number(get(77)??0)!==0)return null;
 let i=r.findIndex(([k])=>k===91);
 const take=k=>r[i]?.[0]===k?Number(r[i++][1]):NaN;
 const pathCount=take(91),loops=[];
 if(!Number.isInteger(pathCount)||pathCount<1||pathCount>32)return null;
 let edgeCount=0;
 const delta=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 for(let p=0;p<pathCount;p++){
  const flags=take(92);
  if(!Number.isInteger(flags)||flags<0||flags>31)return null;
  const loop=[];
  if(flags&2){
   const bulge=take(72),closed=take(73),n=take(93);
   if(bulge!==0||closed!==1||!Number.isInteger(n)||n<3||(edgeCount+=n)>4096)return null;
   const vertices=[];
   for(let j=0;j<n;j++)vertices.push([take(10),take(20)]);
   for(let j=0;j<n;j++)loop.push({a:vertices[j],b:vertices[(j+1)%n]});
  }else{
   const n=take(93),turn=Math.PI*2;
   if(!Number.isInteger(n)||n<1||(edgeCount+=n)>4096)return null;
   const mod=t=>((t%turn)+turn)%turn;
   for(let j=0;j<n;j++){
    const type=take(72);
    if(type===1){
     loop.push({a:[take(10),take(20)],b:[take(11),take(21)]});
    }else if(type===3){
     const center=[take(10),take(20)],x=take(11),y=take(21),ratio=take(40);
     const raw0=take(50),raw1=take(51),ccw=take(73);
     if(![...center,x,y,ratio,raw0,raw1].every(Number.isFinite)||Math.hypot(x,y)<=1e-8||
        ratio<=1e-8||ratio>1||Math.abs(raw1-raw0)>360+1e-7||![0,1].includes(ccw))return null;
     const param=d=>Math.atan2(Math.sin(d*Math.PI/180)/ratio,Math.cos(d*Math.PI/180));
     // Clockwise DXF edge angles are complementary. Use the geometric CCW span,
     // reversing only its connectivity order. These polar angles are not parameters.
     const from=param(ccw?raw0:360-raw1),last=param(ccw?raw1:360-raw0);
     const span=Math.abs(Math.abs(raw1-raw0)-360)<1e-7?turn:mod(last-from);
     if(span<1e-9)return null;
     const to=from+span,point=t=>[center[0]+x*Math.cos(t)-y*ratio*Math.sin(t),center[1]+y*Math.cos(t)+x*ratio*Math.sin(t)];
     loop.push({a:point(ccw?from:to),b:point(ccw?to:from),ellipse:{center,x,y,ratio,from,to,forward:!!ccw}});
    }else return null;
   }
  }
  if(loop.some((edge,j)=>![...edge.a,...edge.b].every(Number.isFinite)||
     (!edge.ellipse&&delta(edge.a,edge.b)<=1e-8)||
     delta(edge.b,loop[(j+1)%loop.length].a)>1e-7))return null;
  const refs=take(97);
  if(!Number.isInteger(refs)||refs<0||refs>4096)return null;
  for(let j=0;j<refs;j++)if(r[i++]?.[0]!==330)return null;
  loops.push(loop);
 }
 const style=r.findIndex(([k],j)=>j>=i&&k===78);
 if(style<0)return null;
 i=style;
 if(take(78)!==1)return null;
 const angle=take(53)*Math.PI/180,bx=take(43),by=take(44),dx=take(45),dy=take(46),n=take(79);
 if(n!==0||![angle,bx,by,dx,dy].every(Number.isFinite))return null;
 const c=Math.cos(angle),s=Math.sin(angle);
 const toUV=([x,y])=>[(x-bx)*c+(y-by)*s,-(x-bx)*s+(y-by)*c];
 const toXY=(u,v)=>[bx+c*u-s*v,by+s*u+c*v];
 const pitch=Math.abs(-s*dx+c*dy);
 if(!Number.isFinite(pitch)||pitch<1e-8)return null;
 const pieces=[];
 for(const loop of loops)for(let j=0;j<loop.length;j++){
  const edge=loop[j],next=loop[(j+1)%loop.length];
  if(!edge.ellipse){
   const a=toUV(edge.a),b=toUV(next.a);
   pieces.push({a,b});
   continue;
  }
  const {center,x,y,ratio,from,to,forward}=edge.ellipse;
  const [u,v]=toUV(center),uc=x*c+y*s,us=ratio*(-y*c+x*s),
    vc=-x*s+y*c,vs=ratio*(y*s+x*c);
  const phase=Math.atan2(vs,vc),breaks=[from,to];
  for(let k=Math.ceil((from-phase)/Math.PI);phase+k*Math.PI<to;k++){
   const t=phase+k*Math.PI;
   if(t>from+1e-12&&t<to-1e-12)breaks.push(t);
  }
  breaks.sort((a,b)=>a-b);
  const value=t=>[u+uc*Math.cos(t)+us*Math.sin(t),v+vc*Math.cos(t)+vs*Math.sin(t)];
  // Choose common vertices for connected edges, avoiding parity glitches at round-off.
  for(let k=1;k<breaks.length;k++){
   const lo=breaks[k-1],hi=breaks[k];
   const a=k===1?toUV(forward?edge.a:next.a):value(lo);
   const b=k===breaks.length-1?toUV(forward?next.a:edge.a):value(hi);
   pieces.push({a,b,value,lo,hi});
  }
 }
 let min=Infinity,max=-Infinity;
 for(const {a,b} of pieces){min=Math.min(min,a[1],b[1]);max=Math.max(max,a[1],b[1]);}
 const start=Math.ceil(min/pitch),end=Math.floor(max/pitch);
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end-start>2400||(end-start+1)*pieces.length>300000)return null;
 const segments=[];
 for(let line=start;line<=end;line++){
  const level=line*pitch, hits=[];
  for(const {a:[u0,v0],b:[u1,v1],value,lo,hi} of pieces){
   if(!((v0<=level&&level<v1)||(v1<=level&&level<v0)))continue;
   if(!value){hits.push(u0+(u1-u0)*(level-v0)/(v1-v0));continue;}
   if(level===v0){hits.push(u0);continue;}
   if(level===v1){hits.push(u1);continue;}
   // The interval was split at vertical extrema, so bisection is monotone.
   let l=lo,h=hi;
   for(let k=0;k<40;k++){
    const mid=(l+h)/2;
    if((value(mid)[1]<level)===(v0<v1))l=mid;else h=mid;
   }
   hits.push(value((l+h)/2)[0]);
  }
  hits.sort((a,b)=>a-b);
  if(hits.length%2)return null;
  for(let j=0;j<hits.length;j+=2){
   if(hits[j+1]-hits[j]<=1e-8)continue;
   const section=[toXY(hits[j],level),toXY(hits[j+1],level)];
   if(section.some(q=>!q.every(Number.isFinite))||segments.length>=4096)return null;
   segments.push(section);
  }
 }
 return {segments};
}
