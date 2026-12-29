"use strict";

function shiftOffset(e,dist,p){
 if(constructionLine(e)||e.type==='LINE'){const n=unit(vv(e.a,e.b)),perp=[-n[1],n[0]],side=Math.sign(dot2(vv(e.a,p),perp));if(!side)throw Error('선 밖의 복사 방향을 찍으세요.');return {...e,a:off(e.a,perp,side*dist),b:off(e.b,perp,side*dist)}}
 if(e.type==='ARC'||e.type==='CIRCLE'){const side=Math.sign(norm2(vv(e.a,p))-e.r);if(!side||e.r+side*dist<=0)throw Error('유효한 원 안/밖 방향을 찍으세요.');return {...e,r:e.r+side*dist}}
 if(e.type==='LWPOLYLINE')return offsetConvex(e,dist,p);
 throw Error('OFFSET을 지원하지 않는 객체입니다.');
}

function lineIntersection(a,u,b,v){
 const d=cross2(u,v);
 if(Math.abs(d)<1e-10)throw Error('평행하거나 같은 방향의 모서리입니다.');
 return off(a,u,cross2(vv(a,b),v)/d);
}

function offsetConvex(e,distance,p){
 if(!e.closed||curvedPoly(e))throw Error('OFFSET의 폴리라인은 볼록한 직선 폐곡선이어야 합니다.');
 const edges=polySegments(e).map(({a,b})=>({a,u:unit(vv(a,b))}));
 const turn=edges.map(({u},i)=>{
  const v=edges[(i+1)%edges.length].u;
  return Math.atan2(cross2(u,v),dot2(u,v));
 });
 const sign=Math.sign(turn[0]);
 const inside=(q,{a,u})=>sign*cross2(u,vv(a,q));
 if(!sign||turn.some(t=>sign*t<=1e-10)||Math.abs(Math.abs(turn.reduce((a,b)=>a+b,0))-tau)>1e-7)
  throw Error('OFFSET의 폴리라인은 볼록해야 합니다.');
 const near=edges.reduce((nearest,line)=>Math.min(nearest,inside(p,line)),Infinity);
 if(Math.abs(near)<1e-9)throw Error('폴리라인 안쪽 또는 바깥쪽을 찍으세요.');
 const shift=near>0?distance:-distance;
 const bounds=edges.map(({a,u})=>({a:off(a,[-u[1],u[0]],sign*shift),u}));
 const vertices=bounds.map(({a,u},i)=>{
  const prev=bounds[(i+bounds.length-1)%bounds.length];
  return lineIntersection(prev.a,prev.u,a,u);
 });
 if(vertices.some((q,i)=>dot2(vv(q,vertices[(i+1)%vertices.length]),edges[i].u)<=1e-9))
  throw Error('간격이 너무 커서 안쪽 폴리라인을 만들 수 없습니다.');
 return validate({...e,vertices});
}

function filletLines(a,p,b,q,r){
 const u=unit(vv(a.a,a.b)),v=unit(vv(b.a,b.b)),corner=lineIntersection(a.a,u,b.a,v);
 const keep=(line,pick,dir)=>{
  const side=dot2(vv(corner,pick),dir);
  if(Math.abs(side)<1e-9)throw Error('교점에서 떨어진 위치를 찍으세요.');
  const ray=dir.map(x=>x*Math.sign(side));
  const fromA=dot2(vv(corner,line.a),ray),fromB=dot2(vv(corner,line.b),ray);
  return {ray,near:fromA<fromB?'a':'b',length:Math.max(fromA,fromB)};
 };
 const x=keep(a,p,u),y=keep(b,q,v);
 const angle=Math.acos(Math.min(1,Math.max(-1,dot2(x.ray,y.ray))));
 const trim=r/Math.tan(angle/2);
 if(trim>=Math.min(x.length,y.length)-1e-9)throw Error('필렛 반지름이 남길 직선보다 큽니다.');
 const tx=off(corner,x.ray,trim),ty=off(corner,y.ray,trim);
 const replace=[{...a,[x.near]:tx},{...b,[y.near]:ty}];
 if(!r)return {replace};
 const bisector=unit([x.ray[0]+y.ray[0],x.ray[1]+y.ray[1]]);
 const center=off(corner,bisector,r/Math.sin(angle/2));
 let start=theta(center,tx),end=theta(center,ty);
 if(ang(end-start)>Math.PI)[start,end]=[end,start];
 return {replace,add:[{...ARC(center,r,start,end,a.layer),aci:a.aci,rgb:a.rgb,lineType:a.lineType,lineWeight:a.lineWeight}]};
}

