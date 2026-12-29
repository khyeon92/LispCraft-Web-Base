"use strict";

function textBoxHits(e,corners,inside,cross){
 const [x,y]=w2s(e.a),c=Math.cos(e.angle),s=Math.sin(e.angle);
 const local=corners.map(p=>annotationPoint(e,p));
 const bounds=annotationBoxes(e);
 const hits=([l,t,r,b])=>{
  const outline=[[l,t],[r,t],[r,b],[l,b]].map(([u,v])=>[x+u*c+v*s,y-u*s+v*c]);
  if(!cross)return outline.every(inside);
  const overlaps=(box,lo,hi,axis)=>{
   const coords=box.map(p=>p[axis]);return Math.min(...coords)<=hi&&Math.max(...coords)>=lo;
  };
  const screen=corners.map(w2s);
  return overlaps(local,l,r,0)&&overlaps(local,t,b,1)&&
   overlaps(outline,screen[0][0],screen[2][0],0)&&overlaps(outline,screen[0][1],screen[2][1],1);
 };
 return bounds.length>0&&(cross?bounds.some(hits):bounds.every(hits));
}

function hit(p,pickable=model){
 let target,filled,best=Infinity;
 const margin=Math.max(.5,pickbox/2)/zoom;
 for(let i=pickable.length-1;i>=0;i--){
  const e=pickable[i];
  if(!sketchIntersects(e,p[0]-margin,p[1]-margin,p[0]+margin,p[1]+margin))continue;
  if(fillShape(e)){if(!filled&&insideFill(e,p))filled=e;continue;}
  if(e.type==='INSERT'){
   if(archivedInsertParts(e).some(part=>norm2(vv(p,onCurve(p,part)))<=Math.max(.5,pickbox/2)/zoom))return e;
   continue;
  }
  if(e.type==='TEXT'&&textHit(e,p))return e;
  if(e.type==='DIMENSION'){
   const parts=dimensionParts(e,documentStyles);
   if(parts.some(part=>part.type==='TEXT'?textHit(part,p,true):part.type==='SOLID'?insideFill(part,p):norm2(vv(p,onCurve(p,part)))<=Math.max(.5,pickbox/2)/zoom))return e;
   continue;
  }
  const [dx,dy]=vv(p,['TEXT','POINT'].includes(e.type)?e.a:onCurve(p,e));
  const d=norm2([dx,dy]);
  if(Math.max(Math.abs(dx),Math.abs(dy))<=Math.max(.5,pickbox/2)/zoom&&d<best){best=d;target=e;}
 }
 return target??filled;
}

function gripHit(p){
 let target,best=7/zoom;
 for(const e of model)if(selected.has(e.id))for(const grip of entityGrips(e)){
  const distance=norm2(vv(p,grip.p));
  if(distance<best){best=distance;target={e,grip};}
 }
 return target;
}

function selectionMethod(){
 const kind=job?job.need?.kind:stage()?.kind;
 if(kind==='selection'||!session&&!job)return 'SSGET';
 return kind==='entity'?'ENTSEL':null;
}

function selecting(){return selectionMethod()==='SSGET';}

function selectAll(){selected=new Set(lispAllIds());render();}

function clearTracking(){
 if(trackTimer)clearTimeout(trackTimer);
 trackTimer=0;trackCandidate=null;trackAnchors=[];trackingResult=null;
}

function getOsMode(){
 return snapModes.reduce((mask,key)=>mask|(SNAP_BITS[key]??0),snap?0:16384);
}

function setOsMode(value){
 if(!Number.isInteger(value)||value<0||value>32767)throw Error('OSMODE는 0~32767 사이 정수입니다.');
 snapModes=Object.keys(SNAP_BITS).filter(key=>value&SNAP_BITS[key]);
 snap=!(value&16384);
 for(const checkbox of document.querySelectorAll('[data-snap]'))checkbox.checked=snapModes.includes(checkbox.dataset.snap);
 clearTracking();settings();
 return done('OSMODE = '+getOsMode());
}

