"use strict";

class LispCadObjects{
 constructor(bridge){
  this.b=bridge;this.refs=new WeakMap();this.cached=new Map();
  this.app=this.ref('application');this.doc=this.ref('document');
  this.model=this.ref('model');this.layers=this.ref('layers');this.textStyles=this.ref('textStyles');
  this.blocks=this.ref('blocks');bridge.axBlocks=new Map();
  this.selectionSets=this.ref('selectionSets');this.sets=new Map();
 }
 ref(kind,key){
  const id=kind+':'+(key??'');
  if(!this.cached.has(id)){
   const handle=Object.freeze(Object.create(null));
   this.refs.set(handle,{kind,key});this.cached.set(id,handle);
  }
  return this.cached.get(id);
 }
 has(handle){return this.refs.has(handle)}
 type(o){const kind=this.require(o).kind;return kind==='variant'?'VARIANT':kind==='pointArray'?'SAFEARRAY':'VLA-OBJECT';}
 intersectionEntity(e){return e&&['LINE','ARC','CIRCLE','LWPOLYLINE'].includes(e.type);}
 invoke(o,k,args){
  const method=this.key(k);
  if(method==='EXPLODE'&&!args.length)return this.explode(o);
  if(method==='SELECT'&&args.length)return this.select(o,args[0],args.slice(1));
  if(method==='DELETE'&&!args.length)return this.delete(o);
  if(method!=='INTERSECTWITH')throw new LispMissingFunction('VLAX-INVOKE-METHOD:'+method);
  if(args.length!==2||args[1]!==0)throw Error('IntersectWith supports only acExtendNone (0)');
  const a=this.b.data.find(e=>e.id===this.entityId(o)),b=this.b.data.find(e=>e.id===this.entityId(args[0]));
  if(!this.intersectionEntity(a)||!this.intersectionEntity(b))throw new LispMissingFunction('INTERSECTWITH:'+a.type+'/'+b.type);
  const intersect=typeof module==='undefined'?intersects:require('./snap').intersects;
  const pts=[];
  for(const p of intersect(a,b)){
   if(!p.every(Number.isFinite))throw Error('Invalid intersection result');
   if(!pts.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<=1e-8))pts.push(p);
  }
  return this.variant(pts.length?this.pointArray(pts.flat()):null);
 }
 require(handle,kind){
  const ref=this.refs.get(handle);
  if(!ref||kind&&ref.kind!==kind)throw Error('Invalid CAD object');
  return ref;
 }
 entity(n){
  if(!Number.isInteger(n)||!this.b.data.some(e=>e.id===n))throw Error('CAD entity not found');
  return this.ref('entity',n);
 }
 entityId(o){
  const {key}=this.require(o,'entity');
  if(!this.b.data.some(e=>e.id===key))throw Error('CAD entity was erased');
  return key;
 }
 point(a){
  if(!Array.isArray(a)||![2,3].includes(a.length)||!a.every(Number.isFinite))throw Error('Expected a two- or three-coordinate point');
  return [a[0],a[1],a[2]??0];
 }
 value(kind,key){const o=Object.freeze(Object.create(null));this.refs.set(o,{kind,key});return o;}
 pointArray(value){return this.value('pointArray',value);}
 variant(value){return this.value('variant',value);}
 arrayValues(o){return this.require(o,'pointArray').key.slice();}
 segments(e){return (typeof module==='undefined'?polySegments:require('./geometry').polySegments)(e);}
 textBounds(e){
  const render=this.b.dxtTextReview??(typeof dxtReviewTextPoints==='function'?dxtReviewTextPoints:null);
  if(render)return render(e);
  // Headless runtime fallback. Browser uses its rendered annotation footprint.
  const lines=e.text.split('\n'),span=e.h*(1+(lines.length-1)*1.3),attachment=(e.mtextAttachment??1)-1;
  const top=e.mtext?Math.floor(attachment/3)*span/2:([e.h,e.h,e.h/2,0][e.vJust??0]??e.h);
  const align=e.mtext?attachment%3:e.hJust??0,c=Math.cos(e.angle??0),s=Math.sin(e.angle??0);
  return lines.flatMap((line,i)=>{
   if(!line.trim())return [];
   const w=Array.from(line).reduce((n,ch)=>n+(ch.codePointAt(0)>255?1:.56)*e.h,0);
   const left=align===1?-w/2:align===2?-w:0,y=top-i*e.h*1.3;
   return [[left,y],[left+w,y],[left+w,y-e.h],[left,y-e.h]].map(([u,v])=>[e.a[0]+u*c-v*s,e.a[1]+u*s+v*c,e.a[2]??0]);
  });
 }
 canBound(e){return Boolean(e&&['LINE','POINT','TEXT','CIRCLE','LWPOLYLINE','ARC'].includes(e.type));}
 boundPoints(e){
  if(e.type==='LINE')return [e.a,e.b];
  if(e.type==='POINT')return [e.a];
  if(e.type==='TEXT')return this.textBounds(e);
  if(e.type==='CIRCLE')return [[e.a[0]-e.r,e.a[1]-e.r,e.a[2]],[e.a[0]+e.r,e.a[1]+e.r,e.a[2]]];
  if(e.type==='LWPOLYLINE')return e.bulges?.some(Boolean)?this.segments(e).flatMap(part=>this.boundPoints(part)):e.vertices;
  if(e.type==='ARC'){
   const sweep=ang(e.end-e.start);
   const angles=[e.start,e.end,...[0,Math.PI/2,Math.PI,3*Math.PI/2].filter(a=>ang(a-e.start)<=sweep+1e-10)];
   return angles.map(a=>[e.a[0]+e.r*Math.cos(a),e.a[1]+e.r*Math.sin(a),e.a[2]]);
  }
  throw new LispMissingFunction('VLA-GETBOUNDINGBOX:'+e.type);
 }
 limits(points){
  if(!points?.length||points.some(p=>!p?.every(Number.isFinite)))throw Error('Invalid bounding box geometry');
  return [Math.min,Math.max].map(fn=>[0,1,2].map(i=>points.reduce((v,p)=>fn(v,p[i]??0),points[0][i]??0)));
 }
 boundingBox(o){return this.limits(this.boundPoints(this.b.data.find(e=>e.id===this.entityId(o))));}
 activeSelection(ref){return ref.kind==='selectionSet'&&this.sets.get(ref.key.name)===ref.key;}
 selectionMembers(o){
  const ref=this.require(o,'selectionSet');
  if(!this.activeSelection(ref))throw Error('CAD selection set was deleted');
  const existing=new Set(this.b.data.map(e=>e.id));
  return ref.key.members.filter(id=>existing.has(id));
 }
 select(o,mode,args){
  const ref=this.require(o,'selectionSet');
  if(!this.activeSelection(ref))throw Error('CAD selection set was deleted');
  if(mode===5&&!args.length){ref.key.members=this.b.data.map(e=>e.id);return null;}
  if(![0,1].includes(mode)||args.length!==2)throw Error('Supported selection modes: Window, Crossing, or unfiltered All');
  const a=this.point(args[0]),b=this.point(args[1]),lo=a.map((n,i)=>Math.min(n,b[i])),hi=a.map((n,i)=>Math.max(n,b[i]));
  if(lo[0]===hi[0]||lo[1]===hi[1])throw Error('Selection window has no area');
  const intersectsEdge=typeof module==='undefined'?intersects:require('./snap').intersects;
  const polygon=[[lo[0],lo[1],0],[hi[0],lo[1],0],[hi[0],hi[1],0],[lo[0],hi[1],0]];
  const edges=polygon.map((p,i)=>({type:'LINE',a:p,b:polygon[(i+1)%4]}));
  const within=p=>[0,1,2].every(i=>p[i]>=lo[i]-1e-9&&p[i]<=hi[i]+1e-9);
  const hits=e=>{
   if(!this.canBound(e))return false;
   const points=this.boundPoints(e);
   if(!points.length)return false;
   if(mode===0)return points.every(within);
   const [min,max]=this.limits(points);
   if([0,1,2].some(i=>max[i]<lo[i]-1e-9||min[i]>hi[i]+1e-9))return false;
   if(points.some(within)||e.type==='TEXT')return true;
   if(e.type==='POINT')return false;
   return (e.type==='LWPOLYLINE'?this.segments(e):[e]).some(g=>edges.some(edge=>intersectsEdge(g,edge).length));
  };
  ref.key.members=this.b.data.filter(hits).map(e=>e.id);return null;
 }
 delete(o){
  const ref=this.require(o);
  if(ref.kind==='selectionSet'){
   if(!this.activeSelection(ref))throw Error('CAD selection set was deleted');
   this.sets.delete(ref.key.name);return null;
  }
  if(ref.kind==='block'){
   if(ref.key.sealed)throw Error('참조가 있는 블록 정의는 삭제할 수 없습니다.');
   this.b.axBlocks.delete(ref.key.name.toUpperCase());return null;
  }
  const id=this.entityId(o);this.b.data=this.b.data.filter(e=>e.id!==id);return null;
 }
 explode(o){
  const e=this.b.data.find(row=>row.id===this.entityId(o));
  if(e.type!=='LWPOLYLINE')throw Error('VLA-EXPLODE supports planar lightweight polylines only');
  const {layer,aci,rgb,lineType,lineWeight,entityLineScale,transparency}=e;
  const start=this.b.id;
  const pieces=this.segments(e).map((part,i)=>validate({...part,id:start+i,layer,aci,rgb,lineType,lineWeight,entityLineScale,transparency}));
  this.b.data.push(...pieces);this.b.id+=pieces.length;
  // ActiveX Explode does not erase the original; the caller decides whether to erase it.
  return this.variant(this.pointArray(pieces.map(part=>this.entity(part.id))));
 }
 props(o){
  const {kind,key}=this.require(o);
  switch(kind){
   case 'application':return {ACTIVEDOCUMENT:this.doc};
   case 'document':return {NAME:this.b.variables.DWGNAME??'Drawing1.dxf',MODELSPACE:this.model,LAYERS:this.layers,BLOCKS:this.blocks,TEXTSTYLES:this.textStyles,SELECTIONSETS:this.selectionSets,ACTIVETEXTSTYLE:this.ref('textStyle',this.b.styleState?.activeText??'Standard')};
   case 'model':return {COUNT:this.b.data.length,NAME:'*Model_Space'};
   case 'blocks':return {COUNT:this.b.axBlocks.size};
   case 'block':return {COUNT:key.parts.length,NAME:key.name};
   case 'selectionSets':return {COUNT:this.sets.size};
   case 'selectionSet':return {COUNT:this.selectionMembers(o).length,NAME:key.displayName};
   case 'layers':return {COUNT:this.b.tableRows('LAYER').length};
   case 'layer':return {NAME:key,PLOTTABLE:cdr(this.b.tableSearch('LAYER',key)?.find(p=>car(p)===290))===0?0:-1};
   case 'textStyles':return {COUNT:this.b.tableRows('STYLE').length};
   case 'textStyle':{
    const row=this.b.tableSearch('STYLE',key),field=n=>cdr(row.find(p=>car(p)===n));
    return {NAME:key,FONTFILE:field(3)??'',BIGFONTFILE:field(4)??'',HEIGHT:field(40)??0};
   }
   case 'entity':{
    const e=this.b.data.find(e=>e.id===this.entityId(o)),type={LINE:'AcDbLine',ARC:'AcDbArc',CIRCLE:'AcDbCircle',POINT:'AcDbPoint',INSERT:'AcDbBlockReference',TEXT:e.sourceTextType==='TEXT'?'AcDbText':'AcDbMText',LWPOLYLINE:'AcDbPolyline',DIMENSION:'AcDbDimension'}[e.type];
    if(!type)throw Error('Unsupported CAD object type');
    return {OBJECTNAME:type,LAYER:e.layer};
   }
  }
 }
 key(p){
  if(typeof p!=='string'&&typeof p!=='symbol')throw Error('Expected a CAD property name');
  return String(name(p)??p).toUpperCase();
 }
 available(o,p){return Object.hasOwn(this.props(o),this.key(p))}
 writable(o,p){
  const {kind}=this.require(o),k=this.key(p);
  return Boolean(this.b.styleState)&&(kind==='textStyle'&&['FONTFILE','BIGFONTFILE','HEIGHT'].includes(k)||kind==='document'&&k==='ACTIVETEXTSTYLE');
 }
 put(o,p,v){
  const {kind}=this.require(o),k=this.key(p);
  if(!this.writable(o,k))throw Error('Unsupported writable CAD property: '+k);
  if(kind==='textStyle')return this.putText(o,{FONTFILE:'font',BIGFONTFILE:'big',HEIGHT:'height'}[k],v);
  const {key}=this.require(v,'textStyle'),state=this.b.writableStyles();
  if(!findDrawingStyle(state.text,key))throw Error('Text style not found');
  state.activeText=key;this.b.styleDirty=true;return null;
 }
 get(o,p){
  const fields=this.props(o),key=this.key(p);
  if(!Object.hasOwn(fields,key))throw new LispMissingFunction('VLA-GET-'+key);
  return fields[key];
 }
 add(o,n,blockName){
  const {kind}=this.require(o);
  if(kind==='blocks'){
   this.b.writableStyles();
   if(typeof blockName!=='string'||!/^[A-Za-z0-9_$-]{1,64}$/.test(blockName)||this.b.tableSearch('BLOCK',blockName)||this.b.axBlocks.size>=128)
    throw Error('블록 이름이 이미 있거나 지원 범위를 벗어났습니다.');
   const base=this.point(n);
   if(Math.abs(base[2])>1e-8)throw Error('블록 기준점은 XY 평면에 있어야 합니다.');
   const row={name:blockName,base,parts:[],sealed:false};
   this.b.axBlocks.set(blockName.toUpperCase(),row);return this.value('block',row);
  }
  if(kind==='selectionSets'){
   if(typeof n!=='string'||!n.trim()||n.length>255||/[\x00-\x1f]/.test(n))throw Error('Invalid CAD selection set name');
   const name=n.toUpperCase();
   if(this.sets.has(name)||this.sets.size>=128)throw Error('CAD selection set already exists or limit exceeded');
   const entry={name,displayName:n,members:[]};
   entry.ref=this.value('selectionSet',entry);this.sets.set(name,entry);return entry.ref;
  }
  if(kind==='layers')return this.ref('layer',this.b.setLayer(n));
  if(kind!=='textStyles')throw new LispMissingFunction('VLA-ADD:'+kind);
  const state=this.b.writableStyles(),old=findDrawingStyle(state.text,n);
  if(old)return this.ref('textStyle',old.name);
  const identifier=validateDrawingStyleName(n);
  if(state.text.length>=128)throw Error('Text style limit');
  state.text.push({name:identifier,font:'txt',big:'',height:0});this.b.styleDirty=true;
  return this.ref('textStyle',identifier);
 }
 putText(o,k,v){
  const {key}=this.require(o,'textStyle'),state=this.b.writableStyles(),r=findDrawingStyle(state.text,key);
  if(!r)throw Error('Text style not found');
  if(k==='height'?!validLispStyleHeight(v):!validLispStyleFont(v))throw Error('Invalid text style property');
  r[k]=v;this.b.styleDirty=true;return null;
 }
 item(o,i){
  const {kind}=this.require(o);
  if(kind==='model'&&Number.isInteger(i)&&i>=0&&i<this.b.data.length)return this.entity(this.b.data[i].id);
  if(kind==='selectionSets'){
   const entry=Number.isInteger(i)?[...this.sets.values()][i]:typeof i==='string'?this.sets.get(i.toUpperCase()):null;
   if(entry)return entry.ref;
  }
  if(kind==='selectionSet'){
   const id=Number.isInteger(i)?this.selectionMembers(o)[i]:null;
   if(id!=null)return this.entity(id);
  }
  if(kind==='layers'){
   const rows=this.b.tableRows('LAYER');
   const row=Number.isInteger(i)?rows[i]:typeof i==='string'?this.b.tableSearch('LAYER',i):null;
   if(row)return this.ref('layer',cdr(row.find(p=>car(p)===2)));
  }
  if(kind==='textStyles'){
   const rows=this.b.tableRows('STYLE');
   const row=Number.isInteger(i)?rows[i]:typeof i==='string'?this.b.tableSearch('STYLE',i):null;
   if(row)return this.ref('textStyle',cdr(row.find(p=>car(p)===2)));
  }
  throw Error('CAD collection item not found');
 }
 dimension(o,operation,v){
  const id=this.entityId(o),e=this.b.data.find(x=>x.id===id),state=this.b.writableStyles();
  if(e.type!=='DIMENSION')throw Error('Expected native dimension entity');
  const style=findDrawingStyle(state.dim,operation==='style'?v:e.dimStyle??'Standard');
  if(!style)throw Error('Dimension style not found');
  if(operation==='scale'){
   if(!validDimOverride('DIMSCALE',v))throw Error('Invalid dimension scale');
   e.dimScale=v;
  }
  e.dimStyle=style.name;return null;
 }
 addLine(o,a,b){
  return this.addPrimitive(o,{type:'LINE',a:this.point(a),b:this.point(b)});
 }
 addDimRotated(o,a,b,p,axis){
  this.require(o,'model');
  return this.entity(this.b.addCommandGeometry({type:'DIMENSION',kind:'DIMLINEAR',a:this.point(a),b:this.point(b),p:this.point(p),axis}));
 }
 addCircle(o,a,r){
  return this.addPrimitive(o,{type:'CIRCLE',a:this.point(a),r});
 }
 addPrimitive(o,entity){
  const ref=this.require(o);
  if(ref.kind==='model'){
   if(entity.type==='LINE')return this.entity(this.b.make([cons(0,'LINE'),cons(8,this.b.variables.CLAYER),cons(10,entity.a),cons(11,entity.b)]));
   if(entity.type==='CIRCLE')return this.entity(this.b.make([cons(0,'CIRCLE'),cons(8,this.b.variables.CLAYER),cons(10,entity.a),cons(40,entity.r)]));
   return this.entity(this.b.addCommandGeometry(entity));
  }
  if(ref.kind!=='block')throw Error('Invalid CAD object');
  if(ref.key.sealed||ref.key.parts.length>=256)
   throw Error('새 2D 블록에만 형상을 추가할 수 있습니다.');
  const e=validate({...entity,layer:'0'});
  ref.key.parts.push(e);return this.value('blockEntity',{owner:ref.key,e});
 }
 insertBlock(o,p,n,sx,sy,sz,angle){
  this.require(o,'model');
  const def=typeof n==='string'?this.b.axBlocks.get(n.toUpperCase()):null;
  if(!def||!def.parts.length||sx!==1||sy!==1||sz!==1||angle!==0)
   throw Error('이 드로잉에서 준비한 2D 블록의 무회전·단위 축척 삽입만 지원합니다.');
  const id=this.b.addCommandGeometry({type:'INSERT',a:this.point(p),blockName:def.name,blockBase:def.base,blockParts:structuredClone(def.parts)});
  def.sealed=true;return this.entity(id);
 }
 editEntity(o){
  const ref=this.require(o);
  if(ref.kind==='blockEntity'){
   if(ref.key.owner.sealed)throw Error('삽입된 블록의 정의는 편집할 수 없습니다.');
   return ref.key.e;
  }
  return this.b.data.find(e=>e.id===this.entityId(o));
 }
 setEntityAppearance(o,key,value){
  if(key==='lineType'&&(typeof value!=='string'||!value||(!/^(BYLAYER|BYBLOCK)$/i.test(value)&&!this.b.tableSearch('LTYPE',value))))
   throw Error('유효한 선종류가 필요합니다.');
  if(key==='entityLineScale'&&(!Number.isFinite(value)||value<=0))throw Error('유효한 선종류 축척이 필요합니다.');
  if(key==='lineWeight'&&(!Number.isInteger(value)||value< -3||value>211))throw Error('유효한 선가중치가 필요합니다.');
  this.editEntity(o)[key]=value;return null;
 }
}
