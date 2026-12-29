"use strict";

function lcCheckIntersection(a,b){
 if(a.id===b.id)throw Error('서로 다른 두 객체를 고르세요.');
 if(['CIRCLE','ARC'].includes(a.type)&&b.type==='LINE')[a,b]=[b,a];
 if(a.type!=='LINE'||!['LINE','CIRCLE','ARC'].includes(b.type))
  throw Error('직선 2개 또는 직선과 원·원호를 선택하세요.');
 if(b.type==='ARC'&&(!Number.isFinite(b.start)||!Number.isFinite(b.end)||ang(b.end-b.start)<=1e-9))
  throw Error('유효한 원호가 아닙니다. 도면은 변경하지 않았습니다.');
 const points=[a.a,a.b,b.a,...(b.type==='LINE'?[b.b]:[])];
 const z=points[0][2]??0;
 if(points.some(p=>!Number.isFinite(p[2]??0)||Math.abs((p[2]??0)-z)>1e-8))
  throw Error('같은 평면의 객체만 확인할 수 있습니다.');
 const params=[a.a[0],a.a[1],a.b[0],a.b[1],b.a[0],b.a[1],
  b.type==='LINE'?b.b[0]:b.r,b.type==='LINE'?b.b[1]:0];
 const kind=b.type==='LINE'?0:1, run=lcIntersectionKernel();
 const count=run(kind,0,...params);
 if(!Number.isInteger(count)||count<0||count>2)
  throw Error('유효한 좌표 또는 반지름이 아닙니다. 도면은 변경하지 않았습니다.');
 const xy=Array.from({length:count},(_,i)=>[run(kind,2*i+1,...params),run(kind,2*i+2,...params)]);
 if(xy.some(q=>!q.every(Number.isFinite)))throw Error('유효한 교차점을 계산하지 못했습니다.');
 // Reuse the finite segment/circle solver, then clip to the arc sweep
 // the LispCraft viewport actually draws (including crossing 0°). This
 // branch is read-only, and cannot change existing TRIM or snap behavior.
 return b.type==='ARC'?xy.filter(p=>withinArc(b,theta(b.a,p))):xy;
}

function mirroredGeometry(d,p){
 unit(vv(d.first,p));
 return d.sources.map(e=>moveEntity(e,d.first,p,'MIRROR'));
}

function rotateAngle(d,n){
 const values=rotatedGeometry(d,n);
 return d.copy?addGeometry(values):replaceGeometry(values);
}

function referenceAngle(d,n){
 d.reference=n*Math.PI/180;return 'newAngle';
}

function rotationOptions(){
 return [{keys:['C','COPY'],run:d=>{d.copy=true;}},{keys:['R','REFERENCE'],run:()=> 'ref1'}];
}

function rotationInputAngle(d,p,base=d.first){
 if(typeof p==='number')return p;
 unit(vv(base,p));return theta(base,p)*180/Math.PI;
}

function rotationPreviewValue(d,p){
 const angle=cmd.value.trim();
 return isCommandNumber(angle)?Number(angle):p;
}

function rotatedGeometry(d,n){
 const angle=n*Math.PI/180-(d.reference??0);
 return d.sources.map(e=>moveEntity(e,d.first,d.first,'ROTATE',angle));
}

function scaleByFactor(d,n){
 if(!Number.isFinite(n))throw Error('유효한 길이나 축척을 입력하세요.');
 return replaceGeometry(d.sources.map(e=>moveEntity(e,d.first,d.first,'SCALE',positive(n,'축척'))));
}

function offsetThroughDistance(e,p){
 if(e.type==='ARC'||e.type==='CIRCLE')return Math.abs(norm2(vv(e.a,p))-e.r);
 if(e.type==='LWPOLYLINE'){
  const orientation=Math.sign(e.vertices.reduce((area,v,i)=>area+cross2(v,e.vertices[(i+1)%e.vertices.length]),0));
  return Math.abs(polySegments(e).reduce((near,{a,b})=>
   Math.min(near,orientation*cross2(unit(vv(a,b)),vv(a,p))),Infinity));
 }
 return Math.abs(cross2(unit(vv(e.a,e.b)),vv(e.a,p)));
}