function acquireTrack(modes,result){
 let next=null;
 if(tracking&&result&&result.key!=='NEA')next={p:result.p};
 if(modes.includes('EXT')){
  const end=snapPick(mouse,nearbySnapEntities(mouse,model,['END']),['END'],aperture/zoom,stageBase());
  if(end?.source)next={p:end.p,source:end.source,type:'EXT'};
 }
 if(!next&&modes.includes('PAR')&&stageBase()){
  const e=hit(mouse);
  if(e?.type==='LINE'||e?.type==='XLINE'||e?.type==='RAY')next={p:mouse,source:e,type:'PAR'};
 }
 const same=(a,b)=>a&&b&&a.source===b.source&&a.type===b.type&&norm2(vv(a.p,b.p))<.5/zoom;
 if(same(next,trackCandidate))return;
 if(trackTimer)clearTimeout(trackTimer);
 trackTimer=0;trackCandidate=next;
 if(!next||trackAnchors.some(a=>same(a,next)))return;
 trackTimer=setTimeout(()=>{
  trackTimer=0;
  if(trackCandidate!==next||!isPickingPoint())return;
  trackAnchors=[...trackAnchors.slice(-1),next];
  refreshSnap();render();
 },110);
}

function findTracking(modes,base){
 if(snapOverride==='NON')return null;
 const axis=ortho&&stage()?.ortho&&base?orthoPoint(mouse,base):null;
 const tol=aperture/zoom*(axis?1.65:1);
 const h=tracking?trackAnchors.find(a=>a.type!=='PAR'&&Math.abs(a.p[1]-mouse[1])<=tol):null;
 const v=tracking?trackAnchors.find(a=>a.type!=='PAR'&&Math.abs(a.p[0]-mouse[0])<=tol):null;
 if(h&&v&&!axis)return {p:point(v.p[0],h.p[1]),guides:[[h.p,[1,0]],[v.p,[0,1]]]};
 if(axis){
  if(v&&axis[1]===base[1])return {p:point(v.p[0],base[1]),guides:[[v.p,[0,1]],[base,[1,0]]]};
  if(h&&axis[0]===base[0])return {p:point(base[0],h.p[1]),guides:[[h.p,[1,0]],[base,[0,1]]]};
 }else{
  if(v)return {p:point(v.p[0],mouse[1]),guides:[[v.p,[0,1]]]};
  if(h)return {p:point(mouse[0],h.p[1]),guides:[[h.p,[1,0]]]};
 }
 // With a fixed mirror axis, only axial tracking intersections computed above apply.
 if(axis&&session?.name==='MIRROR')return null;
 for(const a of trackAnchors){
  if(!a.source||!modes.includes(a.type))continue;
  const u=unit(vv(a.source.a,a.source.b)),origin=a.type==='PAR'?base:a.p;
  if(!origin)continue;
  const length=dot2(vv(origin,mouse),u),p=off(origin,u,length);
  if(a.type==='EXT'&&dot2(vv(a.source.a,p),u)>0&&dot2(vv(a.source.b,p),u)<0)continue;
  if(norm2(vv(p,mouse))<=tol)return {p,guides:[[origin,u]]};
 }
 return null;
}

