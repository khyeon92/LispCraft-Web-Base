"use strict";

registerCommand('POLYGON',['POL'],{start:'sides',stages:{
 sides:scalarInput('다각형 변 수 (3~256).',(d,n)=>{
  if(!Number.isInteger(n)||n<3||n>256)throw Error('3~256 사이 정수를 입력하세요.');
  d.n=n;return 'center';
 }),
 center:pointInput('다각형 중심을 지정하세요.',captureFirst('type'),{options:[{keys:['E','EDGE'],run:()=> 'edge1'}]}),
 type:{kind:'text',prompt:'[I 내접 / C 외접] <I>',empty:'accept',defaultValue:()=> 'I',accept:(d,s)=>{
  if(!/^[IC]$/i.test(s))throw Error('I 또는 C를 입력하세요.');
  d.circumscribed=s.toUpperCase()==='C';return 'radius';
 }},
 radius:pointInput('원의 반지름 또는 반지름 방향점을 지정하세요.',(d,p)=>{
  const angle=typeof p==='number'?0:theta(d.first,p);
  const r=positive(typeof p==='number'?p:norm2(vv(d.first,p)),'반지름');
  return doneAdd(polygonEntity(polygonVertices(d.first,d.n,d.circumscribed?r/Math.cos(Math.PI/d.n):r,
   angle+(d.circumscribed?Math.PI/d.n:0))));
 },{base:fromFirst,distance:true}),
 edge1:pointInput('첫 번째 변의 시작점을 지정하세요.',captureFirst('edge2')),
 edge2:pointInput('첫 번째 변의 끝점을 지정하세요.',(d,p)=>{
  const u=unit(vv(d.first,p)),side=norm2(vv(d.first,p));
  const midpoint=off(d.first,u,side/2),center=off(midpoint,[-u[1],u[0]],side/2/Math.tan(Math.PI/d.n));
  return doneAdd(polygonEntity(polygonVertices(center,d.n,norm2(vv(center,d.first)),theta(center,d.first))));
 },{base:fromFirst,preview:(d,p)=>[[d.first,p]]})
}});

registerCommand('AREA',['AA'],{start:'first',stages:{
 first:pointInput('첫 면적점을 지정하거나 [O 객체].',(d,p)=>{d.vertices=[p];return 'point';},{
  options:[{keys:['O','OBJECT'],run:()=> 'entity'}]
 }),
 point:pointInput('다음 점을 지정하거나 Enter로 계산.',(d,p)=>{
  if(!samePoint(d.vertices.at(-1),p))d.vertices.push(p);
 },{base:d=>d.vertices.at(-1),preview:(d,p)=>[[...d.vertices,p,d.vertices[0]]],options:[
  {keys:[''],run:d=>polygonReport(d.vertices)}
 ]}),
 entity:entityInput('원 또는 직선 폴리라인을 선택하세요.',(_,{e})=>{
  if(e.type==='CIRCLE')return done('면적 '+numText(Math.PI*e.r**2)+' mm² · 둘레 '+numText(tau*e.r)+' mm');
  if(e.type==='LWPOLYLINE'&&!curvedPoly(e))return polygonReport(e.vertices);
  if(e.type==='LWPOLYLINE')return curvedAreaReport(e);
  throw Error('원의 면적과 직선 폴리라인의 면적을 계산할 수 있습니다.');
 })
}});

registerCommand('BREAKATPOINT',[],{start:'entity',stages:{
 entity:entityInput('직선·호·열린 폴리라인을 선택하세요.',(d,{e})=>{
  if(!['LINE','ARC','LWPOLYLINE'].includes(e.type)||e.closed)throw Error('닫힌 객체를 한 점에서 분할할 수 없습니다.');
  d.entity=e;return 'split';
 }),
 split:pointInput('분할점을 지정하세요. 객체 밖의 점은 객체에 투영됩니다.',(d,p)=>{
  const [first,second]=breakAtPointPieces(d.entity,p);
  if(d.entity.type==='LWPOLYLINE'&&meta?.originalIDs.has(d.entity.id)){
   const record=meta.entries.find(e=>e.original?.id===d.entity.id)?.r;
   const known=new Set([0,5,6,8,10,20,38,39,40,41,42,43,48,62,70,90,100,210,220,230,330,370,420,440]);
   if(!record||record.some(([code,val])=>!known.has(code)||code===70&&Number(val)!==0))
    throw Error('추가 속성이 있는 원본 폴리라인은 안전하게 분할할 수 없습니다.');
   // Preserve the untouched original envelope on Undo. Only known planar records
   // may be replaced by two complete records; referenced entities stay protected.
   applyGeometry({remove:[d.entity.id],add:[first,second]});
  }else applyGeometry({replace:[first],add:[second]});
  return done('간격 없이 두 객체로 분할했습니다.');
 })
}});

