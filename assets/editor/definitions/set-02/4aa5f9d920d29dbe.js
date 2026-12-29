"use strict";

function applyStyleToSelection(set,v){
 if(!v)return;
 const es=model.filter(e=>selected.has(e.id));
 if(es.length){if(job||session)throw Error('명령을 종료한 뒤 속성을 바꾸세요.');applyGeometry({replace:es.map(e=>set(e,v))});}
 else currentStyle=set(currentStyle,v);
 propsKey='';render();
}

function syncQuickLayer(){
 const es=model.filter(e=>selected.has(e.id));
 const value=fn=>es.length?(es.every(e=>fn(e)===fn(es[0]))?fn(es[0]):''):fn(currentStyle);
 const names=[...new Set(['0',currentStyle.layer??'0',...Object.values(meta?.layerNames??{}).map(layer=>layer.name),...Object.keys(documentStyles?.layers??{}),...model.map(e=>e.layer)])];
 const layer=value(e=>e.layer??'0'),color=value(styleColorValue),type=value(styleType);
 const lists=[
  ['quick-layer',layer,names.map(n=>[n,n])],
  ['quick-color',color,colorOptions(color)],
  ['quick-type',type,typeOptions(type)]
 ];
 const key=JSON.stringify(lists);
 if(key===quickKey)return;
 quickKey=key;
 for(const [id,v,options] of lists){
  const select=$(id);
  select.replaceChildren();
  if(!v&&!options.some(([k])=>!k))options.unshift(['',lcUi('여러 값')]);
  for(const [k,label] of options){
   const option=document.createElement('option');option.value=k;option.textContent=label;select.append(option);
  }
  select.value=v;
 }
}

function setupQuickStyle(){
 const bind=(id,set)=>{$(id).onchange=()=>{
  try{
   if(job||session)throw Error('명령을 종료한 뒤 특성을 바꾸세요.');
   applyStyleToSelection(set,$(id).value);
   msg(selected.size?'선택 객체의 특성을 바꿨습니다.':'새 객체의 기본 특성을 바꿨습니다.');err('');
  }catch(error){quickKey='';syncQuickLayer();err(error.message);}
  cmd.focus({preventScroll:true});
 };};
 bind('quick-color',withColor);
 bind('quick-type',withLineType);
 bind('quick-layer',(e,v)=>({...e,layer:layerValue(v)}));
}

function deleteSelection(){
 if(job||session)throw Error('명령을 끝낸 뒤 Delete를 누르세요.');
 const ids=[...selected];if(!ids.length)return;
 applyGeometry({remove:ids});propsKey='';err('');msg(ids.length+'개 객체를 삭제했습니다. Ctrl+Z로 복구할 수 있어요.');refreshSnap();render();
}

function glyphContours(commands,tolerance=.008){
 const outlines=[];let contour=[],last=null,total=0;
 const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1e-8;
 const add=p=>{
  if(!p.every(Number.isFinite)||Math.max(...p.map(Math.abs))>1e8)throw Error('글꼴 좌표 범위를 벗어났습니다.');
  if(contour.length&&near(p,contour.at(-1)))return;
  if(++total>20000||contour.length>=4096)throw Error('문자 윤곽이 복잡합니다. 문자를 나누세요.');
  contour.push(p);
 };
 const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 const offset=(p,a,b)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;
  const t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)):0;
  return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t);
 };
 function flatten(a,b,c,d,depth=0){
  if(offset(b,a,d)<=tolerance&&(!c||offset(c,a,d)<=tolerance)){add(d);return;}
  if(depth>=17)throw Error('문자 곡선을 지정 공차로 처리할 수 없습니다.');
  const ab=mid(a,b);
  if(c){
   const bc=mid(b,c),cd=mid(c,d),m1=mid(ab,bc),m2=mid(bc,cd),m=mid(m1,m2);
   flatten(a,ab,m1,m,depth+1);flatten(m,m2,cd,d,depth+1);
  }else{
   const bd=mid(b,d),m=mid(ab,bd);flatten(a,ab,null,m,depth+1);flatten(m,bd,null,d,depth+1);
  }
 }
 for(const c of commands){
  if(c.type==='M'){if(contour.length)throw Error('닫히지 않은 글꼴 윤곽입니다.');last=[c.x,c.y];add(last);}
  else if(c.type==='L'){if(!last)throw Error('윤곽 시작점이 없습니다.');last=[c.x,c.y];add(last);}
  else if(c.type==='Q'||c.type==='C'){
   if(!last)throw Error('윤곽 시작점이 없습니다.');
   const hit=[c.x,c.y];flatten(last,[c.x1,c.y1],c.type==='C'?[c.x2,c.y2]:null,hit);last=hit;
  }else if(c.type==='Z'){
   if(contour.length>1&&near(contour[0],contour.at(-1)))contour.pop();
   if(contour.length>=3)outlines.push(contour);else if(contour.length)throw Error('너무 짧은 글꼴 윤곽입니다.');
   contour=[];last=null;
  }else throw Error('지원하지 않는 글꼴 곡선입니다.');
 }
 if(contour.length)throw Error('닫히지 않은 글꼴 윤곽입니다.');
 return outlines;
}