function refreshSnap(){
 const modes=snapOverride?[snapOverride]:(snap?snapModes:[]);
 const picking=job?job.need?.kind==='point':stage()?.kind==='point'&&!stage()?.unSnapped;
 snapResult=mouse&&picking&&modes.length?snapPick(mouse,nearbySnapEntities(mouse,job?.qqEntities??model,modes),modes,aperture/zoom,stageBase()):null;
 if(mouse&&picking&&!snapOverride&&stage()?.preferCenter&&modes.includes('CEN')){
  snapResult=snapPick(mouse,model.filter(e=>['CIRCLE','ARC','ELLIPSE'].includes(e.type)),['CEN'],aperture/zoom,stageBase())??snapResult;
 }
 snapped=snapResult?.p??null;
 trackingResult=null;
 if(mouse&&picking&&modes.length){
  acquireTrack(modes,snapResult);
  const guide=findTracking(modes,stageBase());
  // Precise OSNAP beats an inferred tracking/orthogonal point.
  if(!snapped||!snapOverride&&snapResult?.key==='NEA'&&ortho&&stage()?.ortho&&guide?.guides.length===2){
   trackingResult=guide;
   if(trackingResult){snapResult=null;snapped=null;}
  }
 }
}

function cursorPoint(){
 if(snapped||trackingResult||!mouse)return snapped??trackingResult?.p??mouse;
 const p=gridSnap&&stage()?.kind==='point'&&!stage()?.unSnapped?mouse.map((v,i)=>i===2?0:Math.round(v/gridSpacing)*gridSpacing):mouse;
 return ortho&&stage()?.ortho?orthoPoint(p,stageBase()):p;
}

function settings(){persistProfile();
 $('track').setAttribute('aria-pressed',tracking);$('track').textContent=lcUi('F11 추적')+' '+(tracking?'ON':'OFF');$('track').classList.toggle('active',tracking);$('snap').classList.toggle('active',snap);$('ortho').classList.toggle('active',ortho);$('snap').textContent=lcUi('F3 객체 스냅')+' '+(snap?'ON':'OFF');$('ortho').textContent=lcUi('F8 직교')+' '+(ortho?'ON':'OFF');$('snap').setAttribute('aria-pressed',snap);$('ortho').setAttribute('aria-pressed',ortho);$('grid').setAttribute('aria-pressed',grid);$('grid').classList.toggle('active',grid);$('grid').textContent=lcUi('F7 격자')+' '+(grid?'ON':'OFF');$('grid-snap').setAttribute('aria-pressed',gridSnap);$('grid-snap').classList.toggle('active',gridSnap);refreshSnap();render();}

function stop(){
 if(textTranslateLive)textTranslateClose();
 window.LC_CLOSE_CLASSIC_MANAGER?.();
 if($('multiline-dialog').open)$('multiline-dialog').close();
 if($('lisp-dcl-dialog').open)$('lisp-dcl-dialog').close();
 
 if($('array-dialog').open)$('array-dialog').close();
 if(job?.refs)for(const e of job.refs)selected.delete(e.id);
 job=null;session=null;snapOverride=null;clearTracking();windowStart=null;mode='SEL';
 $('actions').replaceChildren();cmd.placeholder=lcUi('명령 입력');refreshSnap();
}

function cancel(){
 cancelCanvasGesture();
 if(session?.name==='ARRAYCLASSIC'&&session.stage.startsWith('measure')){
  arrayPanelOpen(session.data);enterStage('dialog');return;
 }
 if(!job&&!session&&!dxtPreview){
  stop();selected.clear();err('');msg('');recordCommandLine('명령:',true);cmd.focus({preventScroll:true});render();return;
 }
 if(dxtPreview)clearDxt();
 const committed=session?.committed;
 endCommand(committed?'명령을 종료했습니다. 확정한 객체는 유지됩니다.':'취소했습니다. 미확정 변경은 반영되지 않았습니다.');
}

function requireEditableUnits(){
 if(meta?.viewUnit)throw Error('이 도면 단위는 읽기 전용입니다.');
}

function afSelectable(){return model;}

function lispAllIds(){return model.map(e=>e.id);}

