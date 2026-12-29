"use strict";

function render(){
 if(!width||!height)return;
 const hovered=overCanvas&&mouse&&showGrips&&!session&&!job&&!drag?gripHit(mouse):null;
 ctx.fillStyle='#1a2029';ctx.fillRect(0,0,width,height);
 if(grid){
 let step=10**Math.ceil(Math.log10(20/zoom)),sx=step*zoom,gx=((ox%sx)+sx)%sx,gy=((oy%sx)+sx)%sx;ctx.strokeStyle='#252d38';ctx.lineWidth=1;ctx.beginPath();
 for(let x=gx;x<width;x+=sx){ctx.moveTo(x,0);ctx.lineTo(x,height)}for(let y=gy;y<height;y+=sx){ctx.moveTo(0,y);ctx.lineTo(width,y)}ctx.stroke();
 }
 paintImportedBlockPreview();
 for(const e of meta?.overlay??[]){
  if(e.type==='poly')path(polyVisible(e),'#8ea4c1',1.15);
  if(e.type==='text'){ctx.save();ctx.translate(...w2s(e.a));ctx.rotate(-e.angle);ctx.fillStyle='#99acc0';ctx.font=cadTextFont(e,Math.max(8,Math.min(64,e.h*zoom)));paintText((e.sourceTextType==='TEXT'?displayCadSymbols(e.str):e.str).slice(0,1000).split('\n'),Math.max(8,Math.min(64,e.h*zoom)));ctx.restore();}
 }
 const [loX,loY]=s2w(-64,height+64),[hiX,hiY]=s2w(width+64,-64);
 const selectingEntity=(session||job)&&selectionMethod();
 const selectionHover=overCanvas&&mouse&&!drag&&!windowStart&&selectingEntity?hit(mouse,job?.qqEntities??afSelectable()):null;
 if(job?.refs?.length&&job.need?.kind==='selection'){
  for(const e of job.refs)if(!e.afReadOnlyNote&&(selected.has(e.id)||selectionHover?.id===e.id))
   if(sketchIntersects(e,loX,loY,hiX,hiY))path(curve(e),selected.has(e.id)?'#63b9ff':'#9aecd9',2);
 }
 for(const e of job?.mkEntities??job?.qqEntities??model){
  if(!sketchIntersects(e,loX,loY,hiX,hiY))continue;
  const layerEntry=documentStyles?.layers&&Object.hasOwn(documentStyles.layers,e.layer)?documentStyles.layers[e.layer]:null;
  const draw=styleOf(layerEntry?{...e,...((e.aci??256)===256&&e.rgb==null?{aci:layerEntry.aci,...(layerEntry.rgb!=null?{rgb:layerEntry.rgb}:{})}:{}),...((e.lineType??'BYLAYER').toUpperCase()==='BYLAYER'?{lineType:layerEntry.lineType}:{})}:e,meta),active=(job?.highlight??drawingHighlight)!==0&&(selected.has(e.id)||job?.lispPickset?.has(e.id)||job?.mkApplied?.has(e.id));
  const pickHover=!active&&selectionHover?.id===e.id&&(job?.name!=='MK'||e.type==='LINE');
  const stroke=active?'#63b9ff':pickHover?'#9aecd9':draw.color;
  if(e.type==='TEXT'){
   drawAnnotation(e,active?'#63d8ff':stroke);
  }
  if(e.type==='POINT'){
   const [x,y]=w2s(e.a),symbol=drawingPointMode%32,color=stroke;
   const r=Math.max(2,Math.min(500,(drawingPointSize>0?drawingPointSize*zoom:height*(drawingPointSize<0?-drawingPointSize/100:.05))/2));
   ctx.fillStyle=ctx.strokeStyle=color;ctx.lineWidth=1;ctx.beginPath();
   if(symbol===0)ctx.fillRect(x-2,y-2,4,4);
   if(symbol===2){ctx.moveTo(x-r,y);ctx.lineTo(x+r,y);ctx.moveTo(x,y-r);ctx.lineTo(x,y+r);}
   if(symbol===3){ctx.moveTo(x-r,y-r);ctx.lineTo(x+r,y+r);ctx.moveTo(x-r,y+r);ctx.lineTo(x+r,y-r);}
   if(symbol===4){ctx.moveTo(x,y);ctx.lineTo(x,y-r);}
   if(drawingPointMode&32){ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,Math.PI*2);}
   if(drawingPointMode&64)ctx.rect(x-r,y-r,2*r,2*r);
   ctx.stroke();
  }
  if(e.type==='INSERT'){
   for(const item of archivedInsertParts(e)){
    const layer=documentStyles?.layers?.[item.layer]??meta?.layers?.[item.layer.toUpperCase()];
    if(layer?.layerOn===false||layer?.layerFlags&1)continue;
    const appearance=styleOf(layer?{...item,...((item.aci??256)===256&&item.rgb==null?{aci:layer.aci,...(layer.rgb!=null?{rgb:layer.rgb}:{})}:{}),...((item.lineType??'BYLAYER').toUpperCase()==='BYLAYER'?{lineType:layer.lineType}:{})}:item,meta);
    path(curve(item),active?stroke:appearance.color,active?2:appearance.weight,screenPattern(appearance.dash.map(v=>v*lineTypeScale*(item.entityLineScale??1)),zoom));
   }
   continue;
  }
  if(e.type==='DIMENSION')paintDimension(e,stroke,active||pickHover?2:draw.weight,active);
  else if(fillShape(e)){
   ctx.beginPath();
   for(const outline of fillOutlines(e)){
    outline.forEach((p,i)=>i?ctx.lineTo(...w2s(p)):ctx.moveTo(...w2s(p)));
    ctx.closePath();
   }
   ctx.fillStyle=draw.color;ctx.fill('evenodd');
   if(active||pickHover)for(const outline of fillOutlines(e))path(outline,stroke,2);
  }else path(constructionLine(e)?constructionStroke(e):displayCurve(e),stroke,active||pickHover?Math.max(2,draw.weight):draw.weight,screenPattern(draw.dash.map(v=>v*lineTypeScale*(e.entityLineScale??1)),zoom));
  if(showGrips&&selected.has(e.id)&&mode==='SEL'){
   const grips=entityGrips(e);
   for(const grip of grips){
    const [x,y]=w2s(grip.p),hot=hovered?.e.id===e.id&&hovered.grip.key===grip.key,size=hot?5:3;
    ctx.fillStyle=hot?'#ffce77':'#2589e0';ctx.strokeStyle=hot?'#fff0af':'#bcdeff';
    ctx.fillRect(x-size,y-size,size*2,size*2);ctx.strokeRect(x-size,y-size,size*2,size*2);
   }
  }
 }
 if(overCanvas&&!drag?.pan&&trackingResult){
  for(const [origin,dir] of trackingResult.guides){
   path(constructionStroke({type:'XLINE',a:origin,b:off(origin,dir)}),'#73e0ba',1,[5,4]);
  }
 }
 if(overCanvas&&!drag?.pan)for(const anchor of trackAnchors){
  const [x,y]=w2s(anchor.p);ctx.strokeStyle='#73e0ba';ctx.beginPath();ctx.moveTo(x-4,y);ctx.lineTo(x+4,y);ctx.moveTo(x,y-4);ctx.lineTo(x,y+4);ctx.stroke();
 }
 for(const e of session?.name==='ARRAYCLASSIC'?session.data.preview??[]:[])for(const outline of fillShape(e)?fillOutlines(e):[curve(e)])path(outline,'#70ffd3',1.5,[4,3]);
 for(const p of job?.ghost??[])path(p,'#70ffd3',2.3);
 for(const e of job?.previewEntities??[]){
  if(e.type==='DIMENSION')paintDimension(e,'#ffda67',2,true);
  else path(curve(e),'#ffda67',2.5);
 }
 paintDxt();
 if(!drag?.pan&&(overCanvas||stage()?.fixedPreview||stage()?.previewValue))drawCommandPreview(overCanvas?cursorPoint():null);
 if(overCanvas&&mouse&&!drag?.pan)paintCadCursor(mouse,Boolean(selectingEntity&&!windowStart&&!drag?.moved));
 if(gripPulse){
  const progress=(performance.now()-gripPulse.time)/230;
  if(progress<1){
   const [x,y]=w2s(gripPulse.p),radius=5+progress*11;
   ctx.strokeStyle='rgba(255, 204, 121, '+(1-progress)+')';ctx.lineWidth=2;
   ctx.beginPath();ctx.arc(x,y,radius,0,tau);ctx.stroke();mouseRender();
  }else gripPulse=null;
 }
 syncQuickLayer();propertyPanel();
 if(overCanvas&&!drag?.pan&&(snapped||trackingResult))paintSnapMarker(snapped??trackingResult.p,snapResult?.key);

 if(drag?.fence&&drag.moved)path([...drag.fence.points,drag.end].map(p=>s2w(...p)),'#56eab1',1.3,[5,4]);
 const cornerStart=overCanvas&&!drag?.pan?(windowStart??job?.need?.corner):windowStart;
 const cornerEnd=windowStart?mouse:cursorPoint();
 const box=(drag?.box||drag?.commandBox)&&drag.moved?{start:drag.existing?w2s(drag.existing):drag.start,end:drag.end}:cornerStart&&cornerEnd?{start:w2s(cornerStart),end:w2s(cornerEnd)}:null;
 if(box){const a=box.start,b=box.end,x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]),w=Math.abs(a[0]-b[0]),h=Math.abs(a[1]-b[1]);ctx.fillStyle=b[0]<a[0]?'#36cc8c33':'#24abe633';ctx.fillRect(x,y,w,h);ctx.strokeStyle=b[0]<a[0]?'#56eab1':'#52caf1';ctx.strokeRect(x,y,w,h)}
 renderDrawingLabel();
 $('count').textContent='   ·   '+(meta?.viewUnit?meta.viewUnit+' · '+lcUi('읽기 전용'):lcPair('객체 ','Objects: ')+model.length+(meta?.workingUnit?' · '+lcUi(meta.workingUnit===4?'mm 작업':'인치 작업'):''))+lcPair(' / 선택 ',' / Selected: ')+selected.size+(job?.mkApplied?.size?lcPair(' / 마킹 ',' / Marked: ')+job.mkApplied.size:'')+importedPreviewLabel(meta)+(mouse?'   ·   '+pp(snapped??mouse):'');
}

