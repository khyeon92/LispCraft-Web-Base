"use strict";


function breakAtPointPieces(e,p){
 const EPS=1e-8;
 if(e.type==='LINE'||e.type==='ARC'){
  const q=onCurve(p,e);
  if(e.type==='LINE'){
   if([e.a,e.b].some(x=>norm2(vv(x,q))<=EPS))throw Error('객체의 양 끝 사이에서 분할점을 지정하세요.');
   return [{...e,b:q},{...e,a:q}];
  }
  const t=theta(e.a,q),s=ang(t-e.start),span=ang(e.end-e.start);
  if(s<EPS||span-s<EPS)throw Error('호의 양 끝 사이에서 분할점을 지정하세요.');
  return [{...e,end:t},{...e,start:t}];
 }
 if(e.type!=='LWPOLYLINE'||e.closed)throw Error('직선, 호 또는 열린 폴리라인만 한 점에서 분할할 수 있습니다.');
 let best;
 polySegments(e).forEach((segment,i)=>{
  const q=onCurve(p,segment),dist=norm2(vv(p,q));
  if(!best||dist<best.dist)best={q,i,dist};
 });
 if(!best)throw Error('유효한 분할점이 없습니다.');
 const {q,i}=best,vs=e.vertices,bs=vs.slice(1).map((_,j)=>e.bulges?.[j]??0);
 const hitStart=norm2(vv(vs[i],q))<=EPS,hitEnd=norm2(vv(vs[i+1],q))<=EPS;
 const make=(vertices,bulges)=>{const {bulges:_,...rest}=e;return {...rest,vertices,...(bulges.some(x=>x!==0)?{bulges:[...bulges,0]}:{})};};
 if(hitStart||hitEnd){
  const k=i+(hitEnd?1:0);
  if(k===0||k===vs.length-1)throw Error('폴리라인의 양 끝 사이에서 분할점을 지정하세요.');
  return [make(vs.slice(0,k+1),bs.slice(0,k)),make(vs.slice(k),bs.slice(k))];
 }
 let b1=0,b2=0;
 if(bs[i]){
  const arc=polySegments(e)[i],start=theta(arc.a,vs[i]),hit=theta(arc.a,q),positive=bs[i]>0;
  const a=positive?ang(hit-start):-ang(start-hit),total=4*Math.atan(bs[i]);
  b1=Math.tan(a/4);b2=Math.tan((total-a)/4);
 }
 return [make([...vs.slice(0,i+1),q],[...bs.slice(0,i),b1]),make([q,...vs.slice(i+1)],[b2,...bs.slice(i+1)])];
}


function duplicateKey(e){
 const key=p=>p.join(',');
 const line=e.type==='LINE'?[key(e.a),key(e.b)].sort():null;
 if(line)return JSON.stringify([e.type,appearance(e),line]);
 return JSON.stringify([e.type,appearance(e),e.a,e.b,e.c,e.p,e.kind,e.axis,e.textOverride,e.hideExtensions,
  e.outsideOnly,e.vertices,e.bulges,e.loops,e.closed,e.r,e.start,e.end,e.ratio,e.text,e.h,e.angle]);
}

function overkillChanges(es,options=null){
 const replace=[],remove=[],seen=new Set(),lines=[];
 const tolerance=options?.tolerance??1e-7;
 const close=(a,b)=>norm2(vv(a,b))<=tolerance;
 const sameCurve=(a,b)=>a.type===b.type&&sameAppearance(a,b)&&
  (a.type==='LINE'?(close(a.a,b.a)&&close(a.b,b.b)||close(a.a,b.b)&&close(a.b,b.a)):
   close(a.a,b.a)&&Math.abs(a.r-b.r)<=tolerance&&["start","end"].every(k=>close(at(a,a[k]),at(b,b[k]))));
 es=es.filter(e=>!e.xdata?.length&&!e.unhandledXdata?.length);
 const curves=[],polys=options?.optimize?es.filter(e=>e.type==='LWPOLYLINE'):[];
 const segments=polys.flatMap(poly=>polySegments(poly).map(segment=>({...segment,...appearance(poly)})));
 for(const e of es){
  const curve=e.type==='LINE'||e.type==='ARC',key=duplicateKey(e);
  const duplicate=options&&curve?curves.some(other=>sameCurve(e,other))||segments.some(segment=>sameCurve(e,segment)):seen.has(key);
  if(duplicate){remove.push(e.id);continue;}
  if(curve)curves.push(e);
  seen.add(key);
  if(e.type==='LINE')lines.push(e);
 }
 while(lines.length){
  const reference=lines.shift(),group=[reference];
  for(let i=lines.length-1;i>=0;i--){
   if(sameAppearance(reference,lines[i])&&sameLine(reference,lines[i],tolerance))group.push(...lines.splice(i,1));
  }
  const ranges=group.map(e=>({e,span:lineInterval(reference,e)})).sort((a,b)=>a.span[0]-b.span[0]);
  const combined=[];
  for(const item of ranges){
   const [lo,end]=item.span;
   const prior=combined.find(({hi})=>!options?lo<=hi+tolerance:
    (options.partial&&lo<hi-tolerance||options.endToEnd&&Math.abs(lo-hi)<=tolerance));
   if(!prior){combined.push({item,hi:end});continue;}
   prior.hi=Math.max(prior.hi,end);prior.merged=true;remove.push(item.e.id);
  }
  for(const {item,hi,merged} of combined){
   if(merged)replace.push({...spanLine(reference,item.span[0],hi),id:item.e.id});
  }
 }
 return {replace,remove};
}

