"use strict";

// Deliberately exchange only common CAD command aliases, never PGP shell lines.
const portablePgpCommands=new Set(('LINE ARC CIRCLE RECTANG PLINE ELLIPSE POINT MTEXT HATCH MOVE COPY ROTATE SCALE MIRROR ERASE OFFSET TRIM EXTEND FILLET CHAMFER STRETCH BREAK JOIN LENGTHEN EXPLODE PEDIT POLYGON ARRAY DIVIDE ALIGN DIMLINEAR DIMALIGNED DIST WBLOCK PROPERTIES UNDO REDO').split(' '));

const pgpKey=/^[A-Z0-9_-]{1,24}$/;


"use strict";

const $=id=>document.getElementById(id), cv=$('view'), ctx=cv.getContext('2d'), cmd=$('cmd'), status=$('status'), log=$('log'), error=$('error');

let zoom=1, ox=0, oy=0, width=0,height=0, model=[],selected=new Set(),mode='SEL',snap=true,mouse=null,snapped=null,drag=null,job=null,forms=[],history=[],dirty=false,filename='LispCraft-연습',sourceName='로드된 리습 없음',meta=null;

let documentStyles=Object.freeze(blankDrawingStyles()),currentStyle={},overCanvas=false,grid=true,gridSnap=false,gridSpacing=10,windowStart=null,lineTypeScale=1,coordPrecision=3,showGrips=true,pickbox=10,aperture=16,tracking=true,trackingExplicit=false;

let referenceNotes=new Map();

const commandTranscript=[],commandInputs=[];

let gripPulse=null;

let inputHistoryAt=0,inputDraft='',redoHistory=[],viewHistory=[],pointerFrame=0,lastWheel=0,middleClick=null;

let ortho=false,snapModes=[...SNAP_DEFAULT],snapOverride=null,snapResult=null,lastCommand='';

const draftKey='draftops-drawing-03';

let commandHistoryHeight=32,propertiesOpen=!matchMedia('(max-width: 590px)').matches;

try{readProfileOptions(storedData(draftKey));}catch{}

const prefKey='draftops-rc-suite-preview-v1';
let prefs={};
try{prefs=JSON.parse(localStorage.getItem(prefKey)||'{}')??{}}catch{}

const msg=s=>{status.textContent=s;recordCommandLine(s);};

const err=s=>{error.textContent=s;if(s)recordCommandLine('오류: '+s);};

const w2s=p=>[p[0]*zoom+ox,oy-p[1]*zoom],s2w=(x,y)=>point((x-ox)/zoom,(oy-y)/zoom);

const pp=p=>p.slice(0,2).map(v=>v.toFixed(coordPrecision)).join(', ');

const displayCurves=new WeakMap();

const sketchBoundsCache=new WeakMap();

const importedFitZoom=new WeakMap();

// Only known local font families: an untrusted DXF font name never becomes a URL or CSS.
const cadLocalFonts=new Map([
 ['arial',['Arial','sans-serif']],['arial.ttf',['Arial','sans-serif']],['arialbd.ttf',['Arial','sans-serif','bold']],
 ['times new roman',['Times New Roman','serif']],['times.ttf',['Times New Roman','serif']],['timesbd.ttf',['Times New Roman','serif','bold']],
 ['courier new',['Courier New','monospace']],['cour.ttf',['Courier New','monospace']],['courbd.ttf',['Courier New','monospace','bold']],
 ['tahoma',['Tahoma','sans-serif']],['tahoma.ttf',['Tahoma','sans-serif']],
 ['malgun gothic',['Malgun Gothic','sans-serif']],['malgun.ttf',['Malgun Gothic','sans-serif']],['malgunbd.ttf',['Malgun Gothic','sans-serif','bold']]
]);

const dimensionFontSize=e=>Math.max(1,Math.min(512,e.h*zoom));

const importedPathBounds=new WeakMap();

let trackAnchors=[],trackCandidate=null,trackTimer=0,trackingResult=null;

let commandEcho=1,drawingHighlight=1,drawingPointMode=0,drawingPointSize=0;

const aliases={...EXTRA_ALIASES,OPTION:'OPTIONS',OP:'OPTIONS',DELETE:'ERASE',U:'UNDO',OS:'OSNAP','-OS':'OSNAP','-OSNAP':'OSNAP',DS:'OSNAP',DSETTINGS:'OSNAP',D:'DIST',CI:'CIRCLE',N:'QNEW',CMD:'COMMANDLINE',R:'REDRAW',RA:'REDRAWALL',RE:'REGENALL',PP:'PLOT',PRINT:'PLOT',PRE:'PREVIEW'};

// A browser clipboard event is user-initiated. Use a custom CAD type, never
// plain text or persistent storage, so application shortcuts don't copy private
// drawings into text inputs or receive a drawing from unrelated text apps.
const cadClipboardType='application/x-lispcraft-entities';

const cadClipboardMax=4*1024*1024;

document.addEventListener('copy',event=>writeCadClipboard(event,false));

document.addEventListener('cut',event=>writeCadClipboard(event,true));