function outlineFontWorker(bytes,labels){
 const workerScript=localFontCode()+'\n'+glyphContours.toString()+`
 onmessage=({data:{bytes,labels}})=>{
  try{
   const font=opentype.parse(bytes);
   if(font.tables.fvar)throw Error('가변 글꼴은 아직 지원하지 않습니다.');
   const cap=font.tables.os2?.sCapHeight||font.charToGlyph('H').getBoundingBox().y2;
   if(!Number.isFinite(cap)||cap<=0||!Number.isFinite(font.unitsPerEm)||font.unitsPerEm<=0)throw Error('글꼴의 대문자 높이를 확인할 수 없습니다.');
   let count=0;
   const result=labels.map(({text,h})=>{
    if([...text].some(ch=>font.charToGlyphIndex(ch)<=0))throw Error('글꼴에 없는 문자가 포함되어 있습니다.');
    const result=glyphContours(font.getPath(text,0,0,h*font.unitsPerEm/cap,{kerning:true}).commands);
    if(!result.length)throw Error('변환할 문자 윤곽이 없습니다.');
    for(const contour of result)count+=contour.length;
    if(count>50000)throw Error('한 번에 변환할 윤곽 한도를 넘었습니다.');
    return result;
   });
   postMessage({result});
  }catch(e){postMessage({error:String(e.message).slice(0,260)});}
 };
 `;
 return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(new Blob([workerScript],{type:'text/javascript'}));let worker,timer;
  const finish=(fn,result)=>{clearTimeout(timer);worker?.terminate();URL.revokeObjectURL(url);fn(result);};
  try{
   worker=new Worker(url);
   timer=setTimeout(()=>finish(reject,Error('글꼴의 처리 시간을 넘었습니다.')),3500);
   worker.onmessage=e=>e.data.error?finish(reject,Error(e.data.error)):finish(resolve,e.data.result);
   worker.onerror=()=>finish(reject,Error('글꼴을 해석하지 못했습니다.'));
   worker.postMessage({bytes,labels},[bytes]);
  }catch(e){finish(reject,e);}
 });
}

function fontFileName(path){return String(path??'').split(/[\\/]/).at(-1).trim().toLowerCase();}

