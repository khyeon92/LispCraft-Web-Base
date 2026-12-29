"use strict";

$('new').onclick=freshDrawingTab;

$('open').onclick=async()=>{
 if(typeof window.showOpenFilePicker!=='function'){$('dxf').click();return;}
 const version=openRequest;
 try{
  const [handle]=await window.showOpenFilePicker({multiple:false,types:[{description:'도면 (DXF, DWG)',accept:{'application/dxf':['.dxf'],'image/vnd.dwg':['.dwg']}}]});
  if(handle&&version===openRequest){
   const file=await handle.getFile();
   if(version===openRequest)await openDrawing(file,handle);
  }
 }catch(error){
  if(version!==openRequest||error.name==='AbortError')return;
  if(error.name==='SecurityError'||error.name==='NotSupportedError')$('dxf').click();
  else err(error.message);
 }
};

$('dxf').onchange=event=>{
 const file=event.target.files[0];event.target.value='';
 if(file)void openDrawing(file);
};

$('dim-ref-dialog').onclose=()=>cmd.focus({preventScroll:true});

$('dim-ref-apply').onclick=()=>{
 const item=meta?.dimRefs?.get($('dim-ref-choice').value),next=$('dim-ref-toggle').checked;
 if(item&&(referenceNotes.get(item.handle)??item.hasNote)!==next){
  beginChange();
  referenceNotes=new Map(referenceNotes);
  if(next===item.hasNote)referenceNotes.delete(item.handle);else referenceNotes.set(item.handle,next);
  msg(next?'치수에 REF 주석을 붙였습니다. 실제 치수값은 그대로입니다.':'치수의 REF 주석을 제거했습니다.');
 }
 $('dim-ref-dialog').close();render();
};

const workArea=$('work'),drawingDrop=$('drawing-drop');

window.addEventListener('dragover',e=>{
 if(!dragHasFiles(e))return;
 e.preventDefault();
 const inside=workArea.contains(e.target),dialogOpen=!!document.querySelector('dialog[open]');
 e.dataTransfer.dropEffect=inside&&!dialogOpen?'copy':'none';
 showDrawingDrop(inside&&!dialogOpen);
});

window.addEventListener('dragleave',e=>{
 if(!e.relatedTarget||!workArea.contains(e.relatedTarget))showDrawingDrop(false);
});

window.addEventListener('drop',e=>{
 if(!dragHasFiles(e))return;
 e.preventDefault();showDrawingDrop(false);
 if(!workArea.contains(e.target)||document.querySelector('dialog[open]'))return;
 const files=e.dataTransfer.files;
 if(files.length!==1){err('DXF 또는 DWG 도면을 한 번에 하나씩 놓으세요.');return;}
 void openDrawing(files[0]);
});

$('prop-toggle').onclick=()=>setProps($('properties').hidden);
$('prop-close').onclick=()=>setProps(false);
$('enter').onclick=submit;
$('cancel').onclick=cancel;
$('fit').onclick=fit;
$('undo').onclick=undo;

$('snap').onclick=()=>{snap=!snap;clearTracking();settings();};

$('ortho').onclick=()=>{ortho=!ortho;settings();};

$('site-info').onclick=()=>$('site-info-dialog').showModal();

$('snap-settings').onclick=()=>{$('snap-aperture').value=aperture;$('snap-dialog').showModal();};

$('profile-snaps').onclick=()=>{$('profile-dialog').close();$('snap-settings').click();};

$('snap-close').onclick=()=>$('snap-dialog').close();

$('snap-aperture').onchange=event=>{
 const n=Number(event.target.value);
 if(Number.isInteger(n)&&n>=1&&n<=50){aperture=n;settings();}
 else event.target.value=aperture;
};

for(const [key,label] of Object.entries(SNAP_NAMES)){if(key==='NON')continue;const w=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=snapModes.includes(key);c.dataset.snap=key;c.onchange=()=>{snapModes=[...document.querySelectorAll('[data-snap]:checked')].map(x=>x.dataset.snap);settings();};w.append(c,label+' '+key);$('snap-checks').append(w)}

document.querySelectorAll('.tool').forEach(b=>b.onclick=()=>{if(b.dataset.mode==='SEL')endCommand();else startCommand(b.dataset.mode);});

document.querySelectorAll('.exec').forEach(b=>b.onclick=()=>{try{run(b.dataset.command)}catch(e){err(e.message)}});

