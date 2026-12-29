"use strict";

function filledDimensionHead(tip,intoSpan,size,aci){
 const base=off(tip,intoSpan,size),normal=[-intoSpan[1],intoSpan[0]];
 const half=size/Math.sqrt(37);
 return {type:'SOLID',vertices:[tip,off(base,normal,half),off(base,normal,-half)],aci};
}

function styledDimension(e,parts,s,styles){
 const scale=s.DIMSCALE>0?s.DIMSCALE:1;
 const textStyle=findDrawingStyle(styles.text,s.DIMTXSTY);
 const size=Math.min(100000,Math.max(.01,(textStyle?.height>0?textStyle.height:s.DIMTXT)*scale));
 const h=Number.isFinite(e.dimHeight)&&e.dimHeight>0?e.dimHeight:size;
 const arrow=s.DIMASZ*scale, gap=s.DIMGAP*scale;
 const linear=e.kind==='DIMLINEAR'||e.kind==='DIMALIGNED';
 const closedCurveArrow=e.closedCurveArrow&&!findDrawingStyle(styles.dim,e.dimStyle??'Standard')?.legacyArrow;
 let raw,prefix='',pos,angle=0;
 if(linear){
  const [line]=parts;
  const u=unit(vv(line.a,line.b)),n=[-u[1],u[0]];
  raw=norm2(vv(line.a,line.b));
  angle=s.DIMTIH?0:theta(line.a,line.b)%Math.PI;
  const toward=(Math.sign(dot2(vv(e.a,line.a),n))||Math.sign(dot2(vv(e.b,line.b),n))||1);
  pos=off(off(line.a,vv(line.a,line.b),.5),n,s.DIMTAD?(s.DIMTAD===4?-toward:toward)*gap:h*.35);
  const out=[{...line,aci:s.DIMCLRD}];
  if(arrow>1e-8){
   const unmodeled=findDrawingStyle(styles.dim,e.dimStyle??'Standard')?.legacyArrow;
   const reverse=[-u[0],-u[1]];
   if(!unmodeled&&raw>2*arrow+1e-8)
    out.push(filledDimensionHead(line.a,u,arrow,s.DIMCLRD),filledDimensionHead(line.b,reverse,arrow,s.DIMCLRD));
   else if(!unmodeled&&s.DIMATFIT===3&&s.DIMTOFL===1&&s.DIMTMOVE===0&&!s.DIMSOXD&&!s.DIMTIX){
    // Keep the measured line first: DIMENSION group 10 uses its original anchor.
    for(const [tip,outward] of [[line.a,reverse],[line.b,u]]){
     out.push(filledDimensionHead(tip,outward,arrow,s.DIMCLRD),
      {...G(off(tip,outward,arrow),off(tip,outward,2*arrow)),aci:s.DIMCLRD});
    }
   }else if(unmodeled||!s.DIMSOXD)
    out.push({...tick(line.a,u,arrow),aci:s.DIMCLRD},{...tick(line.b,u,arrow),aci:s.DIMCLRD});
  }
  if(!e.hideExtensions)for(const [from,to,suppressed] of [[e.a,line.a,s.DIMSE1],[e.b,line.b,s.DIMSE2]]){
   if(suppressed)continue;
   const d=norm2(vv(from,to));
   if(d>1e-8){
    const direction=unit(vv(from,to));
    const minOffset=s.DIMEXO*scale, fixedOffset=s.DIMFXLON?d-s.DIMFXL*scale:0;
    const start=off(from,direction,Math.min(d,Math.max(minOffset,fixedOffset)));
    const end=off(to,direction,s.DIMEXE*scale);
    if(norm2(vv(start,end))>1e-8)out.push({...G(start,end),aci:s.DIMCLRE});
   }
  }
  parts=out;
 }else{
  parts=parts.filter(part=>part.type!=='TEXT').map(part=>({...part,aci:s.DIMCLRD}));
  pos=off(e.p,[0,1],gap);
  if(e.kind==='DIMANGULAR'){
   const sweep=ang(theta(e.a,e.c)-theta(e.a,e.b));raw=Math.min(sweep,2*Math.PI-sweep);
  }else{
   raw=norm2(vv(e.a,e.b));
   if(e.kind==='DIMRADIUS'||e.kind==='DIMDIAMETER'){
    const u=unit(vv(e.a,e.b));
    if(arrow>1e-8&&closedCurveArrow){
     const outside=e.outsideOnly||dot2(vv(e.b,e.p),u)>1e-8||raw<arrow;
     const into=outside?u:[-u[0],-u[1]];
     parts[0]=filledDimensionHead(e.b,into,arrow,s.DIMCLRD);
     if(e.kind==='DIMDIAMETER'&&!outside&&raw>arrow)
      parts.push(filledDimensionHead(off(e.a,vv(e.a,e.b),-1),u,arrow,s.DIMCLRD));
    }else if(arrow>1e-8)parts[0]={...tick(e.b,u,arrow),aci:s.DIMCLRD};
    else parts.shift();
    if(e.kind==='DIMDIAMETER'){raw*=2;prefix='⌀';}else prefix='R';
   }else if(e.kind==='DIMARC'){
    raw*=ang(theta(e.a,e.c)-theta(e.a,e.b));prefix='호 ';
   }
  }
  if(closedCurveArrow&&arrow>1e-8&&(e.kind==='DIMANGULAR'||e.kind==='DIMARC')){
   const curve=parts[0];
   if(curve?.type==='ARC'){
    const sweep=ang(curve.end-curve.start);
    const outside=curve.r*sweep<=2*arrow;
    for(const [theta,sign] of [[curve.start,1],[curve.end,-1]]){
     const direction=sign*(outside?-1:1);
     const tangent=[-Math.sin(theta)*direction,Math.cos(theta)*direction];
     parts.push(filledDimensionHead(at(curve,theta),tangent,arrow,s.DIMCLRD));
    }
   }
  }
 }
 const angular=e.kind==='DIMANGULAR',dec=s.DIMADEC<0?s.DIMDEC:s.DIMADEC;
 const label=angular
  ?(s.DIMAUNIT===2?dimNumber(raw*200/Math.PI,dec,s.DIMAZIN<<2,46)+'g':
    s.DIMAUNIT===3?dimNumber(raw,dec,s.DIMAZIN<<2,46)+'r':
    dimNumber(raw*180/Math.PI,dec,s.DIMAZIN<<2,46)+'°')
  :prefix+dimNumber(raw*s.DIMLFAC,s.DIMDEC,s.DIMZIN,s.DIMDSEP,s.DIMLUNIT===1);
 parts.push({...TXT(pos,label,h,angle),textStyle:textStyle?.name,aci:s.DIMCLRT,...(linear?{mtextAttachment:8}:{})});
 return parts;
}

