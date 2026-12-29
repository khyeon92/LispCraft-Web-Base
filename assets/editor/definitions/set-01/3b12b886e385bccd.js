"use strict";

function setupTextTranslate(){
 window.addEventListener('lispcraft-display-language-change',renderTextTranslateLanguage);
 renderTextTranslateLanguage();
 $('text-translate-device').onclick=()=>void textTranslateUsingDevice();
 $('text-translate-cancel').onclick=cancel;
 $('text-translate-dialog').oncancel=e=>{e.preventDefault();cancel();};
 $('text-translate-apply').onclick=()=>{
  const state=textTranslateLive,alert=$('text-translate-error');
  try{
   if(!state||state.busy)return;
   if(session!==state.owner||model!==state.model||meta!==state.meta)throw Error('도면이 바뀌었습니다. 취소한 뒤 다시 실행하세요.');
   const replace=state.rows.filter(r=>!r.blocked&&r.pick.checked).map(r=>{
    if(textTranslateBlocked(r.entity))throw Error('편집할 수 없는 문자가 있어 변경하지 않았습니다.');
    return {...r.entity,text:textTranslateCheck(r.entity,r.input.value.replace(/\r\n?/g,'\n'))};
   });
   if(!replace.length)throw Error('적용할 문자를 체크하세요. 원본은 변경하지 않았습니다.');
   applyGeometry({replace},state.owner.transaction);
   endCommand('도면 문자 '+replace.length+'개를 번역했습니다. 실행 취소 1회로 복원할 수 있습니다.',true);
  }catch(error){if(state)state.alert=error.message;alert.textContent=textTranslateUi(error.message);}
 };
}



function quickCalc(expression){
 if(expression.length>180)throw Error('계산식이 너무 깁니다.');
 const input=expression.replace(/\s/g,''),tokens=input.match(/(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?|[()+*/^-]/gi)??[];
 if(!input||tokens.join('')!==input)throw Error('숫자와 사칙연산, 거듭제곱, 괄호를 입력하세요.');
 let i=0;
 function atom(){
  if(tokens[i]==='('){
   i++;const value=sum();
   if(tokens[i++]!==')')throw Error('닫는 괄호를 입력하세요.');
   return value;
  }
  if(!/^[\d.]/.test(tokens[i]??''))throw Error('숫자가 필요합니다.');
  return Number(tokens[i++]);
 }
 function power(){
  const value=atom();
  if(tokens[i]!=='^')return value;
  i++;
  return value**signed();
 }
 function signed(){
  if(tokens[i]==='-'||tokens[i]==='+'){const sign=tokens[i++];return sign==='-'?-signed():signed();}
  return power();
 }
 function product(){
  let value=signed();
  while(tokens[i]==='*'||tokens[i]==='/'){
   const op=tokens[i++],next=signed();value=op==='*'?value*next:value/next;
  }
  return value;
 }
 function sum(){
  let value=product();
  while(tokens[i]==='+'||tokens[i]==='-'){
   const op=tokens[i++],next=product();value=op==='+'?value+next:value-next;
  }
  return value;
 }
 const result=sum();
 if(i!==tokens.length||!Number.isFinite(result))throw Error('유효한 계산 결과를 얻을 수 없습니다.');
 return result;
}



function ellipseEntity(d,p){
 const axis=vv(d.center,d.major),length=norm2(axis),u=unit(axis);
 const minor=typeof p==='number'?p:Math.abs(cross2(u,vv(d.center,p)));
 positive(minor,'단반경');
 if(minor>length)throw Error('단반경은 장반경보다 길 수 없습니다.');
 return {type:'ELLIPSE',a:d.center,b:d.major,ratio:minor/length,layer:'0'};
}


function closedLineLoops(){
 const lines=model.filter(e=>e.type==='LINE');
 const key=p=>p.join(',');
 const connections=new Map();
 for(const e of lines)for(const p of [e.a,e.b]){
  const k=key(p),atPoint=connections.get(k)??[];
  atPoint.push(e);connections.set(k,atPoint);
 }
 const seen=new Set(),loops=[];
 for(const e of lines){
  if(seen.has(e.id))continue;
  const stack=[e],component=[];
  let closed=true;
  while(stack.length){
   const next=stack.pop();
   if(seen.has(next.id))continue;
   seen.add(next.id);component.push(G(next.a,next.b));
   for(const p of [next.a,next.b]){
    const adjacent=connections.get(key(p));
    if(adjacent.length!==2)closed=false;
    stack.push(...adjacent.filter(line=>!seen.has(line.id)));
   }
  }
  if(closed&&component.length>=3){
   const polygon=joinPath(component);
   if(polygon.closed)loops.push(polygon);
  }
 }
 return loops;
}

function areaAtPoint(e,p){
 const edges=polySegments(e);
 let contains=false,area=0;
 for(const {a,b} of edges){
  if(norm2(vv(p,onCurve(p,{type:'LINE',a,b})))<1e-8)return Infinity;
  if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<a[0]+(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1]))contains=!contains;
  area+=cross2(vv(p,a),vv(p,b));
 }
 return contains?Math.abs(area)/2:Infinity;
}


