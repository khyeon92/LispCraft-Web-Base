"use strict";

function dmgCheckStyle(drawing,destination,destScale,state){
 const staged=state&&{...state,text:state.text.slice(),layers:Object.assign(Object.create(null),state.layers)};
 const spellings=new Map(),textSpellings=new Map();
 const type=o=>(o?.lineType??'CONTINUOUS').toUpperCase();
 const ident=o=>JSON.stringify([o.aci??7,o.rgb??null,type(o),o.lineWeight>=0?o.lineWeight:null,o.transparency??null]);
 const known=new Map(Object.keys(staged?.layers??{}).map(n=>[n.toUpperCase(),n]));
 const importedLayers=new Set();
 for(const e of drawing.data){
  const key=e.layer.toUpperCase(),src=drawing.layers[key]??{};
  const original=destination?.layerNames?.[key],existing=known.get(key);
  let name=existing??original?.name;
  let dst={...destination?.layers?.[key],...(existing?staged.layers[existing]:{})};
  if(!name&&key!=='0'){
   // Only layers whose fields the existing DXF writer can reproduce are added.
   const source=drawing.layerNames[key];
   const row=source&&drawing.head.findIndex(([code,value],i,a)=>code===0&&value.trim()==='LAYER'&&
    a.slice(i+1,a.findIndex(([k],j)=>j>i&&k===0)).some(([k,v])=>k===2&&v.trim()===source.raw));
   const raw=row>=0?drawing.head.slice(row+1,drawing.head.findIndex(([code],i)=>i>row&&code===0)):[];
   const field=(k,defaultValue)=>raw.find(([code])=>code===k)?.[1]??defaultValue;
   const aci=Number(field(62,0)),lt=type(src);
   if(!staged||!source||!raw.length||Number(field(70,0))!==0||!Number.isInteger(aci)||aci<1||aci>255||
      src.rgb!=null||src.transparency!=null||Number(field(370,-3))!==-3||!Object.hasOwn(LINETYPES,lt)||
      raw.some(([code])=>![2,5,6,62,70,100,290,330,370,390,347].includes(code))||Number(field(290,1))!==1)
    throw Error('복제할 수 없는 레이어 속성: '+e.layer);
   if(destination&&(destination.version<1015||!destination.owner||
      !destination.head.some(([code,v],i,a)=>code===0&&v.trim()==='TABLE'&&a[i+1]?.[1].trim()==='LAYER')))
    throw Error('현재 도면에는 새 레이어를 안전하게 추가할 수 없습니다: '+e.layer);
   name=source.name;dst={aci,lineType:lt};staged.layers[name]=dst;known.set(key,name);importedLayers.add(name);
  }
  spellings.set(key,name??'0');
  if((styleAci(e)===256||styleType(e).toUpperCase()==='BYLAYER'||!(e.lineWeight>=0))&&ident(src)!==ident(dst))
   throw Error('레이어 속성이 달라 선의 모양이 바뀔 수 있습니다: '+e.layer);
  const line=styleType(e).toUpperCase()==='BYLAYER'?type(src):styleType(e).toUpperCase();
  if(line==='BYBLOCK')throw Error('ByBlock 객체는 안전하게 합칠 수 없습니다.');
  const a=drawing.ltPatterns[line]??LINETYPES[line],b=destination?.ltPatterns?.[line]??LINETYPES[line];
  if(!a||!b||JSON.stringify(a)!==JSON.stringify(b)||a.length&&drawing.lineTypeScale!==destScale)
   throw Error('선 종류가 달라 도면 모양이 바뀔 수 있습니다: '+line);
  if(e.type==='TEXT'){
   const wanted=e.textStyle??'Standard',tk=wanted.toUpperCase();
   if(textSpellings.has(tk))continue;
   const read=(raw,k,def)=>raw?.find(([code])=>code===k)?.[1]??def;
   const simple=raw=>[70,71,50].every(k=>read(raw,k,0)===0)&&read(raw,41,1)===1&&read(raw,42,2.5)===2.5;
   const table=(env,n)=>env?.lispSymbolTables?.STYLE?.find(row=>read(row,2,'').toUpperCase()===n);
   const srcRow=table(drawing,tk),dstRow=table(destination,tk);
   const hit=staged&&findDrawingStyle(staged.text,wanted);
   const shape=srcRow?{name:read(srcRow,2,''),font:read(srcRow,3,''),big:read(srcRow,4,''),height:read(srcRow,40,0)}:null;
   if(!staged||!shape||!simple(srcRow)||!simple(dstRow)||!shape.font||!Number.isFinite(shape.height)||shape.height<0||
      /[\r\n]/.test(shape.font+shape.big))
    throw Error('복제할 수 없는 문자 스타일: '+wanted);
   if(hit){
    if(shape.font.toUpperCase()!==hit.font.toUpperCase()||shape.big.toUpperCase()!==hit.big.toUpperCase()||shape.height!==hit.height)
     throw Error('같은 이름의 문자 스타일 속성이 다릅니다: '+wanted);
   }else{
    validateDrawingStyleName(shape.name);
    if(destination&&!importedDrawingStyles(destination))throw Error('현재 도면에는 새 문자 스타일을 안전하게 추가할 수 없습니다: '+wanted);
    staged.text.push(shape);
   }
   textSpellings.set(tk,hit?.name??shape.name);
  }
 }
 if(staged&&!Object.keys(staged.layers).length&&!state.layers)delete staged.layers;
 return {staged,spellings,textSpellings,changed:Boolean(importedLayers.size||staged?.text.length!==state?.text.length)};
}

