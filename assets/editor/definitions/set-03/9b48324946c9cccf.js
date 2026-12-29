"use strict";

function sketchBounds(e){
 if(sketchBoundsCache.has(e))return sketchBoundsCache.get(e);
 let bounds=null;
 if(e.type==='CIRCLE'||e.type==='ARC')bounds=[e.a[0]-e.r,e.a[1]-e.r,e.a[0]+e.r,e.a[1]+e.r];
 else if(e.type==='LINE')bounds=[Math.min(e.a[0],e.b[0]),Math.min(e.a[1],e.b[1]),Math.max(e.a[0],e.b[0]),Math.max(e.a[1],e.b[1])];
 // Keep anything with less predictable display bounds (text, dims, fills) uncropped.
 sketchBoundsCache.set(e,bounds);return bounds;
}

function sketchIntersects(e,loX,loY,hiX,hiY){
 const b=sketchBounds(e);
 return !b||b[2]>=loX&&b[0]<=hiX&&b[3]>=loY&&b[1]<=hiY;
}

function nearbySnapEntities(p,entities,modes){
 if(entities.length<1000||modes.includes('APP'))return entities;
 const margin=aperture/zoom;
 return entities.filter(e=>sketchIntersects(e,p[0]-margin,p[1]-margin,p[0]+margin,p[1]+margin));
}

function fitPoints(points,padding=86){
 let xmin=Infinity,ymin=Infinity,xmax=-Infinity,ymax=-Infinity;
 for(const [x,y] of points){xmin=Math.min(xmin,x);ymin=Math.min(ymin,y);xmax=Math.max(xmax,x);ymax=Math.max(ymax,y);}
 if(xmin===Infinity){zoom=8;ox=width/2;oy=height/2;refreshSnap();render();return;}
 zoom=Math.max(.00001,Math.min(Math.max(40,width-padding)/Math.max(1e-9,xmax-xmin),Math.max(40,height-padding)/Math.max(1e-9,ymax-ymin),10000));
 ox=width/2-(xmin+xmax)/2*zoom;oy=height/2+(ymin+ymax)/2*zoom;refreshSnap();render();
}

function fit(save=true){
 if(save)rememberView();
 fitPoints([...model.flatMap(displayCurve),...(meta?.overlay??[]).flatMap(e=>e.type==='poly'?polyVisible(e):[e.a]),
  ...(meta?.blockPreview?.previews??[]).flatMap(g=>g.parts.filter(importPreviewVisible).flatMap(p=>p.points??[p.a]))]);
 if(meta?.blockPreview)importedFitZoom.set(meta.blockPreview,zoom);
}

function mouseRender(){
 if(pointerFrame)return;
 pointerFrame=requestAnimationFrame(()=>{
  pointerFrame=0;
  refreshSnap();render();
 });
}

function path(ps,color,thick=1,dash=[]){
 if(ps.length<2)return;ctx.strokeStyle=color;ctx.lineWidth=thick;ctx.setLineDash(dash);ctx.beginPath();
 ps.forEach((p,i)=>{const a=w2s(p);i?ctx.lineTo(...a):ctx.moveTo(...a)});ctx.stroke();ctx.setLineDash([]);
}

function constructionStroke(e){
 const u=unit(vv(e.a,e.b));
 const span=Math.max(...[[0,0],[width,0],[0,height],[width,height]].map(p=>norm2(vv(e.a,s2w(...p)))))+1;
 return [e.type==='RAY'?e.a:off(e.a,u,-span),off(e.a,u,span)];
}

function cadTextFont(e,px){
 const name=e.textStyle??'Standard';
 const font=documentStyles?.text?findDrawingStyle(documentStyles.text,name)?.font:
  meta?.lispSymbolTables?.STYLE?.find(row=>row.some(([c,v])=>c===2&&String(v).toUpperCase()===name.toUpperCase()))?.find(([c])=>c===3)?.[1];
 const base=String(font??'').split(/[\\/]/).at(-1).trim().toLowerCase();
 const local=cadLocalFonts.get(base);
 return local?(local[2]?local[2]+' ':'')+px+'px "'+local[0]+'", '+local[1]:px+'px sans-serif';
}

