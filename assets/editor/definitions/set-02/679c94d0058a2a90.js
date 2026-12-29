"use strict";

function validateDwgCopy(source,readback,version){
 const opts={selectPreservedText:true},before=readEnvelope(source,opts),after=readEnvelope(readback,opts);
 const types=e=>e.type==='TEXT'?(e.sourceTextType??'MTEXT'):e.type;
 const key=e=>{
  const num=v=>v==null?null:Math.abs(v)<1e-10?0:Number(v.toPrecision(11));
  const point=v=>v?.map(num)??null;
  return JSON.stringify([types(e),e.layer,styleColorValue(e),styleType(e).toUpperCase(),e.lineWeight??-1,num(e.entityLineScale??1),
   point(e.a),point(e.b),num(e.r),num(e.start),num(e.end),e.closed??null,e.vertices?.map(point)??null,
   e.vertices?.map((_,i)=>num(e.bulges?.[i]??0))??null,
   e.text??null,num(e.h),num(e.angle??0),e.textStyle??'Standard',e.hJust??0,e.vJust??0,
   types(e)==='MTEXT'?e.mtextAttachment??(e.mtext?1:7):null,e.transparency??null,
   (e.xdata??[]).map(([app,values])=>[app.toUpperCase(),values]).sort()]);
 };
 const layerKey=e=>Object.entries(e.layers).map(([name,layer])=>
  JSON.stringify([e.layerNames[name]?.name??name,styleColorValue(layer),styleType(layer).toUpperCase(),layer.layerOn,layer.layerFlags&1])).sort();
 const fixed=e=>{
  const state=importedDrawingStyles(e);
  if(!drawingNeedsFixedExt([],state))return '';
  return JSON.stringify([state.settings.DIMFXL,state.settings.DIMFXLON,
   state.dim.filter(row=>drawingNeedsFixedExt([],{settings:row.settings})).map(row=>[row.name,row.settings.DIMFXL,row.settings.DIMFXLON]).sort()]);
 };
 const appIds=e=>new Set(e.lispSymbolTables.APPID?.flatMap(row=>row.filter(([code])=>code===2).map(([,v])=>v.toUpperCase())));
 const actualApps=appIds(after);
 const samePattern=(a,b=[])=>a.length===b.length&&a.every((v,i)=>Math.abs(v-b[i])<1e-8);
 if(before.version!==1032||after.version!==version||before.data.length!==before.entries.length||after.data.length!==after.entries.length||
   [...appIds(before)].some(app=>!actualApps.has(app))||after.data.some(e=>e.unhandledXdata?.length)||
   Math.abs(before.lineTypeScale-after.lineTypeScale)>1e-8||
   Object.entries(before.ltPatterns).some(([name,pattern])=>!samePattern(pattern,after.ltPatterns[name]))||
   JSON.stringify(before.data.map(key).sort())!==JSON.stringify(after.data.map(key).sort())||
   JSON.stringify(layerKey(before))!==JSON.stringify(layerKey(after))||fixed(before)!==fixed(after))
  throw Error('DWG 재열기에서 객체·문자·레이어 특성이 달라졌습니다. DXF 사본을 사용하세요.');
}

function setSaveReady(ready){
 $('save-location').disabled=$('save-download').disabled=!ready;
}