function dmgStart(d){
 const owner=session,currentModel=model,currentMeta=meta,currentScale=lineTypeScale,currentStyles=documentStyles;
 const input=document.createElement('input');
 input.type='file';input.multiple=true;input.accept='.dxf,.dwg';
 const fail=error=>{if(session===owner){endCommand('DMG 합치기를 취소했습니다.');if(error)err(error.message);}};
 input.addEventListener('cancel',()=>fail(),{once:true});
 input.addEventListener('change',async()=>{
  try{
   const files=Array.from(input.files);
   if(!files.length){fail();return;}
   if(files.length>dmgFileCount||files.reduce((n,f)=>n+f.size,0)>dmgBatchBytes)
    throw Error('한 번에 최대 16개, 합계 128 MiB까지 선택할 수 있습니다.');
   msg('DMG: 선택한 파일을 브라우저에서 읽는 중입니다.');
   const added=[];let count=currentModel.length,styles=currentStyles,styleChanged=false;
   const boundsCurve=e=>{
    if(e.type==='CIRCLE'||e.type==='ARC')return [[e.a[0]-e.r,e.a[1]-e.r],[e.a[0]+e.r,e.a[1]+e.r]];
    if(e.type==='LWPOLYLINE')return polySegments(e).flatMap(boundsCurve);
    if(e.type==='TEXT')return dxtReviewTextPoints(e).concat([e.a]);
    return displayCurve(e);
   };
   let target=dmgDrawingBounds(currentModel,boundsCurve);
   const overlay=dmgDrawingBounds(currentMeta?.overlay??[],e=>e.type==='poly'?polyVisible(e):[e.a]);
   if(overlay)target=target?[Math.min(target[0],overlay[0]),Math.min(target[1],overlay[1]),Math.max(target[2],overlay[2]),Math.max(target[3],overlay[3])]:overlay;
   for(const file of files){
    if(session!==owner||model!==currentModel||meta!==currentMeta||documentStyles!==currentStyles)return;
    const format=file.name.match(/\.(dxf|dwg)$/i)?.[1].toLowerCase();
    if(!format)throw Error(file.name+': DXF 또는 DWG만 선택하세요.');
    checkDrawingInputSize(file.size,format);
    const bytes=await file.arrayBuffer();
    const drawing=format==='dwg'?await readDwg(bytes):readEnvelope(bytes);
    if(session!==owner||model!==currentModel||meta!==currentMeta||documentStyles!==currentStyles)return;
    count+=drawing.data.length;
    if(count>importedEntityMax)throw Error('편집 객체 30,000개 한도를 초과합니다.');
    try{
     const group=dmgPlan([{name:file.name,drawing}],target,boundsCurve);
     const checked=dmgCheckStyle(drawing,currentMeta,currentScale,styles);
     styles=checked.staged;styleChanged||=checked.changed;
     for(const item of group){
      item.layer=checked.spellings.get(item.layer.toUpperCase());
      if(item.type==='TEXT')item.textStyle=checked.textSpellings.get((item.textStyle??'Standard').toUpperCase());
     }
     const b=dmgDrawingBounds(group,boundsCurve);
     target=target?[Math.min(target[0],b[0]),target[1],b[2],Math.max(target[3],b[3])]:b;
     added.push(...group);
    }catch(error){throw Error(file.name+': '+error.message);}
   }
   d.added=added;d.count=files.length;d.currentModel=currentModel;d.currentMeta=currentMeta;d.currentStyles=currentStyles;d.styles=styleChanged?Object.freeze(styles):currentStyles;
   advanceCommand('confirm');
  }catch(error){fail(error);}
 },{once:true});
 try{input.click();}catch(error){fail(error);}
}