function offsetResult(e,distance,p,layer=e.layer){
 if(!offsetTypes.has(e.type))throw Error('간격띄우기를 지원하는 객체를 선택하세요.');
 const n=distance==='through'?offsetThroughDistance(e,p):distance;
 if(!Number.isFinite(n)||n<=1e-9)throw Error('원본에서 떨어진 점 또는 양수 간격을 지정하세요.');
 return validate({...shiftOffset(e,n,p),layer});
}

function offsetUndo(d){
 const step=d.steps?.at(-1);
 if(!step||history.at(-1)?.token!==step.token)throw Error('이 명령에서 되돌릴 간격띄우기가 없습니다.');
 d.steps.pop();restoreChange(history.pop());selected.clear();
 if(d.multiple){d.target=model.find(e=>e.id===step.source);if(d.target)return offsetSide(d);}
 return 'entity';
}

function offsetAdd(d,p){
 const source=d.target;
 const result=offsetResult(source,d.distance,p,d.layer==='current'?currentStyle.layer??'0':source.layer);
 const token=applyGeometry({add:[result],remove:d.erase?[source.id]:[]});
 (d.steps??=[]).push({token,source:source.id});
 if(d.multiple){d.target=model.at(-1);return offsetSide(d);}
 return 'entity';
}

function trimBoundaries(d,target){
 if(d.boundaryIDs)return model.filter(e=>d.boundaryIDs.has(e.id)&&e.id!==target.id);
 if(model.some(e=>e.type==='ELLIPSE')||meta?.opaque.some(type=>type!=='CIRCLE'&&type!=='연관 치수')){
  throw Error('빠른 모드에서 해석할 수 없는 경계가 있습니다. [S]를 눌러 경계를 직접 선택하세요.');
 }
 return model.filter(e=>e.id!==target.id&&boundaryType(e));
}

function trimBounds(e){
 if(constructionLine(e))return null;
 if(!trimBoundsCache.has(e)){
  const bounds=[Infinity,Infinity,-Infinity,-Infinity];
  for(const part of e.type==='LWPOLYLINE'?polySegments(e):[e]){
   const [x,y]=part.a;
   const a=part.type==='LINE'?[Math.min(x,part.b[0]),Math.min(y,part.b[1]),Math.max(x,part.b[0]),Math.max(y,part.b[1])]:
    [x-part.r,y-part.r,x+part.r,y+part.r];
   for(let k=0;k<4;k++)bounds[k]=(k<2?Math.min:Math.max)(bounds[k],a[k]);
  }
  trimBoundsCache.set(e,bounds);
 }
 return trimBoundsCache.get(e);
}

