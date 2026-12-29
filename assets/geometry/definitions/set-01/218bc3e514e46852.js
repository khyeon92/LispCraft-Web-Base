"use strict";

function readEnvelope(input,{selectPreservedText=false,allowUnitPreview=false,allowInchEdit=false}={}){
 const bytes=typeof input==='string'?new TextEncoder().encode(input):new Uint8Array(input);
 if(bytes.length>drawingInterchangeMax)throw Error('DXF 데이터가 처리 한도인 64 MiB를 초과합니다. 도면을 나눠서 열어 주세요.');
 const latin=input=>Array.from({length:Math.ceil(input.length/8192)},(_,i)=>String.fromCharCode(...input.subarray(i*8192,(i+1)*8192))).join('');
 const header=latin(bytes.subarray(0,256*1024));
 if(/^(?:AC\d{4}|AC1\.\d|MC0\.0)/.test(header))throw Error('DWG 파일입니다. 확장자가 .dwg인 원본을 선택하세요.');
 if(header.startsWith('AutoCAD Binary DXF'))throw Error('바이너리 DXF는 지원하지 않습니다.');
 let tryUTF;try{tryUTF=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes)}catch{}
 const metadata=header.includes('$ACADVER')&&header.includes('$DWGCODEPAGE')?header:tryUTF??latin(bytes);
 const codepage=metadata.match(/\$DWGCODEPAGE\r?\n\s*3\r?\n([^\r\n]+)/)?.[1]?.trim();
 const asciiVer=metadata.match(/\$ACADVER\r?\n\s*1\r?\n\s*(AC\d+)/)?.[1];
 const modern=Number(asciiVer?.slice(2))>=1021,bom=bytes[0]===239&&bytes[1]===187&&bytes[2]===191;
 const legacy=!modern&&!bom&&Boolean(codepage&&codepage!=='UTF-8');
 if(!legacy&&tryUTF==null)throw Error('DXF 문자 인코딩을 확인할 수 없습니다.');
 const raw=legacy?latin(bytes):tryUTF;
 const decode=s=>legacy?new TextDecoder(/^(?:ANSI_949|KOREAN)$/i.test(codepage)?'euc-kr':'windows-1252').decode(Uint8Array.from(s,c=>c.charCodeAt(0))):s;
 const visible=s=>decEsc(decode(s));
 const p=parsedDrawingGroups(raw);
 const flag=(k)=>p.findIndex(([a,b])=>a===9&&b.trim()===k), headerAt=p.findIndex(([a,b],i)=>a===0&&b.trim()==='SECTION'&&p[i+1]?.[0]===2&&p[i+1]?.[1].trim()==='HEADER');
 const headerEnd=p.findIndex(([a,b],i)=>i>headerAt&&a===0&&b.trim()==='ENDSEC');
 const u=headerAt<0||headerEnd<0?-1:p.findIndex(([a,b],i)=>i>headerAt&&i<headerEnd&&a===9&&b.trim()==='$INSUNITS');
 const unit=u<0?0:p[u+1]?.[0]===70?Number(p[u+1][1]):NaN;
 const editableInch=allowInchEdit&&unit===1;
 const viewUnit=allowUnitPreview&&!editableInch?({1:'인치',2:'피트',5:'센티미터',6:'미터'})[unit]??null:null;
 if(![0,4].includes(unit)&&!viewUnit&&!editableInch)throw Error('mm DXF만 지원합니다. INSUNITS='+unit);
 const scaleAt=flag('$LTSCALE'),rawScale=scaleAt<0?1:Number(p[scaleAt+1]?.[1]);
 const lineTypeScale=Number.isFinite(rawScale)&&rawScale>0?rawScale:1;
 const ix=p.findIndex(([k,v],i)=>k===0&&v.trim()==='SECTION'&&p[i+1]?.[0]===2&&p[i+1]?.[1]?.trim()==='ENTITIES');
 if(ix<0)throw Error('ENTITIES 섹션이 없습니다.');
 const entries=[],data=[],overlay=[],opaque=new Set(),warn=new Set();
 const addEditable=e=>{
  if(data.length===importedEntityMax)throw Error('편집 가능한 객체 30,000개 한도를 초과했습니다. 도면을 나눠서 열어 주세요.');
  data.push(e);
 };
 let i=ix+2,id=1,firstOwner,attributeParent=null;
 const model=r=>!r.some(([k,v])=>k===67&&Number(v)!==0||k===410&&v.trim().toUpperCase()!=='MODEL');
 const field=(r,k)=>r.find(a=>a[0]===k)?.[1]; const value=(r,k,def=0)=>Number(field(r,k)??def);
 const usePoint=(r,a)=>[value(r,a,NaN),value(r,a+10,NaN),value(r,a+20,0)];
 const onXY=r=>value(r,210)===0&&value(r,220)===0&&value(r,230,1)===1;
 while(i<p.length&&!(p[i][0]===0&&p[i][1].trim()==='ENDSEC')){
  if(p[i][0]!==0)throw Error('잘못된 DXF 객체');
  const start=i++,type=p[start][1].trim();while(i<p.length&&p[i][0]!==0)i++;
  if(entries.length===importedRecordMax)throw Error('모델 및 배치 객체 레코드 90,000개 한도를 초과했습니다. 도면을 나눠서 열어 주세요.');
  const r=p.slice(start,i),entry={r};entries.push(entry);
  if(type==='INSERT'){
   attributeParent=null;
   const handle=field(r,5)?.trim().toUpperCase(),owner=field(r,330)?.trim().toUpperCase();
   if(handle&&owner&&value(r,66)===1&&model(r)){
    let from=i;
    while(p[from]?.[0]===0&&p[from][1].trim()==='ATTRIB'){
     from++;while(from<p.length&&p[from][0]!==0)from++;
    }
    if(from>i&&p[from]?.[1].trim()==='SEQEND'){
     let j=from+1;while(j<p.length&&p[j][0]!==0)j++;
     if(field(p.slice(from,j),330)?.trim().toUpperCase()===handle)attributeParent={handle,owner};
    }
   }
  }else if(type!=='ATTRIB')attributeParent=null;
  if(!model(r)){warn.add('배치 공간 '+type);continue;}
  if(type==='MULTILEADER'){
   const a=r.findIndex(([c,v])=>c===300&&v.trim()==='CONTEXT_DATA{');
   const b=a<0?-1:r.findIndex(([c,v],k)=>k>a&&c===301&&v.trim()==='}');
   const ctx=a>=0&&b>a?r.slice(a+1,b):[];
   const leader=ctx.findIndex(([c,v])=>c===302&&v.trim()==='LEADER{');
   const text=leader<0?[]:ctx.slice(0,leader).filter(([c])=>c===304);
   const lines=ctx.map(([c,v],k)=>c===304&&v.trim()==='LEADER_LINE{'?k:-1).filter(k=>k>=0);
   if(text.length===1&&lines.length===1){
    const pos=ctx.slice(lines[0]+1,lines[0]+4);
    if(pos.length===3&&pos.every(([c,v],k)=>c===10+10*k&&v.trim()&&Number.isFinite(Number(v)))){
     const at=pos.map(([,v])=>Number(v)), str=visible(text[0][1]);
     if(Math.abs(at[2])<1e-8&&str.trim()&&str.length<=4000)entry.afLeaderNote={at,str,layer:visible(field(r,8)??'0')};
    }
   }
  }
  if(type!=='VERTEX'&&type!=='SEQEND'&&!firstOwner){
   const marker=r.findIndex(([k])=>k===100),lead=marker<0?r:r.slice(0,marker);
   let depth=0;for(const [k,v] of lead){if(k===102){if(v.trim().startsWith('{'))depth++;else if(v.trim()==='}')depth=Math.max(0,depth-1)}
    if(k===330&&depth===0){firstOwner=v.trim();break}}
  }
  const poly=type==='LWPOLYLINE'?readPolyline(r):null;
  const fullEllipse=type==='ELLIPSE'&&Math.abs(value(r,42,tau)-value(r,41)-tau)<1e-8;
  const hatch=type==='HATCH'?hatchLoops(r):null;
  const dim=['DIMENSION','ARC_DIMENSION'].includes(type)?readDimensionRecord(r,visible):null;
  const textValue=()=>decode(r.filter(([k])=>k===1||k===3).map(v=>v[1]).join(''));
  if(type==='ATTRIB'&&attributeParent&&selectPreservedText&&onXY(r)&&!(value(r,70)&3)&&
    [attributeParent.handle,attributeParent.owner].includes(field(r,330)?.trim().toUpperCase())&&
    r.filter(([c])=>c===1).length===1&&
    !r.some(([c,v])=>c===100&&/AcDbMText|AcDbXrecord/i.test(v))){
   const tag=visible(field(r,2)??'').trim(),rawText=textValue(),text=decEsc(rawText),hJust=value(r,72),vJust=value(r,74);
   const a=usePoint(r,(hJust||vJust)&&field(r,11)!=null?11:10),h=value(r,40,NaN);
   if(tag&&text.trim()&&text.length<=249&&/^[^%\\\r\n]+$/.test(rawText)&&Math.abs(a[2])<1e-8&&[0,1,2].includes(hJust)&&[0,1,2,3].includes(vJust)){
    const e={id,nativeTextSource:id++,type:'TEXT',sourceTextType:'ATTRIB',blockAttributeTag:tag,preservedText:true,textContentOnly:true,
      a,h,text,hJust,vJust,angle:value(r,50)*Math.PI/180,layer:visible(field(r,8)?.trim()||'0'),
      ...(field(r,7)?{textStyle:visible(field(r,7))}:{}),...styleFromPairs(r,visible)};
    let valid=true;try{validate(e)}catch{valid=false;}
    if(valid){addEditable(e);entry.original=e;opaque.add('INSERT');continue;}
   }
  }
  const text=type==='MTEXT'&&value(r,71)===1&&value(r,72,1)===1&&r.every(([k])=>plainTextCodes.has(k))?textValue():null;
  let plain=text&&/^(?:\\(?:[P\\{}]|U\+[\da-f]{4})|[^\\{}])+$/i.test(text)?
   {a:usePoint(r,10),h:value(r,40,NaN),angle:value(r,50)*Math.PI/180,text:decodeParagraphs(text),mtext:true,...(field(r,7)?{textStyle:visible(field(r,7))}:{})}:null;
  if(type==='TEXT'&&r.every(([k])=>singleTextCodes.has(k))&&value(r,41,1)===1&&value(r,51)===0&&value(r,71)===0){
   const hJust=value(r,72),vJust=value(r,73),src=textValue();
   if([0,1,2].includes(hJust)&&[0,1,2,3].includes(vJust)&&src)
    plain={a:usePoint(r,hJust||vJust?11:10),h:value(r,40,NaN),angle:value(r,50)*Math.PI/180,text:decEsc(src),sourceTextType:'TEXT',hJust,vJust,...(field(r,7)?{textStyle:visible(field(r,7))}:{})};
  }
  if((EDITABLE.has(type)||dim||plain)&&(type!=='HATCH'||hatch)&&(type!=='ELLIPSE'||fullEllipse)&&onXY(r)&&value(r,39)===0&&(type!=='LWPOLYLINE'||poly)){
   const e={id:id++,type:plain?'TEXT':type,layer:visible(field(r,8)?.trim()||'0'),...(plain??dim??poly??(hatch?{loops:hatch.loops}:type==='SOLID'?{vertices:solidCorners(r)}:{a:usePoint(r,10)})),...styleFromPairs(r,visible)};
   if(type==='LINE')e.b=usePoint(r,11);
   else if(fullEllipse){const d=usePoint(r,11);e.b=e.a.map((v,i)=>v+d[i]);e.ratio=value(r,40,NaN);}
   else if(constructionLine(e)){const d=usePoint(r,11);e.b=e.a.map((v,i)=>v+d[i]);}
   else if(!plain&&!dim&&!poly&&!fillShape(e)&&type!=='POINT'){e.r=value(r,40,NaN);if(type==='ARC'){e.start=ang(value(r,50,NaN)*Math.PI/180);e.end=ang(value(r,51,NaN)*Math.PI/180);}}
   let valid=true;try{validate(e)}catch{valid=false;warn.add(type);opaque.add(type)}
   if(valid){addEditable(e);entry.original=e;if(type==='CIRCLE')opaque.add('CIRCLE');}
  }else{
   warn.add(type);if(!ANNOTATION.has(type))opaque.add(type);
   if(['TEXT','MTEXT'].includes(type)&&onXY(r)){
    const anchor=type==='TEXT'&&(value(r,72)||value(r,73))&&field(r,11)!=null?11:10;
    const a=usePoint(r,anchor),h=value(r,40,2.5),str=type==='MTEXT'?visiblePreservedMtext(textValue()):decEsc(textValue());
    const direction=usePoint(r,11);
    // In a simple MTEXT record, a complete planar direction vector after a rotation overrides it.
    // Do not interpret group 50 as column data here; column records keep the legacy handling.
    const lastRotation=r.findLastIndex(([k])=>k===50), vx=r.findIndex(([k])=>k===11),
      vy=r.findIndex(([k])=>k===21), vz=r.findIndex(([k])=>k===31);
    const laterVector=type==='MTEXT'&&lastRotation>=0&&vx>lastRotation&&vy>lastRotation&&vz>lastRotation&&
      r.filter(([k])=>[11,21,31,50].includes(k)).length===4&&!r.some(([k])=>[75,76,78,79].includes(k))&&
      direction.every(Number.isFinite)&&direction[2]===0&&Math.hypot(direction[0],direction[1])>1e-12;
    const angle=lastRotation>=0&&!laterVector?value(r,50)*Math.PI/180:
      type==='MTEXT'&&direction.slice(0,2).every(Number.isFinite)?Math.atan2(direction[1],direction[0]):0;
    if(a.every(Number.isFinite)&&Number.isFinite(h)&&h>0){
     if(selectPreservedText&&Math.abs(a[2])<1e-8&&str.length>0&&str.length<=4000){
      const rawText=textValue(),literal=type==='TEXT'?/^[^%\\\r\n]*$/.test(rawText):
       /^(?:\\(?:P|[\\{}]|U\+[\da-f]{4})|[^\\{}%])+$/i.test(rawText);
      const e={id,nativeTextSource:id++,type:'TEXT',sourceTextType:type,preservedText:true,...(literal?{textContentOnly:true}:{rawText:decEsc(rawText)}),
       layer:visible(field(r,8)?.trim()||'0'),a,h,text:str,...(field(r,7)?{textStyle:visible(field(r,7))}:{}),
       ...(type==='TEXT'?{hJust:value(r,72),vJust:value(r,73)}:{}),
       angle:Number.isFinite(angle)?angle:0,mtext:type==='MTEXT',
       ...(type==='MTEXT'&&value(r,71)>=1&&value(r,71)<=9?{mtextAttachment:value(r,71)}:{}),...styleFromPairs(r,visible)};
      addEditable(e);entry.original=e;
     }else overlay.push({type:'text',a,h,str,sourceTextType:type,textStyle:visible(field(r,7)??'Standard'),angle:Number.isFinite(angle)?angle:0});
    }
   }
  }
 }
 if(i===p.length)throw Error('ENTITIES 섹션이 닫히지 않았습니다.');
 if(p.some(([k,v])=>k===0&&v.trim()==='DIMASSOC'))opaque.add('연관 치수');
 // Some CAD drawing types can be preserved but are not safe to infer as LINE/ARC boundaries.
 const layoutName=p.findIndex(([k,v],j)=>k===0&&v.trim()==='BLOCK_RECORD'&&p.slice(j+1,j+18).some(([a,b])=>a===2&&b.trim().toUpperCase()==='*MODEL_SPACE'));
 let modelRecord=null;if(layoutName>=0){const rec=[];for(let j=layoutName+1;j<p.length&&p[j][0]!==0;j++)rec.push(p[j]);modelRecord=field(rec,5)?.trim()}
 const owner=modelRecord||firstOwner,version=Number(asciiVer?.slice(2))||0;
 const layers=Object.create(null),layerNames=Object.create(null),ltPatterns=Object.create(null);
 for(let j=0;j<ix;j++)if(p[j][0]===0&&['LAYER','LTYPE'].includes(p[j][1].trim())){
  const r=[];for(let k=j+1;k<ix&&p[k][0]!==0;k++)r.push(p[k]);
  const rawName=field(r,2)?.trim(),name=visible(rawName),n=name.toUpperCase();if(!n)continue;
  if(p[j][1].trim()==='LAYER'){layers[n]={...styleFromPairs(r,visible),layerFlags:Number(field(r,70)??0),layerOn:Number(field(r,62)??7)>=0,layerPlot:Number(field(r,290)??1)!==0};layerNames[n]={name,raw:rawName};}
  else ltPatterns[n]=r.filter(x=>x[0]===49).map(x=>Number(x[1])).filter(Number.isFinite);
 }
 const lispSymbolTables=readLispSymbolTables(p,ix,visible),blockNames=[];
 for(let j=0;j<ix;j++){
  if(p[j][0]!==0||p[j][1].trim()!=='BLOCK_RECORD')continue;
  for(let k=j+1;k<ix&&p[k][0]!==0;k++)if(p[k][0]===2){blockNames.push(visible(p[k][1].trim()));break;}
 }
 for(const {r,original} of entries){
  if(!original)continue;
  for(const [[,app],...values] of dxfXdataGroups(r)){
   if(values.every(([code,value])=>code===1000||code===1040&&String(value).trim()&&Number.isFinite(Number(value)))){
    if(values.length)(original.xdata??=[]).push([app.trim(),values.map(([code,value])=>code===1040?Number(value):visible(value))]);
   }else (original.unhandledXdata??=[]).push(app.trim().toUpperCase());
  }
 }
 const dimAt=flag('$DIMSTYLE'),dimStyle=dimAt>=0&&p[dimAt+1]?.[0]===2?visible(p[dimAt+1][1].trim()):null;
 const txtAt=flag('$TEXTSTYLE'),textStyle=txtAt>=0&&p[txtAt+1]?.[0]===7?visible(p[txtAt+1][1].trim()):null;
 const originalIDs=new Set(data.map(x=>x.id)),protectedIDs=new Set(),
 refs=new Map();
 for(const [k,v] of p)if(k>=330&&k<=369||k>=390&&k<=399||[480,481,1005].includes(k)){let h=v.trim().toUpperCase();refs.set(h,(refs.get(h)??0)+1);}
 for(const entry of entries)if(entry.original){
  const h=field(entry.r,5)?.trim().toUpperCase();
  const direct=entry.r.some(([k,v])=>k===102&&v.trim().startsWith('{')&&v.trim()!=='{DRAFTOPS_DIM');
  if(!h||refs.has(h)||direct)protectedIDs.add(entry.original.id);
 }
 for(const type of ['TEXT','MTEXT'])if(entries.some(entry=>entry.original?.sourceTextType===type)&&
   entries.filter(entry=>entry.r[0][1].trim()===type&&model(entry.r)).every(entry=>entry.original))warn.delete(type);
 const blockPreview=importedBlockPreview(p,entries,visible,Boolean(viewUnit));
 const head=p.slice(0,ix+2),dimRefs=viewUnit?new Map():dimRefCandidates(head,entries,visible,model);
 // A reference label must also be fully rendered by the existing BLK reader.
 const rendered=new Set(blockPreview.previews.filter(g=>g.type==='DIMENSION'&&g.complete&&g.parts.filter(p=>p.kind==='text').length===1).map(g=>g.handle));
 for(const key of dimRefs.keys())if(!rendered.has(key))dimRefs.delete(key);
 return {data:viewUnit?[]:data,overlay:viewUnit?[]:overlay,viewUnit,declaredUnit:unit,inchEvidence:editableInch?inchDimensionEvidence(entries,model):null,insUnitsIndex:u+1,blockPreview,lineTypeScale,layers,layerNames,ltPatterns,lispSymbolTables,blockNames,dimStyle,textStyle,originalIDs,protectedIDs,opaque:[...opaque],warn:[...warn],p,entries,head,dimRefs,tail:p.slice(i),owner,version,legacy,bom};
}
