"use strict";

function dxfXdataGroups(record){
 const groups=[];
 for(const row of record){
  if(row[0]===1001)groups.push([row]);
  else if(row[0]>=1000&&groups.length)groups.at(-1).push(row);
 }
 return groups;
}

function nativeTextChange(before,after){
 if(!before?.preservedText||!after?.preservedText)return false;
 if(before.blockAttributeTag){
  const text=after.text,legacy=typeof text==='string'?text.replace(/[^\x20-\x7e]/g,'1234567'):'';
  if(typeof text!=='string'||!text.trim()||legacy.length>249||/[\x00-\x1f\\%{}]/.test(text)||JSON.stringify(before.a)!==JSON.stringify(after.a))return false;
 }
 const fields=({id,a,text,rawText,...rest})=>rest;
 return JSON.stringify(fields(before))===JSON.stringify(fields(after));
}

function nativeTextRecord(entry,e,legacyText,handle=null){
 const old=entry.original;
 if(old.blockAttributeTag){
  if(handle||!nativeTextChange(old,e))throw Error('블록 속성은 내용만 변경할 수 있습니다.');
  const value=legacyText?e.text.replace(/[^\x20-\x7e]/g,c=>'\\U+'+c.charCodeAt(0).toString(16).padStart(4,'0')):e.text;
  return entry.r.map(row=>row[0]===1?[1,value,row[2]]:row);
 }
 const shift=vv(old.a,e.a),coordinates=new Map([[10,shift[0]],[20,shift[1]]]);
 if(old.sourceTextType==='TEXT'){coordinates.set(11,shift[0]);coordinates.set(21,shift[1]);}
 let record=entry.r.map(row=>{
  const [code,value,raw]=row;
  if(handle&&code===5)return [5,handle,raw];
  const delta=coordinates.get(code);
  return delta?[code,Number(value)+delta,raw]:row;
 });
 if(old.text===e.text&&old.rawText===e.rawText)return record;
 let content;
 if(e.rawText==null)content=dxfEntityPairs(e,'','','',legacyText).filter(([code])=>code===1||code===3);
 else{
  const text=legacyText?e.rawText.replace(/[^\x20-\x7e]/g,c=>'\\U+'+c.charCodeAt(0).toString(16).padStart(4,'0')):e.rawText;
  const utf8=new TextEncoder();
  content=[];let chunk='',bytes=0;
  for(const char of text){
   const n=utf8.encode(char).length;
   if(bytes+n>249){content.push([3,chunk]);chunk='';bytes=0;}
   chunk+=char;bytes+=n;
  }
  if(old.sourceTextType==='TEXT'&&content.length)throw Error('원본 한 줄 문자는 249바이트 이하로 입력하세요.');
  content.push([1,chunk]);
 }
 const at=record.findIndex(([code])=>code===1||code===3);
 record=record.filter(([code])=>code!==1&&code!==3);record.splice(at,0,...content);return record;
}

function patchDxfXdata(record,original,e,legacyText){
 const key=s=>s.trim().toUpperCase();
 const before=new Map((original.original.xdata??[]).map(g=>[key(g[0]),g[1]]));
 const after=new Map((e.xdata??[]).map(g=>[key(g[0]),g[1]]));
 const changed=new Set([...before.keys(),...after.keys()].filter(k=>JSON.stringify(before.get(k))!==JSON.stringify(after.get(k))));
 if(!changed.size&&record===original.r)return record;
 const oldGroups=dxfXdataGroups(original.r),oldRows=new Set(oldGroups.flat());
 return [...record.filter(row=>!oldRows.has(row)&&row[0]<1000),...original.r.filter(row=>row[0]>=1000&&!oldRows.has(row)),
  ...oldGroups.filter(([[,app]])=>!changed.has(key(app))).flat(),
  ...xdataPairs({xdata:e.xdata?.filter(([app])=>changed.has(key(app)))},legacyText)];
}

function addImportedAppIds(head,appids,next){
 if(!appids.length)return;
 const table=head.findIndex(([k,v],i)=>k===0&&v.trim()==='TABLE'&&head[i+1]?.[1]?.trim()==='APPID');
 if(table>=0){
  const end=head.findIndex(([k,v],i)=>i>table&&k===0&&v.trim()==='ENDTAB');
  if(end<0)throw Error('APPID 테이블이 닫히지 않았습니다.');
  const first=head.findIndex(([k,v],i)=>i>table&&i<end&&k===0&&v.trim()==='APPID');
  const header=head.slice(table+2,first<0?end:first);
  const owner=header.find(([k])=>k===5)?.[1]?.trim();
  if(!owner)throw Error('APPID 테이블 소유자가 없습니다.');
  const count=header.find(([k])=>k===70);
  if(count)head[head.indexOf(count)]=[70,head.slice(table+2,end).filter(([k,v])=>k===0&&v.trim()==='APPID').length+appids.length,count[2]];
  head.splice(end,0,...appids.flatMap(name=>appIdPairs(name,next(),owner)));
 }else{
  const start=head.findIndex(([k,v],i)=>k===0&&v.trim()==='SECTION'&&head[i+1]?.[1]?.trim()==='TABLES');
  const end=head.findIndex(([k,v],i)=>i>start&&k===0&&v.trim()==='ENDSEC');
  if(start<0||end<0)throw Error('DXF에 APPID 테이블을 추가할 수 없습니다.');
  const owner=next();
  head.splice(end,0,[0,'TABLE'],[2,'APPID'],[5,owner],[330,'0'],[100,'AcDbSymbolTable'],[70,appids.length],
   ...appids.flatMap(name=>appIdPairs(name,next(),owner)),[0,'ENDTAB']);
 }
}