function initRibbonLayout(){
 const ribbon=$('ribbon'),parking=document.createElement('div'),custom=document.createElement('div');
 parking.className='toolbar-park';parking.hidden=true;custom.id='ribbon-custom';custom.hidden=true;
 for(const [groupId,group] of ribbonGroups){
  if(!group)continue;
  const tools=group.querySelector('.tools');
  if(tools.classList.contains('quick')){
   layoutBase.set('BASE:properties',{label:'레이어·선 속성',node:tools,parent:group,before:group.querySelector('small'),groupId});
   continue;
  }
  for(const node of tools.querySelectorAll(':scope > button')){
   const descriptor=node.id||node.dataset.mode||node.dataset.op;
   if(!descriptor)continue;
   const name=[...node.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
   layoutBase.set('BASE:'+descriptor,{label:name,node,parent:tools,before:null,groupId});
  }
 }
 const quick=$('settings-group').querySelector('.quick-actions');
 for(const [i,id] of layoutQuickIds.entries()){
  const node=$(id);
  if(!node)continue;
  layoutBase.set('BASE:'+id,{label:['APPLOAD','정보','속성'][i],node,parent:quick,before:null,groupId:null});
 }
 ribbon.append(custom,parking);
 const dialog=$('ui-layout-dialog');
 $('profile-layout').onclick=()=>{$('profile-dialog').close();openRibbonLayout();};
 $('layout-close').onclick=()=>$('ui-layout-dialog').close();
 $('layout-cancel').onclick=$('layout-close').onclick;
 dialog.addEventListener('close',()=>{layoutDrag=null;$('profile').focus({preventScroll:true});});
 $('layout-count').onchange=e=>{
  const count=Number(e.target.value),old=layoutDraft.rows;
  layoutDraft.rows=Array.from({length:count},(_,i)=>old[i]??[]);
  if(old.length>count)layoutDraft.rows[count-1].push(...old.slice(count).flat());
  refreshRibbonLayoutEditor('layout-count');
 };
 $('layout-add').onclick=()=>{
  const select=$('layout-command'),value=select.value;
  if(!value)return;
  if([layoutDraft.hidden,layoutDraft.quick,...layoutDraft.rows].some(row=>row.includes(value)))return;
  if([layoutDraft.hidden,layoutDraft.quick,...layoutDraft.rows].flat().filter(key=>key.startsWith('CMD:')).length>=layoutShortcutLimit){$('layout-result').textContent='추가 명령은 '+layoutShortcutLimit+'개까지 배치할 수 있습니다. 기본 도구는 별도입니다.';return;}
  const destination=Number($('layout-add-target').value);
  moveLayoutItem(value,destination);refreshRibbonLayoutEditor('layout-command');
  $('layout-result').textContent=lcUi('선택한 위치에 추가했습니다.');
 };
 $('layout-search').oninput=()=>refreshLayoutCommandOptions();
 const save=(layout,reset=false)=>{
  try{setCommandWorkspace({...commandWorkspace,...(reset?{order:defaultRibbonGroups.slice(),hidden:[]}:{}),layout});dialog.close();}
  catch(error){$('layout-result').textContent=error.message;}
 };
 $('layout-save').onclick=()=>save(layoutDraft);
 $('layout-reset').onclick=()=>save(null,true);
}
