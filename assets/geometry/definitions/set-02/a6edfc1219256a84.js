"use strict";

// A whole imported DXF may only change version when the supported writer can
// reconstruct every original group and every target group round-trips back.
// Unknown records, referenced blocks/attributes, metadata and custom tables
// are never discarded merely because they are absent from the editable model.
function downgradeStyles(env){
 const styles=importedDrawingStyles(env);
 if(!styles)return null;
 styles.layers=Object.fromEntries(Object.entries(env.layerNames).map(([key,row])=>[row.name,env.layers[key]]));
 styles.appids=(env.lispSymbolTables.APPID??[]).map(row=>row.find(([code])=>code===2)?.[1]).filter(n=>n&&n.toUpperCase()!=='ACAD');
 return styles;
}

function sameDrawingGroups(a,b){
 return a.length===b.length&&a.every(([code,value],i)=>code===b[i][0]&&value===b[i][1]);
}

function convertPreservedDxfCopy(source,version){
 const opts={selectPreservedText:true},env=readEnvelope(source,opts);
 if(version===env.version)return source;
 if(!dxfSaveVersions.includes(version)||!dxfSaveVersions.includes(env.version))
  throw Error('지원하지 않는 DXF 버전입니다. 원본 버전으로 저장하세요.');
 if(env.declaredUnit!==4||env.viewUnit||env.legacy||env.data.length!==env.entries.length||env.data.some(e=>e.unhandledXdata?.length))
  throw Error('전체 도면의 단위·객체·참조를 그대로 유지할 수 없어 버전 변경을 중단했습니다. 원본 버전 또는 WBLOCK 선택 사본을 사용하세요.');
 if(version<1024&&env.p.some(([code])=>code===440))
  throw Error('투명도가 포함되어 있습니다. 2010 DXF 이상으로 저장하세요.');
 const styles=downgradeStyles(env);
 const rebuilt=readEnvelope(dxfWrite(env.data,env.lineTypeScale,env.version,styles),opts);
 if(!sameDrawingGroups(env.p,rebuilt.p))
  throw Error('전체 도면의 블록·속성·설정 등 원본 기록을 완전히 재현하지 못해 버전 변경을 중단했습니다. 원본 버전 또는 WBLOCK 선택 사본을 사용하세요.');
 const output=dxfWrite(env.data,env.lineTypeScale,version,styles),after=readEnvelope(output,opts);
 if(after.version!==version||after.data.length!==after.entries.length||
    !sameDrawingGroups(env.p,readEnvelope(dxfWrite(after.data,after.lineTypeScale,env.version,downgradeStyles(after)),opts).p))
  throw Error('버전 변경 후 다시 읽었을 때 원본 기록이 달라져 저장하지 않았습니다. 원본 버전으로 저장하세요.');
 return output;
}

function reliefConcern(meta,model){
 const concern=new Set((meta?.opaque??[]).filter(x=>x!=='CIRCLE'));
 if(model.some(e=>e.type==='LWPOLYLINE'))concern.add('LWPOLYLINE');
 return [...concern];
}

function protectCircles(before,after){
 const holes=before.filter(e=>e.type==='CIRCLE'),ids=new Set(before.map(e=>e.id));
 for(const a of after.filter(e=>e.type==='ARC'&&!ids.has(e.id))){
  const sweep=ang(a.end-a.start);
  for(const h of holes){
   const dx=h.a[0]-a.a[0],dy=h.a[1]-a.a[1],d=Math.hypot(dx,dy),theta=ang(Math.atan2(dy,dx));
   const endpoint=t=>Math.hypot(dx-a.r*Math.cos(t),dy-a.r*Math.sin(t));
   const min=(d===0||ang(theta-a.start)<=sweep)?Math.abs(d-a.r):Math.min(endpoint(a.start),endpoint(a.end));
   if(min<h.r+.001)throw Error('새 RC와 원형 객체가 간섭할 수 있습니다.');
  }
 }
}

function withinArc(e,t){return e.type!=='ARC'||ang(t-e.start)<=ang(e.end-e.start)+1e-9||ang(e.start-t)<1e-9}

