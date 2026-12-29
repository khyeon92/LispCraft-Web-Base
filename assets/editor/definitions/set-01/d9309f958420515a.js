"use strict";

function crossTrim(d,p,kind){
 if(Math.min(Math.abs(d.corner[0]-p[0]),Math.abs(d.corner[1]-p[1]))<1e-9)throw Error('교차 창의 가로와 세로가 필요합니다.');
 return cutBatch(d,kind,e=>(e.type==='LWPOLYLINE'?polySegments(e):[e]).map(part=>boxProbe(part,d.corner,p)).filter(Boolean),'교차 창');
}

function fenceTrim(d,points){
 const fence=points.slice(1).map((b,i)=>({type:'LINE',a:points[i],b})).filter(s=>norm2(vv(s.a,s.b))>1e-9);
 // Reject distant geometry before running exact segment intersection tests.
 const fenceArea=[Infinity,Infinity,-Infinity,-Infinity];
 for(const [x,y] of points){fenceArea[0]=Math.min(fenceArea[0],x);fenceArea[1]=Math.min(fenceArea[1],y);
  fenceArea[2]=Math.max(fenceArea[2],x);fenceArea[3]=Math.max(fenceArea[3],y);}
 return cutBatch(d,'TRIM',e=>!trimBoundsCross(fenceArea,trimBounds(e))?[]:fence.flatMap(s=>
  trimBoundsCross(trimBounds(s),trimBounds(e))?intersects(s,e).sort((a,b)=>norm2(vv(s.a,a))-norm2(vv(s.a,b))):[]),'드래그 경로');
}

function cutBatch(d,kind,probes,scope){
 const changes={replace:[],add:[],remove:[]};
 let skipped=0,edited=0;
 for(const e of model){
  if(d.boundaryIDs?.has(e.id)||!cutTarget(e,kind))continue;
  const picks=probes(e);
  if(!picks.length)continue;
  let result;
  if(e.type==='LWPOLYLINE'){
   try{result=polylineTrim(e,picks,trimBoundaries(d,e));}catch{}
  }else for(const p of picks){
   try{result=geometryCut(d,{e,p},kind);break;}catch{}
  }
  if(!result){skipped++;continue;}
  for(const key of Object.keys(changes))changes[key].push(...(result[key]??[]));
  edited++;
 }
 if(!edited)throw Error(scope+'에 해당 경계로 편집할 수 있는 구간이 없습니다.');
 applyGeometry(changes);
 d.ready=true;d.feedback=edited+'개 편집'+(skipped?' · 교차점 또는 방향이 맞지 않는 '+skipped+'개 유지':'');
 return 'entity';
}

function lengthenLength(e){
 if(e.type==='LINE')return norm2(vv(e.a,e.b));
 if(e.type==='ARC')return e.r*ang(e.end-e.start);
 if(e.type==='LWPOLYLINE'&&!e.closed&&!curvedPoly(e))
  return polySegments(e).reduce((n,{a,b})=>n+norm2(vv(a,b)),0);
 throw Error('길이 변경은 선·호·열린 직선 폴리라인만 지원합니다.');
}

function lengthenResult(e,p,total,amount){
 const len=lengthenLength(e),delta=total?amount-len:amount;
 if(!Number.isFinite(delta)||len+delta<=1e-7)throw Error('변경 후 길이는 0보다 커야 합니다.');
 if(e.type==='ARC'){
  const span=(len+delta)/e.r;
  if(span>=tau-1e-9)throw Error('변경 후 호 길이는 한 바퀴보다 짧아야 합니다.');
  const nearStart=norm2(vv(p,at(e,e.start)))<=norm2(vv(p,at(e,e.end)));
  return validate({...e,...(nearStart?{start:ang(e.end-span)}:{end:ang(e.start+span)})});
 }
 const vertices=e.type==='LINE'?[e.a,e.b]:e.vertices;
 const first=vertices[0],last=vertices.at(-1);
 const nearStart=norm2(vv(p,first))<=norm2(vv(p,last));
 const terminal=nearStart?first:last,next=nearStart?vertices[1]:vertices.at(-2);
 const leg=norm2(vv(next,terminal));
 if(leg+delta<=1e-7)throw Error('끝 구간이 사라지거나 뒤집히는 길이는 지원하지 않습니다.');
 const changed=off(terminal,unit(vv(next,terminal)),delta);
 if(e.type==='LINE')return validate({...e,[nearStart?'a':'b']:changed});
 return validate({...e,vertices:vertices.map((q,i)=>i===(nearStart?0:vertices.length-1)?changed:q)});
}