window.addEventListener('keydown',e=>{
 if($('visitor-calc-dialog-ror')?.open||$('visitor-calc-dialog')?.open||$('site-info-dialog').open||$('drawing-unit-dialog').open||$('dim-ref-dialog').open)return;
 if(e.isComposing)return;
 if(['text-translate-dialog','multiline-dialog','lisp-dcl-dialog','appload-dialog','save-dialog','profile-dialog','support-dialog','commands-dialog','ui-layout-dialog','ini-dialog','history-dialog','snap-dialog','snap-menu'].some(id=>$(id)?.open)){
  if(e.key==='F2'&&$('history-dialog').open){e.preventDefault();showCommandHistory(false);}
  return;
 }
 if(e.key==='F2'||e.key==='F7'||e.key==='F9'||e.key==='F11'){
  e.preventDefault();
  $(e.key==='F2'?'history-toggle':e.key==='F7'?'grid':e.key==='F9'?'grid-snap':'track').click();
  return;
 }
 if(e.target.closest?.('#array-dialog')||e.target===$('command-resize'))return;
 if((e.ctrlKey||e.metaKey)&&(e.code==='Digit1'||e.key==='1')){e.preventDefault();setProps($('properties').hidden);return}
 if(e.target.closest?.('#properties'))return;
 if(e.key==='F3'||e.key==='F8'){e.preventDefault();$(e.key==='F3'?'snap':'ortho').click();return}
 if(e.key==='Delete'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!(e.target.matches?.('input:not(#cmd),textarea,select,[contenteditable="true"]'))&&(e.target!==cmd||!cmd.value)){
  e.preventDefault();try{deleteSelection();}catch(x){err(x.message);}return;
 }
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();$('save').click();return}
 if(e.key==='Escape'){e.preventDefault();cmd.value='';if(job?.need?.kind==='raw-key')answer([2,27]);else cancel();return}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='a'&&(e.target!==cmd||!cmd.value)&&selecting()){e.preventDefault();selectAll();return}
 if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())&&(e.target!==cmd||!cmd.value)){
  e.preventDefault();
  if(e.key.toLowerCase()==='y'||e.shiftKey)redo();else undo();
  return;
 }
 if(e.target===cmd&&['ArrowUp','ArrowDown'].includes(e.key)&&commandInputs.length){
  e.preventDefault();
  if(inputHistoryAt===commandInputs.length)inputDraft=cmd.value;
  inputHistoryAt=Math.min(commandInputs.length,Math.max(0,inputHistoryAt+(e.key==='ArrowUp'?-1:1)));
  cmd.value=commandInputs[inputHistoryAt]??inputDraft;
  return;
 }
 const textEntry=stage()?.allowSpaces||job?.need?.kind==='string'&&(job.name!=='QQ'||e.shiftKey);
 const submitKey=e.key==='Enter'||e.key===' '&&!textEntry&&!e.ctrlKey&&!e.altKey&&!e.metaKey;
 if(submitKey&&(e.target===cmd||e.target===document.body||e.target===cv)){e.preventDefault();submit();return}
 if(!e.ctrlKey&&!e.altKey&&!e.metaKey&&e.target!==cmd&&e.key.length===1){cmd.focus({preventScroll:true});cmd.value+=e.key;cmd.dispatchEvent(new Event('input'));e.preventDefault();}
});

for(const b of document.querySelectorAll('.command'))b.onclick=()=>{try{startCommand(b.dataset.op);}catch(e){err(e.message);}};

$('history-toggle').onclick=()=>showCommandHistory();

$('history-close').onclick=()=>showCommandHistory(false);

$('grid').onclick=toggleGrid;

$('track').onclick=()=>{tracking=!tracking;trackingExplicit=true;clearTracking();settings();};

$('grid-snap').onclick=()=>{gridSnap=!gridSnap;settings();};

const commandResize=$('command-resize'),commandHistory=$('command-history');

let heightDrag=null;

commandResize.onpointerdown=e=>{
 if(e.button!==0)return;
 heightDrag={y:e.clientY,height:commandHistory.clientHeight};
 commandResize.setPointerCapture(e.pointerId);
};

commandResize.onpointermove=e=>{if(heightDrag)setHistoryHeight(heightDrag.height+heightDrag.y-e.clientY);};

commandResize.onlostpointercapture=()=>{heightDrag=null;};

commandResize.onkeydown=e=>{
 if(!['ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();setHistoryHeight(commandHistory.clientHeight+(e.key==='ArrowUp'?18:-18));
};

cmd.oninput=()=>{const input=stage();if(input?.preview||input?.geometryPreview)mouseRender();};

arrayPanelSetup();
setupMultiline();
setupTextTranslate();
setupQuickStyle();
if(commandHistory.style)setHistoryHeight(commandHistoryHeight);
settings();

setProps(propertiesOpen);
new ResizeObserver(resize).observe(cv);
resize();
reset([],'LispCraft-새도면');
endCommand();
initProfileControls();
initSaveDialog();
initDxt();
initCommandWorkspace();
initLcLanguage();
initializeDrawingRecovery();


"use strict";