function paintSnapMarker(p,key){
 const [x,y]=w2s(p),r=7,label=SNAP_NAMES[key]??'추적점';
 ctx.save();ctx.beginPath();ctx.lineJoin='round';ctx.lineCap='round';
 if(key==='MID'){ctx.moveTo(x,y-r);ctx.lineTo(x+r,y+r);ctx.lineTo(x-r,y+r);ctx.closePath();}
 else if(key==='CEN'||key==='TAN')ctx.arc(x,y,r,0,tau);
 else if(key==='INT'||key==='APP'){ctx.moveTo(x-r,y-r);ctx.lineTo(x+r,y+r);ctx.moveTo(x+r,y-r);ctx.lineTo(x-r,y+r);}
 else if(key==='QUA'){ctx.moveTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);ctx.closePath();}
 else if(key==='PER'){ctx.moveTo(x-r,y-r);ctx.lineTo(x-r,y+r);ctx.lineTo(x+r,y+r);}
 else if(!key){ctx.moveTo(x-r,y);ctx.lineTo(x+r,y);ctx.moveTo(x,y-r);ctx.lineTo(x,y+r);}
 else ctx.rect(x-r,y-r,r*2,r*2);
 ctx.strokeStyle='#0b151b';ctx.lineWidth=5;ctx.stroke();
 ctx.strokeStyle='#93ffcf';ctx.lineWidth=2;ctx.stroke();
 ctx.fillStyle='#93ffcf';ctx.fillRect(x-1.5,y-1.5,3,3);
 ctx.font='bold 12px "Malgun Gothic", sans-serif';ctx.textBaseline='middle';
 const w=Math.ceil(ctx.measureText(label).width)+12,tx=x+w+14<=width?x+12:Math.max(0,x-12-w),ty=y>=30?y-28:y+11;
 ctx.fillStyle='#0c191f';ctx.fillRect(tx,ty,w,20);
 ctx.fillStyle='#c9ffe7';ctx.fillText(label,tx+6,ty+10);
 ctx.restore();
}

