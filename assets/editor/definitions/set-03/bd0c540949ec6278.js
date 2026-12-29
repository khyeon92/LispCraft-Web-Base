"use strict";

function closeDrawingTab(key){
 if(!drawingTabs.has(key)||!drawingTabCanChange())return;
 const current=key===activeDrawingTab,s=drawingTabs.get(key),unsaved=current?dirty:s.dirty;
 if(unsaved&&!confirm('저장하지 않은 이 도면을 닫을까요?'))return;
 if(!current){drawingTabs.delete(key);drawDrawingTabs();queueDrawingRecovery(true);return;}
 const keys=[...drawingTabs.keys()],i=keys.indexOf(key),next=keys[i+1]??keys[i-1];
 drawingTabs.delete(key);cancelDrawingOpen();
 if(next){activeDrawingTab=next;restoreDrawingTab(drawingTabs.get(next));}
 else{
  activeDrawingTab='tab-'+nextDrawingTab++;drawingTabs.set(activeDrawingTab,{label:lcUi('새 도면')});
  commandTranscript.length=0;commandInputs.length=0;inputHistoryAt=0;cmd.value='';reset([],'LispCraft-새도면');render();
 }
 queueDrawingRecovery(true);
}

function drawDrawingTabs(){
 if(!drawingTabs.has(activeDrawingTab))drawingTabs.set(activeDrawingTab,{label:lcUi('새 도면')});
 const pieces=[...drawingTabs].map(([key,s])=>[key,key===activeDrawingTab?
  drawingTabName({origin:drawingOrigin,meta,filename,label:s.label}):drawingTabName(s),key===activeDrawingTab?dirty:!!s.dirty]);
 const sig=JSON.stringify([activeDrawingTab,pieces]);
 if(sig!==drawingTabSignature){
  drawingTabSignature=sig;
  const list=$('drawing-tabs'),nodes=[];
  for(const [key,label,unsaved] of pieces){
   const item=document.createElement('span');item.className='drawing-tab-pair';
   const b=document.createElement('button');b.type='button';b.className='drawing-tab';
   b.textContent=label+(unsaved?' *':'');b.title=b.textContent;b.setAttribute('aria-pressed',key===activeDrawingTab);b.onclick=()=>changeDrawingTab(key);
   const x=document.createElement('button');x.type='button';x.className='drawing-tab-close';x.textContent='×';x.title=lcPair('도면 닫기 (Ctrl+Alt+W)','Close drawing (Ctrl+Alt+W)');x.setAttribute('aria-label',label+' 닫기');x.onclick=()=>closeDrawingTab(key);
   item.append(b,x);nodes.push(item);
  }
  list.replaceChildren(...nodes);
  list.querySelector('[aria-pressed="true"]')?.parentElement.scrollIntoView({block:'nearest',inline:'nearest'});
 }
 const hasDirty=dirty||[...drawingTabs].some(([key,s])=>key!==activeDrawingTab&&s.dirty);
 if(hasDirty!==drawingUnloadAttached){
  drawingUnloadAttached=hasDirty;
  if(hasDirty)window.addEventListener('beforeunload',drawingBeforeUnload);
  else window.removeEventListener('beforeunload',drawingBeforeUnload);
 }
}

function drawingBeforeUnload(event){event.preventDefault();event.returnValue=true;}

function drawingRecoverySignature(){
 return [activeDrawingTab,model,meta,drawingOrigin,filename,dirty,history.length,redoHistory.length,documentStyles,currentStyle,referenceNotes,lineTypeScale,
 ...[...drawingTabs.keys()]];
}

function queueDrawingRecovery(force=false){
 if(!drawingRecoveryReady||drawingRecoveryDisabled)return;
 const sig=drawingRecoverySignature();
 if(!force&&drawingRecoveryProbe?.length===sig.length&&sig.every((v,i)=>v===drawingRecoveryProbe[i]))return;
 drawingRecoveryProbe=sig;
 if(!drawingRecoveryScheduled)drawingRecoveryScheduled=setTimeout(writeDrawingRecovery,120);
}