function dimensionParts(e,styles=null){
 // Browser drawing styles are snapshots; mutable runtime callers can opt out
 // of caching. The cached object never outlives its style snapshot.
 const cached=styles&&Object.isFrozen(styles)?dimensionCache.get(e):null;
 if(cached?.styles===styles)return cached.parts;
 let out;
 if(e.kind==='DIMLINEAR'||e.kind==='DIMALIGNED'){
  out=linearGraphics(e.a,e.b,e.p,e.kind==='DIMALIGNED',e.axis,!e.hideExtensions).out;
 }else if(e.kind==='DIMARC'){
  out=curveGraphics('DIMARC',ARC(e.a,norm2(vv(e.a,e.b)),theta(e.a,e.b),theta(e.a,e.c)),e.p);
 }else if(e.kind==='DIMANGULAR'){
  out=angularGraphics(e.a,e.b,e.c,e.p);
 }else{
  const r=norm2(vv(e.a,e.b)),u=unit(vv(e.a,e.b)),h=Math.max(.2,Math.min(2.5,r*.3));
  const dia=e.kind==='DIMDIAMETER';
  out=[tick(e.b,u,h),TXT(off(e.p,[0,1],h*.35),dia?'⌀'+numText(2*r):'R'+numText(r),h)];
  if(!e.outsideOnly)out.push(G(dia?off(e.a,vv(e.a,e.b),-1):e.a,e.b));
  if(norm2(vv(e.b,e.p))>1e-8)out.push(G(e.b,e.p));
 }
 const settings=styles?dimensionStyleSettings(e,styles):null;
 if(settings)out=styledDimension(e,out,settings,styles);
 else if(Number.isFinite(e.dimHeight)&&e.dimHeight>0)out=out.map(part=>part.type==='TEXT'?{...part,h:e.dimHeight}:part);
 if(e.textOverride!=null)out=out.map(part=>part.type==='TEXT'?{...part,text:e.textOverride.replaceAll('<>',part.text)}:part);
 if(styles&&Object.isFrozen(styles))dimensionCache.set(e,{styles,parts:out});
 return out;
}

function pointPairs(code,p){return [[code,p[0]],[code+10,p[1]],[code+20,p[2]??0]];}