function paintDimension(e,color,weight,active=false){
 for(const part of dimensionParts(e,documentStyles)){
  const partColor=active?color:styleColor(part)??color;
  if(part.type==='TEXT'){
   ctx.save();ctx.translate(...w2s(part.a));ctx.rotate(-part.angle);
   ctx.fillStyle=partColor;ctx.font=cadTextFont(part,dimensionFontSize(part));
   if(part.mtextAttachment===8){ctx.textAlign='center';ctx.textBaseline='bottom';}
   ctx.fillText(displayCadSymbols(part.text),0,0);ctx.restore();
  }else if(part.type==='SOLID'){
   ctx.beginPath();part.vertices.forEach((v,i)=>i?ctx.lineTo(...w2s(v)):ctx.moveTo(...w2s(v)));
   ctx.closePath();ctx.fillStyle=partColor;ctx.fill();
  }else path(displayCurve(part),partColor,weight);
 }
}

function paintCadCursor(p,picking){
 const [sx,sy]=w2s(p),x=Math.round(sx)+.5,y=Math.round(sy)+.5;
 ctx.save();ctx.setLineDash([]);
 if(picking){
  if(pickbox){
   ctx.strokeStyle='#10151d';ctx.lineWidth=3;ctx.strokeRect(x-pickbox/2,y-pickbox/2,pickbox,pickbox);
   ctx.strokeStyle='#f0f6ff';ctx.lineWidth=1;ctx.strokeRect(x-pickbox/2,y-pickbox/2,pickbox,pickbox);
  }
 }else{
  ctx.beginPath();ctx.moveTo(x-20,y);ctx.lineTo(x+20,y);ctx.moveTo(x,y-20);ctx.lineTo(x,y+20);
  ctx.strokeStyle='#10151d';ctx.lineWidth=3;ctx.stroke();
  ctx.strokeStyle='#e6eff9';ctx.lineWidth=1;ctx.stroke();
 }
 ctx.restore();
}

function importPreviewVisible(e){
 return e.layerChain.every(l=>{
  const live=documentStyles?.layers;
  const v=live&&Object.hasOwn(live,l)?live[l]:meta?.layers?.[l.toUpperCase()];
  return !v||(v.layerOn!==false&&!(v.layerFlags&1));
 });
}

function importedPathOutside(e,loX,loY,hiX,hiY){
 if(e.kind!=='path'||!e.points?.length)return false;
 let b=importedPathBounds.get(e);
 if(!b){
  b=[Infinity,Infinity,-Infinity,-Infinity];
  for(const [x,y] of e.points){b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y);}
  importedPathBounds.set(e,b);
 }
 return b[2]<loX||b[3]<loY||b[0]>hiX||b[1]>hiY;
}

