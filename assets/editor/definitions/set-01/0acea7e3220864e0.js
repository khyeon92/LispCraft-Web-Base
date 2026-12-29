"use strict";

function getLcDisplayLanguage(){return lcLanguage;}

function captureLcChrome(){
 const omit='#drawing-name,#drawing-path,#profile-language,#quick-layer,#cmd,#status,#error,#log,#count,#command-history,#history-content,#lisp-dcl-dialog,script,style,pre';
 const selectors='header, body > dialog, #cad-body, footer';
 const attributes=['aria-label','title','placeholder'];
 function add(raw,write){
  const key=raw.trim();
  if(!Object.hasOwn(lcEnglish,key)&&!key.startsWith('2D 제도 · '))return;
  lcStaticChrome.push(()=>write(raw.replace(key,key.startsWith('2D 제도 · ')?lcPair(key,key.replace('2D 제도','2D Drafting')):lcUi(key))));
 }
 for(const root of document.querySelectorAll(selectors)){
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  for(let node=walker.nextNode();node;node=walker.nextNode()){
   if(node.parentElement?.closest(omit))continue;
   const text=node;add(text.data,v=>{if(text.isConnected&&text.data!==v)text.data=v;});
  }
  for(const el of [root,...root.querySelectorAll('[aria-label],[title],[placeholder]')]){
   if(el.closest(omit))continue;
   for(const a of attributes){const original=el.getAttribute(a);if(original)add(original,v=>{if(el.isConnected&&el.getAttribute(a)!==v)el.setAttribute(a,v);});}
  }
 }
}

function renderLcLanguage(){
 document.documentElement.lang=lcLanguage==='en-US'?'en-US':'ko';
 for(const change of lcStaticChrome)change();
 const menu=$('profile-language');menu.value=lcLanguage;
 $('command-suggestions')?.setAttribute('aria-label',lcUi('추천 명령'));
 if(!job&&!session)cmd.placeholder=lcUi('명령 입력');
 for(const button of $('snap-menu-options').querySelectorAll('[data-override]')){
  const key=button.dataset.override;
  button.textContent=lcUi(SNAP_NAMES[key])+' '+key+' ('+snapMenuKeys[key]+')';
 }
 for(const box of $('snap-checks').querySelectorAll('[data-snap]')){
  const key=box.dataset.snap;
  const suffix=box.nextSibling;
  if(suffix?.nodeType===Node.TEXT_NODE)suffix.data=lcUi(SNAP_NAMES[key])+' '+key;
 }
 // Rebuild only presentation caches. No model, profile layout, transcript, or command session is reset.
 quickKey='';propsKey='';settings();
 
}

function initLcLanguage(){
 $('profile-language').onchange=event=>{
  const value=event.target.value,previous=lcLanguage;
  lcLanguage=value==='en-US'?'en-US':'ko-KR';
  let saved=false;try{localStorage.setItem(lcLanguageKey,lcLanguage);saved=true;}catch{}
  renderLcLanguage();
  if(previous!==lcLanguage)window.dispatchEvent(new CustomEvent('lispcraft-display-language-change',{detail:{language:lcLanguage}}));
  profileFeedback(saved?'표시 언어를 저장했습니다.':'이 탭에만 표시 언어를 적용했습니다.');
 };
 renderLcLanguage();
}

function registerCommand(name,aliases,definition){
 commands.set(name,definition);
 for(const alias of [name,...aliases])commandNames.set(alias,name);
}

function startCommand(name,seed={}){
 if(meta?.viewUnit){err('이 단위의 DXF는 읽기 전용입니다. 편집·저장에는 mm 도면이 필요합니다.');return;}
 const definition=commands.get(name);
 selectTool(name);
 session={name,definition,data:seed,transaction:{}};
 if(!definition.internal)lastCommand=name;
 enterStage(definition.start,Boolean(definition.preselect&&selected.size));
 definition.onStart?.(session.data);
 if(definition.onStart)return;
 cmd.focus({preventScroll:true});
}

function enterStage(name,preselected=false){
 session.stage=name;
 refreshSnap();
 if(preselected){
  takeSelection();
  return;
 }
 promptStage();
}

function stage(){return session?.definition.stages[session.stage];}

function promptStage(){
 const s=stage(),prompt=s.prompt;
 msg(typeof prompt==='function'?prompt(session.data):prompt);
 refreshSnap();render();
}

function endCommand(message='명령을 종료했습니다.',keepSelection=false){
 selectTool('SEL');if(!keepSelection)selected.clear();msg(message);render();
}

function stageBase(){return stage()?.base?.(session.data)??null;}

