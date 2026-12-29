"use strict";

function importedBlockPreview(groups, entries, decode, viewAll=false){
 const solidHatchProfiles=new WeakMap();
 const blocks=new Map(), previews=[], missing=Object.create(null), shown=Object.create(null);
 const projected=Object.create(null),curveTypes=new Set(['LINE','CIRCLE','ARC','ELLIPSE']);
 const polys=new Set(['POLYLINE','LWPOLYLINE']);
 const extra=new Set(['INSERT','DIMENSION','ARC_DIMENSION','ATTRIB','LEADER','HATCH','SPLINE',...curveTypes,...polys]);
 if(!viewAll&&!entries.some(({r,original})=>!original&&extra.has(r[0][1].trim())))return {previews,shown,missing,projected};
 const get=(r,k)=>r.find(x=>x[0]===k)?.[1];
 const n=(r,k,f=0)=>get(r,k)==null?f:Number(get(r,k));
 const pt=(r,k)=>[n(r,k),n(r,k+10),n(r,k+20)];
 const key=s=>decode(s??'').trim().toUpperCase();
 const type=r=>r[0][1].trim();
 const xy=r=>n(r,210)===0&&n(r,220)===0&&n(r,230,1)===1;
 let start=groups.findIndex(([k,v],i)=>k===0&&v.trim()==='SECTION'&&groups[i+1]?.[0]===2&&groups[i+1][1].trim()==='BLOCKS');
 if(start>=0){
  let block=null;
  for(let i=start+2;i<groups.length;){
   const from=i++;while(i<groups.length&&groups[i][0]!==0)i++;
   const r=groups.slice(from,i),t=type(r);
   if(t==='ENDSEC')break;
   if(t==='BLOCK'){
    block={base:pt(r,10),records:[],owner:get(r,330)?.trim().toUpperCase(),external:Boolean(n(r,70)&(4|8|16))};
    blocks.set(key(get(r,2)),block);
   }else if(t==='ENDBLK')block=null;
   else if(block)block.records.push(r);
  }
 }
 // Group 341 of the named DIMSTYLE points to the leader's exact arrow block.
 const leaderStyles=new Map(),blockRecordNames=new Map();
 if(entries.some(x=>type(x.r)==='LEADER')||Array.from(blocks.values()).some(b=>b.records.some(r=>type(r)==='LEADER'))){
  let tables=false;
  for(let i=0;i<groups.length;){
   const from=i++;while(i<groups.length&&groups[i][0]!==0)i++;
   const r=groups.slice(from,i),t=type(r);
   if(t==='SECTION')tables=get(r,2)?.trim()==='TABLES';
   else if(t==='ENDSEC')tables=false;
   else if(tables&&t==='DIMSTYLE'){
    const name=key(get(r,2));leaderStyles.set(name,leaderStyles.has(name)?null:r);
   }else if(tables&&t==='BLOCK_RECORD'){
    const h=get(r,5)?.trim().toUpperCase();if(h)blockRecordNames.set(h,blockRecordNames.has(h)?null:key(get(r,2)));
   }
  }
 }
 function leaderArrow(r){
  const style=leaderStyles.get(key(get(r,3)));if(!style||n(style,70)&16)return null;
  const rawHandle=get(style,341)?.trim(),legacy=key(get(style,5));
  const defaultHead=(!rawHandle||rawHandle==='0')&&(!legacy||legacy==='.')&&
    n(r,73,3)===3&&n(r,75)===0&&(!get(r,340)?.trim()||get(r,340).trim()==='0');
  let scale=n(style,40,NaN),arrowSize=n(style,41,NaN);
  const xs=r.filter(([k])=>k>=1000).map(([k,v])=>[k,v.trim()]);
  if(xs.length){
   if(xs[0][0]!==1001||xs[0][1]!=='ACAD'||xs[1]?.[0]!==1000||xs[1][1]!=='DSTYLE'||
      xs[2]?.[0]!==1002||xs[2][1]!=='{'||xs.at(-1)[0]!==1002||xs.at(-1)[1]!=='}'||(xs.length-4)%2)return null;
   const seen=new Set();
   const defaultSafe=new Map([[40,1040],[41,1040],[42,1040],[44,1040],[77,1070],[140,1040],[147,1040],[179,1070],[271,1070],[272,1070],[275,1070]]);
   for(let j=3;j<xs.length-1;j+=2){
    const [c,raw]=xs[j],k=Number(raw),[t,val]=xs[j+1],v=Number(val);
    if(c!==1070||seen.has(k)||!val||!Number.isFinite(v)||
       !(defaultHead?defaultSafe.get(k)===t:k===147&&t===1040||k===77&&t===1070))return null;
    seen.add(k);
    if(k===40)scale=v;
    if(k===41)arrowSize=v;
   }
  }
  const size=arrowSize*scale,aci=n(style,176,256);
  if(![scale,size].every(Number.isFinite)||!(scale>0&&size>0)||size>100000||
     n(style,142)!==0||!Number.isInteger(aci)||aci<0||aci>256)return null;
  if(defaultHead)return {size,aci:aci===0?n(r,77,256):aci,closedFilled:true};
  const handle=get(style,341)?.trim().toUpperCase(),name=blockRecordNames.get(handle),block=blocks.get(name);
  if(!block||block.owner!==handle||block.external||!block.records.length||block.records.length>128||
   !block.records.every(r=>['LINE','ARC','CIRCLE','SOLID','TRACE','LWPOLYLINE'].includes(type(r)))||
   !block.base.every(Number.isFinite)||Math.abs(block.base[2])>1e-8)return null;
  return {block,size,aci:aci===0?n(r,77,256):aci};
 }
 const leaderTexts=new Map();
 for(const r of [...entries.map(x=>x.r),...Array.from(blocks.values()).flatMap(b=>b.records)]){
  if(type(r)!=='MTEXT')continue;
  const handle=key(get(r,5));
  if(handle)leaderTexts.set(handle,leaderTexts.has(handle)?null:r);
 }
 function explicitNoLeaderArrow(r){
  if(n(r,73,3)!==0||n(r,75,NaN)!==0)return false;
  const annotation=leaderTexts.get(key(get(r,340))),owner=key(get(r,330));
  if(!annotation||!owner||owner!==key(get(annotation,330))||n(annotation,60)!==0||
    !xy(annotation))return false;
  const xs=r.filter(([k])=>k>=1000).map(([k,v])=>[k,v.trim()]);
  if(xs[0]?.[0]!==1001||xs[0][1]!=='ACAD'||xs[1]?.[0]!==1000||xs[1][1]!=='DSTYLE'||
    xs[2]?.[0]!==1002||xs[2][1]!=='{'||xs.at(-1)?.[0]!==1002||xs.at(-1)[1]!=='}'||(xs.length-4)%2)return false;
  const ids=new Set();
  let pointer='';
  for(let j=3;j<xs.length-1;j+=2){
   const [c,k]=xs[j],[t,v]=xs[j+1];
   if(c!==1070||ids.has(k))return false;
   ids.add(k);
   if(k==='77'&&t===1070&&/^[0-4]$/.test(v))continue;
   if(k!=='341'||t!==1005||!/^[0-9A-F]+$/i.test(v))return false;
   pointer=v.toUpperCase();
  }
  const block=blocks.get('_NONE');
  return !!pointer&&blockRecordNames.get(pointer)==='_NONE'&&block?.owner===pointer&&!block.external;
 }
 const topSequences=legacyPolylineSequences(entries.map(e=>e.r));
 for(const b of blocks.values())b.sequences=legacyPolylineSequences(b.records);
 const I=[1,0,0,1,0,0];
 const transform=(m,[x,y])=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
 const compose=(a,b)=>[
  a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],...transform(a,b.slice(4))
 ];
 let work=0,vertices=0,limited=false;
 function visit(r,m,parent,stack,sink,dimension=false,projectNew=false,sequences=topSequences){
  if(++work>50000||vertices>400000){limited=true;return false;}
  const t=type(r),rawLayer=decode(get(r,8)??'0').trim(),layer=rawLayer==='0'&&parent?parent.layer:rawLayer;
  if(n(r,60)===1)return true;
  const e={layer,...styleFromPairs(r)};
  const layerChain=parent?.layerChain?.includes(layer)?parent.layerChain:[...(parent?.layerChain??[]),layer];
  e.layerChain=layerChain;
  if(e.aci===0&&e.rgb==null){
   delete e.aci;
   if(parent?.rgb!=null)e.rgb??=parent.rgb;
   else if(parent?.aci!=null)e.aci=parent.aci;
   else if(parent)e.colorLayer=parent.colorLayer??parent.layer;
  }
  if(e.lineType?.toUpperCase()==='BYBLOCK'){e.lineType=parent?.lineType??'BYLAYER';e.lineLayer=parent?.lineLayer??parent?.layer;}
  if(!xy(r)&&!curveTypes.has(t)&&!polys.has(t))return false;
  if(t==='INSERT'||t==='DIMENSION'||t==='ARC_DIMENSION'){
   const name=key(get(r,2)),b=blocks.get(name);
   if(!b||b.external||!b.records.length||stack.includes(name)||stack.length>=16)return false;
   const isInsert=t==='INSERT', a=isInsert?pt(r,10):pt(r,12), sx=isInsert?n(r,41,1):1,sy=isInsert?n(r,42,1):1;
   const angle=isInsert?n(r,50)*Math.PI/180:0,c=Math.cos(angle),s=Math.sin(angle);
   const cols=isInsert?n(r,70,1):1,rows=isInsert?n(r,71,1):1;
   if(!a.every(Number.isFinite)||!b.base.every(Number.isFinite)||!Number.isFinite(sx)||!Number.isFinite(sy)||!sx||!sy||
      !Number.isInteger(cols)||!Number.isInteger(rows)||cols<1||rows<1||cols*rows>1000)return false;
   const next=[...stack,name];let ok=true;
   for(let row=0;row<rows&&!limited;row++)for(let col=0;col<cols&&!limited;col++){
    const bx=b.base[0]*sx-col*n(r,44),by=b.base[1]*sy-row*n(r,45);
    const matrix=compose(m,[c*sx,s*sx,-s*sy,c*sy,a[0]-c*bx+s*by,a[1]-s*bx-c*by]);
    if(!matrix.every(Number.isFinite))return false;
    for(const child of b.records){if(limited)break;if(type(child)==='VERTEX')continue;
     if(!visit(child,matrix,e,next,sink,dimension||!isInsert,false,b.sequences))ok=false;}
   }
   return ok&&!limited;
  }
  if(t==='SEQEND'||(dimension&&t==='POINT'&&key(get(r,8))==='DEFPOINTS')||(t==='ATTDEF'&&(!(n(r,70)&2)||(n(r,70)&1))))return true;
  const a=pt(r,10);let points,closed=false,strokeWidth=0;
  if(curveTypes.has(t)&&(!xy(r)||projectNew)){
   points=importedTopCurve(r,t);if(!points)return false;
  }else if(t==='LINE')points=[a,pt(r,11)];
  else if(t==='CIRCLE'||t==='ARC'||t==='ELLIPSE'){
   const b=pt(r,11),minor=n(r,40),from=t==='ELLIPSE'?n(r,41):n(r,50)*Math.PI/180;
   const end=t==='ELLIPSE'?n(r,42,2*Math.PI):t==='CIRCLE'?2*Math.PI:n(r,51)*Math.PI/180;
   const span=end-from>0?Math.min(2*Math.PI,end-from):((end-from)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);
   if(!(minor>0)||!Number.isFinite(span))return false;
   const steps=Math.max(4,Math.ceil(span/(Math.PI/64)));
   points=Array.from({length:steps+1},(_,i)=>{
    const at=from+span*i/steps,c=Math.cos(at),s=Math.sin(at);
    return t==='ELLIPSE'?[a[0]+b[0]*c-b[1]*minor*s,a[1]+b[1]*c+b[0]*minor*s]:[a[0]+minor*c,a[1]+minor*s];
   });
  }else if(polys.has(t)){
   const poly=importedPolylinePreview(r,sequences.get(r));if(!poly)return false;
   const matrix=compose(m,poly.matrix);
   const center=poly.points.map(p=>transform(matrix,p));
   const loops=poly.loops.map(loop=>loop.map(p=>transform(matrix,p)));
   const outline=[...center,...loops.flat()];
   if(outline.some(p=>!p.every(Number.isFinite)))return false;
   if((vertices+=outline.length)>400000){limited=true;return false;}
   sink.push({...e,points:outline,
    ...(poly.width?{kind:'wide',local:poly.points,m:matrix,strokeWidth:poly.width,closed:poly.closed}:
      loops.length?{kind:'poly-width',loops,center}:{kind:'path'})});
   return true;
  }else if(t==='SPLINE'){
   points=importedSplinePath(r);if(!points)return false;
  }else if(t==='HATCH'){
   if(n(r,70)===0){
    const hatch=hatchParallelPreview(r);if(!hatch)return false;
    const segments=hatch.segments.map(segment=>segment.map(p=>transform(m,p)));
    if(segments.some(a=>a.some(p=>!p.every(Number.isFinite)))||(vertices+=segments.length*2)>400000)return false;
    for(const points of segments)sink.push({...e,kind:'path',patternHatch:true,points});
    return true;
   }
   if(!solidHatchProfiles.has(r)){
    const hatch=hatchLoops(r,{preview:true});
    solidHatchProfiles.set(r,hatch?fillOutlines({type:'HATCH',loops:hatch.loops}):null);
   }
   const profile=solidHatchProfiles.get(r);if(!profile)return false;
   const loops=profile.map(loop=>loop.map(p=>transform(m,p)));
   vertices+=loops.reduce((n,l)=>n+l.length,0);
   if(vertices>400000||loops.some(l=>l.some(p=>!p.every(Number.isFinite))))return false;
   sink.push({...e,kind:'hatch',loops,points:loops.flat()});return true;
  }else if(t==='LEADER'){
   const ps=[];
   for(const [k,v] of r){
    if(k===10)ps.push([Number(v),NaN]);
    else if(k===20&&ps.length)ps.at(-1)[1]=Number(v);
   }
   if(n(r,72)!==0||ps.length<2||ps.length>4096||ps.some(p=>!p.every(Number.isFinite)))return false;
   const screen=ps.map(p=>transform(m,p));vertices+=screen.length;
   if(vertices>400000||screen.some(p=>!p.every(Number.isFinite)))return false;
   sink.push({...e,kind:'path',points:screen});
   if(n(r,71)===0)return n(r,75)===0;
   if(n(r,71)!==1||r.some(([k,v])=>k===30&&Math.abs(Number(v))>1e-8))return false;
   if(explicitNoLeaderArrow(r)){sink.at(-1).leaderNoArrow=true;return true;}
   const arrow=leaderArrow(r);if(!arrow)return false;
   const [first,second]=ps,dx=first[0]-second[0],dy=first[1]-second[1],length=Math.hypot(dx,dy);
   if(!Number.isFinite(length)||length<=1e-8)return false;
   const {block,size,aci,closedFilled}=arrow;
   const cs=dx*size/length,sn=dy*size/length;
   if(closedFilled){
    // Standard closed-filled DIMLDRBLK: unit length and half-width 1/sqrt(37).
    const half=1/Math.sqrt(37),[x,y]=first;
    const points=[[x,y],[x-cs+sn*half,y-sn-cs*half],[x-cs-sn*half,y-sn+cs*half]].map(p=>transform(m,p));
    if((vertices+=3)>400000||points.some(p=>!p.every(Number.isFinite)))return false;
    sink.push({...e,...(aci===256?{aci:undefined}:{aci,rgb:undefined}),kind:'fill',points,leaderArrow:true,leaderDefaultArrow:true});
    return true;
   }
   const [bx,by]=block.base;
   const matrix=compose(m,[cs,sn,-sn,cs,first[0]-cs*bx+sn*by,first[1]-sn*bx-cs*by]);
   const parts=[];
   const inherit=aci===256?{...e,aci:undefined}:{...e,aci,rgb:undefined};
   for(const child of block.records)if(!visit(child,matrix,inherit,stack,parts,false,false,block.sequences))return false;
   if(!parts.length)return false;
   sink.push(...parts.map(part=>({...part,leaderArrow:true})));
   // The hook geometry depends on annotation placement; still report that remaining limitation.
   return n(r,75)===0;
  }else if(t==='SOLID'||t==='TRACE'||t==='3DFACE'){
   points=t==='3DFACE'?[a,pt(r,11),pt(r,12),pt(r,13)]:[a,pt(r,11),pt(r,13),pt(r,12)];points.push(a);closed=t!=='3DFACE';
  }else if(t==='POINT')points=[a];
  else if(t==='TEXT'||t==='MTEXT'||t==='ATTDEF'||t==='ATTRIB'){
   const h=n(r,40),mt=t==='MTEXT',hJust=mt?0:n(r,72),vJust=mt?0:n(r,t==='TEXT'?73:74);
   if(t==='ATTRIB'&&(n(r,70)&1))return true;
   const anchor=!mt&&(hJust||vJust)&&get(r,11)!=null?pt(r,11):a;
   const direction=pt(r,11), angle=mt&&get(r,50)==null&&get(r,11)!=null?Math.atan2(direction[1],direction[0]):n(r,50)*Math.PI/180;
   const str=decode(r.filter(([k])=>k===1||(mt&&k===3)).map(x=>x[1]).join(''));
   const text=mt?visiblePreservedMtext(str):str;
   if(!text.trim())return true;
   if(!anchor.every(Number.isFinite)||!Number.isFinite(h)||h<=0||!Number.isFinite(angle))return false;
   const xform=compose(m,[Math.cos(angle),Math.sin(angle),-Math.sin(angle),Math.cos(angle),...anchor.slice(0,2)]);
   if(!xform.every(Number.isFinite))return false;
   sink.push({...e,kind:'text',textStyle:decode(get(r,7)??'Standard').trim(),text:text.slice(0,4000),a:xform.slice(4),h,m:xform,hJust,vJust,mtext:mt,mtextAttachment:n(r,71,1),preservedText:mt,sourceTextType:t});return true;
  }else return false;
  const local=points;points=points.map(p=>transform(m,p));
  if(points.some(p=>!p.every(Number.isFinite)))return false;
  if((vertices+=points.length)>400000){limited=true;return false;}
  sink.push({...e,kind:closed?'fill':points.length===1?'point':strokeWidth?'wide':'path',points,...(strokeWidth?{local,m,strokeWidth}:{})});return true;
 }
 for(const record of entries){
  const {r,original}=record,t=type(r);
  if((!viewAll&&(original||!extra.has(t)))||
    ['SEQEND','VERTEX'].includes(t)||
    r.some(([k,v])=>(k===67&&Number(v)!==0)||(k===410&&v.trim().toUpperCase()!=='MODEL')))continue;
  if(limited){missing[t]=(missing[t]??0)+1;continue;}
  const parts=[],complete=visit(r,I,null,[],parts,false,!viewAll&&curveTypes.has(t));
  if(parts.length){shown[t]=(shown[t]??0)+1;if((curveTypes.has(t)||polys.has(t))&&!record.original)projected[t]=(projected[t]??0)+1;previews.push({type:t,handle:get(r,5)?.trim().toUpperCase(),complete,parts});}
  if(!complete)missing[t]=(missing[t]??0)+1;
 }
 return {previews,shown,missing,projected};
}
