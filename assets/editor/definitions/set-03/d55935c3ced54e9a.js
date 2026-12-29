"use strict";

function boxHits(e,a,b,cross){
 const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),y0=Math.min(a[1],b[1]),y1=Math.max(a[1],b[1]);
 const inside=([x,y])=>x>=x0&&x<=x1&&y>=y0&&y<=y1;
 const corners=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(p=>s2w(...p));
 const edges=corners.map((a,i)=>({type:'LINE',a,b:corners[(i+1)%4]}));
 if(e.type==='DIMENSION')return cross?dimensionParts(e,documentStyles).some(part=>boxHits(part,a,b,cross)):dimensionParts(e,documentStyles).every(part=>boxHits(part,a,b,cross));
 if(constructionLine(e))return cross&&(e.type==='RAY'&&inside(w2s(e.a))||edges.some(b=>intersects(e,b).length));
 if(fillShape(e)){
  const outlines=fillOutlines(e);
  return cross?outlines.some(outline=>outline.some(p=>inside(w2s(p)))||edges.some(edge=>outline.slice(1).some((b,i)=>intersects(edge,{type:'LINE',a:outline[i],b}).length)))
   ||corners.some(p=>insideFill(e,p))
   :outlines.every(outline=>outline.every(p=>inside(w2s(p))));
 }
 if(e.type==='TEXT')return textBoxHits(e,corners,inside,cross);
 if(e.type==='POINT')return inside(w2s(e.a));
 if(e.type==='ELLIPSE'){
  const outline=curve(e);
  return cross?outline.some(p=>inside(w2s(p)))||edges.some(edge=>outline.slice(1).some((b,i)=>intersects(edge,{type:'LINE',a:outline[i],b}).length))
   :outline.every(p=>inside(w2s(p)));
 }
 if(e.type==='LWPOLYLINE'){
  const extrema=polySegments(e).flatMap(s=>s.type==='LINE'?[s.a,s.b]:
   [s.start,s.end,...[0,Math.PI/2,Math.PI,Math.PI*1.5].filter(t=>withinArc(s,t))].map(t=>at(s,t)));
  return cross?extrema.some(p=>inside(w2s(p)))||edges.some(b=>intersects(e,b).length)
   :extrema.every(p=>inside(w2s(p)));
 }
 let pts=e.type==='LINE'?[e.a,e.b]:e.type==='CIRCLE'?[0,Math.PI/2,Math.PI,Math.PI*1.5].map(t=>at(e,t)):[e.start,e.end,...[0,Math.PI/2,Math.PI,Math.PI*1.5].filter(t=>withinArc(e,t))].map(t=>at(e,t));
 return cross?pts.some(p=>inside(w2s(p)))||edges.some(b=>intersects(e,b).length):pts.every(p=>inside(w2s(p)));
}

function canUseCadClipboard(event){
 if(session||job||document.querySelector('dialog[open]')||!event.clipboardData)return false;
 const target=event.target;
 if(target===cmd)return !cmd.value;
 return !target.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])');
}

function writeCadClipboard(event,cut){
 if(!canUseCadClipboard(event)||!selected.size)return;
 event.preventDefault();
 try{
  const entities=model.filter(item=>selected.has(item.id));
  if(!entities.length)return;
  if(entities.some(e=>e.preservedText||e.unhandledXdata?.length||e.xdata?.length||
    e.blockAttributeTag||meta?.protectedIDs.has(e.id)||(cut&&meta?.opaque.includes('연관 치수')&&meta.originalIDs.has(e.id))))
   throw Error('외부 참조 또는 특수 데이터가 있는 원본 객체는 클립보드로 옮길 수 없습니다.');
  const payload=JSON.stringify({version:1,entities});
  if(payload.length>cadClipboardMax)throw Error('선택한 객체가 클립보드 용량을 넘었습니다. 나누어 선택하세요.');
  event.clipboardData.setData(cadClipboardType,payload);
  if(cut)applyGeometry({remove:entities.map(e=>e.id)});
  err('');msg(entities.length+'개 객체를 '+(cut?'잘라냈습니다.':'복사했습니다.')+' Ctrl+V로 배치하세요.');render();
 }catch(error){err(error.message);}
}

