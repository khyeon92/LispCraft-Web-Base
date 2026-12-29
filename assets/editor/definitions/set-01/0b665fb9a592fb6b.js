"use strict";

function tangentObject(next,key){
 return entityInput('접할 위치에서 직선·원·호를 클릭하세요.',(d,contact)=>{
  if(!['LINE','XLINE','RAY','CIRCLE','ARC'].includes(contact.e.type)||d.firstTangent?.e.id===contact.e.id)
   throw Error('접할 서로 다른 직선·원·호를 선택하세요.');
  d[key]=contact;return next;
 });
}


function arcFromPoints(d,p){
 if(norm2(vv(d.first,p))<1e-8)throw Error('중심과 다른 점을 선택하세요.');
 const e=ARC(d.first,norm2(vv(d.first,d.start)),theta(d.first,d.start),theta(d.first,p));
 if(ang(e.end-e.start)<1e-8)throw Error('호의 시작 방향과 다른 점을 선택하세요.');
 return e;
}

function radiusArc(d,r,cursor){
 const chord=vv(d.first,d.end),len=norm2(chord),u=unit(chord),mid=off(d.first,chord,.5),normal=[-u[1],u[0]];
 if(!r||Math.abs(r)<len/2-1e-8)throw Error('반지름의 크기는 시작점과 끝점 거리의 절반 이상이어야 합니다.');
 const height=Math.sqrt(Math.max(0,r*r-len*len/4));
 const side=cursor&&dot2(vv(mid,cursor),normal)<0?-1:1;
 const center=off(mid,normal,side*height*(r<0?1:-1));
 let a=theta(center,d.first),b=theta(center,d.end);
 if((ang(b-a)>Math.PI)!==(r<0))[a,b]=[b,a];
 return ARC(center,Math.abs(r),a,b);
}