function foot(p,e,clamp=true){const v=vv(e.a,e.b),d=dot2(v,v);if(!d)return null;const t=dot2(vv(e.a,p),v)/d;return clamp?off(e.a,v,Math.max(0,Math.min(1,t))):t>=-1e-9&&t<=1+1e-9?off(e.a,v,t):null}

function onCurve(p,e){
 if(constructionLine(e))return infiniteProjection(p,e);
 if(e.type==='ELLIPSE'){
  const points=curve(e);
  return points.slice(1).map((b,i)=>foot(p,{a:points[i],b})).reduce((a,b)=>norm2(vv(p,a))<=norm2(vv(p,b))?a:b);
 }
 if(e.type==='LWPOLYLINE')return polySegments(e).map(segment=>onCurve(p,segment))
  .reduce((a,b)=>norm2(vv(p,a))<=norm2(vv(p,b))?a:b);
 if(e.type==='LINE')return foot(p,e);
 const t=theta(e.a,p);if(withinArc(e,t))return at(e,t);
 const a=at(e,e.start),b=at(e,e.end);return norm2(vv(a,p))<=norm2(vv(b,p))?a:b;
}

function intersects(a,b){
 if(a.type==='LWPOLYLINE')return polySegments(a).flatMap(line=>intersects(line,b));
 if(b.type==='LWPOLYLINE')return polySegments(b).flatMap(line=>intersects(a,line));
 if(constructionLine(a))return infiniteCross(a,b);
 if(constructionLine(b))return infiniteCross(b,a);
 if(a.type==='LINE'&&b.type==='LINE'){
  const u=vv(a.a,a.b),v=vv(b.a,b.b),w=vv(a.a,b.a),d=cross2(u,v);
  if(Math.abs(d)<1e-12*norm2(u)*norm2(v))return [];const t=cross2(w,v)/d,s=cross2(w,u)/d;
  return t>=-1e-9&&s>=-1e-9&&t<=1+1e-9&&s<=1+1e-9?[off(a.a,u,t)]:[];
 }
 if(a.type==='LINE'||b.type==='LINE'){
  if(a.type!=='LINE')[a,b]=[b,a];const u=vv(a.a,a.b),w=vv(b.a,a.a),d=dot2(u,u),t=-dot2(w,u)/d;
  const h2=b.r*b.r-dot2(off(w,u,t),off(w,u,t));if(h2< -1e-9)return [];
  const dt=Math.sqrt(Math.max(0,h2)/d);return (dt<1e-10?[t]:[t-dt,t+dt]).filter(x=>x>=-1e-9&&x<=1+1e-9).map(x=>off(a.a,u,x)).filter(p=>withinArc(b,theta(b.a,p)));
 }
 const dx=b.a[0]-a.a[0],dy=b.a[1]-a.a[1],d=Math.hypot(dx,dy);
 if(d<1e-10||d>a.r+b.r+1e-9||d<Math.abs(a.r-b.r)-1e-9)return [];
 const x=(a.r*a.r-b.r*b.r+d*d)/(2*d),h=Math.sqrt(Math.max(0,a.r*a.r-x*x)),p=off(a.a,[dx,dy],x/d);
 return (h<1e-10?[p]:[off(p,[-dy,dx],h/d),off(p,[-dy,dx],-h/d)]).filter(q=>withinArc(a,theta(a.a,q))&&withinArc(b,theta(b.a,q)));
}

