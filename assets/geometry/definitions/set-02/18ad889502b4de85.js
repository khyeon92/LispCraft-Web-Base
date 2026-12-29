"use strict";

function saveEnvelope(env,data,lineTypeScale=env.lineTypeScale,styles=null,referenceNotes=new Map()){
 if(env.version<1021&&drawingNeedsFixedExt(data,styles))throw Error('고정 길이 보조선 설정은 2007 DXF 이상이 필요합니다. 원본을 변경하지 않았습니다.');
 const refValues=new Map(),refLabels=new Map();
 for(const [handle,added] of referenceNotes){
  const opt=env.dimRefs?.get(handle);
  if(!opt||typeof added!=='boolean')throw Error('원본 치수 주석을 안전하게 저장할 수 없습니다.');
  if(added!==opt.hasNote){
   refValues.set(opt.value,[1,added?'<> REF':'<>',opt.value[2]]);
   refLabels.set(opt.label,[1,opt.prefix+opt.text+(added?' REF':''),opt.label[2]]);
  }
 }
 const model=new Map(data.map(e=>[e.id,e])), originals=new Set(),out=[], groups=v=>v.map(([k,val,raw])=>[raw??String(k),String(val)]);
 let used=new Set();for(const [k,v] of env.p)if([5,105].includes(k)&&/^[0-9a-f]{1,14}$/i.test(v.trim()))used.add(BigInt('0x'+v.trim()));
 let seed=Array.from(used).reduce((a,b)=>a>b?a:b,255n)+1n,next=()=>{while(used.has(seed))seed++;const s=seed++;used.add(s);return s.toString(16).toUpperCase()};
 const previousStyles=styles&&data.some(e=>e.type==='DIMENSION')?importedDrawingStyles(env):null;
 const occupied=env.p.filter(([k])=>k===2).map(([,v])=>v.trim().toUpperCase());
 const archives=archiveBlocks(data,next,occupied);
 const pictures=createDimensionBlocks(next,occupied.concat(archives.map(b=>b.name)));
 function preserve(entry){
   if(!entry.original)return refValues.size?entry.r.map(row=>refValues.get(row)??row):entry.r;
   const o=entry.original,e=model.get(o.id);originals.add(o.id);
   if(!e){if(o.blockAttributeTag)throw Error('블록 속성을 삭제할 수 없습니다.');if(env.protectedIDs.has(o.id))throw Error('다른 객체에서 참조 중인 원본 객체는 삭제할 수 없습니다.');return [];}
   if(o.type!==e.type)throw Error('원본 객체 유형을 변경할 수 없습니다.');
   if(JSON.stringify(o)===JSON.stringify(e)&&!(e.type==='DIMENSION'&&styles&&!env.protectedIDs.has(o.id)&&
    JSON.stringify(dimensionParts(e,previousStyles))!==JSON.stringify(dimensionParts(e,styles))))return entry.r;
   if(o.preservedText){
    if(!nativeTextChange(o,e)||env.protectedIDs.has(o.id))throw Error('이 문자의 배치와 서식은 원본에서 유지됩니다.');
    return nativeTextRecord(entry,e,env.version<1021);
   }
   if(env.protectedIDs.has(o.id))throw Error('다른 객체에서 참조 중인 원본 객체는 변경할 수 없습니다.');
   validate(e);
   if(e.type==='DIMENSION'){
    const originalHandle=entry.r.find(([k])=>k===5)?.[1].trim();
    return dimensionPairs(e,originalHandle,env.owner,layerRecordName(e.layer),pictures.add(e),env.version<1021,styles);
   }
   if(e.rgb!=null&&e.rgb!==o.rgb&&env.version<1018)throw Error('RGB 색은 DXF R2004 이상에서 저장할 수 있습니다.');
   if(e.type==='TEXT'){
    if(textTranslateOnly(o,e))return nativeTextRecord(entry,e,env.version<1021);
    const originalHandle=entry.r.find(([k])=>k===5)?.[1].trim();
    return dxfEntityPairs(e,originalHandle,env.owner,layerRecordName(e.layer),env.version<1021);
   }
   const fields=new Map();
   let source=entry.r;
   if(o.layer!==e.layer)fields.set(8,layerRecordName(e.layer));
   if(e.type==='LINE')for(const [k,v] of [[11,e.b[0]],[21,e.b[1]],[31,e.b[2]]])fields.set(k,v);
   else if(e.type==='ELLIPSE'){
    fields.set(11,e.b[0]-e.a[0]);fields.set(21,e.b[1]-e.a[1]);fields.set(31,e.b[2]-e.a[2]);fields.set(40,e.ratio);
   }
   else if(constructionLine(e)){
    const dx=e.b[0]-e.a[0],dy=e.b[1]-e.a[1],len=Math.hypot(dx,dy);
    fields.set(11,dx/len);fields.set(21,dy/len);fields.set(31,0);
   }
   else if(e.type==='SOLID')for(const [k,v] of solidPairs(e.vertices))fields.set(k,v);
   else if(e.type==='HATCH'){
    if(JSON.stringify(e.loops)!==JSON.stringify(o.loops)){
     const {start,end}=hatchLoops(source);
     source=[...source.slice(0,start),...hatchBoundaryPairs(e.loops),...source.slice(end)];
    }
   }
   else if(e.type!=='LWPOLYLINE'&&e.type!=='POINT'){
    fields.set(40,e.r);
    if(e.type==='ARC'){
     if(e.start!==o.start)fields.set(50,ang(e.start)*180/Math.PI);
     if(e.end!==o.end)fields.set(51,ang(e.end)*180/Math.PI);
    }
   }
   if(e.type==='LWPOLYLINE'){
    if(e.vertices.length!==o.vertices.length)throw Error('원본 폴리라인의 꼭짓점 개수는 변경할 수 없습니다.');
    if(e.closed!==o.closed){
     const flags=entry.r.find(([k])=>k===70);
     if(!flags)throw Error('원본 폴리라인에 닫힘 상태 그룹이 없습니다.');
     fields.set(70,(Number(flags[1])&~1)|(e.closed?1:0));
    }
   }else if(!fillShape(e))for(const [k,v] of [[10,e.a[0]],[20,e.a[1]],[30,e.a[2]]])fields.set(k,v);
   let vertex=-1;
   let lines=source.map(([k,v,raw])=>{
    if(e.type==='LWPOLYLINE'){
     if(k===10)vertex++;
     if(k===10||k===20)return [k,e.vertices[vertex][k===10?0:1],raw];
     if(k===42&&vertex>=0)return [k,e.bulges?.[vertex]??0,raw];
    }
    const replacement=fields.get(k);
    return [k,fields.has(k)&&(k===8?v!==replacement:Number(v)!==replacement)?replacement:v,raw];
   });
   if(e.type==='LWPOLYLINE'&&e.bulges?.some((b,i)=>b!==0&&b!==(o.bulges?.[i]??0))){
    // A source DXF can omit group 42 when the segment is straight.
    const packets=[];
    for(let i=0;i<lines.length;i++){
     const k=lines[i][0];
     if(k===10)packets.push({last:i,hasBulge:false});
     else if(packets.length&&[20,40,41,42,91].includes(k)){
      const packet=packets.at(-1);packet.last=i;if(k===42)packet.hasBulge=true;
     }
    }
    for(let i=packets.length-1;i>=0;i--)
     if(!packets[i].hasBulge&&e.bulges[i])lines.splice(packets[i].last+1,0,[42,e.bulges[i]]);
   }
   const codes=new Set();
   if(styleColorValue(e)!==styleColorValue(o))for(const code of [62,420,430])codes.add(code);
   if(styleType(e)!==styleType(o))codes.add(6);
   if(e.entityLineScale!==o.entityLineScale)codes.add(48);
   if(e.lineWeight!==o.lineWeight)codes.add(370);
   if(e.transparency!==o.transparency)codes.add(440);
   if(codes.size){
    const setters=stylePairs(e).filter(([code])=>codes.has(code));
    const a=lines.findIndex(([k,v])=>k===100&&v.trim()==='AcDbEntity');
    const b=a<0?lines.length:lines.findIndex(([k],i)=>k===100&&i>a);
    let head=lines.slice(0,b<0?lines.length:b).filter(([k])=>!codes.has(k));
    lines=[...head,...setters,...(b<0?[]:lines.slice(b))];
   }
   return lines;
 }
 let head=refLabels.size?env.head.map(row=>refLabels.get(row)??row):env.head.slice();
 if(env.declaredUnit===1&&env.workingUnit===4){
  const at=env.insUnitsIndex;
  if(head[at]?.[0]!==70||Number(head[at][1])!==1)throw Error('DXF 단위 헤더를 안전하게 변경할 수 없습니다.');
  head[at]=[70,'4',head[at][2]];
 }
 const editedLayers=styles?.layers??{}, layerSpellings=new Map();
 const layerEdited=Object.entries(editedLayers).length>0;
 if(layerEdited){
  const i=head.findIndex(([c,v],j)=>c===0&&v.trim()==='TABLE'&&head[j+1]?.[0]===2&&head[j+1][1].trim()==='LAYER');
  let end=head.findIndex(([c,v],j)=>j>i&&c===0&&v.trim()==='ENDTAB');
  const first=head.findIndex(([c,v],j)=>j>i&&j<end&&c===0&&v.trim()==='LAYER');
  const lOwner=head.slice(i+2,first).find(([c])=>c===5)?.[1]?.trim();
  if(i<0||first<0||end<0||!lOwner)throw Error('Missing editable DXF layer table');
  for(const [name,{aci,lineType,layerFlags,layerOn}] of Object.entries(editedLayers)){
   const original=env.layerNames[name.toUpperCase()];
   if(original){
    let at=first;
    while(at<end){
     let finish=at+1;while(finish<end&&head[finish][0]!==0)finish++;
     const actual=head.slice(at,finish).find(([c])=>c===2)?.[1]?.trim();
     if(actual===original.raw){
      const c=head.findIndex(([k],j)=>j>at&&j<finish&&k===62);
      if(c<0)throw Error('Missing color on layer record');
      head[c]=[62,aci*(layerOn==null?Math.sign(Number(head[c][1])||1):layerOn?1:-1),head[c][2]];
      if(layerFlags!=null){const k=head.findIndex(([code],j)=>j>at&&j<finish&&code===70);if(k<0)throw Error('Missing flags on layer record');head[k]=[70,layerFlags,head[k][2]];}
      break;
     }
     at=finish;
    }
    if(at>=end)throw Error('Imported layer record not found');
   }else{
    const count=head.findIndex(([c],j)=>j>i&&j<first&&c===70);
    if(count>=0)head[count]=[70,head.slice(first,end).filter(([c,v])=>c===0&&v.trim()==='LAYER').length+1,head[count][2]];
    const row=[[0,'LAYER'],[5,next()],[330,lOwner],[100,'AcDbSymbolTableRecord'],[100,'AcDbLayerTableRecord'],[2,name],[70,layerFlags??0],[62,aci*(layerOn===false?-1:1)],[6,lineType]];
    head.splice(end,0,...row);end+=row.length;
    layerSpellings.set(name.toUpperCase(),name);
   }
  }
 }
 const r=env.entries.flatMap(entry=>{
  const record=preserve(entry),e=entry.original&&model.get(entry.original.id);
  return e&&(e.xdata||entry.original.xdata||entry.original.unhandledXdata)?patchDxfXdata(record,entry,e,env.version<1021):record;
 });
 function layerRecordName(name){
  const layer=env.layerNames[name.toUpperCase()];
  if(layer)return layer.raw;
  if(layerSpellings.has(name.toUpperCase()))return layerSpellings.get(name.toUpperCase());
  if(name==='0')return name;
  throw Error('불러온 DXF에서는 기존 레이어만 사용할 수 있습니다.');
 }
 function append(e){
  if(e.rgb!=null&&env.version<1018)throw Error('RGB 색은 DXF R2004 이상에서 저장할 수 있습니다.');
  if(env.version<1015||!env.owner||!/^\w{1,16}$/.test(env.owner))throw Error('이 DXF는 새 객체를 안전하게 추가할 수 없습니다. DXF R2000 이상 사본을 사용하세요.');
  if(e.type==='DIMENSION')return dimensionPairs(e,next(),env.owner,layerRecordName(e.layer),pictures.add(e),env.version<1021,styles);
  return dxfEntityPairs(e,next(),env.owner,layerRecordName(e.layer),env.version<1021);
 }
 const nativeSources=new Map(env.entries.filter(entry=>entry.original?.preservedText).map(entry=>[entry.original.id,entry]));
 const added=data.filter(e=>!originals.has(e.id)).flatMap(e=>{
  if(!e.preservedText)return [...append(e),...xdataPairs(e,env.version<1021)];
  const entry=nativeSources.get(e.nativeTextSource);
  if(!entry||env.protectedIDs.has(e.nativeTextSource)||!nativeTextChange(entry.original,e))
   throw Error('이 문자는 참조를 보존하면서 복제할 수 없습니다.');
  return patchDxfXdata(nativeTextRecord(entry,e,env.version<1021,next()),entry,e,env.version<1021);
 });
 const styleEdited=patchImportedDrawingStyles(head,env,styles,next);
 const appids=styles?.appids??[];
 addImportedAppIds(head,appids,next);
 if(lineTypeScale!==env.lineTypeScale){
  const scale=head.findIndex(([k,v])=>k===9&&v.trim()==='$LTSCALE');
  if(scale>=0)head[scale+1]=[40,lineTypeScale,head[scale+1][2]];
  else{
   const header=head.findIndex(([k,v],i)=>k===0&&v.trim()==='SECTION'&&head[i+1]?.[1].trim()==='HEADER');
   const end=head.findIndex(([k,v],i)=>i>header&&k===0&&v.trim()==='ENDSEC');
   if(header<0||end<0)throw Error('DXF 헤더에 선종류 축척을 저장할 수 없습니다.');
   head.splice(end,0,[9,'$LTSCALE'],[40,lineTypeScale]);
  }
 }
 const missing=[...new Set(data.map(e=>styleType(e).toUpperCase()))].filter(n=>Object.hasOwn(LINETYPES,n)&&!Object.hasOwn(env.ltPatterns,n));
 if(missing.length){
  if(env.version<1015)throw Error('선 종류를 추가하려면 DXF R2000 이상가 필요합니다.');
  const idx=head.findIndex(([k,v],i)=>k===0&&v.trim()==='TABLE'&&head[i+1]?.[0]===2&&head[i+1][1].trim()==='LTYPE');
  if(idx>=0){
   const end=head.findIndex(([k,v],i)=>i>idx&&k===0&&v.trim()==='ENDTAB');
   if(end<0)throw Error('LTYPE 테이블이 닫히지 않았습니다.');
   const firstRecord=head.findIndex(([k,v],i)=>i>idx&&i<end&&k===0&&v.trim()==='LTYPE');
   const a=head.slice(idx+2,firstRecord<0?end:firstRecord),owner=a.find(x=>x[0]===5)?.[1]?.trim();
   if(!owner)throw Error('LTYPE 소유자 정보가 없습니다.');
   const count=a.find(x=>x[0]===70);
   if(count){const j=head.indexOf(count);head[j]=[70,head.slice(idx+2,end).filter(([k,v])=>k===0&&v.trim()==='LTYPE').length+missing.length,count[2]];}
   head.splice(end,0,...missing.flatMap(n=>lineTypeRecord(n,next(),owner)));
  }else{
   const end=head.findIndex(([k,v],i)=>k===0&&v.trim()==='ENDSEC'&&i>1&&head.slice(0,i).findLastIndex(([a,b],j)=>a===0&&b.trim()==='SECTION'&&head[j+1]?.[1]?.trim()==='TABLES')>head.slice(0,i).findLastIndex(([a,b])=>a===0&&b.trim()==='ENDSEC'));
   const owner=next(),table=[[0,'TABLE'],[2,'LTYPE'],[5,owner],[330,'0'],[100,'AcDbSymbolTable'],[70,missing.length],...missing.flatMap(n=>lineTypeRecord(n,next(),owner)),[0,'ENDTAB']];
   if(end>=0)head.splice(end,0,...table);else head.splice(head.length-2,0,[0,'SECTION'],[2,'TABLES'],...table,[0,'ENDSEC']);
  }
 }
 if(pictures.blocks.length||archives.length){
  const table=head.findIndex(([k,v],i)=>k===0&&v.trim()==='TABLE'&&head[i+1]?.[0]===2&&head[i+1][1].trim()==='BLOCK_RECORD');
  const tableEnd=head.findIndex(([k,v],i)=>i>table&&k===0&&v.trim()==='ENDTAB');
  const blockSection=head.findIndex(([k,v],i)=>k===0&&v.trim()==='SECTION'&&head[i+1]?.[0]===2&&head[i+1][1].trim()==='BLOCKS');
  const owner=head.slice(table+2,tableEnd).find(([k])=>k===5)?.[1]?.trim();
  if(table<0||tableEnd<0||blockSection<0||!owner)throw Error('이 DXF에 치수 블록을 추가할 수 없습니다.');
  const count=head.findIndex(([k],i)=>i>table&&i<tableEnd&&k===70);
  if(count>=0){
   const actual=head.slice(table+2,tableEnd).filter(([k,v])=>k===0&&v.trim()==='BLOCK_RECORD').length;
   head[count]=[70,actual+pictures.blocks.length+archives.length,head[count][2]];
  }
  head.splice(tableEnd,0,...[...pictures.blocks,...archives].flatMap(block=>dimensionBlockRecord(block,owner)).map(([k,v])=>[k,String(v)]));
  const blocks=head.findIndex(([k,v],i)=>k===0&&v.trim()==='SECTION'&&head[i+1]?.[0]===2&&head[i+1][1].trim()==='BLOCKS');
  const end=head.findIndex(([k,v],i)=>i>blocks&&k===0&&v.trim()==='ENDSEC');
  if(end<0)throw Error('DXF BLOCKS 섹션이 닫히지 않았습니다.');
  head.splice(end,0,...pictures.blocks.flatMap(block=>dimensionBlockPairs(block,next,env.version<1021,styles)),
   ...archives.flatMap(block=>archiveBlockPairs(block,next,env.version<1021,layerRecordName)));
 }
 if(added.length||missing.length||pictures.blocks.length||archives.length||styleEdited||layerEdited||appids.length){const i=head.findIndex(([k,v])=>k===9&&v.trim()==='$HANDSEED');if(i>=0&&head[i+1]?.[0]===5)head[i+1]=[5,seed.toString(16).toUpperCase(),head[i+1][2]];}
 const s=(env.bom?'\uFEFF':'')+groups([...head,...r,...added,...env.tail]).flat().join('\r\n')+'\r\n';
 if(env.legacy)return Uint8Array.from(s,c=>{if(c.charCodeAt(0)>255)throw Error('새 문자열을 기존 DXF 코드페이지로 저장할 수 없습니다.');return c.charCodeAt(0)});
 return s;
}
