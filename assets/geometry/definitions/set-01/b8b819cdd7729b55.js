"use strict";

function hatchBoundaryPairs(loops){
 const groups=[[91,loops.length]];
 loops.forEach((loop,i)=>{
  const bulges=curvedPoly(loop);
  groups.push([92,loop.hatchFlags??(i===0?3:2)],[72,bulges?1:0],[73,1],[93,loop.vertices.length]);
  loop.vertices.forEach(([x,y],j)=>{
   groups.push([10,x],[20,y]);
   if(bulges)groups.push([42,loop.bulges[j]]);
  });
  groups.push([97,0]);
 });
 return groups;
}

function infiniteProjection(p,e){
 const v=vv(e.a,e.b),t=dot2(vv(e.a,p),v)/dot2(v,v);
 return off(e.a,v,e.type==='RAY'?Math.max(0,t):t);
}

function infiniteCross(e,b){
 const u=vv(e.a,e.b),valid=t=>e.type==='XLINE'||t>=-1e-9;
 if(b.type==='LINE'||constructionLine(b)){
  const v=vv(b.a,b.b),w=vv(e.a,b.a),d=cross2(u,v);
  if(Math.abs(d)<=1e-12*norm2(u)*norm2(v))return [];
  const t=cross2(w,v)/d,s=cross2(w,u)/d;
  return valid(t)&&(b.type==='XLINE'||s>=-1e-9&&(b.type==='RAY'||s<=1+1e-9))?[off(e.a,u,t)]:[];
 }
 const delta=vv(e.a,b.a),norm=dot2(u,u),t=dot2(delta,u)/norm;
 const distance=norm2(vv(off(e.a,u,t),b.a));
 if(distance>b.r+1e-9)return [];
 const span=Math.sqrt(Math.max(0,b.r*b.r-distance*distance)/norm);
 return (span<1e-10?[t]:[t-span,t+span]).filter(valid).map(j=>off(e.a,u,j)).filter(p=>withinArc(b,theta(b.a,p)));
}

function insideFill(e,p){
 return fillOutlines(e).reduce((inside,loop)=>{
  for(let i=1;i<loop.length;i++){
   const a=loop[i-1],b=loop[i];
   if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<a[0]+(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1]))inside=!inside;
  }
  return inside;
 },false);
}

function dxfRead(src){
 if(src.length>4000000)throw Error("4MB 이하 ASCII DXF만 열 수 있습니다.");
 const ln=src.replace(/^\uFEFF/,'').replaceAll('\r','').trimEnd().split('\n');
 if(ln.length%2||ln[0].includes('Binary DXF'))throw Error("ASCII DXF가 아닙니다.");
 let rows=[];for(let i=0;i<ln.length;i+=2){const k=ln[i].trim();if(!/^\d{1,4}$/.test(k))throw Error('DXF 그룹 형식 오류');rows.push([Number(k),ln[i+1].trim()]);}
 let ix=rows.findIndex(([k,v],i)=>k===0&&v==='SECTION'&&rows[i+1]?.[0]===2&&rows[i+1]?.[1]==='ENTITIES');
 if(ix<0)throw Error("ENTITIES 섹션을 찾지 못했습니다.");
 let data=[],unsupported=new Set(),i=ix+2,closed=false;
 for(;i<rows.length;){
  const [code,type]=rows[i++];if(code!==0)throw Error('잘못된 객체 레코드');
  if(type==='ENDSEC'){closed=true;break}
  let r=[];while(i<rows.length&&rows[i][0]!==0)r.push(rows[i++]);
  if(!['LINE','ARC','CIRCLE','LWPOLYLINE','POINT'].includes(type)){unsupported.add(type);continue}
  const val=(k,d)=>r.find(x=>x[0]===k)?.[1]??d;
  const num=(k,d)=>{let s=val(k,d);if(s==null||s==='')throw Error('DXF 좌표/치수 누락: '+k);let v=Number(s);if(!Number.isFinite(v))throw Error('잘못된 DXF 숫자');return v};
  if(num(67,0)!==0||num(39,0)!==0||num(210,0)!==0||num(220,0)!==0||num(230,1)!==1)throw Error('모델 공간의 평면 DXF만 지원합니다.');
  if(type==='LWPOLYLINE'){
   const e=readPolyline(r);
   if(!e){unsupported.add(type);continue;}
   data.push({...e,id:data.length+1,layer:val(8,'0'),...styleFromPairs(r)});
   if(data.length>2000)throw Error('DXF 객체 2,000개 한도 초과');
   continue;
  }
  const e={id:data.length+1,type,layer:val(8,'0'),a:[num(10),num(20),num(30,0)],...styleFromPairs(r)};
  if(type==='LINE')e.b=[num(11),num(21),num(31,0)];else if(type!=='POINT'){e.r=num(40);if(type==='ARC'){e.start=ang(num(50)/180*Math.PI);e.end=ang(num(51)/180*Math.PI)}}
  data.push(validate(e));if(data.length>2000)throw Error("DXF 객체 2,000개 한도 초과");
 }
 if(!closed)throw Error('ENTITIES 섹션이 닫히지 않았습니다.');
 if(unsupported.size)throw Error('누락 방지를 위해 열지 않았습니다. 미지원 객체: '+[...unsupported].join(', '));
 const unitsAt=rows.findIndex(([k,v])=>k===9&&v==='$INSUNITS');
 const unit=unitsAt>=0?Number(rows[unitsAt+1]?.[1]):0;
 if(unit!==0&&unit!==4)throw Error('mm DXF만 지원합니다. INSUNITS='+unit);
 return data;
}