function snapPick(p,es,modes,tol,ref){
 const want=new Set(modes),rank={END:0,INT:1,MID:2,CEN:3,QUA:4,PER:5,TAN:6,NOD:1,INS:2,GCEN:3,APP:7,NEA:30};let best=null,local=[];
 const tryAdd=(key,q,score,source)=>{if(!q||!want.has(key))return;const d=norm2(vv(p,q)),s=score??d;if(s>tol)return;
  if(!best||rank[key]<30&&best.key==='NEA'||((key==='NEA')===(best.key==='NEA')&&(s<best.s-0.07*tol||Math.abs(s-best.s)<=0.07*tol&&rank[key]<rank[best.key])))best=source?{key,p:q,s,source}:{key,p:q,s};
 };
 if(want.has('GCEN'))for(const e of es){
  if(e.type!=='LWPOLYLINE'||!e.closed||curvedPoly(e))continue;
  const origin=e.vertices[0];
  let area=0,x=0,y=0;
  for(const {a,b} of polySegments(e)){
   const u=vv(origin,a),v=vv(origin,b),weight=cross2(u,v);
   area+=weight;x+=(u[0]+v[0])*weight;y+=(u[1]+v[1])*weight;
  }
  if(Math.abs(area)>1e-9)tryAdd('GCEN',off(origin,[x,y],1/(3*area)));
 }
 for(const e of es.flatMap(e=>e.type==='LWPOLYLINE'?polySegments(e):[e])){
  if(e.type==='ELLIPSE'){
   if(want.has('NEA'))tryAdd('NEA',onCurve(p,e));
   tryAdd('CEN',e.a);
   for(let i=0;i<4;i++)tryAdd('QUA',ellipsePoint(e,i*Math.PI/2));
   continue;
  }
  if(constructionLine(e)){
   const q=infiniteProjection(p,e),d=norm2(vv(p,q));
   if(e.type==='RAY')tryAdd('END',e.a);
   if(ref){
    const per=infiniteProjection(ref,e);
    if(e.type==='XLINE'||dot2(vv(e.a,ref),vv(e.a,e.b))>=0)tryAdd('PER',per);
   }
   tryAdd('NEA',q);
   if((want.has('INT')||want.has('APP'))&&d<=tol&&!(e.type==='LINE'&&want.has('APP')))local.push({e,d});
   continue;
  }
  if(e.type==='POINT'){tryAdd('NOD',e.a);tryAdd('NEA',e.a);continue;}
  if(e.type==='TEXT'){tryAdd('INS',e.a);continue;}
  if(!['LINE','ARC','CIRCLE'].includes(e.type))continue;
  const q=onCurve(p,e),d=norm2(vv(p,q));
  if(e.type==='LINE'){
   if(want.has('APP')){
    const extended={...e,type:'XLINE'},near=norm2(vv(p,infiniteProjection(p,extended)));
    if(near<=tol)local.push({e,d:near});
   }
   if(d>tol)continue;
   tryAdd('END',e.a,undefined,e);tryAdd('END',e.b,undefined,e);tryAdd('MID',off(e.a,vv(e.a,e.b),.5));
   if(ref)tryAdd('PER',foot(ref,e,false));
  }else{
   if(want.size===1&&want.has('CEN'))tryAdd('CEN',e.a,Math.min(norm2(vv(p,e.a)),d));
   else tryAdd('CEN',e.a,Math.min(norm2(vv(p,e.a)),d+.28*tol));
   if(d>tol)continue;
   if(e.type==='ARC'){tryAdd('END',at(e,e.start));tryAdd('END',at(e,e.end));tryAdd('MID',at(e,e.start+ang(e.end-e.start)/2));}
   for(let j=0;j<4;j++){const t=j*Math.PI/2;if(withinArc(e,t))tryAdd('QUA',at(e,t));}
   if(ref&&norm2(vv(e.a,ref))>1e-10){
    const t=theta(e.a,ref);for(const u of [t,t+Math.PI])if(withinArc(e,u))tryAdd('PER',at(e,u));
    const l=norm2(vv(e.a,ref));if(l>=e.r){const da=Math.acos(e.r/l);for(const u of [t+da,t-da])if(withinArc(e,u))tryAdd('TAN',at(e,u));}
   }
  }
  tryAdd('NEA',q);if((want.has('INT')||want.has('APP'))&&d<=tol&&!(e.type==='LINE'&&want.has('APP')))local.push({e,d});
 }
 local=local.sort((a,b)=>a.d-b.d).slice(0,48);
 for(let i=0;i<local.length;i++)for(let j=i+1;j<local.length;j++){
  const a=local[i].e,b=local[j].e;
  if(want.has('INT'))for(const q of intersects(a,b))tryAdd('INT',q);
  if(want.has('APP')){
   const extended=e=>e.type==='LINE'||e.type==='RAY'?{...e,type:'XLINE'}:e;
   for(const q of intersects(extended(a),extended(b)))tryAdd('APP',q);
  }
 }
 return best;
}