function resize(){let r=cv.getBoundingClientRect(),ratio=devicePixelRatio||1;const old=[width,height];width=r.width;height=r.height;cv.width=Math.round(width*ratio);cv.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);if(!old[0])fit();else{ox+=(width-old[0])/2;oy+=(height-old[1])/2;render()}}

function selectTool(name){
 stop();mode=name;err('');
 document.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('active',x.dataset.mode===name));
 if(name==='SEL')msg('객체 클릭 또는 박스 선택 · Ctrl+A로 전체 선택');
}

function drawAnnotation(e,color){
 ctx.save();ctx.translate(...w2s(e.a));ctx.rotate(-e.angle);ctx.fillStyle=color;
 const h=Math.max(7,Math.min(120,e.h*zoom)),layout=annotationLayout(e,h);
 ctx.font=cadTextFont(e,h);ctx.textAlign=layout.align;ctx.textBaseline=layout.baseline;
 paintText(layout.lines,h,layout.offset);ctx.restore();
}

function paintText(lines,height,offset=0){lines.forEach((line,i)=>ctx.fillText(line,0,offset+i*height*1.3));}

function annotationLayout(e,height){
 const lines=(e.preservedText&&e.sourceTextType==='MTEXT'?e.text:displayCadSymbols(e.text)).split('\n'),span=(lines.length-1)*height*1.3+height;
 if(e.mtext){
  const attachment=(e.mtextAttachment??1)-1,offset=-Math.floor(attachment/3)*span/2;
  return {lines,align:['left','center','right'][attachment%3]??'left',baseline:'top',offset,top:offset,bottom:offset+span};
 }
 const baseline=['alphabetic','bottom','middle','top'][e.vJust??0],top=-(baseline==='top'?0:baseline==='middle'?height/2:height);
 return {lines,align:['left','center','right'][e.hJust??0],baseline,offset:0,top,bottom:top+span};
}