function filletCircleIntersections(a,b){
 const v=vv(a.a,b.a),d=norm2(v),tol=1e-9*Math.max(1,a.r,b.r);
 if(d<=tol||d>a.r+b.r+tol||d<Math.abs(a.r-b.r)-tol)return [];
 const u=v.map(x=>x/d),x=(d+(a.r-b.r)*(a.r+b.r)/d)/2;
 const h=Math.sqrt(Math.max(0,(a.r-x)*(a.r+x))),p=off(a.a,u,x);
 return h<=tol?[p]:[off(p,[-u[1],u[0]],h),off(p,[-u[1],u[0]],-h)];
}

function filletLineCircleCenters(line,circle,r){
 const u=unit(vv(line.a,line.b)),n=[-u[1],u[0]];
 return [-r,r].flatMap(side=>{
  const base=off(line.a,n,side),v=vv(base,circle.a);
  const along=dot2(v,u),normal=Math.abs(dot2(v,n)),tol=1e-9*Math.max(1,circle.r);
  if(normal>circle.r+tol)return [];
  const h=Math.sqrt(Math.max(0,(circle.r-normal)*(circle.r+normal))),p=off(base,u,along);
  return h<=tol?[p]:[off(p,u,h),off(p,u,-h)];
 });
}

function filletAdjustLine(line,pick,contact){
 const u=unit(vv(line.a,line.b)),length=norm2(vv(line.a,line.b));
 const picked=dot2(vv(line.a,pick),u),cut=dot2(vv(line.a,contact),u);
 const keepA=Math.abs(picked-cut)<=1e-9?cut>=length/2:picked<cut;
 if(keepA?cut<=1e-9:cut>=length-1e-9)throw Error('필렛 반지름이 남길 직선보다 큽니다.');
 return {...line,[keepA?'b':'a']:contact};
}

function filletEntities(a,p,b,q,r,trim=true){
 if(!Number.isFinite(r)||r<0)throw Error('반지름은 0 이상이어야 합니다.');
 if(a.type==='LINE'&&b.type==='LINE'){
  const patch=filletLines(a,p,b,q,r);
  if(trim)return patch;
  if(!patch.add)throw Error('자르지 않음 모드에서는 양수 반지름을 지정하세요.');
  return {replace:[],add:patch.add};
 }
 if(!['LINE','CIRCLE'].includes(a.type)||!['LINE','CIRCLE'].includes(b.type))throw Error('직선 또는 원을 선택하세요.');
 if(r<=1e-9)throw Error('원을 연결하려면 0보다 큰 필렛 반지름을 지정하세요.');
 const candidates=[];
 const add=(center,ta,tb)=>{
  const start=theta(center,ta),end=theta(center,tb),sweep=ang(end-start);
  if(Math.min(sweep,tau-sweep)<=1e-8)return;
  const score=norm2(vv(p,ta))+norm2(vv(q,tb));
  candidates.push({center,ta,tb,start,end,sweep,score});
 };
 if(a.type===b.type){
  for(const x of filletCircleSupports(a,r))for(const y of filletCircleSupports(b,r))
   for(const center of filletCircleIntersections(x,y))
    add(center,filletCircleContact(a,center,x),filletCircleContact(b,center,y));
 }else{
  const lineFirst=a.type==='LINE',line=lineFirst?a:b,circle=lineFirst?b:a,u=unit(vv(line.a,line.b));
  for(const support of filletCircleSupports(circle,r))for(const center of filletLineCircleCenters(line,support,r)){
   const tl=off(line.a,u,dot2(vv(line.a,center),u)),tc=filletCircleContact(circle,center,support);
   add(center,lineFirst?tl:tc,lineFirst?tc:tl);
  }
 }
 if(!candidates.length)throw Error('이 반지름으로 두 객체에 접하는 필렛을 만들 수 없습니다.');
 candidates.sort((a,b)=>a.score-b.score||a.center[0]-b.center[0]||a.center[1]-b.center[1]);
 let {center,ta,tb,start,end,sweep}=candidates[0];
 if(sweep>Math.PI)[start,end]=[end,start];
 const replace=!trim?[]:a.type==='LINE'?[filletAdjustLine(a,p,ta)]:b.type==='LINE'?[filletAdjustLine(b,q,tb)]:[];
 return {replace,add:[{...ARC(center,r,start,end,a.layer),aci:a.aci,rgb:a.rgb,lineType:a.lineType,lineWeight:a.lineWeight}]};
}