function polyMetrics(e){
 const vertexList=e.vertices;
 let twiceArea=0,perimeter=0;
 const segments=polySegments({...e,closed:true,bulges:e.closed?e.bulges:e.bulges?.map((q,i)=>i===vertexList.length-1?0:q)});
 segments.forEach((edge,i)=>{
  const a=vertexList[i],b=vertexList[(i+1)%vertexList.length];
  twiceArea+=cross2(vv(vertexList[0],a),vv(vertexList[0],b));
  if(edge.type==='LINE'){perimeter+=norm2(vv(a,b));return;}
  const sweep=4*Math.atan(e.bulges[i]);
  twiceArea+=edge.r**2*(sweep-Math.sin(sweep));
  perimeter+=edge.r*Math.abs(sweep);
 });
 return {area:Math.abs(twiceArea)/2,perimeter};
}

function curvedAreaReport(e){
 const {area,perimeter}=polyMetrics(e);
 return done('면적 '+numText(area)+' mm² · 둘레 '+numText(perimeter)+' mm');
}


function circleLoop(center,r){
 const [x,y]=center;
 return {...polygonEntity([point(x+r,y),point(x-r,y)]),bulges:[1,1]};
}

function hatchBoundary(e){
 if(e.type==='CIRCLE')return circleLoop(e.a,e.r);
 if(e.type==='LWPOLYLINE'&&e.closed)return {...polygonEntity(e.vertices),...(e.bulges?{bulges:e.bulges}:{})};
 throw Error('원 또는 닫힌 평면 폴리라인을 선택하세요.');
}



