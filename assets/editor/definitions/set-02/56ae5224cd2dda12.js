"use strict";

function blockSelectionStyles(entities){
 const entries=new Map(meta.entries.filter(entry=>entry.original).map(entry=>[entry.original.id,entry.r]));
 const fields=new Set([0,5,6,8,10,11,20,21,30,31,38,39,40,41,42,43,48,50,51,62,67,70,90,91,100,210,220,230,330,370,410,420,440,1000,1001]);
 const layers=Object.create(null),appids=new Set();
 for(const e of entities){
  const source=entries.get(e.id),layer=meta.layers[e.layer.toUpperCase()]??{};
  if(!dwgWritableTypes.has(e.type)||e.type==='TEXT'||e.unhandledXdata?.length||meta.protectedIDs.has(e.id)||
     source?.some(([code,value])=>!fields.has(code)||code===70&&e.type==='LWPOLYLINE'&&(Number(value)&~1)))
   throw Error('선택에 원본 특성 또는 참조를 보존할 수 없는 객체가 있습니다. 전체 도면은 [D]로 저장하세요.');
  if(layer.rgb!=null||layer.lineWeight>=0||/^BYBLOCK$/i.test(styleType(e)))
   throw Error('선택 객체의 레이어 또는 블록 특성은 전체 도면 [D]로 보존하세요.');
  for(const type of [styleType(e),styleType(layer)].map(t=>t.toUpperCase())){
   if(type==='BYLAYER')continue;
   if(!Object.hasOwn(LINETYPES,type)||((meta.ltPatterns[type]?.length??0)>0&&JSON.stringify(LINETYPES[type])!==JSON.stringify(meta.ltPatterns[type])))
    throw Error('사용자 정의 선 종류는 전체 도면 [D]로 보존하세요: '+type);
  }
  layers[e.layer]={aci:layer.aci??7,lineType:layer.lineType??'CONTINUOUS'};
  for(const [app] of e.xdata??[])if(app.toUpperCase()!=='ACAD')appids.add(app);
 }
 return {...blankDrawingStyles(),layers,appids:[...appids]};
}

function auditDxt(entities,tol=.01){
 if(!Number.isFinite(tol)||tol<.0001||tol>1)throw Error('공차는 0.0001~1 mm입니다.');
 const close=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<=tol;
 const span=e=>((e.end-e.start)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);
 const same=(a,b)=>{
  if(a.type!==b.type)return false;
  if(a.type==='LINE')return close(a.a,b.a)&&close(a.b,b.b)||close(a.a,b.b)&&close(a.b,b.a);
  if(a.type==='LWPOLYLINE')return a.closed===b.closed&&a.vertices.length===b.vertices.length&&a.vertices.every((p,i)=>close(p,b.vertices[i])&&(a.bulges?.[i]??0)===(b.bulges?.[i]??0));
  if(!close(a.a,b.a)||Math.abs(a.r-b.r)>tol)return false;
  return a.type==='CIRCLE'||close(dxtPoint(a,a.start),dxtPoint(b,b.start))&&close(dxtPoint(a,a.end),dxtPoint(b,b.end))&&Math.abs(span(a)-span(b))*a.r<=tol;
 };
 const shapes=entities.filter(e=>dxtTypes.has(e.type)),seen=[],markers=[];let duplicates=0,overlap=0;
 const midpoint=e=>e.type==='CIRCLE'?dxtPoint(e,0):e.type==='ARC'?dxtPoint(e,e.start+span(e)/2):
  e.type==='LINE'?[(e.a[0]+e.b[0])/2,(e.a[1]+e.b[1])/2]:e.vertices[0];
 // Normalize geometry for endpoint degree so exact duplicate cuts do not create fake branches.
 const byType=new Map();
 for(const e of shapes){
  const group=byType.get(e.type)??[];
  const hit=group.find(g=>same(e,g.e)),layer=String(e.layer??'0').toUpperCase();
  if(hit){
   if(hit.layers.has(layer)){duplicates++;markers.push({point:midpoint(e),kind:'duplicate'});}
   else{overlap++;markers.push({point:midpoint(e),kind:'overlap'});}
   hit.layers.add(layer);
  }else{group.push({e,layers:new Set([layer])});byType.set(e.type,group);seen.push(e);}
 }
 const endpoints=seen.flatMap(e=>e.type==='LINE'?[e.a,e.b]:e.type==='ARC'?[dxtPoint(e,e.start),dxtPoint(e,e.end)]:
  e.type==='LWPOLYLINE'&&!e.closed?[e.vertices[0],e.vertices.at(-1)]:[]);
 const grid=new Map(),parent=endpoints.map((_,i)=>i);
 const root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};
 endpoints.forEach((p,i)=>{
  const x=Math.floor(p[0]/tol),y=Math.floor(p[1]/tol);
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)
   for(const j of grid.get((x+dx)+','+(y+dy))??[])if(close(p,endpoints[j]))parent[root(i)]=root(j);
  const key=x+','+y;let bucket=grid.get(key);if(!bucket)grid.set(key,bucket=[]);bucket.push(i);
 });
 const nodes=new Map();
 endpoints.forEach((p,i)=>{
  const k=root(i),prev=nodes.get(k);if(prev)prev.count++;else nodes.set(k,{p,count:1});
 });
 let open=0,branch=0;
 for(const {p,count} of nodes.values()){
  if(count===1){open++;markers.push({point:p,kind:'open'});}
  else if(count>2){branch++;markers.push({point:p,kind:'branch'});}
 }
 return {shapes,duplicates,overlap,open,branch,markers,skipped:entities.length-shapes.length};
}