function writeDrawingRecovery(){
 // Only flush pending edits. Starting another transaction on unload can mark
 // a previously committed recovery page as still being written.
 if(!drawingRecoveryScheduled)return;
 clearTimeout(drawingRecoveryScheduled);drawingRecoveryScheduled=0;
 if(!drawingRecoveryReady||!drawingRecoveryDb||drawingRecoveryDisabled)return;
 rememberDrawingTab();
 try{
  let tx;
  try{tx=drawingRecoveryDb.transaction('sessions','readwrite',{durability:'strict'});}
  catch(error){if(!(error instanceof TypeError))throw error;tx=drawingRecoveryDb.transaction('sessions','readwrite');}
  tx.onabort=tx.onerror=()=>{if(!drawingRecoveryDisabled)err('브라우저 임시 복구 저장에 실패했습니다. 도면을 파일로 저장하세요.');drawingRecoveryDisabled=true;};
  const docs=[...drawingTabs].map(([k,s])=>[k,{...s,
   origin:s.origin?{name:s.origin.name,version:s.origin.version,format:s.origin.format,handle:null,sourceHandle:null,fingerprint:null,displayPath:''}:null,
   history:s.history.slice(-4),redoHistory:s.redoHistory.slice(-4),viewHistory:s.viewHistory.slice(-8),transcript:s.transcript.slice(-60),inputs:s.inputs.slice(-40)}]);
  tx.objectStore('sessions').put({v:1,active:activeDrawingTab,next:nextDrawingTab,time:Date.now(),docs},drawingRecoveryKey);
 }catch{drawingRecoveryDisabled=true;err('브라우저 임시 복구 저장에 실패했습니다. 도면을 파일로 저장하세요.');}
}