document.addEventListener('paste',pasteCadClipboard);

document.addEventListener('contextmenu',event=>{
 if(event.target.closest?.('#work')||$('snap-menu').open)event.preventDefault();
},true);

cv.ondblclick=event=>{
 if(event.button!==0||job||session&&session.name!=='GRIP')return;
 const p=s2w(...loc(event)),e=model.slice().reverse().find(item=>item.type==='TEXT'&&textHit(item,p));
 if(!e)return;
 try{startCommand('DDEDIT',{openEditor:true});acceptCommand({e,p});}
 catch(error){stop();err(error.message);render();}
};

// Selection has its own slop in CSS pixels. An established pressed drag can
// use a narrow box; a release with no observed drag needs stronger evidence.
const selectionDragSlop=8,selectionReleaseSlop=14;

const selectionApproachWindow=90,selectionMovingPressDragHold=125;

let selectionHoverMotion=null;

cv.onpointerdown=e=>{
 if(![0,1,2].includes(e.button)||meta?.viewUnit&&e.button===0)return;
 // A new press of the same pointer cannot belong to its previous gesture.
 if(drag?.id===e.pointerId)recoverCanvasRelease(e);
 if(drag)return;
 const q=loc(e);
 const world=s2w(...q),selectingBox=e.button===0&&selecting(),existing=windowStart;
 const h=selectionHoverMotion;
 const inMotion=e.pointerType==='mouse'&&h?.id===e.pointerId&&e.timeStamp-h.movedAt>=0
   &&e.timeStamp-h.movedAt<selectionApproachWindow;
 selectionHoverMotion=null;
 const pick=selectingBox&&!existing?{grip:showGrips&&!job&&!session&&!e.shiftKey?gripHit(world):null,entity:hit(world,afSelectable())}:null;
 const firstBlank=!!pick&&!pick.grip&&!pick.entity;
 const fence=e.button===0&&stage()?.dragFence?{session,stage:stage(),points:[q]}:null;
 drag={id:e.pointerId,start:q,end:q,pan:e.button!==0,box:selectingBox,firstBlank,fence,pick,
  selectionContext:selectingBox?{session,stage:stage(),job,need:job?.need}:null,
  existing,inMotion,pressedAt:e.timeStamp,commandBox:e.button===0&&stage()?.windowStart,button:e.button,old:[ox,oy],moved:false};
 // Capture before scheduling paint. A queued fast release can invalidate the
 // capture request; the bubbling pointerup fallback still owns that gesture.
 try{cv.setPointerCapture(e.pointerId);}
 catch(error){if(error.name!=='NotFoundError'&&error.name!=='InvalidStateError'){cancelCanvasGesture(e);throw error;}}
 if(firstBlank){
  windowStart=world;mouse=world;overCanvas=true;
  msg('반대쪽 모서리를 지정하세요.');
  mouseRender();
 }
};

cv.onpointerenter=()=>{overCanvas=true;mouseRender();};

cv.onpointerleave=()=>{overCanvas=false;selectionHoverMotion=null;mouseRender();};

cv.onpointermove=e=>{
 overCanvas=true;const q=loc(e);
 if(e.pointerType==='mouse'&&e.buttons===0){
  const prev=selectionHoverMotion;
  const changed=prev?.id===e.pointerId&&Math.hypot(q[0]-prev.q[0],q[1]-prev.q[1])>=1;
  selectionHoverMotion={id:e.pointerId,q,movedAt:changed?e.timeStamp:prev?.movedAt??-Infinity};
 }
 if(drag?.id===e.pointerId&&e.pointerType==='mouse'&&e.buttons===0)recoverCanvasRelease(e);
 if(drag?.id===e.pointerId){
  drag.end=q;const dx=q[0]-drag.start[0],dy=q[1]-drag.start[1];
  const travel=Math.hypot(dx,dy),moved=drag.box?travel>=selectionDragSlop:travel>3;
  if(drag.pan&&moved&&!drag.moved)rememberView();
  drag.moved||=moved;
  if(drag.fence&&drag.moved){
   const points=drag.fence.points,prev=points.at(-1);
   if(Math.hypot(q[0]-prev[0],q[1]-prev[1])>=3){
    points.push(q);
    if(points.length>768)drag.fence.points=points.filter((_,i)=>i%2===0);
   }
  }
  if(drag.pan&&drag.moved){ox=drag.old[0]+dx;oy=drag.old[1]+dy;}
 }
 mouse=s2w(...q);mouseRender();
 if(!drag&&job?.need?.pointer&&performance.now()-(job.lastPointerPreview??0)>100){
  job.lastPointerPreview=performance.now();
  if(job.args.at(-1)?.[0]===5){job.args[job.args.length-1]=[5,mouse];advance();}
  else answer([5,mouse]);
 }
};

cv.onpointerup=finishCanvasGesture;

window.addEventListener('pointerup',finishCanvasGesture);

cv.onpointercancel=cancelCanvasGesture;

window.addEventListener('pointercancel',cancelCanvasGesture);