function orthoPoint(p,b){if(!b)return p;const [dx,dy]=vv(b,p);return Math.abs(dx)>=Math.abs(dy)?point(p[0],b[1]):point(b[0],p[1])}

function CADpoint(input,base,cursor){
 const src=input.trim(),rel=src.startsWith('@'),s=rel?src.slice(1):src;
 const okNum=x=>/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(x);
 if(s.includes(',')){
  const v=s.split(',').map(x=>x.trim());if(v.length!==2||!v.every(okNum))throw Error('좌표는 x,y 또는 @dx,dy로 입력하세요.');
  if(rel&&!base)throw Error('상대좌표에는 기준점이 필요합니다.');
  const [x,y]=v.map(Number);if(![x,y].every(Number.isFinite))throw Error('좌표가 너무 큽니다.');
  return rel?point(base[0]+x,base[1]+y):point(x,y);
 }
 if(rel&&s.includes('<')){
  const v=s.split('<').map(x=>x.trim());if(!base||v.length!==2||!v.every(okNum))throw Error('기준점을 찍은 뒤 @거리<각도로 입력하세요.');
  const [d,a]=v.map(Number);if(![d,a].every(Number.isFinite))throw Error('좌표가 너무 큽니다.');
  return off(base,[Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180)],d);
 }
 if(!rel&&okNum(s)&&base&&cursor){const d=Number(s),dir=vv(base,cursor),n=norm2(dir);if(!Number.isFinite(d)||n<1e-9)throw Error('마우스로 방향을 정한 뒤 길이를 입력하세요.');return off(base,dir,d/n);}
 throw Error('좌표나 거리를 입력하세요.');
}

function moveEntity(e,b,p,kind='MOVE',angleOrFactor){
 const delta=vv(b,p),direction=kind==='MIRROR'?unit(delta):null,cs=Math.cos(angleOrFactor||0),sn=Math.sin(angleOrFactor||0);
 const tr=q=>{let [x,y]=vv(b,q);
  if(kind==='MOVE')return off(q,delta);
  if(kind==='SCALE')return off(b,[x,y],angleOrFactor);
  if(kind==='ROTATE')return off(b,[cs*x-sn*y,sn*x+cs*y]);
  const t=dot2([x,y],direction);return off(b,[2*t*direction[0]-x,2*t*direction[1]-y]);
 };
 if(e.type==='DIMENSION'){
  const axis=e.kind==='DIMLINEAR'?
   theta(tr(e.a),tr(off(e.a,[Math.cos(e.axis),Math.sin(e.axis)]))):undefined;
  const reverse=e.kind==='DIMARC'&&kind==='MIRROR';
  return validate({...e,a:tr(e.a),b:tr(reverse?e.c:e.b),p:tr(e.p),...(e.c?{c:tr(reverse?e.b:e.c)}:{}),...(axis==null?{}:{axis})});
 }
 if(e.type==='HATCH')return validate({...e,loops:e.loops.map(loop=>moveEntity(loop,b,p,kind,angleOrFactor))});
 if(e.type==='SOLID')return validate({...e,vertices:e.vertices.map(tr)});
 if(e.type==='LWPOLYLINE')return validate({...e,vertices:e.vertices.map(tr),...(kind==='MIRROR'&&e.bulges?{bulges:e.bulges.map(b=>-b)}:{})});
 const out={...e,a:tr(e.a)};if(e.b)out.b=tr(e.b);
 if(e.r&&kind==='SCALE')out.r=e.r*angleOrFactor;
 if(e.type==='ARC'&&(kind==='ROTATE'||kind==='MIRROR')){
  const s=theta(out.a,tr(at(e,e.start))),f=theta(out.a,tr(at(e,e.end)));
  [out.start,out.end]=kind==='MIRROR'?[f,s]:[s,f];
 }
 if(e.type==='TEXT'&&kind==='ROTATE')out.angle=ang(e.angle+angleOrFactor);
 if(e.type==='TEXT'&&kind==='SCALE')out.h=e.h*angleOrFactor;
 return validate(out);
}