registerCommand('BREAK',['BR'],{start:'entity',stages:{
 entity:entityInput('자르기를 시작할 직선 위치를 클릭하세요.',(d,{e,p})=>{
  if(e.type!=='LINE')throw Error('현재 BREAK는 직선만 지원합니다.');
  d.line=e;d.first=onCurve(p,e);return 'end';
 }),
 first:pointInput('첫 자르기 점을 지정하세요.',(d,p)=>{d.first=onCurve(p,d.line);return 'end';}),
 end:pointInput('두 번째 자르기 점을 찍거나 [F 첫 번째 점].',(d,p)=>{
  const e=d.line,length=norm2(vv(e.a,e.b)),u=unit(vv(e.a,e.b));
  const q=onCurve(p,e);
  const [a,b]=[d.first,q].sort((x,y)=>dot2(vv(x,y),u)*-1);
  const pieces=[];
  if(norm2(vv(e.a,a))>1e-8)pieces.push({...e,b:a});
  if(norm2(vv(b,e.b))>1e-8)pieces.push({...e,a:b});
  if(pieces.length===1&&norm2(vv(pieces[0].a,pieces[0].b))>=length-1e-8)throw Error('직선 안쪽에서 자를 위치를 지정하세요.');
  if(pieces.length)applyGeometry({replace:[pieces[0]],add:pieces.slice(1)});
  else applyGeometry({remove:[e.id]});
  return done('직선을 잘랐습니다.');
 },{base:fromFirst,options:[{keys:['F','FIRST'],run:()=> 'first'}],preview:(d,p)=>[[d.first,onCurve(p,d.line)]]})
}});


registerCommand('MATCHPROP',['MA'],{start:'source',stages:{
 source:entityInput('특성을 복사할 원본을 클릭하세요.',(d,{e})=>{d.source=e;selected.clear();return 'targets';}),
 targets:selectionInput('특성을 적용할 객체를 선택하고 Enter.',(d,es)=>
  replaceGeometry(es.map(e=>({...e,...appearance(d.source)}))))
}});

selectedCommand('LIST',['LI','LS'],'정보를 볼 객체를 선택하고 Enter.',(_,es)=>{
 for(const e of es){
  const geometry=e.vertices?.map(pp).join(' → ')??e.loops?.map(loop=>loop.vertices.map(pp).join(' → ')).join(' / ')??[e.a&&pp(e.a),e.b&&pp(e.b),e.r&&'R '+numText(e.r)].filter(Boolean).join(' → ');
  recordCommandLine(e.type+' · 레이어 '+e.layer+' · '+geometry);
 }
 showCommandHistory(true);
 return done(es.length+'개 객체의 특성을 기록했습니다.');
});

selectedCommand('OVERKILL',['WE','OK'],'중복·중첩된 객체를 선택하고 Enter.',(_,es)=>{
 const changes=overkillChanges(es);
 if(changes.remove.length)applyGeometry(changes);
 return done('중복·겹친 객체 '+changes.remove.length+'개 정리 · 직선 '+changes.replace.length+'개 병합.');
});

for(const mode of ['DIVIDE','MEASURE']){
 const divide=mode==='DIVIDE';
 registerCommand(mode,divide?['DIV']:['ME'],{start:'entity',stages:{
  entity:entityInput('분할점을 놓을 객체를 클릭하세요.',(d,{e,p})=>{
   d.path=linearSamples(e);
   const start=d.path.pointAt(0),end=d.path.pointAt(d.path.length);
   d.reverse=norm2(vv(end,p))<norm2(vv(start,p));
   return 'spacing';
  }),
  spacing:scalarInput(divide?'분할 개수.':'간격(mm).',(d,n)=>{
   positive(n,'값');
   if(divide&&(!Number.isInteger(n)||n<2))throw Error('분할 개수는 2 이상 정수여야 합니다.');
   const length=d.path.length,spacing=divide?length/n:n;
   const count=divide?n-1:Math.ceil((length-length*1e-10)/spacing)-1;
   if(count<1)throw Error('객체 길이보다 작은 간격을 입력하세요.');
   if(count>2000-model.length)throw Error('도면 객체 한도 2,000개');
   const points=Array.from({length:count},(_,i)=>{
    const d1=spacing*(i+1);
    return {type:'POINT',a:d.path.pointAt(d.reverse?length-d1:d1),layer:'0'};
   });
   return newGeometry(points,'분할점 '+count+'개를 배치했습니다.');
  })
 }});
}