function drawCommandPreview(p){
 const input=stage();
 if(!input||(!input.preview&&!input.geometryPreview)||(!p&&!input.fixedPreview&&!input.previewValue))return;
 const data=session.data;
 let paths,entities;
 try{
  const point=input.previewValue?.(data,p)??p;
  paths=input.preview?.(data,point)??[];
  entities=input.geometryPreview?.(data,point)??[];
 }catch{return;} // Invalid candidates must not modify geometry or show a ghost.
 const color='#7edfff';
 for(const points of paths)path(points,color,1.4,[5,3]);
 for(const e of entities){
  if(e.type==='TEXT')drawAnnotation(e,color);
  else if(e.type==='DIMENSION')paintDimension(e,color,1.4,true);
  else for(const points of fillShape(e)?fillOutlines(e):[curve(e)])path(points,color,1.4,[5,3]);
 }
 if(stage().annotationPreview){
  for(const source of session.data.sources??[]){
   if(source.type!=='TEXT')continue;
   drawAnnotation(moveEntity(source,session.data.first,p),'#7edfff');
  }
 }
}

function acceptCommand(value){
 if(stage().kind==='point')clearTracking();
 advanceCommand(stage().accept(session.data,value,session));
}

function advanceCommand(result){
 if(typeof result==='string')enterStage(result);
 else if(result?.done)endCommand(result.done,result.keepSelection);
 else promptStage();
}

function takeSelection(){
 const entities=model.filter(e=>selected.has(e.id));
 if(!entities.length)throw Error('객체를 먼저 선택하세요.');
 acceptCommand(entities);
 previousCommandSelection=entities.map(e=>e.id);
}

function submitCommand(s){
 const input=stage(),key=s.toUpperCase().replace(/^_(?=[A-Z][A-Z0-9_-]*$)/,'');
 const option=input.options?.find(o=>o.keys.includes(key));
 if(option){
  advanceCommand(option.run(session.data,session));
  return;
 }
 if(input.kind==='selection'){
  if(key==='ALL'){selectAll();return;}
  if(key==='P'||key==='PREVIOUS'){
   const previous=new Set(previousCommandSelection);
   const available=model.filter(e=>previous.has(e.id));
   if(!available.length)throw Error('이 도면에 다시 선택할 이전 객체가 없습니다.');
   for(const e of available)selected.add(e.id);
   msg('이전 선택 '+available.length+'개 · 총 '+selected.size+'개 선택 · Enter로 확정');render();return;
  }
  if(s)throw Error('객체를 선택한 뒤 Enter를 누르세요.');
  takeSelection();return;
 }
 if(!s){
  if(input.empty==='accept')acceptCommand(input.defaultValue?.(session.data));
  else if(input.empty==='required')throw Error('현재 단계의 값을 지정하세요.');
  else endCommand();
  return;
 }
 if(input.kind==='point'){
  if(key in SNAP_NAMES){
   snapOverride=key;refreshSnap();msg(SNAP_NAMES[key]+' · 다음 한 점에만 적용');render();return;
  }
  if(input.distance&&isCommandNumber(s)){acceptCommand(Number(s));return;}
  const point=CADpoint(s,stageBase(),mouse?cursorPoint():null);
  snapOverride=null;acceptCommand(point);return;
 }
 if(input.kind==='scalar'){
  const n=input.parse?input.parse(s):isCommandNumber(s)?Number(s):NaN;
  if(!Number.isFinite(n))throw Error('유효한 숫자를 입력하세요.');
  acceptCommand(n);return;
 }
 if(input.kind==='text'){acceptCommand(s);return;}
 if(input.typed){advanceCommand(input.typed(session.data,s,session));return;}
 throw Error('도면에서 대상 객체를 클릭하세요.');
}

function clickCommand(p,shift){
 const kind=stage().kind;
 if(kind==='selection'){toggle(hit(p),shift);return;}
 if(kind==='entity'){
  const e=hit(p);
  if(!e)throw Error('대상 객체를 클릭하세요.');
  acceptCommand({e,p});return;
 }
 if(kind==='point'){
  const q=cursorPoint();
  snapOverride=null;acceptCommand(q);
 }
}


function rectangle(a,p){
 if(Math.min(Math.abs(p[0]-a[0]),Math.abs(p[1]-a[1]))<=1e-9)throw Error('가로와 세로가 모두 0보다 커야 합니다.');
 return {type:'LWPOLYLINE',vertices:[a,point(p[0],a[1]),p,point(a[0],p[1])],closed:true,layer:'0'};
}

function sizedCorner(d,p){
 const [x,y]=d.first;
 return point(x+(p[0]<x?-d.width:d.width),y+(p[1]<y?-d.height:d.height));
}

