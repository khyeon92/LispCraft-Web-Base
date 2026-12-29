"use strict";

function dxfWrite(data,lineTypeScale=1,version=1024,styles=null){
 if(!dxfSaveVersions.includes(version))throw Error('지원하지 않는 DXF 버전입니다.');
 if(version<1018&&drawingHasTrueColor(data,styles))throw Error('RGB 색은 2004 DXF 이상에서 저장할 수 있습니다.');
 if(version<1021&&drawingNeedsFixedExt(data,styles))throw Error('고정 길이 보조선 설정은 2007 DXF 이상으로 저장하세요.');
 const legacyText=version<1021;
 if(typeof module!=='undefined'&&data.some(e=>e.type==='DIMENSION'))Object.assign(globalThis,require('./cadextras'),require('./dimensions'));
 const out=[],add=(...pairs)=>out.push(...pairs.map(String));
 const layerNames=[...new Set(['0',...Object.keys(styles?.layers??{}),...data.flatMap(e=>[e.layer,...(e.blockParts??[]).map(p=>p.layer)])])];
 // Leave low handles available for the DWG writer's standard dictionaries and records.
 let serial=256;
 const next=()=> (serial++).toString(16).toUpperCase();
 const ltypes=Object.keys(LINETYPES),modelSpace=next(),paperSpace=next();
 const blocks=archiveBlocks(data,next);
 const dims=data.filter(e=>e.type==='DIMENSION'),pictures=dims.length?createDimensionBlocks(next):null;
 const dimNames=new Map(dims.map(e=>[e,pictures.add(e)]));
 const activeDim=styles&&findDrawingStyle(styles.dim,styles.active),dimHeader=[];
 if(activeDim){
  for(const [key,[,,,,integer]] of Object.entries(drawingDimFields)){
   if(dimFieldSupported(key,version)&&styles.settings[key]!==activeDim.settings[key])dimHeader.push(9,'$'+key,integer?70:40,styles.settings[key]);
  }
  if(styles.settings.DIMTXSTY!==activeDim.settings.DIMTXSTY)dimHeader.push(9,'$DIMTXSTY',7,styles.settings.DIMTXSTY);
 }
 add(0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC'+version,9,'$INSUNITS',70,4,9,'$MEASUREMENT',70,1,9,'$LTSCALE',40,lineTypeScale,9,'$HANDSEED',5,'FFFF',...(styles?[9,'$DIMSTYLE',2,styles.active,9,'$TEXTSTYLE',7,styles.activeText,...dimHeader]:[]),0,'ENDSEC');
 add(0,'SECTION',2,'TABLES',0,'TABLE',2,'LTYPE',5,'3',330,'0',100,'AcDbSymbolTable',70,ltypes.length);
 ltypes.forEach(n=>add(...lineTypeRecord(n,next(),'3').flat()));
 add(0,'ENDTAB',0,'TABLE',2,'LAYER',5,'2',330,'0',100,'AcDbSymbolTable',70,layerNames.length);
 for(const layer of layerNames){
  if(!layer||/[\r\n]/.test(layer))throw Error('잘못된 레이어명');
  if(legacyText&&/[^\x20-\x7e]/.test(layer))throw Error('한글 등 비ASCII 레이어명은 2010 DXF로 저장하세요.');
  add(0,'LAYER',5,next(),330,'2',100,'AcDbSymbolTableRecord',100,'AcDbLayerTableRecord',2,layer,70,styles?.layers?.[layer]?.layerFlags??0,62,(styles?.layers?.[layer]?.aci??7)*(styles?.layers?.[layer]?.layerOn===false?-1:1),6,styles?.layers?.[layer]?.lineType??'CONTINUOUS');
  const rgb=styles?.layers?.[layer]?.rgb;
  if(rgb!=null)add(420,rgb);
 }
 add(0,'ENDTAB');if(styles)add(...drawingStyleTablePairs(styles,next,version).flat());
 const appids=['ACAD',...(styles?.appids??[])];
 if(appids.length>1||data.some(e=>e.xdata?.length)){
  const owner=next();
  add(0,'TABLE',2,'APPID',5,owner,330,'0',100,'AcDbSymbolTable',70,appids.length);
  for(const name of appids)add(...appIdPairs(name,next(),owner).flat());
  add(0,'ENDTAB');
 }
 add(0,'TABLE',2,'BLOCK_RECORD',5,'1',330,'0',100,'AcDbSymbolTable',70,2+dims.length+blocks.length);
 const spaces=[['*Model_Space',modelSpace],['*Paper_Space',paperSpace]];
 for(const [name,owner] of spaces)add(0,'BLOCK_RECORD',5,owner,330,'1',100,'AcDbSymbolTableRecord',100,'AcDbBlockTableRecord',2,name);
 for(const block of [...(pictures?.blocks??[]),...blocks])add(...dimensionBlockRecord(block,'1').flat());
 add(0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'BLOCKS');
 for(const [name,owner] of spaces){
  add(0,'BLOCK',5,next(),330,owner,100,'AcDbEntity',8,'0',100,'AcDbBlockBegin',2,name,70,0,10,0,20,0,30,0,3,name,1,'');
  add(0,'ENDBLK',5,next(),330,owner,100,'AcDbEntity',8,'0',100,'AcDbBlockEnd');
 }
 for(const block of pictures?.blocks??[])add(...dimensionBlockPairs(block,next,legacyText,styles).flat());
 for(const block of blocks)add(...archiveBlockPairs(block,next,legacyText,n=>n).flat());
 add(0,'ENDSEC',0,'SECTION',2,'ENTITIES');
 for(const e of data){
  const record=e.type==='DIMENSION'?dimensionPairs(e,next(),modelSpace,e.layer,dimNames.get(e),legacyText,styles):dxfEntityPairs(e,next(),modelSpace,e.layer,legacyText);
  add(...record.flat(),...xdataPairs(e,legacyText).flat());
 }
 add(0,'ENDSEC',0,'EOF');
 out[out.indexOf('$HANDSEED')+2]=next();
 return out.join('\r\n')+'\r\n';
}

function ellipsePoint(e,t){
 const x=e.b[0]-e.a[0],y=e.b[1]-e.a[1],cos=Math.cos(t),sin=Math.sin(t)*e.ratio;
 return point(e.a[0]+x*cos-y*sin,e.a[1]+y*cos+x*sin);
}

function curve(e){
 if(e.type==='INSERT')return archivedInsertParts(e).flatMap(curve);
 if(e.type==='DIMENSION')return dimensionParts(e).flatMap(curve);
 if(fillShape(e))return fillOutlines(e).flat();
 if(constructionLine(e))return [e.a,e.b];
 if(e.type==='ELLIPSE')return Array.from({length:129},(_,i)=>ellipsePoint(e,tau*i/128));
 if(e.type==='LWPOLYLINE')return polyOutline(e);
 if(e.type==='TEXT'||e.type==='POINT')return [e.a];
 if(e.type==='LINE')return [e.a,e.b];
 const a=e.start??0,w=e.type==='CIRCLE'?tau:ang(e.end-a),n=Math.max(8,Math.ceil(w*15));
 return Array.from({length:n+1},(_,i)=>point(e.a[0]+e.r*Math.cos(a+w*i/n),e.a[1]+e.r*Math.sin(a+w*i/n)));
}

function demo(){
 const pts=[[0,0],[100,0],[100,60],[0,60],[0,0]],data=[];
 for(let i=0;i<4;i++)data.push({id:i+1,type:'LINE',a:point(...pts[i]),b:point(...pts[i+1]),layer:'0'});
 data.push({id:5,type:'CIRCLE',a:point(50,30),r:12,layer:'0'});
 data.push({id:6,type:'LINE',a:point(8,30),b:point(92,30),layer:'0',lineType:'CENTER',aci:4});
 return data;
}

// Preview only. Never add block children to the editable model or write them to DXF.
// Read-only orthographic top view. DXF LINE/ELLIPSE coordinates are WCS;
// circular curves use the Autodesk arbitrary-axis OCS basis.
function importedTopCurve(record,type){
 const value=(code,fallback)=>Number(record.find(([k])=>k===code)?.[1]??fallback);
 const pt=k=>[value(k,NaN),value(k+10,NaN),value(k+20,0)];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const unit=v=>{
  const size=Math.hypot(...v);
  return Number.isFinite(size)&&size>1e-12?v.map(x=>x/size):null;
 };
 const center=pt(10);
 if(!center.every(Number.isFinite)||value(39,0)!==0)return null;
 if(type==='LINE'){
  const end=pt(11);
  return end.every(Number.isFinite)?[center,end]:null;
 }
 const normal=unit([value(210,0),value(220,0),value(230,1)]);
 if(!normal)return null;
 let origin,major,minor,start,end;
 if(type==='ELLIPSE'){
  const ratio=value(40,NaN);major=pt(11);const scale=Math.hypot(...major),u=unit(cross(normal,major));
  if(!u||!Number.isFinite(scale)||scale<=0||!(ratio>0&&ratio<=1)||
    Math.abs(normal.reduce((s,n,i)=>s+n*major[i],0))>1e-8*scale)return null;
  minor=u.map(x=>x*scale*ratio);origin=center;
  start=value(41,0);end=value(42,2*Math.PI);
 }else{
  const x=unit(cross(Math.abs(normal[0])<1/64&&Math.abs(normal[1])<1/64?[0,1,0]:[0,0,1],normal));
  const y=cross(normal,x),r=value(40,NaN);
  if(!(r>0)||!Number.isFinite(r))return null;
  origin=x.map((v,i)=>v*center[0]+y[i]*center[1]+normal[i]*center[2]);
  major=x.map(u=>u*r);minor=y.map(v=>v*r);
  start=type==='ARC'?value(50,NaN)*Math.PI/180:0;
  end=type==='ARC'?value(51,NaN)*Math.PI/180:2*Math.PI;
 }
 if(!Number.isFinite(start)||!Number.isFinite(end))return null;
 const tau=2*Math.PI,delta=end-start;
 const span=delta>0?Math.min(delta,tau):((delta%tau)+tau)%tau;
 if(!(span>1e-10))return null;
 // At most 129 points per curve. This is a screen preview, not fabrication geometry.
 const steps=Math.max(4,Math.ceil(span*64/Math.PI));
 return Array.from({length:steps+1},(_,i)=>{
  const ang=start+span*i/steps,c=Math.cos(ang),s=Math.sin(ang);
  return origin.map((v,k)=>v+major[k]*c+minor[k]*s);
 });
}

// Group on record boundaries, never joining stray vertices across a different entity.
function legacyPolylineSequences(records){
 const result=new Map();
 for(let i=0;i<records.length;i++){
  if(records[i][0][1].trim()!=='POLYLINE')continue;
  let j=i+1;
  while(j<records.length&&records[j][0][1].trim()==='VERTEX')j++;
  if(records[j]?.[0][1].trim()==='SEQEND')result.set(records[i],records.slice(i+1,j));
  i=j-1;
 }
 return result;
}

// Preview geometry only. It must not become a cut path or be written back as 2D.
function importedPolylinePreview(record,children){
 const val=(r,k,d)=>r.find(([code])=>code===k)?.[1]??d;
 const num=(r,k,d)=>{const v=val(r,k,d);return String(v).trim()?Number(v):NaN;};
 const flags=num(record,70,0),legacy=record[0][1].trim()==='POLYLINE';
 const spatial=legacy&&Boolean(flags&8);
 if(!Number.isInteger(flags)||flags<0||flags>255||(flags&~(legacy?137:129))||num(record,39,0)!==0)return null;
 const closed=Boolean(flags&1), z=num(record,legacy?30:38,0);
 if(!Number.isFinite(z))return null;
 const normal=[num(record,210,0),num(record,220,0),num(record,230,1)];
 const unit=v=>{const n=Math.hypot(...v);return n>1e-12&&Number.isFinite(n)?v.map(a=>a/n):null;};
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const n=spatial?[0,0,1]:unit(normal);if(!n)return null;
 const u=unit(cross(Math.abs(n[0])<1/64&&Math.abs(n[1])<1/64?[0,1,0]:[0,0,1],n)),v=cross(n,u);
 const matrix=[u[0],u[1],v[0],v[1],z*n[0],z*n[1]];
 const ps=[];
 const w=num(record,43,0),w0=num(record,40,0),w1=num(record,41,0);
 if(legacy){
  if(!children||children.length>4096)return null;
  for(const r of children){
   const vf=num(r,70,0);
   if(vf!==(spatial?32:0))return null;
   const a=num(r,40,w0),b=num(r,41,w1),bulge=num(r,42,0),height=num(r,30,0);
   if(spatial&&(!Number.isFinite(height)||a!==0||b!==0||bulge!==0))return null;
   if(!spatial&&height!==0&&height!==z)return null;
   ps.push([num(r,10,NaN),num(r,20,NaN),bulge,a,b]);
  }
 }else{
  for(const [k,raw] of record){
   const value=String(raw).trim()?Number(raw):NaN;
   if(k===10){if(ps.length===4096)return null;ps.push([value,NaN,0,0,0]);}
   else if([20,42,40,41].includes(k)){
    if(!ps.length)return null;
    ps.at(-1)[k===20?1:k===42?2:k===40?3:4]=value;
   }
  }
  if(ps.length!==num(record,90,NaN))return null;
  if(!Number.isFinite(w)||w<0)return null;
  // Variable width takes precedence when present; actual zero is retained for tapering.
  if(!ps.some(p=>p[3]!==0||p[4]!==0))for(const p of ps)p[3]=p[4]=w;
 }
 if(ps.length<2||ps.some(p=>!p.every(Number.isFinite)||p[3]<0||p[4]<0))return null;
 const points=[],loops=[];let footprint=0;
 const count=ps.length-(closed?0:1);
 const width=count>0&&ps[0][3]>0&&ps.slice(0,count).every(p=>p[3]===ps[0][3]&&p[4]===ps[0][3])?ps[0][3]:0;
 for(let i=0;i<count;i++){
  const [ax,ay,q,sw,ew]=ps[i],[bx,by]=ps[(i+1)%ps.length],dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy);
  if(!Number.isFinite(len))return null;
  if(len===0){if(q)return null;points.push([ax,ay]);continue;}
  const curved=Math.abs(q)>1e-10, da=curved?4*Math.atan(q):0;
  const d=curved?len*(1/q-q)/4:0,cx=ax+dx/2-d*dy/len,cy=ay+dy/2+d*dx/len;
  const r=Math.hypot(ax-cx,ay-cy),from=Math.atan2(ay-cy,ax-cx);
  const steps=curved?Math.max(2,Math.ceil(Math.abs(da)*15)):1,left=[],right=[];
  for(let j=0;j<=steps;j++){
   const f=j/steps,at=from+da*f,c=Math.cos(at),s=Math.sin(at);
   const p=j===0?[ax,ay]:j===steps?[bx,by]:curved?[cx+r*c,cy+r*s]:[ax+dx*f,ay+dy*f];
   if(j<steps)points.push(p);
   if(!width&&(sw||ew)){
    const half=(sw*(1-f)+ew*f)/2;
    const ox=half*(curved?-Math.sign(q)*c:-dy/len),oy=half*(curved?-Math.sign(q)*s:dx/len);
    left.push([p[0]+ox,p[1]+oy]);right.push([p[0]-ox,p[1]-oy]);
   }
  }
  if(left.length){loops.push([...left,...right.reverse()]);footprint+=left.length+right.length;}
  if(points.length+footprint>100000)return null;
 }
 points.push(ps[closed?0:ps.length-1].slice(0,2));
 if([...points,...loops.flat()].some(p=>!p.every(Number.isFinite)))return null;
 return {points,loops,matrix,width,closed};
}