cv.onlostpointercapture=e=>{
 // Capture loss while still pressed does not cancel a canvas gesture:
 // window pointerup can still complete it, or buttons=0 will recover it.
 if(e.buttons===0)recoverCanvasRelease(e);
};

window.addEventListener('blur',cancelCanvasGesture);

document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelCanvasGesture();});

cv.addEventListener('wheel',e=>{
 e.preventDefault();const q=loc(e),p=s2w(...q),now=performance.now();
 if(now-lastWheel>180)rememberView();
 lastWheel=now;
 const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?height:1);
 zoom=Math.max(.00001,Math.min(10000,zoom*Math.exp(-Math.max(-240,Math.min(240,delta))*.0017)));
 ox=q[0]-p[0]*zoom;oy=q[1]+p[1]*zoom;mouse=p;mouseRender();
},{passive:false});

$('snap-menu-close').onclick=()=>$('snap-menu').close();

$('snap-menu').onclose=()=>cmd.focus({preventScroll:true});

const snapMenuKeys={END:'E',MID:'M',CEN:'C',QUA:'Q',INT:'I',PER:'P',NEA:'N',TAN:'T',NOD:'O',INS:'S',GCEN:'G',APP:'A',EXT:'X',PAR:'R',NON:'F'};

$('snap-menu').addEventListener('keydown',event=>{
 if(event.isComposing||event.ctrlKey||event.metaKey||event.altKey)return;
 const key=Object.keys(snapMenuKeys).find(k=>snapMenuKeys[k]===event.key.toUpperCase());
 if(!key)return;
 event.preventDefault();event.stopPropagation();
 $('snap-menu-options').querySelector('[data-override="'+key+'"]').click();
});

for(const [key,label] of Object.entries(SNAP_NAMES)){
 const button=document.createElement('button');
 button.textContent=label+' '+key+' ('+snapMenuKeys[key]+')';button.dataset.override=key;
 button.setAttribute('aria-keyshortcuts',snapMenuKeys[key]);
 button.onclick=()=>{
  snapOverride=key;$('snap-menu').close();refreshSnap();
  msg(label+' · 다음 한 점에만 적용');render();
 };
 $('snap-menu-options').append(button);
}

const drawingTabs=new Map();

let activeDrawingTab='tab-1',nextDrawingTab=2,drawingTabSignature='',drawingRecoveryReady=false,drawingRecoveryScheduled=0;

let drawingRecoveryKey=null,drawingRecoveryDb=null,drawingRecoveryDisabled=false,drawingRecoveryProbe=null,drawingUnloadAttached=false;

const drawingTabLimit=8, drawingRecoveryTTL=24*60*60*1000;

const randomDrawingKey=()=>globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);

try{
 drawingRecoveryKey=sessionStorage.getItem('lispcraft-tab-recovery-v1');
 if(!drawingRecoveryKey){drawingRecoveryKey=randomDrawingKey();sessionStorage.setItem('lispcraft-tab-recovery-v1',drawingRecoveryKey);}
}catch{}

window.addEventListener('keydown',e=>{
 // Ctrl+W is browser-reserved in Chrome/Edge and may never reach this page.
 // Ctrl+Alt+W is the in-app shortcut; also honor Ctrl/Cmd+W if delivered.
 const closeKey=(e.code==='KeyW'||e.key.toLowerCase()==='w')&&!e.shiftKey&&!e.getModifierState('AltGraph')&&
  ((e.ctrlKey&&!e.metaKey)||(e.metaKey&&!e.ctrlKey&&!e.altKey));
 if(closeKey&&!e.isComposing&&e.cancelable){
  e.preventDefault();e.stopImmediatePropagation();
  if(!e.repeat)closeDrawingTab(activeDrawingTab);
  return;
 }
 if(e.key==='F5'||(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='r'&&!e.altKey){
  e.preventDefault();e.stopImmediatePropagation();
  msg('작업 보호를 위해 새로고침 단축키를 막았습니다.');writeDrawingRecovery();
 }
},true);

window.addEventListener('pagehide',writeDrawingRecovery);

document.addEventListener('visibilitychange',()=>{if(document.hidden)writeDrawingRecovery();});

$('drawing-new-tab').onclick=freshDrawingTab;

$('drawing-folder').onclick=async()=>{
 const origin=drawingOrigin;
 if(!origin?.sourceHandle)return;
 try{
  const folder=await window.showDirectoryPicker({id:'lispcraft-source-location',mode:'read',startIn:origin.sourceHandle});
  const route=await folder.resolve(origin.sourceHandle);
  if(origin!==drawingOrigin)return;
  if(!route?.length){msg('열어둔 도면이 있는 폴더 또는 상위 폴더를 선택하세요.');return;}
  origin.displayPath=[folder.name,...route].slice(0,-1).join(' / ');
  renderDrawingLabel();
 }catch(error){if(error.name!=='AbortError'&&origin===drawingOrigin)err('도면 폴더를 확인하지 못했습니다.');}
};

let openRequest=0,openDrawingAbort=null;