function pasteCadClipboard(event){
 if(!canUseCadClipboard(event)||!Array.from(event.clipboardData.types).includes(cadClipboardType))return;
 event.preventDefault();
 try{
  const data=event.clipboardData.getData(cadClipboardType);
  if(data.length>cadClipboardMax)throw Error('클립보드 용량을 넘었습니다.');
  const payload=JSON.parse(data);
  if(payload?.version!==1||!Array.isArray(payload.entities)||!payload.entities.length||payload.entities.length>importedEntityMax)
   throw Error('지원하지 않는 CAD 클립보드 데이터입니다.');
  const entities=payload.entities;
  for(const e of entities){
   validate(e);
   if(e.preservedText||e.unhandledXdata?.length||e.xdata?.length)
    throw Error('원본 참조나 특수 데이터가 있는 객체는 붙여넣을 수 없습니다.');
   if(e.layer!=='0'&&!Object.keys(documentStyles.layers??{}).some(name=>name.toUpperCase()===e.layer?.toUpperCase())&&
      !Object.hasOwn(meta?.layerNames??{},e.layer?.toUpperCase()))
    throw Error('붙여넣으려면 대상 도면에 '+e.layer+' 레이어가 있어야 합니다.');
   if(e.dimStyle&&!findDrawingStyle(documentStyles.dim,e.dimStyle))
    throw Error('대상 도면에 '+e.dimStyle+' 치수 스타일이 있어야 합니다.');
   if(e.textStyle&&!findDrawingStyle(documentStyles.text,e.textStyle))
    throw Error('대상 도면에 '+e.textStyle+' 문자 스타일이 있어야 합니다.');
  }
  const e=entities[0],base=e.a??e.vertices?.[0]??e.loops?.[0]?.vertices?.[0];
  if(!base)throw Error('붙여넣기의 기준점을 찾지 못했습니다.');
  err('');startCommand('PASTECLIP',{sources:entities,first:base});
 }catch(error){err(error.message);}
}

function loc(e){const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}

function canvasSelectionCurrent(c){
 return c.session===session&&c.stage===stage()&&c.job===job&&c.need===job?.need&&selecting();
}

function finishCanvasGesture(e){
 const a=drag;if(!a||a.id!==e.pointerId)return;
 drag=null;
 if(pointerFrame){cancelAnimationFrame(pointerFrame);pointerFrame=0;}
 const q=loc(e);mouse=s2w(...q);err('');
 try{
  if(a.box){
   const c=a.selectionContext;
   if(!canvasSelectionCurrent(c))return;
   const distance=Math.hypot(q[0]-a.start[0],q[1]-a.start[1]);
   // The release coordinate counts even if the browser supplied no move event.
   // Small jitter is a click; near an object, pick at the press, not the release.
   if(a.existing)selectBox(w2s(a.existing),q,e.shiftKey);
   else if(distance>=(a.moved?selectionDragSlop:selectionReleaseSlop)&&
    // A quick press while already travelling is the first corner, not a drag.
    (!a.inMotion||a.moved&&e.timeStamp-a.pressedAt>=selectionMovingPressDragHold))
    selectBox(a.start,q,e.shiftKey);
   else if(a.pick?.grip&&!e.shiftKey){
    pointPulse(a.pick.grip.grip.p);startCommand('GRIP',a.pick.grip);
   }else if(a.pick?.entity)toggle(a.pick.entity,e.shiftKey);
   else if(!a.firstBlank)clicked(s2w(...a.start),e.shiftKey);
  }else{
   refreshSnap();
   if(a.fence&&a.moved){
   if(session===a.fence.session&&stage()===a.fence.stage)
    advanceCommand(a.fence.stage.dragFence(session.data,[...a.fence.points,q].map(x=>s2w(...x))));
  }else if(a.commandBox&&a.moved){
   acceptCommand(s2w(...a.start));
   acceptCommand(mouse);
  }else if(!a.pan)clicked(mouse,e.shiftKey);
  else if(a.button===2&&!a.moved){
   if(e.shiftKey&&isPickingPoint()){openSnapMenu();return;}
   submit();
  }else if(a.button===1&&!a.moved){
   const now=performance.now(),at=middleClick;
   if(at&&now-at.time<450&&Math.hypot(q[0]-at.p[0],q[1]-at.p[1])<8){middleClick=null;fit();}
   else middleClick={time:now,p:q};
   }else middleClick=null;
  }
 }catch(error){err(error.message);}
 // A rapid burst of clicks queues at most one full canvas render per frame.
 if(a.box)mouseRender();else render();
 if(document.activeElement!==cmd&&!document.querySelector('dialog[open]'))cmd.focus({preventScroll:true});
}

function cancelCanvasGesture(e){
 if(!drag||e?.pointerId!=null&&drag.id!==e.pointerId)return;
 const {firstBlank,id}=drag;drag=null;
 if(firstBlank){windowStart=null;announceCanvasSelection();}
 if(cv.hasPointerCapture(id))cv.releasePointerCapture(id);
 mouseRender();
}

