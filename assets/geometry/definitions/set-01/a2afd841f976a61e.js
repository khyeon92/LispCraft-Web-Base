"use strict";


// Sample a finite planar B-spline for display only; the DXF spline data stays intact.
function importedSplinePath(r){
 const one=k=>Number(r.find(([c])=>c===k)?.[1]??NaN);
 const p=one(71), flags=one(70), count=one(73), declaredKnots=one(72);
 if(!Number.isInteger(p)||p<1||p>8||!Number.isInteger(count)||count<=p||count>512||
   !Number.isInteger(flags)||flags<0||(flags&3)||declaredKnots!==count+p+1)return null;
 const xs=[],ys=[],zs=[],knots=[],weights=[];
 for(const [c,v] of r){
  const a=c===10?xs:c===20?ys:c===30?zs:c===40?knots:c===41?weights:null;
  if(a){if(a.length>522)return null;a.push(Number(v));}
 }
 if(xs.length!==count||ys.length!==count||(zs.length&&zs.length!==count)||knots.length!==declaredKnots||
   (weights.length&&weights.length!==count)||[...xs,...ys,...zs,...knots,...weights].some(v=>!Number.isFinite(v))||
   zs.some(v=>Math.abs(v-zs[0])>1e-8)||weights.some(v=>v<=0)||knots.some((v,i)=>i&&v<knots[i-1])||
   knots[p]>=knots[count]||((flags&4)&&weights.length!==count))return null;
 const points=[];
 for(let s=p;s<count;s++){
  const a=knots[s],b=knots[s+1];
  if(a===b)continue;
  for(let j=(points.length?1:0);j<=16;j++){
   const t=a+(b-a)*j/16, work=[];
   for(let k=0;k<=p;k++){
    const n=s-p+k,w=weights[n]??1;work.push([xs[n]*w,ys[n]*w,w]);
   }
   for(let d=1;d<=p;d++)for(let k=p;k>=d;k--){
    const n=s-p+k, gap=knots[n+p+1-d]-knots[n];
    const mix=gap?(t-knots[n])/gap:0;
    work[k]=work[k].map((v,i)=>(1-mix)*work[k-1][i]+mix*v);
   }
   const [x,y,w]=work[p];if(!w||![x/w,y/w].every(Number.isFinite))return null;
   points.push([x/w,y/w]);
   if(points.length>4096)return null;
  }
 }
 return points.length>=2?points:null;
}