async function updateSaveFormat(){
 const request=++dwgRequest;preparedDwg=null;preparedDxf=null;
 const result=$('save-result'),version=dwgOptions.get($('save-version').value);
 if(!version){
  const target=Number($('save-version').value);
  if(!fullImportedSave()||target===meta.version){setSaveReady(true);result.textContent='';return;}
  setSaveReady(false);
  try{
   preparedDxf=convertPreservedDxfCopy(saveEnvelope(meta,model,lineTypeScale,documentStyles,referenceNotes),target);
   setSaveReady(true);result.textContent=dxfYears.get(target)+' DXF · 원본 기록 및 버전 재열기 검사 완료';
  }catch(error){result.textContent=error.message;}
  return;
 }
 const label=dxfYears.get(version)+' DWG';
 setSaveReady(false);
 result.textContent=label+'를 만들고 다시 읽어 확인하는 중입니다.';
 try{
  if(fullImportedSave())throw Error('가져온 전체 도면은 DXF 사본 저장을 사용하세요.');
  const data=blockSave?.entities??model;
  if(!data.length)throw Error('저장할 객체가 없습니다.');
  if(data.some(e=>e.unhandledXdata?.length))throw Error('이 도면의 XData는 DXF 사본을 사용하세요.');
  const unsupported=[...new Set(data.filter(e=>!dwgWritableTypes.has(e.type)).map(e=>e.type))];
  if(unsupported.length)throw Error('이 객체는 DWG 저장 검증 범위 밖입니다. '+unsupported.join(', ')+'. DXF를 사용하세요.');
  if(version===1015&&drawingHasTrueColor(data,blockSave?.styles??documentStyles))throw Error('RGB 색상은 2004 DWG 이상으로 저장하세요.');
  if(version<1021&&drawingNeedsFixedExt(data,blockSave?.styles??documentStyles))throw Error('고정 길이 보조선 설정은 2007 DWG 이상으로 저장하세요.');
  const source=dxfWrite(data,lineTypeScale,1032,blockSave?.styles??documentStyles);
  const {drawing,checked}=await convertDwg(new TextEncoder().encode(source).buffer,version);
  if(request!==dwgRequest)return;
  const signature=new TextDecoder().decode(drawing.slice(0,6));
  if(signature!=='AC'+version)throw Error('출력 DWG 버전이 선택한 형식과 다릅니다.');
  validateDwgCopy(source,checked,version);
  preparedDwg=drawing;setSaveReady(true);result.textContent=label+' ('+signature+') 저장 준비 완료';
 }catch(error){if(request===dwgRequest)result.textContent=error.message;}
}

function openSaveDialog(block=null){
 if(meta?.viewUnit){err('이 도면 단위는 읽기 전용입니다. 원본은 변경하지 않았습니다.');return;}
 if(block&&meta?.workingUnit===1){err('인치 도면의 부분 내보내기는 지원하지 않습니다. 전체 DXF 사본을 저장하세요.');return;}
 if(!block&&(job||session)){err('명령을 끝낸 뒤 저장하세요.');return;}
 blockSave=block;
 $('save-title').textContent=lcUi(block?'도면 블록 사본 저장':'도면 사본 저장');
 $('save-block-filename').hidden=!block;
 if(block)$('save-name').value=filename+'-블록';
 const locked=fullImportedSave(),select=$('save-version'),versions=locked?[...new Set([...dxfSaveVersions,meta.version])]:dxfSaveVersions;
 const scope=$('save-scope');scope.hidden=!block?.base;
 if(block?.base)scope.textContent='객체 '+block.entities.length+'개 · 새 원점 '+pp(block.base)+(block.portable?' · 선택 가능한 객체만 포함':'');
 select.replaceChildren(...versions.map(version=>{
  const option=document.createElement('option'),year=dxfYears.get(version);
  option.value=String(version);option.textContent=year?year+' DXF':'원본 DXF';
  return option;
 }));
 if(!locked)for(const [value,version] of dwgOptions){
  const option=document.createElement('option');option.value=value;option.textContent=dxfYears.get(version)+' DWG';select.append(option);
 }
 const entities=block?.entities??model,styles=block?.styles??documentStyles;
 const hasRgb=drawingHasTrueColor(entities,styles),fixedExt=drawingNeedsFixedExt(entities,styles);
 const nonAsciiLayer=[...Object.keys(styles?.layers??{}),...entities.map(e=>e.layer)].some(layer=>/[^\x20-\x7e]/.test(layer??''));
 const unicodeText=entities.some(e=>/[^\x00-\x7f]/.test(e.text??e.textOverride??'')||e.xdata?.some(([,values])=>values.some(v=>/[^\x00-\x7f]/.test(v))));
 const safeDxf=(nonAsciiLayer||unicodeText)?1024:fixedExt?1021:hasRgb?1018:versions[0];
 const safeDwg=(nonAsciiLayer||unicodeText)?'dwg2010':fixedExt?'dwg2007':hasRgb?'dwg2004':'dwg2000';
 select.value=locked?String(meta.version):(defaultSaveFormat==='dwg'?safeDwg:String(safeDxf));
 select.disabled=false;
 dwgRequest++;preparedDwg=null;preparedDxf=null;setSaveReady(true);
 $('save-result').textContent=locked?lcUi(meta.workingUnit===4?'좌표는 그대로 두고 DXF 사본의 단위를 mm로 저장합니다.':meta.workingUnit===1?'인치 단위를 유지해 DXF 사본으로 저장합니다.':'기본값은 원본 DXF 버전입니다. 다른 버전은 전체 기록을 확인한 후 저장할 수 있습니다.'):'';
 $('save-dialog').showModal();
 if(!locked&&dwgOptions.has(select.value))void updateSaveFormat();
}