function polylineTrim(e,picks,boundaries){
 const segments=polySegments(e),n=segments.length,eps=1e-7;
 const sweep=i=>4*Math.atan(e.bulges?.[i]??0);
 const param=(part,i,q)=>part.type==='LINE'?dot2(vv(part.a,q),vv(part.a,part.b))/dot2(vv(part.a,part.b),vv(part.a,part.b)):
  (sweep(i)<0?ang(part.end-theta(part.a,q)):ang(theta(part.a,q)-part.start))/Math.abs(sweep(i));
 const atParam=(i,t)=>{
  const part=segments[i],b=sweep(i);
  if(t<eps)return e.vertices[i];
  if(t>1-eps)return e.vertices[(i+1)%e.vertices.length];
  return part.type==='LINE'?off(part.a,vv(part.a,part.b),t):at(part,(b<0?part.end:part.start)+b*t);
 };
 const cuts=[];
 segments.forEach((part,i)=>{
  for(const boundary of boundaries){
   if(!trimBoundsCross(trimBounds(part),trimBounds(boundary)))continue;
   for(const q of intersects(part,boundary)){
    const t=norm2(vv(q,e.vertices[i]))<=eps?i:norm2(vv(q,e.vertices[(i+1)%e.vertices.length]))<=eps?i+1:
     i+Math.min(1,Math.max(0,param(part,i,q)));
    if(e.closed||t>eps&&t<n-eps)cuts.push(e.closed&&t>=n-eps?0:t);
   }
  }
 });
 const stations=cuts.sort((a,b)=>a-b).filter((v,i,vs)=>i===0||v-vs[i-1]>eps);
 if(stations.length<(e.closed?2:1))throw Error('폴리라인을 자를 교차점이 부족합니다.');
 if(!e.closed){stations.unshift(0);stations.push(n);}
 const groups=e.closed?stations.length:stations.length-1,remove=new Set();
 for(const p of picks){
  let key=null,dist=Infinity;
  segments.forEach((part,i)=>{
   const q=onCurve(p,part),d=norm2(vv(p,q));
   if(d<dist){dist=d;key=i+Math.min(1,Math.max(0,param(part,i,q)));}
  });
  if(key==null||cuts.some(t=>Math.abs(t-key)<eps||e.closed&&Math.abs(Math.abs(t-key)-n)<eps))continue;
  let interval=stations.findIndex(t=>t>key)-1;
  if(e.closed&&interval<0)interval=groups-1;
  if(!e.closed&&key>=n-eps)interval=groups-1;
  if(interval>=0)remove.add(interval);
 }
 if(!remove.size)throw Error('교차점에서 떨어진 폴리라인 구간을 선택하세요.');
 // Reconstruct each connected survivor, wrapping closed polylines across station zero.
 const start=e.closed?(remove.values().next().value+1)%groups:0;
 const spans=[];
 for(let k=0;k<groups;k++){
  const i=(start+k)%groups;
  if(remove.has(i))continue;
  const lo=stations[i]+(e.closed&&i<start?n:0);
  const hi=(stations[i+1]??stations[0]+n)+(e.closed&&i<start?n:0);
  if(spans.length&&Math.abs(lo-spans.at(-1)[1])<eps)spans.at(-1)[1]=hi;
  else spans.push([lo,hi]);
 }
 const kept=spans.map(([lo,hi])=>{
  const vertices=[],bulges=[];
  for(let j=Math.floor(lo);j<Math.ceil(hi);j++){
   const a=Math.max(0,lo-j),b=Math.min(1,hi-j),i=j%n;
   if(b-a<eps)continue;
   if(!vertices.length)vertices.push(atParam(i,a));
   vertices.push(atParam(i,b));
   bulges.push(Math.tan(sweep(i)*(b-a)/4));
  }
  const out={...e,closed:false,vertices};
  delete out.bulges;
  if(bulges.some(Boolean))out.bulges=[...bulges,0];
  return out;
 });
 if(meta?.originalIDs.has(e.id)){
  const original=meta.entries.find(entry=>entry.original?.id===e.id);
  // Replacing the vertex count in a raw record is unsupported. Rebuild only
  // ordinary planar source records; leave extra data untouched instead of losing it.
  const ordinary=new Set([0,5,8,6,10,20,39,40,41,42,43,48,62,67,70,90,100,210,220,230,330,370,410,420,440]);
  if(!original||e.unhandledXdata?.length||original.r.some(([code,value])=>!ordinary.has(code)||code===70&&(Number(value)&~1)!==0))
   throw Error('원본 데이터가 있는 폴리라인은 자르기 전에 복사본을 만드세요.');
  return {remove:[e.id],add:kept};
 }
 return kept.length?{replace:[kept[0]],add:kept.slice(1)}:{remove:[e.id]};
}