function dxfText(s,ascii=false){const text=String(s).replace(/[\\{}]/g,c=>'\\'+c).replace(/\r\n?|\n/g,'\\P');
 return ascii?text.replace(/[^\x20-\x7e]/g,c=>'\\U+'+c.charCodeAt(0).toString(16).toUpperCase().padStart(4,'0')):text;}

function readPolyline(r){
 const val=(has,fallback)=>r.find(([k])=>k===has)?.[1]??fallback;
 if(Number(val(38,0))!==0||Number(val(43,0))!==0||
    r.some(([k,v])=>[40,41].includes(k)&&Number(v)!==0))return null;
 const vertices=[],bulges=[];
 for(const [k,v] of r){
  if(k===10){vertices.push([String(v).trim()?Number(v):NaN,NaN,0]);bulges.push(0);}
  if(k===20&&vertices.length)vertices.at(-1)[1]=String(v).trim()?Number(v):NaN;
  if(k===42&&vertices.length)bulges[bulges.length-1]=Number(v);
 }
 if(vertices.length!==Number(val(90,vertices.length)))return null;
 try{return validate({type:'LWPOLYLINE',vertices,closed:Boolean(Number(val(70,0))&1),...(bulges.some(v=>v!==0)?{bulges}:{})})}catch{return null}
}

function polySegments(e){
 if(segmentCache.has(e))return segmentCache.get(e);
 const segments=e.vertices.slice(0,e.closed?undefined:-1).map((a,i)=>{
  const b=e.vertices[(i+1)%e.vertices.length],bulge=e.bulges?.[i]??0;
  if(!bulge)return {type:'LINE',a,b};
  const dx=b[0]-a[0],dy=b[1]-a[1],offset=(1/bulge-bulge)/4;
  const center=point(a[0]+dx/2-dy*offset,a[1]+dy/2+dx*offset);
  const start=ang(Math.atan2(a[1]-center[1],a[0]-center[0]));
  const end=ang(Math.atan2(b[1]-center[1],b[0]-center[0]));
  return {type:'ARC',a:center,r:Math.hypot(a[0]-center[0],a[1]-center[1]),
   start:bulge>0?start:end,end:bulge>0?end:start};
 });
 segmentCache.set(e,segments);
 return segments;
}

function polyOutline(e){
 if(!curvedPoly(e))return e.closed?[...e.vertices,e.vertices[0]]:e.vertices;
 const outline=polySegments(e).flatMap((segment,i)=>{
  const points=curve(segment);
  if(e.bulges[i]<0)points.reverse();
  return points.slice(0,-1);
 });
 outline.push(e.closed?e.vertices[0]:e.vertices.at(-1));
 return outline;
}

function archivedInsertParts(e){
 const v=e.a.map((n,i)=>n-e.blockBase[i]);
 const p=a=>a.map((n,i)=>n+v[i]);
 return e.blockParts.map(child=>({...child,a:p(child.a),...(child.b?{b:p(child.b)}:{}),layer:child.layer==='0'?e.layer:child.layer}));
}

function archiveBlocks(data,next,existing=[]){
 const records=new Map(),used=new Set(existing.map(n=>n.toUpperCase()));
 for(const e of data.filter(e=>e.type==='INSERT')){
  validate(e);
  const key=e.blockName.toUpperCase(),def=JSON.stringify([e.blockBase,e.blockParts]);
  const old=records.get(key);
  if(old){if(old.def!==def)throw Error('서로 다른 블록 정의에 같은 이름이 있습니다.');continue;}
  if(used.has(key))throw Error('원본 DXF와 같은 블록 이름이 있습니다: '+e.blockName);
  records.set(key,{def,name:e.blockName,base:e.blockBase,parts:e.blockParts,handle:next()});
 }
 return [...records.values()];
}

function archiveBlockPairs(block,next,legacy,layerName){
 const {name,base,parts,handle}=block;
 return [[0,'BLOCK'],[5,next()],[330,handle],[100,'AcDbEntity'],[8,'0'],[100,'AcDbBlockBegin'],
  [2,name],[70,0],[10,base[0]],[20,base[1]],[30,0],[3,name],[1,''],
  ...parts.flatMap(e=>dxfEntityPairs(e,next(),handle,layerName(e.layer),legacy)),
  [0,'ENDBLK'],[5,next()],[330,handle],[100,'AcDbEntity'],[8,'0'],[100,'AcDbBlockEnd']];
}