function lengthenAmount(d,s){
 if(!isCommandNumber(s)||!Number.isFinite(Number(s)))throw Error('유효한 길이 값을 입력하세요.');
 const n=Number(s);
 d.amount=d.total?positive(n,'전체 길이'):n;return 'entity';
}

function openMultiline(d,single=false){
 $('multiline-error').textContent='';
 $('multiline-label').textContent=d.rawText!=null?'문자 편집 · 원본 서식 코드':single?'문자 편집':'여러 줄 문자';
 $('multiline-value').dataset.single=single?'1':'0';
 $('multiline-value').rows=single?2:6;
 $('multiline-value').value=d.rawText??d.text??'';
 $('multiline-dialog').showModal();
 $('multiline-value').focus();
}

function setupMultiline(){
 const input=$('multiline-value'),apply=()=>{
  try{
   if(!input.value.trim())throw Error('문자 내용을 입력하세요.');
   if(input.dataset.single==='1'&&/[\r\n]/.test(input.value))throw Error('한 줄 문자만 입력하세요.');
   acceptCommand(input.value.replace(/\r\n?/g,'\n'));
  }catch(error){$('multiline-error').textContent=error.message;}
 };
 $('multiline-apply').onclick=apply;
 $('multiline-cancel').onclick=cancel;
 $('multiline-dialog').oncancel=event=>{event.preventDefault();cancel();};
 input.onkeydown=event=>{if((input.dataset.single==='1'||event.ctrlKey||event.metaKey)&&event.key==='Enter'){event.preventDefault();apply();}};
}

function drawDimension(add,dim){
 applyGeometry({add:add.map(e=>({...e,...currentStyle}))});
 if(dim)lastDim=dim;
}

function dimensionPlacement(prompt,geometry,opts={}){
 const output=(d,p)=>{
  const {out,dim}=geometry(d,p);
  return {out:out.map(e=>e.type==='TEXT'&&d.text!=null?{...e,text:d.text.replaceAll('<>',e.text)}:e),dim};
 };
 const options=[{keys:['T','TEXT'],run:()=> 'dimText'},...(opts.options??[])];
 return {
  location:pointInput(prompt+' · [T 문자]' + (opts.label??''),(d,p)=>{
   if(opts.entity){
    const {entity,follow}=opts.entity(d,p);
    drawAdd({...entity,textOverride:d.text??undefined});
    if(follow)lastDim=follow;
    return done('치수를 작성했습니다.');
   }
   const {out,dim}=output(d,p);drawDimension(out,dim);return done('그래픽 치수를 그렸습니다.');
  },{base:opts.base,options,preview:(d,p)=>{
    if(!opts.entity)return output(d,p).out.map(curve);
    const {entity}=opts.entity(d,p);
    return dimensionParts(bindDimensionStyle({...entity,textOverride:d.text??undefined},documentStyles),documentStyles).map(curve);
   }}),
  dimText:{kind:'text',allowSpaces:true,prompt:'치수 문자 · <>는 측정값입니다. 예: 8×<>.',empty:'accept',defaultValue:()=>null,accept:(d,s)=>{
   d.text=s;return 'location';
  }}
 };
}

function linearDimensionPreview(d,p,kind){
 const aligned=kind==='DIMALIGNED',circle=d.circle;
 if(!circle){
  const [dx,dy]=vv(d.first,d.second),tol=1e-8;
  // A horizontal/vertical measurement has only one nonzero projection.
  // Cursor placement controls the extension side, not a zero-length axis.
  const axis=aligned?null:Math.abs(dy)<tol&&Math.abs(dx)>=tol?'X':Math.abs(dx)<tol&&Math.abs(dy)>=tol?'Y':null;
  return {...linearGraphics(d.first,d.second,p,aligned,axis,!d.hideExtensions),a:d.first,b:d.second};
 }
 const [dx,dy]=vv(circle.a,p),axis=Math.abs(dx)>Math.abs(dy)?'Y':'X';
 const direction=aligned?d.circleDirection:axis==='Y'?Math.PI/2:0;
 const a=at(circle,direction+Math.PI),b=at(circle,direction);
 return {...linearGraphics(a,b,p,aligned,axis,!d.hideExtensions),a,b};
}