function lispOverkillChanges(entities,args){
 const options={tolerance:1e-7,optimize:true,partial:true,endToEnd:true};
 const keywords=new Map([['O','tolerance'],['TOLERANCE','tolerance'],['P','optimize'],['T','partial'],['E','endToEnd']]);
 const keyword=v=>String(v).replace(/^_/,'').toUpperCase();
 if(args.length%2!==1||!['D','DONE',''].includes(keyword(args.at(-1))))throw Error('-OVERKILL 옵션 끝에 Done 또는 Enter가 필요합니다.');
 for(let i=0;i<args.length-1;i+=2){
  const key=keywords.get(keyword(args[i])),value=keyword(args[i+1]);
  if(key==='tolerance'&&value&&Number.isFinite(Number(value))&&Number(value)>=0)options.tolerance=Number(value);
  else if(key&&key!=='tolerance'&&['Y','YES','N','NO'].includes(value))options[key]=value.startsWith('Y');
  else throw Error('미지원 -OVERKILL 옵션: '+args[i]);
 }
 return overkillChanges(entities.filter(e=>['LINE','ARC','LWPOLYLINE'].includes(e.type)),options);
}


function linearSamples(e){
 const edges=e.type==='LWPOLYLINE'?polySegments(e):e.type==='LINE'?[e]:null;
 if(edges){
  const lengths=edges.map(segment=>segment.type==='LINE'?norm2(vv(segment.a,segment.b)):segment.r*ang(segment.end-segment.start));
  const total=lengths.reduce((a,b)=>a+b,0);
  return {length:total,pointAt:d=>{
   let i=0;
   while(i<edges.length-1&&d>lengths[i])d-=lengths[i++];
   const edge=edges[i],{a,b}=edge;
   if(edge.type==='LINE')return off(a,vv(a,b),d/lengths[i]);
   return at(edge,e.bulges[i]<0?edge.end-d/edge.r:edge.start+d/edge.r);
  }};
 }
 if(e.type==='CIRCLE'||e.type==='ARC')return {
  length:e.r*(e.type==='CIRCLE'?tau:ang(e.end-e.start)),pointAt:d=>at(e,(e.start??0)+d/e.r)
 };
 throw Error('선, 폴리라인, 원 또는 호를 선택하세요.');
}


function matrixCopies(es,rows,cols,rowGap,columnGap){
 if(es.length*(rows*cols-1)>2000-model.length)throw Error('도면 객체 한도 2,000개');
 const add=[];
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  if(row||col)add.push(...es.map(e=>moveEntity(e,[0,0,0],point(col*columnGap,row*rowGap))));
 }
 return add;
}

function arrayCount(n){
 if(!Number.isInteger(n)||n<1||n>2000)throw Error('1~2,000 사이 정수를 입력하세요.');
 return n;
}

function arrayValues(d){
 if(!d.sources?.length)throw Error('배열할 객체를 먼저 선택하세요.');
 const get=id=>Number($(id).value);
 if($('array-kind').value==='rect'){
  const rows=arrayCount(get('array-rows')),cols=arrayCount(get('array-cols'));
  const dy=get('array-dy'),dx=get('array-dx');
  if(!Number.isFinite(dx)||!Number.isFinite(dy)||rows*cols<2||rows>1&&!dy||cols>1&&!dx)
   throw Error('배치가 겹치지 않도록 행·열 수와 간격을 확인하세요.');
  return matrixCopies(d.sources,rows,cols,dy,dx);
 }
 const center=d.center??CADpoint($('array-center').value),count=arrayCount(get('array-count'));
 const angle=get('array-angle');
 if(count<2||!angle||Math.abs(angle)>360)throw Error('항목 두 개 이상과 0~360도 사이 각도를 지정하세요.');
 return polarCopies(d.sources,center,count,angle,$('array-rotate').checked);
}

function polarCopies(es,center,count,angle,rotate=true){
 if(es.length*(count-1)>2000-model.length)throw Error('도면 객체 한도 2,000개');
 const step=angle*Math.PI/180/(Math.abs(angle)===360?count:count-1),result=[];
 for(let i=1;i<count;i++)for(const e of es){
  if(rotate){result.push(moveEntity(e,center,center,'ROTATE',step*i));continue;}
  const anchor=e.a??e.vertices?.[0]??e.loops[0].vertices[0];
  const [x,y]=vv(center,anchor),c=Math.cos(step*i),s=Math.sin(step*i);
  result.push(moveEntity(e,anchor,off(center,[x*c-y*s,x*s+y*c])));
 }
 return result;
}