function showDxt(entities){
 const report=auditDxt(entities);
 if(!report.shapes.length)throw Error('DXT: 선·호·원·2D 폴리선을 선택하세요.');
 dxtPreview={model,report};
 const line='동일 레이어 중복 '+report.duplicates+' · 열린 끝점 '+report.open+' · 분기점 '+report.branch+' · 레이어 간 겹침 '+report.overlap;
 $('dxt-result').textContent=line;
 $('dxt-scope').textContent='형상 '+report.shapes.length+'개 · 제외 '+report.skipped+'개'+
  (meta?.warn?.length?' · 원본에서 미지원/보존 표시된 항목은 별도 확인':'');
 const exportButton=$('dxt-export');
 exportButton.disabled=!!(report.duplicates||report.open||report.branch||report.overlap||report.skipped||meta);
 $('dxt-export-hint').textContent=meta?'불러온 도면은 원본 정보 보존을 위해 사본 저장을 사용하세요.':
  exportButton.disabled?'검수 표시를 먼저 확인하세요. 자동 삭제하거나 수정하지 않습니다.':'선택 형상만 새 DXF로 저장합니다.';
 $('dxt-panel').hidden=false;
 return done('DXTAUDIT · '+line);
}

function clearDxt(){
 dxtPreview=null;$('dxt-panel').hidden=true;
}

function paintDxt(){
 if(!dxtPreview)return;
 if(model!==dxtPreview.model){clearDxt();return;}
 ctx.save();
 for(const mark of dxtPreview.report.markers){
  const [x,y]=w2s(mark.point);
  if(x<-10||y<-10||x>width+10||y>height+10)continue;
  ctx.beginPath();ctx.strokeStyle=dxtColors[mark.kind];ctx.lineWidth=2;
  ctx.arc(x,y,mark.kind==='duplicate'?9:6,0,Math.PI*2);ctx.stroke();
 }
 ctx.restore();
}

function initDxt(){
 $('dxt-close').onclick=()=>{clearDxt();render();};
 $('dxt-fit').onclick=()=>{if(dxtPreview){rememberView();fitPoints(dxtPreview.report.shapes.flatMap(displayCurve));}};
 $('dxt-export').onclick=()=>{if(dxtPreview?.model===model&&!$('dxt-export').disabled){
  openSaveDialog({entities:dxtPreview.report.shapes});$('save-name').value=filename+'-DXT';
 }};
}

function dmgDrawingBounds(entities,curve){
 const b=[Infinity,Infinity,-Infinity,-Infinity];
 for(const e of entities)for(const [x,y] of curve(e)){
  if(!Number.isFinite(x)||!Number.isFinite(y))continue;
  b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y);
 }
 return b[0]===Infinity?null:b;
}

function dmgPlan(drawings,target,curve){
 const result=[];let right=target?.[2],baseline=target?.[1]??0;
 for(const {drawing} of drawings){
  if(!drawing.data.length||drawing.warn.length||drawing.entries.length!==drawing.data.length||
     drawing.entries.some(({r,original})=>!original||!dmgTypes.has(original.type)||
      original.type==='TEXT'&&(!original.mtext||original.preservedText||r[0]?.[1].trim()!=='MTEXT')||
      r.some(([k,v])=>k===102||k===360||k>=1000||[40,41,43].includes(k)&&original.type==='LWPOLYLINE'&&Number(v)!==0)))
   throw Error('지원하지 않는 객체나 부가 데이터가 있습니다. 이번 합치기는 전부 취소합니다.');
  const bounds=dmgDrawingBounds(drawing.data,curve);
  if(!bounds)throw Error('객체 범위를 계산할 수 없습니다.');
  const [loX,loY,hiX]=bounds;
  const dx=right==null?-loX:right+20-loX,dy=baseline-loY;
  const shift=([x,y,z])=>[x+dx,y+dy,z];
  for(const entity of drawing.data){
   const {id,...e}=entity;
   if(e.a)e.a=shift(e.a);
   if(e.b)e.b=shift(e.b);
   if(e.vertices)e.vertices=e.vertices.map(shift);
   result.push(e);
  }
  right=hiX+dx;
 }
 return result;
}