function dimensionPairs(e,handle,owner,layer,block,legacyText,styles){
 const parts=dimensionParts(e,styles),label=parts.find(part=>part.type==='TEXT');
 const type=dimensionTypes[e.kind],flag=(e.hideExtensions?1:0)|(e.outsideOnly?2:0)|(e.closedCurveArrow?4:0);
 const def=type===3?off(e.a,vv(e.a,e.b),-1):type===4?e.a:type<=1?parts[0].a:e.p;
 const overrides=Object.entries({...e.dimOverrides,...(Number.isFinite(e.dimScale)?{DIMSCALE:e.dimScale}:{})})
  .filter(([key,value])=>validDimOverride(key,value)).map(([key,value])=>[1,'DO:'+key+'='+dxfText(String(value),legacyText)]);
 const groups=[[0,type===8?'ARC_DIMENSION':'DIMENSION'],[5,handle],[330,owner],[102,'{DRAFTOPS_DIM'],[90,flag],...(Number.isFinite(e.dimHeight)?[[40,e.dimHeight]]:[]),...pointPairs(10,e.p),...overrides,[102,'}'],
  [100,'AcDbEntity'],[8,layer],...stylePairs(e),[100,'AcDbDimension'],[280,0],[2,block],[3,e.dimStyle??'Standard'],
  ...pointPairs(10,def),...pointPairs(11,label.a),[70,32+type],[71,5],[1,e.textOverride==null?'<>':dxfText(e.textOverride,legacyText)]];
 if(type<=1){
  groups.push([100,'AcDbAlignedDimension'],...pointPairs(13,e.a),...pointPairs(14,e.b));
  if(type===0)groups.push([50,(e.axis??0)*180/Math.PI],[100,'AcDbRotatedDimension']);
 }else if(type===8){
  groups.push([100,'AcDbArcDimension'],...pointPairs(13,e.b),...pointPairs(14,e.c),...pointPairs(15,e.a),[40,0],[41,0],[70,0],[71,0],...pointPairs(16,[0,0,0]),...pointPairs(17,[0,0,0]));
 }else if(type===5){
  groups.push([100,'AcDb3PointAngularDimension'],...pointPairs(13,e.b),...pointPairs(14,e.c),...pointPairs(15,e.a),...pointPairs(16,e.p));
 }else groups.push([100,type===3?'AcDbDiametricDimension':'AcDbRadialDimension'],...pointPairs(15,e.b));
 return groups;
}

function readDimensionRecord(raw,visible=x=>x){
 const marker=raw.findIndex(([k,v])=>k===102&&v.trim()==='{DRAFTOPS_DIM');
 if(marker<0)return null;
 const markerEnd=raw.findIndex(([k,v],i)=>i>marker&&k===102&&v.trim()==='}');
 if(markerEnd<0)return null;
 const app=raw.slice(marker+1,markerEnd);
 const entity=raw.slice(raw.findIndex(([k,v])=>k===100&&v.trim()==='AcDbDimension'));
 const val=(rows,k)=>rows.find(pair=>pair[0]===k)?.[1];
 const p=(rows,k)=>[Number(val(rows,k)??NaN),Number(val(rows,k+10)??NaN),Number(val(rows,k+20)??0)];
 const type=Number(val(entity,70))&31,kind=Object.keys(dimensionTypes).find(n=>dimensionTypes[n]===type);
 const flags=Number(val(app,90)??0);
 if(!kind)return null;
 const e={type:'DIMENSION',kind,a:p(entity,13),b:p(entity,14),p:p(app,10)};
 if(type===0)e.axis=Number(val(entity,50)??0)*Math.PI/180;
 if(type===5||type===8){e.a=p(entity,15);e.b=p(entity,13);e.c=p(entity,14);}
 if(type===4||type===3){
  e.b=p(entity,15);
  const d=p(entity,10);
  e.a=type===4?d:off(d,vv(d,e.b),.5);
 }
 if(flags&1)e.hideExtensions=true;
 if(flags&2)e.outsideOnly=true;
 if(flags&4)e.closedCurveArrow=true;
 const style=visible(val(entity,3)??'Standard'),height=Number(val(app,40));
 if(style&&!/[\x00-\x1f<>/\\":;?*|=]/.test(style))e.dimStyle=style;
 for(const [code,entry] of app)if(code===1){
  const match=/^DO:(DIM[A-Z]+)=(.*)$/.exec(entry);if(!match)continue;
  const [,key,raw]=match,value=key==='DIMTXSTY'?visible(raw):Number(raw);
  if(validDimOverride(key,value))(e.dimOverrides??={})[key]=value;
 }
 if(Number.isFinite(height)&&height>0&&height<=100000)e.dimHeight=height;
 const text=val(entity,1);
 if(text!=null&&text!=='<>')e.textOverride=visible(text).replace(/\\([\\{}])/g,'$1');
 try{validate(e);dimensionParts(e);return e;}catch{return null;}
}

function createDimensionBlocks(next,existing=[]){
 const names=new Set(existing.map(String)),blocks=[];
 let serial=1;
 return {blocks,add(e){
  let name;
  do{name='*D'+serial++;}while(names.has(name.toUpperCase()));
  names.add(name.toUpperCase());
  blocks.push({e,name,handle:next()});
  return name;
 }};
}

function dimensionBlockRecord(block,owner){
 return [[0,'BLOCK_RECORD'],[5,block.handle],[330,owner],[100,'AcDbSymbolTableRecord'],[100,'AcDbBlockTableRecord'],[2,block.name]];
}

function dimensionBlockPairs(block,next,legacyText=false,styles){
 const {e,name,handle}=block;
 return [[0,'BLOCK'],[5,next()],[330,handle],[100,'AcDbEntity'],[8,'0'],[100,'AcDbBlockBegin'],[2,name],
  [70,1],[10,0],[20,0],[30,0],[3,name],[1,''],
  ...dimensionParts(e,styles).flatMap(part=>dxfEntityPairs(part,next(),handle,'0',legacyText)),
  [0,'ENDBLK'],[5,next()],[330,handle],[100,'AcDbEntity'],[8,'0'],[100,'AcDbBlockEnd']];
}