function curvedEdit(e,p,boundaries,kind){
 const start=e.start??0,span=e.type==='CIRCLE'?tau:ang(e.end-start),picked=theta(e.a,p);
 const source=kind==='EXTEND'?{...e,type:'CIRCLE'}:e;
 const hits=boundaries.flatMap(boundary=>intersects(source,boundary));
 const unique=values=>values.sort((a,b)=>a-b).filter((n,i,a)=>i===0||n-a[i-1]>1e-7);
 if(kind==='EXTEND'){
  const extendStart=norm2(vv(p,at(e,start)))<norm2(vv(p,at(e,e.end)));
  const angles=hits.map(q=>theta(e.a,q));
  const distance=t=>extendStart?ang(start-t):ang(t-e.end);
  const target=angles.filter(t=>distance(t)>1e-7&&distance(t)<tau-span-1e-7)
   .sort((a,b)=>distance(a)-distance(b))[0];
  if(target==null)throw Error('호 끝에서 연장할 수 있는 교차점이 없습니다.');
  return {replace:[{...e,[extendStart?'start':'end']:target}]};
 }
 if(e.type==='CIRCLE'){
  const cuts=unique(hits.map(q=>ang(theta(e.a,q)-picked)));
  if(cuts.length<2)throw Error('원을 자르려면 서로 다른 교차점이 두 개 이상 필요합니다.');
  if(cuts[0]<1e-7||tau-cuts.at(-1)<1e-7)throw Error('교차점에서 떨어진 자를 구간을 클릭하세요.');
  return {remove:[e.id],add:[{...e,type:'ARC',start:ang(picked+cuts[0]),end:ang(picked+cuts.at(-1))}]};
 }
 const cuts=unique(hits.map(q=>ang(theta(e.a,q)-start)).filter(t=>t>1e-7&&t<span-1e-7));
 if(!cuts.length)throw Error('자를 호 안쪽에 교차점이 없습니다.');
 const stations=[0,...cuts,span],pick=ang(picked-start);
 const segment=stations.findIndex(t=>t>=pick-1e-8);
 if(segment<=0||cuts.some(t=>Math.abs(t-pick)<1e-7))throw Error('교차점에서 떨어진 호 구간을 클릭하세요.');
 const lo=stations[segment-1],hi=stations[segment],kept=[];
 if(lo>0)kept.push({...e,end:ang(start+lo)});
 if(hi<span)kept.push({...e,start:ang(start+hi)});
 return {replace:[kept[0]],add:kept.slice(1)};
}

function geometryCut(d,{e,p},kind){
 const all=trimBoundaries(d,e);
 if(kind==='TRIM'&&e.type==='LWPOLYLINE')return polylineTrim(e,[p],all);
 if(e.type==='LINE'){
  const [a,b]=editLine(e,p,all,kind);
  return {replace:[a],add:b?[b]:[]};
 }
 if(e.type==='ARC'||e.type==='CIRCLE'&&kind==='TRIM')return curvedEdit(e,p,all,kind);
 throw Error(kind==='TRIM'?'자를 직선·원·호·폴리라인을 선택하세요.':'연장할 직선·호를 선택하세요.');
}

function boxProbe(e,a,b){
 const corners=[a,point(b[0],a[1]),b,point(a[0],b[1])];
 const walls=corners.map((p,i)=>G(p,corners[(i+1)%4]));
 const line=e.type==='LINE',u=line?vv(e.a,e.b):null,start=e.start??0;
 const span=e.type==='ARC'?ang(e.end-start):tau;
 const t=p=>line?dot2(vv(e.a,p),u)/dot2(u,u):ang(theta(e.a,p)-start)/span;
 const atT=n=>line?off(e.a,u,n):at(e,start+n*span);
 const cuts=[0,...walls.flatMap(wall=>intersects(e,wall)).map(t).filter(n=>n>0&&n<1),1].sort((x,y)=>x-y);
 const center=off(a,vv(a,b),.5);
 return cuts.slice(1).map((n,i)=>atT((cuts[i]+n)*.5)).filter(p=>inWindow(a,b,p))
  .sort((p,q)=>norm2(vv(center,p))-norm2(vv(center,q)))[0];
}