function entityGrips(e){
 const grip=(p,key)=>({p,key});
 if(e.type==='DIMENSION')return [grip(e.p,'p')];
 if(e.type==='HATCH')return [grip(e.loops[0].vertices[0],'move')];
 if(e.type==='SOLID')return e.vertices.map(grip);
 if(constructionLine(e))return [grip(e.a,'move'),grip(e.b,'b')];
 if(e.type==='LWPOLYLINE')return e.vertices.map(grip);
 if(e.type==='LINE')return [grip(e.a,'a'),grip(e.b,'b'),grip(off(e.a,vv(e.a,e.b),.5),'move')];
 if(e.type==='ELLIPSE')return [grip(e.a,'move')];
 if(e.type==='ARC')return [grip(e.a,'move'),grip(at(e,e.start),'start'),grip(at(e,e.end),'end')];
 if(e.type==='CIRCLE')return [grip(e.a,'move'),...[0,Math.PI/2,Math.PI,3*Math.PI/2].map(t=>grip(at(e,t),'radius'))];
 return [grip(e.a,'move')];
}

function moveGrip(e,grip,p){
 if(grip.key==='move')return moveEntity(e,grip.p,p);
 if(e.type==='LWPOLYLINE'||e.type==='SOLID')return validate({...e,vertices:e.vertices.map((q,i)=>i===grip.key?p:q)});
 if(grip.key==='radius')return validate({...e,r:norm2(vv(e.a,p))});
 if(e.type==='ARC'){
  if(norm2(vv(e.a,p))<1e-9)throw Error('호 중심 바깥에 점을 지정하세요.');
  const out={...e,[grip.key]:theta(e.a,p)};
  if(ang(out.end-out.start)<1e-9)throw Error('호의 양쪽 끝은 서로 달라야 합니다.');
  return out;
 }
 return validate({...e,[grip.key]:p});
}

function editLine(e,p,all,kind,d=0){
 const v=vv(e.a,e.b),len=norm2(v),u=unit(v),loc=dot2(vv(e.a,p),u),start=loc<len/2;
 const finite=all.filter(o=>['LINE','ARC','CIRCLE','LWPOLYLINE'].includes(o.type)).flatMap(o=>o.type==='LWPOLYLINE'?polySegments(o):[o]);
 const hostSpan=finite.reduce((max,o)=>Math.max(max,norm2(vv(e.a,o.a))+(o.r??0)+(o.b?norm2(vv(o.a,o.b)):0)),len*4)+len;
 const ray=G(off(e.a,u,-hostSpan),off(e.a,u,hostSpan));
 const cuts=all.filter(o=>o.id!==e.id&&['LINE','CIRCLE','ARC','LWPOLYLINE','XLINE','RAY'].includes(o.type)).flatMap(o=>intersects(constructionLine(o)?{...ray,type:'XLINE'}:ray,o)).map(q=>dot2(vv(e.a,q),u)).sort((a,b)=>a-b).filter((t,i,a)=>i===0||t-a[i-1]>1e-7);
 if(kind==='LENGTHEN'){if(len+d<=1e-7)throw Error('변경 후 길이는 0보다 커야 합니다.');return [{...e,...(start?{a:off(e.a,u,-d)}:{b:off(e.b,u,d)})}];}
 if(kind==='EXTEND'){const t=start?cuts.filter(t=>t< -1e-7).at(-1):cuts.find(t=>t>len+1e-7);if(t==null)throw Error('선 연장 방향에 실제 경계가 없습니다.');return [{...e,...(start?{a:off(e.a,u,t)}:{b:off(e.a,u,t)})}];}
 const inner=cuts.filter(t=>t>1e-7&&t<len-1e-7),k=inner.findIndex(t=>t>=loc);
 if(!inner.length)throw Error('잘라낼 실제 교차점이 없습니다.');
 if(k===0)return [{...e,a:off(e.a,u,inner[0])}];
 if(k<0)return [{...e,b:off(e.a,u,inner.at(-1))}];
 return [{...e,b:off(e.a,u,inner[k-1])},{...e,a:off(e.a,u,inner[k])}];
}