function selectedPrintPreview(entities){
 const drawable=e=>{const l=documentStyles?.layers?.[e.layer]??meta?.layers?.[e.layer.toUpperCase()];return l?.layerPlot!==false&&l?.layerOn!==false&&!(l?.layerFlags&1);};
 const entire=entities.flatMap(e=>!drawable(e)?[]:e.type==='INSERT'?archivedInsertParts(e).filter(drawable):e.type==='DIMENSION'?dimensionParts(e,documentStyles):[e]);
 if(!entire.length)throw Error('33: 선택한 객체에 출력 가능한 레이어가 없습니다.');
 if(entire.some(constructionLine))throw Error('33: 무한선이 포함돼 있습니다. 유한 객체만 선택하세요.');
 const paths=entire.map(e=>({e,lines:fillShape(e)?fillOutlines(e):e.type==='TEXT'?[dxtReviewTextPoints(e)]:[curve(e)]}));
 let lo=[Infinity,Infinity],hi=[-Infinity,-Infinity],vertices=0;
 for(const x of paths)for(const points of x.lines)for(const p of points){
  if(++vertices>150000||!p.slice(0,2).every(Number.isFinite))throw Error('33: 인쇄 영역 한도를 넘었습니다. 객체를 나누어 선택하세요.');
  lo=lo.map((v,i)=>Math.min(v,p[i]));hi=hi.map((v,i)=>Math.max(v,p[i]));
 }
 if(!vertices)throw Error('33: 인쇄 영역을 계산하지 못했습니다.');
 const dx=hi[0]-lo[0],dy=hi[1]-lo[1],pad=Math.max(dx,dy,10)*.06;
 const vb=[lo[0]-pad,-hi[1]-pad,dx+2*pad,dy+2*pad];
 const element=(tag,p={})=>{
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(p))el.setAttribute(k,String(v));
  return el;
 };
 const svg=element('svg',{viewBox:vb.join(' '),role:'img','aria-label':'선택 객체 인쇄 미리보기'});
 for(const {e,lines} of paths){
  if(e.type==='TEXT'){
   const [x,y]=e.a,align=e.mtext?['start','middle','end'][(e.mtextAttachment??1)-1<0?0:((e.mtextAttachment??1)-1)%3]:['start','middle','end'][e.hJust??0];
   const glyph=element('text',{x:0,y:0,'font-size':e.h,fill:'#111','font-family':'sans-serif','text-anchor':align??'start',transform:'translate('+x+' '+(-y)+') rotate('+(-e.angle*180/Math.PI)+')'});
   for(const [i,line] of displayCadSymbols(e.text).split('\n').entries()){
    const row=element('tspan',{x:0,dy:i?e.h*1.3:0});row.textContent=line;glyph.append(row);
   }
   svg.append(glyph);
  }else if(e.type==='POINT'){
   svg.append(element('circle',{cx:e.a[0],cy:-e.a[1],r:Math.max(dx,dy,1)/650,fill:'#111'}));
  }else{
   const shape=fillShape(e),d=lines.filter(ps=>ps.length>1).map(ps=>ps.map(([x,y],i)=>(i?'L':'M')+x+' '+(-y)).join(' ')+(shape?' Z':'')).join(' ');
   svg.append(element('path',{d,fill:shape?'#111':'none','fill-rule':'evenodd',stroke:'#111','stroke-width':.85,'vector-effect':'non-scaling-stroke'}));
  }
 }
 const dialog=$('lc-plot-dialog'),sheet=$('lc-plot-sheet'),caption=$('lc-plot-result');
 sheet.replaceChildren(svg);
 caption.textContent='선택한 객체의 흑백 출력입니다. 출력 제외 레이어는 빠집니다. Windows CTB·프린터 설정, SHX 글꼴, 자동 절곡 라벨은 적용되지 않습니다.';
 $('lc-plot-close').onclick=()=>dialog.close();
 $('lc-plot-confirm').onclick=()=>{
  document.body.classList.add('lc-plotting');
  try{window.print();}finally{document.body.classList.remove('lc-plotting');}
 };
 dialog.showModal();
}

function propertyPolylineLength(e){
 let sum=0;
 for(let i=0;i<e.vertices.length-(e.closed?0:1);i++){
  const chord=norm2(vv(e.vertices[i],e.vertices[(i+1)%e.vertices.length]));
  const b=Math.abs(e.bulges?.[i]??0);
  // Chord times (1+b^2) atan(b)/b; evaluates the swept arc directly, not screen pixels.
  sum+=chord*(b>0?(1+b*b)*(Math.atan(b)/b):1);
 }
 return sum;
}

function propertyMetrics(e){
 switch(e.type){
  case 'LINE':return [norm2(vv(e.a,e.b))];
  case 'ARC':return [e.r*ang(e.end-e.start)];
  case 'CIRCLE':return [tau*e.r,Math.PI*e.r**2];
  case 'LWPOLYLINE':return [propertyPolylineLength(e)];
  default:return [];
 }
}

function propertySelectionGroups(es){
 const groups=new Map();
 for(const e of es){
  const key=propertyEntityType(e);
  if(!groups.has(key))groups.set(key,{count:0,values:propertyMetrics(e)});
  else propertyMetrics(e).forEach((value,i)=>{groups.get(key).values[i]+=value;});
  groups.get(key).count++;
 }
 // A fixed order makes the menu and totals easier to find regardless of drawing order.
 return new Map([...groups].sort(([a],[b])=>{
  const order=key=>{const i=Object.keys(propertyEntityTypes).indexOf(key);return i<0?1000:i;};
  return order(a)-order(b)||a.localeCompare(b);
 }));
}