function fontOutlinePrompt(entities){
 const text=entities.filter(e=>e.type==='TEXT');
 if(!text.length||text.length!==entities.length||text.length>64)throw Error('일반 문자(TEXT)만 최대 64개 선택하세요.');
 const fonts=new Set();
 for(const e of text){
  const style=e.textStyle??documentStyles?.activeText??'Standard';
  const row=findDrawingStyle(documentStyles?.text??[],style);
  const original=meta?.lispSymbolTables?.STYLE?.find(s=>s.some(([k,v])=>k===2&&v.toUpperCase()===style.toUpperCase()));
  const field=k=>original?.find(([code])=>code===k)?.[1];
  const font=fontFileName(row?.font);
  if(e.preservedText||e.sourceTextType!=='TEXT'||e.hJust||e.vJust||e.text.length>200||/[\x00-\x1f]/.test(e.text)||
   row?.big||Number(field(41)??1)!==1||Number(field(50)??0)!==0||Number(field(71)??0)!==0||
   !/\.(ttf|otf)$/.test(font))throw Error('기본 정렬의 평면 TEXT와 실제 TTF·OTF 글꼴만 지원합니다. SHX 및 특수 서식은 변경하지 않았습니다.');
  fonts.add(font);
 }
 if(fonts.size!==1)throw Error('같은 글꼴을 쓰는 문자를 한 번에 선택하세요.');
 const font=[...fonts][0],drawing=meta,modelRef=model,styleRef=documentStyles,request=++fontOutlineRequest;
 const dialog=$('lc-textexp'),input=$('lc-textexp-file'),status=$('lc-textexp-result'),apply=$('lc-textexp-apply');
 input.value='';status.textContent='도면과 동일한 '+font+' 파일을 선택하세요. 글꼴은 브라우저 밖으로 전송되지 않습니다.';
 apply.disabled=false;
 $('lc-textexp-close').onclick=()=>dialog.close();
 apply.onclick=async()=>{
  if(apply.disabled)return;
  apply.disabled=true;
  try{
   const file=input.files[0];
   if(!file||fontFileName(file.name)!==font||file.size<32||file.size>12*1024*1024)throw Error('도면 스타일과 이름이 같은 12 MiB 이하 TTF·OTF 파일이 필요합니다.');
   const results=await outlineFontWorker(await file.arrayBuffer(),text.map(({text,h})=>({text,h})));
   if(!dialog.open||request!==fontOutlineRequest)return;
   if(meta!==drawing||model!==modelRef||documentStyles!==styleRef)throw Error('작업 도면이 바뀌었습니다. 명령을 다시 시작하세요.');
   const add=results.flatMap((contours,i)=>{
    const e=text[i],c=Math.cos(e.angle),s=Math.sin(e.angle),{layer,aci,rgb,lineType,lineWeight,entityLineScale,transparency}=e;
    return contours.map(contour=>({type:'LWPOLYLINE',closed:true,vertices:contour.map(([x,y])=>[e.a[0]+c*x+s*y,e.a[1]+s*x-c*y,0]),layer,aci,rgb,lineType,lineWeight,entityLineScale,transparency}));
   });
   applyGeometry({remove:text.map(e=>e.id),add});dialog.close();
   msg('TXTEXP: 문자 '+text.length+'개를 닫힌 폴리라인 '+add.length+'개로 바꿨습니다.');render();
  }catch(e){if(request===fontOutlineRequest)status.textContent=e.message;}
  finally{if(request===fontOutlineRequest)apply.disabled=false;}
 };
 dialog.showModal();
}

function storedData(key){
 try{return JSON.parse(localStorage.getItem(key)??'null');}
 catch{return null;}
}

function profileOptions(){
 return {
  snap,ortho,grid,gridSnap,gridSpacing,pickbox,aperture,tracking,trackingExplicit,modes:snapModes.slice(),
  coordPrecision,showGrips,propertiesOpen,historyHeight:commandHistoryHeight,defaultSaveFormat
 };
}

function readProfileOptions(data){
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('LispCraft CAD 설정 데이터 형식이 잘못됐습니다.');
 for(const [key,set] of Object.entries({
  snap:v=>snap=v,ortho:v=>ortho=v,grid:v=>grid=v,gridSnap:v=>gridSnap=v,
  showGrips:v=>showGrips=v,propertiesOpen:v=>propertiesOpen=v
 }))if(typeof data[key]==='boolean')set(data[key]);
 if(data.trackingExplicit===true||data.tracking===true){tracking=data.tracking===true;trackingExplicit=true;}
 if(Number.isFinite(data.gridSpacing)&&data.gridSpacing>0&&data.gridSpacing<=1000000)gridSpacing=data.gridSpacing;
 if(Number.isInteger(data.pickbox)&&data.pickbox>=0&&data.pickbox<=50)pickbox=data.pickbox;
 if(Number.isInteger(data.aperture)&&data.aperture>=1&&data.aperture<=50)aperture=data.aperture;
 if(Number.isInteger(data.coordPrecision)&&data.coordPrecision>=0&&data.coordPrecision<=6)coordPrecision=data.coordPrecision;
 if(Number.isFinite(data.historyHeight)&&data.historyHeight>=18&&data.historyHeight<=1000)commandHistoryHeight=data.historyHeight;
 if(data.defaultSaveFormat==="dxf"||data.defaultSaveFormat==="dwg")defaultSaveFormat=data.defaultSaveFormat;
 if(Array.isArray(data.modes))snapModes=[...new Set(data.modes.filter(m=>Object.hasOwn(SNAP_BITS,m)))];
}

function persistProfile(){
 try{localStorage.setItem(draftKey,JSON.stringify(profileOptions()));return true;}catch{return false;}
}

function openProfile(){
 $('profile-result').textContent='';
 $('profile-save-format').value=defaultSaveFormat;
 $('profile-dialog').showModal();
}

function profileFeedback(message){$('profile-result').textContent=lcUi(message);}