function recoverCanvasRelease(e){
 const a=drag;
 if(!a||a.id!==e.pointerId)return;
 if(!a.box){cancelCanvasGesture(e);return;}
 // Missing pointerup / ended capture is not Escape. Keep a known first
 // corner but never commit a box without a real release.
 if(a.firstBlank&&!canvasSelectionCurrent(a.selectionContext)){cancelCanvasGesture(e);return;}
 drag=null;
 if(cv.hasPointerCapture(a.id))cv.releasePointerCapture(a.id);
 mouseRender();
}

function isPickingPoint(){return job?job.need?.kind==='point':stage()?.kind==='point';}

function openSnapMenu(){$('snap-menu').showModal();}

function captureDrawingTab(){
 return {model,meta,origin:drawingOrigin,filename,dirty,history,redoHistory,viewHistory,documentStyles,currentStyle,referenceNotes,
  scale:lineTypeScale,lastDim,lastRectDims,lastCircleRadius,previousCommandSelection,
  drawingPointMode,drawingPointSize,zoom,ox,oy,width,height,color:$('quick-color').value,type:$('quick-type').value,
  selected:[...selected],transcript:commandTranscript.slice(),inputs:commandInputs.slice()};
}

function drawingTabName(s){return s?.origin?.name??(s?.meta?s.filename:s?.label??lcUi('새 도면'));}

function rememberDrawingTab(){
 const t=drawingTabs.get(activeDrawingTab);
 drawingTabs.set(activeDrawingTab,{...captureDrawingTab(),label:t?.label});
}

function restoreDrawingTab(s,stored=false){
 cmd.value='';stop();clearDxt();cancelCanvasGesture();
 model=s.model;meta=s.meta;drawingOrigin=s.origin;filename=s.filename;dirty=s.dirty;
 history=s.history;redoHistory=s.redoHistory;viewHistory=s.viewHistory;
 documentStyles=s.documentStyles;currentStyle=s.currentStyle;referenceNotes=s.referenceNotes;
 lineTypeScale=s.scale;lastDim=s.lastDim;lastRectDims=s.lastRectDims;lastCircleRadius=s.lastCircleRadius;
 previousCommandSelection=s.previousCommandSelection;drawingPointMode=s.drawingPointMode;drawingPointSize=s.drawingPointSize;
 [zoom,ox,oy]=[s.zoom,s.ox+(width-s.width)/2,s.oy+(height-s.height)/2];
 selected=new Set(s.selected);propsKey='';mouse=null;overCanvas=false;gripPulse=null;middleClick=null;
 cmd.dispatchEvent(new Event('command-submit'));
 syncQuickLayer();if([...$('quick-color').options].some(o=>o.value===s.color))$('quick-color').value=s.color;
 if([...$('quick-type').options].some(o=>o.value===s.type))$('quick-type').value=s.type;
 commandTranscript.splice(0,commandTranscript.length,...s.transcript);commandInputs.splice(0,commandInputs.length,...s.inputs);
 inputHistoryAt=commandInputs.length;inputDraft='';
 err('');msg(stored?'브라우저에 임시 저장된 도면을 복구했습니다. 원본 파일은 바뀌지 않았습니다.':'');
 refreshSnap();render();
}

function drawingTabCanChange(){if(originalSaveBusy||session||job||drag||document.querySelector('dialog[open]')){
 msg('실행 중인 명령이나 저장을 마친 뒤 도면 탭을 바꿀 수 있습니다.');return false;
 }return true;}

function changeDrawingTab(key){
 if(key===activeDrawingTab||!drawingTabs.has(key)||!drawingTabCanChange())return;
 rememberDrawingTab();cancelDrawingOpen();activeDrawingTab=key;restoreDrawingTab(drawingTabs.get(key));queueDrawingRecovery(true);
}

function allocateDrawingTab(){
 if(drawingTabs.size>=drawingTabLimit){msg('한 창에 도면을 최대 '+drawingTabLimit+'개 열 수 있습니다. 사용할 도면을 저장하고 닫아 주세요.');return null;}
 rememberDrawingTab();
 const nr=nextDrawingTab++,key='tab-'+nr;
 activeDrawingTab=key;drawingTabs.set(key,{label:lcUi('새 도면')+' '+nr});return key;
}

function freshDrawingTab(){
 if(!drawingTabCanChange()||!allocateDrawingTab())return;
 cancelDrawingOpen();
 commandTranscript.length=0;commandInputs.length=0;inputHistoryAt=0;cmd.value='';cmd.dispatchEvent(new Event('command-submit'));
 reset([],'LispCraft-새도면');selectTool('SEL');msg('같은 창에 새 도면을 열었습니다.');render();
 queueDrawingRecovery(true);
}