// Keep imported symbol records separate from geometry and do not rewrite them.
function readLispSymbolTables(p,end,visible){
 const out={};
 const fields={DIMSTYLE:new Set([2,3,4,5,6,7,70,105,340,341,342,343,344,345,346,347]),
  STYLE:new Set([2,3,4,5,40,41,42,50,70,71]),APPID:new Set([2,5,70]),LTYPE:new Set([2,3,5,40,49,70,72,73])};
 let section='',table='';
 for(let i=0;i<end;i++){
  const [k,raw]=p[i];if(k!==0)continue;
  const type=raw.trim(),next=p[i+1]?.[0]===2?p[i+1][1].trim():'';
  if(type==='SECTION'){section=next;table='';continue;}
  if(type==='ENDSEC'){section='';table='';continue;}
  if(section!=='TABLES')continue;
  if(type==='TABLE'){table=Object.hasOwn(fields,next)?next:'';continue;}
  if(type==='ENDTAB'){table='';continue;}
  if(!table||type!==table)continue;
  const parts=[];
  for(let j=i+1;j<end&&p[j][0]!==0;j++){
   const [code,value]=p[j],dimNumber=type==='DIMSTYLE'&&((code>=40&&code<=49)||(code>=73&&code<=79)||(code>=140&&code<=149)||(code>=170&&code<=179)||(code>=270&&code<=299));
   if(!fields[type].has(code)&&!dimNumber)continue;
   const numeric=dimNumber||(code>=40&&code<=79);
   const v=numeric?Number(value):visible(value.trim());
   if(numeric&&(!value.trim()||!Number.isFinite(v)))continue;
   parts.push([code,type==='STYLE'&&code===50?v*Math.PI/180:v]);
  }
  if(!parts.find(([code])=>code===2)?.[1])continue;
  (out[table]??=[]).push([[0,type],...parts]);
 }
 return out;
}

function polyVisible(e){
 const ps=[], v=e.vs;
 for(let i=0;i<v.length-(e.closed?0:1);i++){
  const a=v[i],b=v[(i+1)%v.length],q=a[2],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
  ps.push(point(a[0],a[1]));
  if(Math.abs(q)>1e-9&&len>1e-9){
   const d=len*(1-q*q)/(4*q),cx=(a[0]+b[0])/2-d*dy/len,cy=(a[1]+b[1])/2+d*dx/len,r=Math.hypot(a[0]-cx,a[1]-cy);
   const start=Math.atan2(a[1]-cy,a[0]-cx),da=4*Math.atan(q),n=Math.min(80,Math.max(2,Math.ceil(Math.abs(da)*15)));
   for(let h=1;h<n;h++)ps.push(point(cx+Math.cos(start+da*h/n)*r,cy+Math.sin(start+da*h/n)*r));
  }
 }
 const p=e.closed?v[0]:v.at(-1);ps.push(point(p[0],p[1]));return ps;
}

// Import editable fields without replacing any original record or reference.
function importedDrawingStyles(env){
 if(env.version<1015)return null;
 const rows=env.lispSymbolTables;
 if(!rows.STYLE?.length||!rows.DIMSTYLE?.length)return null;
 const f=(r,k)=>r.find(([code])=>code===k)?.[1];
 const baseline=blankDrawingStyles();
 const text=rows.STYLE.map(r=>({name:f(r,2),font:f(r,3)??'',big:f(r,4)??'',height:f(r,40)??0}));
 const textNames=new Map(rows.STYLE.map((r,i)=>[String(f(r,5)).toUpperCase(),text[i].name]));
 const dim=rows.DIMSTYLE.map(r=>({name:f(r,2),
  ...((Number(f(r,142))>0||[5,6,7,342,343,344].some(k=>{const v=String(f(r,k)??'').trim();return !!v&&!/^(?:0+|\.)$/.test(v);}))?{legacyArrow:true}:{}),
  settings:{
  ...Object.fromEntries(Object.entries(drawingDimFields).map(([key,[code,initial]])=>[key,dimFieldSupported(key,env.version)?f(r,code)??initial:initial])),
  DIMTXSTY:textNames.get(String(f(r,340)).toUpperCase())??findDrawingStyle(text,'Standard')?.name??text[0].name
 }}));
 if(new Set(text.map(r=>r.name.toUpperCase())).size!==text.length||new Set(dim.map(r=>r.name.toUpperCase())).size!==dim.length)return null;
 const active=findDrawingStyle(dim,env.dimStyle)??findDrawingStyle(dim,baseline.active)??dim[0];
 const activeText=(findDrawingStyle(text,env.textStyle)??findDrawingStyle(text,baseline.activeText)??text[0]).name;
 const settings={...active.settings};
 const textAt=env.head.findIndex(([k,v])=>k===9&&v.trim()==='$DIMTXSTY');
 if(textAt>=0&&env.head[textAt+1]?.[0]===7){
  const override=findDrawingStyle(text,decEsc(env.head[textAt+1][1].trim()));
  if(override)settings.DIMTXSTY=override.name;
 }
 for(const [key,[, ,min,max,integer]] of Object.entries(drawingDimFields)){
  if(!dimFieldSupported(key,env.version))continue;
  const at=env.head.findIndex(([k,v])=>k===9&&v.trim()==='$'+key),v=at<0?NaN:Number(env.head[at+1]?.[1]);
  if(Number.isFinite(v)&&v>=min&&v<=max&&(!integer||Number.isInteger(v)))settings[key]=v;
 }
 return {text,dim,active:active.name,activeText,settings};
}