registerCommand('ARRAY',['A','-AR','-ARRAY','_ARRAY'],{start:'selection',preselect:true,stages:{
 selection:selectionInput('배열할 객체를 선택하고 Enter.',captureSources('type')),
 type:{kind:'text',prompt:'[R 직사각형 / P 원형] <R>',empty:'accept',defaultValue:()=> 'R',accept:(d,s)=>{
  if(/^R$/i.test(s))return 'rows';
  if(/^P$/i.test(s))return 'center';
  throw Error('R 또는 P를 입력하세요.');
 }},
 rows:scalarInput('행 개수.',(d,n)=>{d.rows=arrayCount(n);return 'cols';}),
 cols:scalarInput('열 개수.',(d,n)=>{d.cols=arrayCount(n);return 'rowGap';}),
 rowGap:scalarInput('행 간격 (음수는 아래쪽).',(d,n)=>{d.rowGap=n;return 'colGap';}),
 colGap:scalarInput('열 간격 (음수는 왼쪽).',(d,n)=>{
  if(d.rows*d.cols<2||d.rows>1&&!d.rowGap||d.cols>1&&!n)throw Error('중복되지 않는 배열을 지정하세요.');
  const add=matrixCopies(d.sources,d.rows,d.cols,d.rowGap,n);
  applyGeometry({add});return done(add.length+'개 객체를 배치했습니다.');
 }),
 center:pointInput('원형 배열 중심.',captureFirst('count')),
 count:scalarInput('원본을 포함한 항목 수.',(d,n)=>{d.count=arrayCount(n);return 'angle';}),
 angle:scalarInput('채울 각도 <360>.',(d,n)=>{
  if(d.count<2||!n||Math.abs(n)>360)throw Error('항목 두 개 이상과 0~360도 사이의 각도를 입력하세요.');
  const add=polarCopies(d.sources,d.first,d.count,n);
  applyGeometry({add});return done(add.length+'개 객체를 배치했습니다.');
 },{empty:'accept',defaultValue:()=>360})
}});



const arrayPanel=()=>$('array-dialog');

registerCommand('ARRAYCLASSIC',['AR','_ARRAYCLASSIC'],{start:'dialog',onStart:d=>{
 d.sources=model.filter(e=>selected.has(e.id));arrayPanelOpen(d);
},stages:{
 dialog:{kind:'text',empty:'accept',prompt:'배열 창에서 설정을 확인하세요.',accept:()=>{}},
 selection:selectionInput('배열할 객체를 선택한 뒤 Enter.',(d,es)=>{
  d.sources=es;arrayPanelOpen(d);return 'dialog';
 }),
 center:pointInput('원형 배열의 중심을 지정하세요.',(d,p)=>{
  d.center=p;$('array-center').value=pp(p);arrayPanelOpen(d);return 'dialog';
 },{preferCenter:true}),
 measureStart:pointInput(d=>d.spacing.label+' 측정의 첫 점을 지정하세요.',(d,p)=>{
  d.spacing.first=p;return 'measureEnd';
 }),
 measureEnd:pointInput(d=>d.spacing.label+' 측정의 두 번째 점을 지정하세요.',(d,p)=>{
  const {first,axis,id}=d.spacing,spacing=p[axis]-first[axis];
  if(Math.abs(spacing)<1e-9)throw Error('해당 방향의 간격이 0입니다. 다른 점을 지정하세요.');
  $(id).value=String(spacing);d.preview=null;arrayPanelOpen(d);return 'dialog';
 },{base:d=>d.spacing.first,preview:(d,p)=>{
  const a=d.spacing.first,b=a.slice();b[d.spacing.axis]=p[d.spacing.axis];return [[a,b]];
 }})
}});

registerCommand('-PAN',['-P'],commands.get('PAN'));


registerCommand('SNAP',['SN'],{start:'value',stages:{
 value:scalarInput('격자 스냅 간격(mm) / [ON/OFF].',(_,n)=>{
  gridSpacing=positive(n,'간격');gridSnap=true;settings();return done('격자 스냅 간격 '+numText(n)+' mm.');
 },{options:['ON','OFF'].map(key=>({keys:[key],run:()=>{gridSnap=key==='ON';settings();return done();}}))})
}});


registerCommand('CHAMFER',['CF','CHA'],{start:'distance1',stages:{
 distance1:scalarInput('첫 번째 모따기 거리(mm).',(d,n)=>{d.firstDistance=positive(n,'거리');return 'distance2';}),
 distance2:scalarInput('두 번째 모따기 거리(mm).',(d,n)=>{d.secondDistance=positive(n,'거리');return 'first';}),
 first:entityInput('첫 직선에서 남길 쪽을 클릭하세요.',(d,{e,p})=>{
  if(e.type!=='LINE')throw Error('직선을 선택하세요.');
  d.line=e;d.pick=p;return 'second';
 }),
 second:entityInput('두 번째 직선에서 남길 쪽을 클릭하세요.',(d,{e,p})=>{
  if(e.type!=='LINE'||e.id===d.line.id)throw Error('다른 직선을 선택하세요.');
  const corner=lineIntersection(d.line.a,unit(vv(d.line.a,d.line.b)),e.a,unit(vv(e.a,e.b)));
  const {replace}=filletLines(d.line,d.pick,e,p,0);
  const ends=replace.map((line,i)=>{
   const key=samePoint(line.a,corner)?'a':'b',far=key==='a'?line.b:line.a;
   const distance=i?d.secondDistance:d.firstDistance;
   if(norm2(vv(corner,far))<=distance+1e-9)throw Error('모따기 거리가 남길 직선보다 큽니다.');
   const end=off(corner,unit(vv(corner,far)),distance);
   return {line:{...line,[key]:end},end};
  });
  applyGeometry({replace:ends.map(o=>o.line),add:[{...G(ends[0].end,ends[1].end),...appearance(d.line)}]});
  return done('두 직선의 모서리를 잘랐습니다.');
 })
}});