function dxfEntityPairs(e,handle,owner,layer,legacyText=false){
 validate(e);
 const entity=[[0,e.type==='TEXT'?e.sourceTextType??'MTEXT':e.type],[5,handle],[330,owner],[100,'AcDbEntity'],[8,layer],...stylePairs(e)];
 if(e.type==='INSERT'){
  entity.push([100,'AcDbBlockReference'],[2,e.blockName],[10,e.a[0]],[20,e.a[1]],[30,0]);
  return entity;
 }
 if(e.type==='HATCH'){
  entity.push([100,'AcDbHatch'],[10,0],[20,0],[30,0],[210,0],[220,0],[230,1],[2,'SOLID'],[70,1],[71,0],
   ...hatchBoundaryPairs(e.loops),[75,0],[76,1],[98,0]);
  return entity;
 }
 if(e.type==='SOLID'){
  entity.push([100,'AcDbTrace'],...solidPairs(e.vertices));
  return entity;
 }
 if(constructionLine(e)){
  const a=e.a,dx=e.b[0]-a[0],dy=e.b[1]-a[1],len=Math.hypot(dx,dy);
  entity.push([100,e.type==='XLINE'?'AcDbXline':'AcDbRay'],[10,a[0]],[20,a[1]],[30,0],[11,dx/len],[21,dy/len],[31,0]);
  return entity;
 }
 if(e.type==='LWPOLYLINE'){
  entity.push([100,'AcDbPolyline'],[90,e.vertices.length],[70,e.closed?1:0]);
  for(const [[x,y],i] of e.vertices.map((p,i)=>[p,i])){
   entity.push([10,x],[20,y]);
   if(e.bulges?.[i])entity.push([42,e.bulges[i]]);
  }
  return entity;
 }
 entity.push([100,e.type==='LINE'?'AcDbLine':e.type==='POINT'?'AcDbPoint':e.type==='ELLIPSE'?'AcDbEllipse':e.type==='TEXT'?(e.sourceTextType==='TEXT'?'AcDbText':'AcDbMText'):'AcDbCircle'],[10,e.a[0]],[20,e.a[1]],[30,0]);
 if(e.type==='LINE')entity.push([11,e.b[0]],[21,e.b[1]],[31,0]);
 else if(e.type==='ELLIPSE')entity.push([11,e.b[0]-e.a[0]],[21,e.b[1]-e.a[1]],[31,0],[40,e.ratio],[41,0],[42,tau]);
 else if(e.type==='TEXT'){
  if(e.sourceTextType==='TEXT'){
   const h=e.hJust??0,v=e.vJust??0,text=legacyText?e.text.replace(/[^\x20-\x7e]/g,c=>'\\U+'+c.charCodeAt(0).toString(16).padStart(4,'0')):e.text;
   entity.push([40,e.h],[1,text],[50,e.angle*180/Math.PI],[7,e.textStyle??'Standard'],[72,h],
    [11,e.a[0]],[21,e.a[1]],[31,0],[100,'AcDbText'],[73,v]);return entity;
  }
  const text=dxfText(e.text,legacyText);
  entity.push([40,e.h],[71,e.mtextAttachment??(e.mtext?1:7)],[72,1]);if(e.textStyle)entity.push([7,e.textStyle]);
  let chunk='',bytes=0;
  for(const char of text){
   const code=char.codePointAt(0),size=code<0x80?1:code<0x800?2:code<0x10000?3:4;
   if(bytes+size>249){entity.push([3,chunk]);chunk='';bytes=0;}
   chunk+=char;bytes+=size;
  }
  entity.push([1,chunk]);
  entity.push([50,e.angle*180/Math.PI]);
 }
 else if(e.type!=='POINT'){
  entity.push([40,e.r]);
  if(e.type==='ARC')entity.push([100,'AcDbArc'],[50,ang(e.start)*180/Math.PI],[51,ang(e.end)*180/Math.PI]);
 }
 return entity;
}

function xdataPairs(e,legacyText){
 return (e.xdata??[]).flatMap(([app,strings])=>[[1001,app],...strings.map(s=>{
  if(typeof s==='number'){if(!Number.isFinite(s))throw Error('유효하지 않은 XData 실수');return [1040,s];}
  const value=legacyText?s.replace(/[^\x20-\x7e]/g,c=>'\\U+'+c.charCodeAt(0).toString(16).padStart(4,'0')):s;
  if(legacyText&&value.length>255)throw Error('이 XData 문자열은 2007 DXF 이상으로 저장하세요.');
  return [1000,value];
 })]);
}

function appIdPairs(name,handle,owner){
 return [[0,'APPID'],[5,handle],[330,owner],[100,'AcDbSymbolTableRecord'],[100,'AcDbRegAppTableRecord'],[2,name],[70,0]];
}

function drawingHasTrueColor(data,styles){
 return Object.values(styles?.layers??{}).some(layer=>layer.rgb!=null)||
   data.some(e=>e.rgb!=null||e.blockParts?.some(part=>part.rgb!=null));
}