function tick(p,u,h){let v=unit([u[0]-u[1],u[0]+u[1]]);return G(off(p,v,-h*.5),off(p,v,h*.5));}

function linearGraphics(a,b,p,aligned=false,axis,extensions=true){
 let u=aligned?unit(vv(a,b)):typeof axis==='number'?[Math.cos(axis),Math.sin(axis)]:axis==='Y'?[0,1]:[1,0];
 if(!aligned&&axis==null){const mid=off(a,vv(a,b),.5),dx=Math.abs(p[0]-mid[0]),dy=Math.abs(p[1]-mid[1]);u=dy>=dx?[1,0]:[0,1];}
 const n=[-u[1],u[0]],sa=dot2(vv(a,p),n),sb=dot2(vv(b,p),n),a1=off(a,n,sa),b1=off(b,n,sb),sz=norm2(vv(a1,b1));
 if(sz<1e-8)throw Error('치수 길이가 0입니다.');
 const h=Math.max(.2,Math.min(2.5,sz/4)),mid=off(a1,vv(a1,b1),.5),out=[G(a1,b1),tick(a1,u,h),tick(b1,u,h),TXT(off(mid,n,h*.45),numText(sz),h,theta(a1,b1)%Math.PI)];
 if(extensions&&Math.abs(sa)>1e-8)out.push(G(a,off(a1,n,Math.sign(sa)*h*.3)));
 if(extensions&&Math.abs(sb)>1e-8)out.push(G(b,off(b1,n,Math.sign(sb)*h*.3)));
 return {out,dim:{b,aligned,axis:u[1]===0?'X':'Y',p}};
}

function curveGraphics(kind,e,p,inner=true){
 if(kind==='DIMCENTER'){const k=Math.max(.5,e.r*.16);return [G(off(e.a,[-k,0]),off(e.a,[k,0])),G(off(e.a,[0,-k]),off(e.a,[0,k]))];}
 const u=unit(vv(e.a,p)),h=Math.max(.2,Math.min(2.5,e.r*.3));
 if(kind==='DIMRADIUS'||kind==='DIMDIAMETER'){
  const q=onCurve(p,e),diameter=kind==='DIMDIAMETER';
  const out=[tick(q,u,h),TXT(off(p,[0,1],h*.35),diameter?'⌀'+numText(e.r*2):'R'+numText(e.r),h)];
  if(inner)out.push(G(diameter?off(e.a,vv(e.a,q),-1):e.a,q));
  if(norm2(vv(q,p))>1e-8)out.push(G(q,p));
  return out;
 }
 if(e.type!=='ARC')throw Error('호 길이 치수에는 ARC를 선택하세요.');
 const rr=norm2(vv(e.a,p));if(rr<1e-8)throw Error('호 밖에 치수 위치를 지정하세요.');
 const s=ang(e.end-e.start);return [ARC(e.a,rr,e.start,e.end),TXT(off(p,[0,1],h*.4),'호 '+numText(e.r*s),h)];
}

function angularGraphics(p,a,b,q){
 let t=theta(p,a),s=theta(p,b),da=ang(s-t);if(da>Math.PI){[t,s]=[s,t];da=ang(s-t);}
 const r=norm2(vv(p,q));if(r<1e-8||da<1e-8)throw Error('유효한 각도와 치수 위치를 지정하세요.');
 const h=Math.max(.2,Math.min(2.5,r*.22));return [ARC(p,r,t,s),TXT(off(q,[0,1],h*.4),numText(da*180/Math.PI)+'°',h)];
}

function dimNumber(n,precision,zero,sep,scientific=false){
 const decimals=Math.max(0,Math.min(8,Number.isInteger(precision)?precision:2));
 let label=scientific?n.toExponential(decimals):n.toFixed(decimals);
 if(!scientific){
  if((zero&8)&&label.includes('.'))label=label.replace(/0+$/,'').replace(/\.$/,'');
  if(zero&4)label=label.replace(/^(-?)0\./,'$1.');
 }
 label=label.replace(/^-0(?=\.0*$|$)/,'0');
 const dsep=sep>=32&&sep<127?String.fromCharCode(sep):'.';
 return label.replace('.',dsep);
}