function initSaveDialog(){
 $('save').onclick=saveOriginalDrawing;
 $('save-as').onclick=()=>openSaveDialog();
 $('save-close').onclick=()=>$('save-dialog').close();
 $('save-location').hidden=typeof window.showSaveFilePicker!=='function';
 $('save-version').onchange=updateSaveFormat;
 $('save-dialog').onclose=()=>{dwgRequest++;preparedDwg=null;preparedDxf=null;};
 async function save(chooseLocation){
  let writer;
  const location=$('save-location'),download=$('save-download'),result=$('save-result');
  try{
   const format=$('save-version').value,dwg=dwgOptions.has(format),version=Number(format);
   if(dwg&&!preparedDwg||fullImportedSave()&&!dwg&&version!==meta.version&&!preparedDxf)return;
   location.disabled=download.disabled=true;
   $('save-version').disabled=true;
   const ext=dwg?'.dwg':'.dxf',mime=dwg?'image/vnd.dwg':'application/dxf',label=dwg?'DWG':'DXF';
   const outputName=blockSave?$('save-name').value.trim().replace(/\.(dwg|dxf)$/i,''):filename+(meta?'-편집본':'');
   if(!outputName||blockSave&&/[\x00-\x1f<>/\\:"|?*]/.test(outputName))throw Error('유효한 파일 이름을 입력하세요.');
   const data=dwg?preparedDwg:fullImportedSave()?(version===meta.version?saveEnvelope(meta,model,lineTypeScale,documentStyles,referenceNotes):convertPreservedDxfCopy(saveEnvelope(meta,model,lineTypeScale,documentStyles,referenceNotes),version)):
    dxfWrite(blockSave?.entities??model,lineTypeScale,version,blockSave?.styles??documentStyles);
   const suggestedName=outputName+ext,blob=new Blob([data],{type:mime});
   if(chooseLocation){
    const handle=await window.showSaveFilePicker({suggestedName,types:[{description:label,accept:{[mime]:[ext]}}],excludeAcceptAllOption:true});
    const source=drawingOrigin;
    // A Save As copy must never overwrite the input. Only the verified Save flow may do so.
    if(source&&(typeof source.sourceHandle?.isSameEntry==='function'?await source.sourceHandle.isSameEntry(handle):source.name.toLowerCase()===handle.name.toLowerCase()))
     throw Error('사본을 저장하려면 원본이 아닌 파일을 선택하세요.');
    writer=await handle.createWritable();
    await writer.write(blob);await writer.close();writer=null;
   }else{
    const anchor=document.createElement('a'),url=URL.createObjectURL(blob);
    anchor.href=url;anchor.download=suggestedName;anchor.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
   }
   $('save-dialog').close();msg(chooseLocation?label+' 사본을 저장했습니다.':label+' 사본 다운로드를 요청했습니다.');
  }catch(error){
   if(writer)try{await writer.abort();}catch{}
   if(error.name!=='AbortError')result.textContent=error.message;
  }finally{$('save-version').disabled=false;const value=$('save-version').value;setSaveReady(dwgOptions.has(value)?Boolean(preparedDwg):!fullImportedSave()||Number(value)===meta.version||Boolean(preparedDxf));}
 }
 $('save-location').onclick=()=>save(true);
 $('save-download').onclick=()=>save(false);
}

function saveDrawingBlock(entities,base=null,styles=null){
 openSaveDialog({entities,base,styles,portable:Boolean(styles)});
 return done('저장할 도면 파일의 이름과 형식을 지정하세요.',true);
}