function paintImportedBlockPreview(){
 const preview=meta?.blockPreview,groups=preview?.previews;
 if(!groups?.length)return;
 const fitted=importedFitZoom.get(preview);
 const cull=groups.length>=150&&fitted>0&&zoom>=fitted*1.8&&ctx.miterLimit<=10;
 const [loX,loY]=cull?s2w(-64,height+64):[],[hiX,hiY]=cull?s2w(width+64,-64):[];
 const layer=l=>documentStyles?.layers&&Object.hasOwn(documentStyles.layers,l)?documentStyles.layers[l]:meta?.layers?.[String(l).toUpperCase()];
 for(const group of groups)for(const e of group.parts){
  if(!importPreviewVisible(e))continue;
  const draw=styleOf({...e,...(e.colorLayer?layer(e.colorLayer)?.aci!=null?{aci:layer(e.colorLayer).aci}:{}:{}),
    ...(e.colorLayer&&e.rgb==null&&layer(e.colorLayer)?.rgb!=null?{rgb:layer(e.colorLayer).rgb}:{}),
    ...((e.lineType??'BYLAYER').toUpperCase()==='BYLAYER'?{lineType:layer(e.lineLayer??e.layer)?.lineType}:{}),
    ...((e.aci??256)===256&&e.rgb==null&&layer(e.colorLayer??e.layer)?.rgb!=null?{rgb:layer(e.colorLayer??e.layer).rgb}:{})
  },meta);
  if(cull&&draw.weight<=8&&importedPathOutside(e,loX,loY,hiX,hiY))continue;
  if(e.kind==='text'){
   const [a,b,c,d]=e.m;
   const ref=group.type==='DIMENSION'?meta.dimRefs?.get(group.handle):null;
   const note=ref&&referenceNotes.has(ref.handle)?ref.text+(referenceNotes.get(ref.handle)?' REF':''):null;
   const layout=annotationLayout(note===null?e:{...e,text:note},e.h);
   ctx.save();ctx.translate(...w2s(e.a));ctx.transform(a*zoom,-b*zoom,-c*zoom,d*zoom,0,0);
   ctx.fillStyle=draw.color;ctx.font=cadTextFont(e,e.h);ctx.textAlign=layout.align;ctx.textBaseline=layout.baseline;
   paintText(layout.lines,e.h,layout.offset);ctx.restore();
  }else if(e.kind==='wide'){
   const [a,b,c,d,x,y]=e.m;ctx.save();ctx.translate(...w2s([x,y]));ctx.transform(a*zoom,-b*zoom,c*zoom,-d*zoom,0,0);
   ctx.beginPath();e.local.forEach(([u,v],i)=>i?ctx.lineTo(u,v):ctx.moveTo(u,v));
   if(e.closed)ctx.closePath();
   ctx.strokeStyle=draw.color;ctx.lineWidth=e.strokeWidth;ctx.lineJoin='miter';ctx.stroke();ctx.restore();
  }else if(e.kind==='poly-width'){
   ctx.beginPath();
   for(const loop of e.loops){loop.forEach((p,i)=>i?ctx.lineTo(...w2s(p)):ctx.moveTo(...w2s(p)));ctx.closePath();}
   ctx.fillStyle=draw.color;ctx.fill();
   path(e.center,draw.color,draw.weight,screenPattern(draw.dash.map(v=>v*lineTypeScale*(e.entityLineScale??1)),zoom));
  }else if(e.kind==='hatch'){
   ctx.beginPath();
   for(const loop of e.loops){loop.forEach((p,i)=>i?ctx.lineTo(...w2s(p)):ctx.moveTo(...w2s(p)));ctx.closePath();}
   ctx.fillStyle=draw.color;ctx.fill('evenodd');
  }else if(e.kind==='fill'){
   ctx.beginPath();e.points.forEach((p,i)=>i?ctx.lineTo(...w2s(p)):ctx.moveTo(...w2s(p)));ctx.closePath();ctx.fillStyle=draw.color;ctx.fill();
  }else if(e.kind==='point'){
   const [x,y]=w2s(e.points[0]);ctx.fillStyle=draw.color;ctx.fillRect(x-1,y-1,2,2);
  }else path(e.points,draw.color,draw.weight,screenPattern(draw.dash.map(v=>v*lineTypeScale*(e.entityLineScale??1)),zoom));
 }
}

function importedPreviewLabel(drawing){
 const p=drawing?.blockPreview;if(!p)return '';
 const label=counts=>Object.entries(counts).map(([k,v])=>({INSERT:'블록',DIMENSION:'치수',ARC_DIMENSION:'호 길이 치수',ATTRIB:'블록 속성',LEADER:'지시선',MULTILEADER:'다중 지시선'}[k]??k)+' '+v+'개').join(', ');
 const shown=drawing.viewUnit?drawing.viewUnit+' 도면 '+Object.values(p.shown).reduce((a,b)=>a+b,0)+'개':label(p.shown),missing=label(p.missing);
 const projected=Object.values(p.projected??{}).reduce((a,b)=>a+b,0);
 const other=drawing.warn.filter(k=>!['INSERT','DIMENSION','ARC_DIMENSION','ATTRIB','LEADER','HATCH','SEQEND','VERTEX'].includes(k)&&(!p.projected?.[k]||p.missing[k]));
 return (shown?' · 읽기 전용 표시: '+shown:'')+(projected?' · 2D 평면 투영 '+projected+'개':'')+(missing?' · 일부 형상 표시 불가: '+missing:'')+(other.length?' · 기타 표시 제한: '+other.join(', '):'');
}