function annotationBoxes(e,dimLabel=false){
 const h=dimLabel?dimensionFontSize(e):Math.max(7,Math.min(120,e.h*zoom));
 const {lines,align,top}=dimLabel?{lines:[e.text],align:e.mtextAttachment===8?'center':'left',top:-h}:annotationLayout(e,h);
 ctx.font=cadTextFont(e,h);
 return lines.flatMap((line,i)=>{
  if(!line.trim())return [];
  const w=ctx.measureText(line).width,left=align==='center'?-w/2:align==='right'?-w:0,y=top+i*h*1.3;
  return [[left,y,left+w,y+h]];
 });
}

// DXT review uses the rendered text footprint, not a desktop/SHX measurement.
function dxtReviewTextPoints(e){
 const probe=128,{lines,align,top}=annotationLayout(e,probe), scale=e.h/probe;
 const c=Math.cos(e.angle??0),s=Math.sin(e.angle??0);
 ctx.save();ctx.font=cadTextFont(e,probe);
 try{
  return lines.flatMap((line,i)=>{
   if(!line.trim())return [];
   const w=ctx.measureText(line).width,left=align==='center'?-w/2:align==='right'?-w:0,y=top+i*probe*1.3;
   return [[left,y],[left+w,y],[left+w,y+probe],[left,y+probe]].map(([u,v])=>
    [e.a[0]+scale*(u*c+v*s),e.a[1]+scale*(u*s-v*c),e.a[2]??0]);
  });
 }finally{ctx.restore();}
}

function annotationPoint(e,p){
 const d=vv(e.a,p),c=Math.cos(e.angle),s=Math.sin(e.angle);
 return [(d[0]*c+d[1]*s)*zoom,(d[0]*s-d[1]*c)*zoom];
}

function textHit(e,p,dimLabel=false){
 const [x,y]=annotationPoint(e,p);
 return annotationBoxes(e,dimLabel).some(([l,t,r,b])=>x>=l-3&&x<=r+3&&y>=t-3&&y<=b+3);
}