function readLispVariables(){
 return {CDATE:lispCalendarDate(),CMDECHO:commandEcho,OSMODE:getOsMode(),ORTHOMODE:Number(ortho),SNAPMODE:Number(gridSnap),GRIDMODE:Number(grid),
  LAYERDATA:Object.fromEntries(Object.values(meta?.layerNames??{}).map(({name})=>[name,meta.layers[name.toUpperCase()]])),
  LISPSYMBOLTABLES:meta?.lispSymbolTables,LISPBLOCKNAMES:meta?.blockNames,STYLELOCKED:Boolean(meta&&!documentStyles),STYLESTATE:documentStyles,TEXTSTYLE:meta?.textStyle??'Standard',DIMSTYLE:meta?.dimStyle??'Standard',
  PICKBOX:pickbox,APERTURE:aperture,CLAYER:currentStyle.layer??'0',CECOLOR:lispColorName(currentStyle),CELTYPE:styleType(currentStyle),LTYPEPATTERNS:meta?.ltPatterns,
  CELWEIGHT:currentStyle.lineWeight??-1,CELTSCALE:currentStyle.entityLineScale??1,HIGHLIGHT:drawingHighlight,PDMODE:drawingPointMode,PDSIZE:drawingPointSize,DWGNAME:/\.(dxf|dwg)$/i.test(filename)?filename:filename+'.dxf'};
}

function applyLispVariables(bridge){
 for(const key of bridge.changedVariables){
  const v=bridge.variable(key);
  if(key==='CMDECHO')commandEcho=v;
  if(key==='CLAYER')currentStyle={...currentStyle,layer:v};
  if(key==='CECOLOR'){
   const {aci,rgb,...other}=currentStyle;currentStyle={...other,...lispColor(v)};
  }
  if(key==='CELTYPE')currentStyle=withLineType(currentStyle,v);
  if(key==='CELTSCALE'){
   const {entityLineScale,...other}=currentStyle;currentStyle=v===1?other:{...other,entityLineScale:v};
  }
  if(key==='CELWEIGHT'){
   const {lineWeight,...other}=currentStyle;currentStyle=v===-1?other:{...other,lineWeight:v};
  }
  if(key==='HIGHLIGHT')drawingHighlight=v;
  if(key==='PDMODE')drawingPointMode=v;
  if(key==='PDSIZE')drawingPointSize=v;
  if(key==='OSMODE'){snap=!(v&16384);snapModes=Object.keys(SNAP_BITS).filter(mode=>v&SNAP_BITS[mode]);}
  if(key==='ORTHOMODE')ortho=Boolean(v);
  if(key==='SNAPMODE')gridSnap=Boolean(v);
  if(key==='GRIDMODE')grid=Boolean(v);
  if(key==='PICKBOX')pickbox=v;
  if(key==='APERTURE')aperture=v;
 }
 if(bridge.changedVariables.size){
  for(const checkbox of document.querySelectorAll('[data-snap]'))checkbox.checked=snapModes.includes(checkbox.dataset.snap);
  settings();
 }
}

function applyLispView(actions){
 const pending=actions.slice(job.viewCursor);if(!pending.length)return;
 rememberView();
 for(const {corners,scale} of pending){
  if(corners){fitPoints(corners);continue;}
  const center=s2w(width/2,height/2);
  zoom=Math.max(.00001,Math.min(10000,zoom*scale));
  ox=width/2-center[0]*zoom;oy=height/2+center[1]*zoom;
 }
 job.viewCursor=actions.length;refreshSnap();
}

function run(name){
 requireEditableUnits();
 if(meta?.workingUnit===1)throw Error('인치 도면에서는 개인 LISP를 실행하지 않습니다.');
 if(job||session||lspBusy)throw Error('진행 중인 명령이나 등록 작업을 먼저 종료하세요.');
 if(!lspCommands.has(name))throw Error('등록되지 않은 개인 LISP 명령: '+name);
 selectTool('SEL');job={name,refs:[],ini:loadLispIniStore(),team:{},data:structuredClone(model),variables:readLispVariables(),pickset:[...selected],args:[],ghost:[],viewCursor:0};advance();
}