function arrayPanelOpen(d){
 $('array-included').textContent=(d.sources?.length??0)+'개 선택';
 $('array-feedback').textContent='';
 if(!arrayPanel().open)arrayPanel().show();
 const saved=storedData('draftops-array-position');
 if(saved)moveArrayPanel(saved.x,saved.y);
}

function moveArrayPanel(x,y){
 if(!Number.isFinite(x)||!Number.isFinite(y))return;
 const panel=arrayPanel(),rect=panel.getBoundingClientRect();
 const left=Math.max(8,Math.min(innerWidth-rect.width-8,x));
 const top=Math.max(8,Math.min(innerHeight-rect.height-8,y));
 Object.assign(panel.style,{left:left+'px',top:top+'px',right:'auto',bottom:'auto'});
}

function arrayPanelSetup(){
 const panel=arrayPanel(),kind=$('array-kind');
 const toggle=()=>{
  $('array-rect').hidden=kind.value!=='rect';$('array-polar').hidden=kind.value!=='polar';
  if(session?.name==='ARRAYCLASSIC'){session.data.preview=null;render();}
 };
 const title=$('array-drag');
 let grip=null;
 title.onpointerdown=e=>{
  if(e.button!==0)return;
  const rect=panel.getBoundingClientRect();
  grip={x:e.clientX-rect.left,y:e.clientY-rect.top};
  title.setPointerCapture(e.pointerId);
 };
 title.onpointermove=e=>{if(grip)moveArrayPanel(e.clientX-grip.x,e.clientY-grip.y);};
 title.onlostpointercapture=()=>{
  if(!grip)return;
  grip=null;
  const rect=panel.getBoundingClientRect();
  try{localStorage.setItem('draftops-array-position',JSON.stringify({x:rect.left,y:rect.top}));}catch{}
 };
 window.addEventListener('resize',()=>{if(panel.open){const r=panel.getBoundingClientRect();moveArrayPanel(r.left,r.top);}});
 kind.onchange=toggle;
 panel.oninput=e=>{
  if(session?.name==='ARRAYCLASSIC'){
   if(e.target===$('array-center'))session.data.center=null;
   session.data.preview=null;render();
  }
 };
 panel.onkeydown=e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancel();}
 };
 $('array-select').onclick=()=>{
  panel.close();enterStage('selection');cmd.focus({preventScroll:true});
 };
 $('array-pick-center').onclick=()=>{
  panel.close();enterStage('center');cmd.focus({preventScroll:true});
 };
 for(const [axis,id,label] of [[1,'array-dy','행 간격'],[0,'array-dx','열 간격']]){
  $(id+'-measure').onclick=()=>{
   if(session?.name!=='ARRAYCLASSIC')return;
   session.data.spacing={axis,id,label};
   panel.close();enterStage('measureStart');cmd.focus({preventScroll:true});
  };
 }
 const act=commit=>()=>{
  const state=session?.data;
  if(!state||session.name!=='ARRAYCLASSIC')return;
  try{
   const add=arrayValues(state);
   if(commit){applyGeometry({add});endCommand(add.length+'개 객체를 배열했습니다.');return;}
   state.preview=add;$('array-feedback').textContent=add.length+'개 복사본 미리보기';render();
  }catch(error){
   state.preview=null;$('array-feedback').textContent=error.message;render();
  }
 };
 $('array-preview').onclick=act(false);
 $('array-commit').onclick=act(true);
 $('array-cancel').onclick=cancel;
}


function listText(prompt,accept,allowSpaces=false){
 return {kind:'text',prompt,empty:'required',accept,allowSpaces};
}


function inWindow(a,b,p){
 return [0,1].every(i=>p[i]>=Math.min(a[i],b[i])&&p[i]<=Math.max(a[i],b[i]));
}

function stretchSelection(first,corner){
 const inside=q=>inWindow(first,corner,q);
 const a=w2s(first),b=w2s(corner);
 return model.flatMap(e=>{
  if(e.type==='DIMENSION'){
   // Only editable, nonassociative linear/aligned definition points are independent.
   if(!['DIMLINEAR','DIMALIGNED'].includes(e.kind)||meta?.protectedIDs.has(e.id)||
      meta?.originalIDs.has(e.id)&&meta.opaque.includes('연관 치수'))return [];
   const mask=[e.a,e.b,e.p].map(inside);
   return mask.some(Boolean)?[{e,mask}]:[];
  }
  const vertices=e.type==='LINE'?[e.a,e.b]:['SOLID','LWPOLYLINE'].includes(e.type)?e.vertices:null;
  if(vertices){
   const mask=vertices.map(inside);
   return mask.some(Boolean)?[{e,mask}]:[];
  }
  if(e.type==='HATCH'&&e.loops.every(loop=>loop.vertices.every(inside)))return [{e}];
  // A circle moves from its center; STRETCH never changes its radius.
  if(e.a&&inside(e.a)&&(['POINT','TEXT','CIRCLE'].includes(e.type)||boxHits(e,a,b,false)))return [{e}];
  return [];
 });
}