function initializeDrawingRecovery(){
 if(!drawingRecoveryKey||!globalThis.indexedDB){drawingRecoveryDisabled=true;return;}
 const recoveryStart=drawingRecoverySignature();
 try{
  const r=indexedDB.open('LispCraftDrawingRecovery',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('sessions');
  r.onerror=()=>{drawingRecoveryDisabled=true;};
  r.onsuccess=()=>{
   drawingRecoveryDb=r.result;
   const tx=drawingRecoveryDb.transaction('sessions','readwrite'),store=tx.objectStore('sessions');
   const read=store.get(drawingRecoveryKey);
   read.onerror=()=>{drawingRecoveryDisabled=true;};
   read.onsuccess=()=>{
    const old=read.result;
    const sig=drawingRecoverySignature(),unchanged=sig.length===recoveryStart.length&&sig.every((v,i)=>v===recoveryStart[i])&&!job&&!session;
    if(old?.v===1&&Date.now()-old.time<drawingRecoveryTTL&&Array.isArray(old.docs)&&old.docs.length>0&&old.docs.length<=drawingTabLimit&&
      old.docs.every(([k,s])=>typeof k==='string'&&s&&Array.isArray(s.model)&&Array.isArray(s.history))&&old.docs.some(([k])=>k===old.active)){
     if(unchanged){drawingTabs.clear();for(const [k,s] of old.docs)drawingTabs.set(k,s);activeDrawingTab=old.active;nextDrawingTab=old.next;restoreDrawingTab(drawingTabs.get(activeDrawingTab),true);}
     else msg('임시 복구 도면이 있지만 현재 편집을 덮어쓰지 않았습니다.');
    }
    drawingRecoveryReady=true;drawingRecoveryProbe=sig;
   };
   const cursor=store.openCursor();cursor.onsuccess=()=>{const c=cursor.result;if(!c)return;if(Number(c.value?.time)<Date.now()-drawingRecoveryTTL)c.delete();c.continue();};
  };
 }catch{drawingRecoveryDisabled=true;}
}


function renderDrawingLabel(){
 const name=(drawingOrigin?.name??(meta?filename:lcUi('새 도면')))+(dirty?' *':'');
 const title=name+' · LispCraft CAD';
 const heading=$('drawing-name'),sub=$('drawing-path');
 const path=drawingOrigin?.displayPath??'';
 if(heading.textContent!==name){heading.textContent=name;heading.title=name;}
 if(sub.textContent!==path){sub.textContent=path;sub.title=path;}
 if(document.title!==title)document.title=title;
 $('drawing-folder').hidden=!drawingOrigin?.sourceHandle||typeof window.showDirectoryPicker!=='function';
 drawDrawingTabs();queueDrawingRecovery();
}

function cancelDrawingOpen(){openDrawingAbort?.abort();openDrawingAbort=null;return ++openRequest;}

function openDimReference(){
 if(job||session)throw Error('실행 중인 명령을 먼저 종료하세요.');
 if(!meta?.dimRefs?.size)throw Error('이 도면에서 안전하게 주석을 편집할 수 있는 선형 치수를 찾지 못했습니다.');
 const sel=$('dim-ref-choice'),check=$('dim-ref-toggle');
 const preview=()=>{
  const item=meta?.dimRefs?.get(sel.value);if(!item)return;
  check.checked=referenceNotes.get(item.handle)??item.hasNote;
 };
 sel.replaceChildren();
 for(const item of meta.dimRefs.values()){
  const o=document.createElement('option');o.value=item.handle;o.textContent=item.text+' · '+item.style+' · #'+item.handle;sel.append(o);
 }
 sel.onchange=preview;
 preview();$('dim-ref-dialog').showModal();
}

function chooseImportedInchUnit(evidence){
 const dialog=$('drawing-unit-dialog');
 if(dialog.open)return Promise.resolve('');
 const mm=$('drawing-unit-mm'),inch=$('drawing-unit-inch');
 $('drawing-unit-message').textContent=lcUi(evidence==='inch'?
  '치수와 좌표 대조 결과 인치일 가능성이 있습니다. 도면의 단위를 확인한 뒤 작업하세요.':
  '원본은 인치로 저장되어 있지만 치수만으로 실제 단위를 확정할 수 없습니다. 작업 단위를 확인하세요.');
 dialog.returnValue='';
 return new Promise(resolve=>{
  dialog.addEventListener('close',()=>resolve(dialog.returnValue),{once:true});
  dialog.showModal();
  (evidence==='inch'?inch:mm).focus();
 });
}

async function openDrawing(file,handle=null){
 const request=cancelDrawingOpen(),dwg=/\.dwg$/i.test(file.name);
 openDrawingAbort=new AbortController();const signal=openDrawingAbort.signal;
 err('');
 try{
  if(!dwg&&!/\.dxf$/i.test(file.name))throw Error('도면 파일(.dxf 또는 .dwg)을 선택하세요.');
  checkDrawingInputSize(file.size,dwg?'dwg':'dxf');
  if(dwg)msg('DWG 파일을 브라우저에서 읽는 중입니다.');
  const bytes=await file.arrayBuffer(),dwgVersion=dwg?Number(new TextDecoder().decode(bytes.slice(2,6))):null;
  const options={selectPreservedText:true,allowUnitPreview:true,allowInchEdit:true,signal};
  const drawing=dwg?await readDwg(bytes,options):readEnvelope(bytes,options);
  if(request!==openRequest)return;
  if(drawing.declaredUnit===1){
   const choice=drawing.inchEvidence==='mm'?'mm':await chooseImportedInchUnit(drawing.inchEvidence);
   if(request!==openRequest)return;
   if(!['mm','inch'].includes(choice)){msg('도면 열기를 취소했습니다.');return;}
   drawing.workingUnit=choice==='mm'?4:1;
  }
  const fingerprint=handle&&!dwg&&!drawing.viewUnit&&drawing.declaredUnit!==1?await drawingFingerprint(bytes):null;
  if(request!==openRequest)return;
  if(!drawingTabCanChange())return;
  if((dirty||model.length||meta||drawingOrigin)&&!allocateDrawingTab())return;
  commandTranscript.length=0;commandInputs.length=0;inputHistoryAt=0;cmd.value='';cmd.dispatchEvent(new Event('command-submit'));
  reset(drawing.data,file.name.slice(0,-4),drawing);selectTool('SEL');
  drawingOrigin={handle:dwg||!fingerprint?null:handle,format:dwg?'dwg':'dxf',version:dwg?dwgVersion:drawing.version,fingerprint,name:file.name,sourceHandle:handle,displayPath:file.webkitRelativePath?.split('/').slice(0,-1).join(' / ')||''};
  renderDrawingLabel();
  msg((dwg?'DWG':'DXF')+'를 열었습니다. '+(drawing.viewUnit?drawing.viewUnit+' 단위를 유지한 읽기 전용 보기입니다. ':drawingOrigin.handle?'저장 시 권한을 확인한 뒤 원본 DXF에 씁니다.':'원본은 보존하고 사본으로 저장합니다.')+ (drawing.workingUnit===4?'좌표를 변경하지 않고 mm로 작업합니다. ':drawing.workingUnit===1?'좌표를 변경하지 않고 인치로 작업합니다. ':'')+importedPreviewLabel(drawing));
 }catch(error){if(request===openRequest){if(dwg)msg('DWG 열기를 중단했습니다.');err(error.message);}}finally{if(request===openRequest)openDrawingAbort=null;}
}

function dragHasFiles(e){return Array.from(e.dataTransfer?.types??[]).includes('Files');}

function showDrawingDrop(show){drawingDrop.hidden=!show;}

function showCommandHistory(open=!$('history-dialog').open){
 const dialog=$('history-dialog');
 if(open&&!dialog.open){dialog.showModal();$('history-content').scrollTop=$('history-content').scrollHeight;}
 if(!open&&dialog.open){dialog.close();cmd.focus({preventScroll:true});}
}

function toggleGrid(){grid=!grid;settings();}

function setHistoryHeight(height){
 const max=Math.max(36,Math.floor(window.innerHeight*.45));
 const value=Math.min(max,Math.max(18,Math.round(height)));
 commandHistoryHeight=value;
 commandHistory.style.height=value+'px';
 commandResize.setAttribute('aria-valuenow',value);
 commandResize.setAttribute('aria-valuemax',max);
 persistProfile();
}