function rectSize(key,next){
 const label=key==='width'?'가로':'세로';
 return scalarInput(()=>label+' 길이(mm)'+(lastRectDims?' <'+lastRectDims[key]+'>':'')+':',(d,n)=>{
  if(!(n>0))throw Error('0보다 큰 길이를 입력하세요.');
  d[key]=n;
  return next;
 },{empty:'accept',defaultValue:()=>lastRectDims?.[key]});
}


function undoLine(d){
 if(!d.steps?.length||history.at(-1)?.token!==d.steps.at(-1).change)throw Error('이 명령에서 되돌릴 선이 없습니다.');
 const step=d.steps.pop();
 restoreChange(history.pop());
 d.first=step.from;
}

function addLine(d,p){
 const change=drawAdd(G(d.first,p));
 (d.steps??=[]).push({from:d.first,change});d.first=p;
}

function finishPolyline(d,closed){
 const bulges=[...d.bulges,0],curved=bulges.some(Boolean);
 if(d.vertices.length<(closed&&!curved?3:2))throw Error(closed?'직선으로 닫으려면 꼭짓점을 3개 이상 지정하세요.':'꼭짓점을 2개 이상 지정하세요.');
 return doneAdd({type:'LWPOLYLINE',vertices:d.vertices,closed,layer:'0',...(curved?{bulges}:{})},'폴리라인을 만들었습니다.');
}

function polylineVertex(d,p,bulge=0){
 if(norm2(vv(d.vertices.at(-1),p))<=1e-9)throw Error('직전 점과 다른 꼭짓점을 지정하세요.');
 d.vertices.push(p);d.bulges.push(bulge);
}

function throughBulge(a,m,b){
 const center=circleThrough(a,m,b).a;
 const start=theta(center,a),mid=ang(theta(center,m)-start),end=ang(theta(center,b)-start);
 return Math.tan((mid<end?end:end-tau)/4);
}

function polylinePreview(d,p,bulge=0){
 return [polyOutline({vertices:[...d.vertices,p],closed:false,bulges:[...d.bulges,bulge,0]})];
}

function circleThrough(a,m,b){
 const u=vv(a,m),v=vv(a,b),det=2*cross2(u,v);
 if(!det||Math.abs(det)<1e-10*norm2(u)*norm2(v))throw Error('세 점은 한 직선에 놓일 수 없습니다.');
 const u2=dot2(u,u),v2=dot2(v,v);
 const center=off(a,[(u2*v[1]-v2*u[1])/det,(v2*u[0]-u2*v[0])/det]);
 return {type:'CIRCLE',a:center,r:norm2(vv(center,a)),layer:'0'};
}

function circleOf(a,r){return {type:'CIRCLE',a,r,layer:'0'};}

function tangentLoci(e,r){
 if(['LINE','XLINE','RAY'].includes(e.type)){
  const u=unit(vv(e.a,e.b)),n=[-u[1],u[0]];
  return [-r,r].map(d=>({type:'XLINE',a:off(e.a,n,d),b:off(e.b,n,d)}));
 }
 return [e.r+r,Math.abs(e.r-r)].filter(q=>q>1e-9).map(q=>circleOf(e.a,q));
}

function tangentContact(e,center,r,pick){
 const tolerance=Math.max(1e-7,r*1e-9);
 if(['LINE','XLINE','RAY'].includes(e.type)){
  const q=e.type==='LINE'?foot(center,e,false):infiniteProjection(center,e);
  if(!q||Math.abs(norm2(vv(center,q))-r)>tolerance)return null;
  if(e.type==='RAY'&&dot2(vv(e.a,center),vv(e.a,e.b))< -tolerance)return null;
  return q;
 }
 const radial=vv(e.a,center),l=norm2(radial);
 if(l<1e-9)return null;
 return [-1,1].map(sign=>off(e.a,radial,sign*e.r/l))
  .filter(q=>Math.abs(norm2(vv(center,q))-r)<=tolerance&&withinArc(e,theta(e.a,q)))
  .sort((a,b)=>norm2(vv(pick,a))-norm2(vv(pick,b)))[0]??null;
}

function tangentCircle(first,second,r){
 if(!(r>0))throw Error('반지름은 0보다 커야 합니다.');
 let best=null,score=Infinity;
 for(const a of tangentLoci(first.e,r))for(const b of tangentLoci(second.e,r)){
  for(const center of intersects(a,b)){
   const pa=tangentContact(first.e,center,r,first.p),pb=tangentContact(second.e,center,r,second.p);
   if(!pa||!pb)continue;
   const distance=norm2(vv(first.p,pa))+norm2(vv(second.p,pb));
   if(distance<score){best=center;score=distance;}
  }
 }
 if(!best)throw Error('선택한 두 객체에 지정한 반지름으로 접하는 원이 없습니다.');
 return circleOf(best,r);
}

function commitCircle(entity){
 const result=doneAdd(entity);
 lastCircleRadius=entity.r;
 return result;
}