function chainPart(e){
 if(e.type==='LWPOLYLINE'){
  if(e.closed)throw Error('먼저 닫힌 폴리라인을 여세요.');
  return {vertices:e.vertices.slice(),bulges:e.vertices.slice(1).map((_,i)=>e.bulges?.[i]??0)};
 }
 if(e.type==='LINE')return {vertices:[e.a,e.b],bulges:[0]};
 if(e.type==='ARC')return {vertices:[at(e,e.start),at(e,e.end)],bulges:[Math.tan(ang(e.end-e.start)/4)]};
 throw Error('선·호·열린 폴리라인만 결합할 수 있습니다.');
}

function reversedChain(chain){
 return {vertices:[...chain.vertices].reverse(),bulges:[...chain.bulges].reverse().map(n=>-n)};
}

function joinPath(entities,requireStyle=true){
 if(requireStyle&&entities.some(e=>!sameAppearance(e,entities[0])))throw Error('같은 특성의 객체를 선택하세요.');
 const [chain,...pending]=entities.map(chainPart);
 while(pending.length){
  const head=chain.vertices[0],tail=chain.vertices.at(-1);
  const index=pending.findIndex(c=>[c.vertices[0],c.vertices.at(-1)].some(p=>samePoint(p,head)||samePoint(p,tail)));
  if(index<0)throw Error('끝점이 이어지는 객체만 결합할 수 있습니다.');
  let [part]=pending.splice(index,1);
  if(samePoint(tail,part.vertices[0])||samePoint(tail,part.vertices.at(-1))){
   if(!samePoint(tail,part.vertices[0]))part=reversedChain(part);
   chain.vertices.push(...part.vertices.slice(1));chain.bulges.push(...part.bulges);
  }else{
   if(!samePoint(head,part.vertices.at(-1)))part=reversedChain(part);
   chain.vertices.unshift(...part.vertices.slice(0,-1));chain.bulges.unshift(...part.bulges);
  }
 }
 const closed=chain.vertices.length>=3&&samePoint(chain.vertices[0],chain.vertices.at(-1));
 if(closed)chain.vertices.pop();
 const sorted=chain.vertices.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 if(sorted.some((p,i)=>i&&samePoint(p,sorted[i-1])))throw Error('중복 꼭짓점이나 분기점이 있는 경로입니다.');
 return validate({type:'LWPOLYLINE',vertices:chain.vertices,closed,
  ...(chain.bulges.some(Boolean)?{bulges:closed?chain.bulges:[...chain.bulges,0]}:{}),...appearance(entities[0])});
}

function sameLine(a,b,tolerance=1e-7){
 const u=unit(vv(a.a,a.b));
 return [b.a,b.b].every(p=>Math.abs(cross2(u,vv(a.a,p)))<=tolerance);
}

function lineInterval(source,e){
 const u=unit(vv(source.a,source.b));
 return [dot2(vv(source.a,e.a),u),dot2(vv(source.a,e.b),u)].sort((a,b)=>a-b);
}

function spanLine(source,lo,hi){
 const u=unit(vv(source.a,source.b));
 return {...source,a:off(source.a,u,lo),b:off(source.a,u,hi)};
}

function joinSelected(entities){
 if(entities.length<2)throw Error('객체 두 개 이상을 선택하세요.');
 const [source,...others]=entities;
 if(source.type==='LINE'&&others.every(e=>e.type==='LINE'&&sameLine(source,e))){
  const bounds=entities.map(e=>lineInterval(source,e));
  applyGeometry({replace:[spanLine(source,Math.min(...bounds.map(b=>b[0])),Math.max(...bounds.map(b=>b[1])))],
   remove:others.map(e=>e.id)});
  return done('같은 직선의 객체를 LINE 하나로 결합했습니다.');
 }
 applyGeometry({remove:entities.map(e=>e.id),add:[joinPath(entities)]});
 return done('폴리라인 하나로 결합했습니다.');
}

function editPolyline(d,e,transaction){
 applyGeometry({remove:[d.target.id],add:[e]},transaction);
 d.target=model.at(-1);selected.clear();selected.add(d.target.id);
 return 'action';
}


function polygonReport(vertices){
 if(vertices.length<3)throw Error('면적을 계산하려면 서로 다른 점 세 개 이상이 필요합니다.');
 const edges=polySegments(polygonEntity(vertices));
 const area=Math.abs(edges.reduce((sum,{a,b})=>sum+cross2(vv(vertices[0],a),vv(vertices[0],b)),0))/2;
 return done('면적 '+numText(area)+' mm² · 둘레 '+numText(edges.reduce((sum,e)=>sum+norm2(vv(e.a,e.b)),0))+' mm');
}
