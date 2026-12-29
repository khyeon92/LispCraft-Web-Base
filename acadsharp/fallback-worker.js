import { dotnet } from './_framework/dotnet.js';
// One request per worker. The drawing remains in this worker; no upload.
self.onmessage=async ({data})=>{
  self.onmessage=null;
  try{
    const input=data?.input;
    if(!(input instanceof ArrayBuffer)||input.byteLength<64||input.byteLength>8*1024*1024)throw Error('DWG fallback input size');
    const {getAssemblyExports,getConfig,runMain}=await dotnet.create();
    const exp=await getAssemblyExports(getConfig().mainAssemblyName);
    await runMain();
    const buf=new Uint8Array(input);let s='';
    for(let i=0;i<buf.length;i+=8192)s+=String.fromCharCode(...buf.subarray(i,i+8192));
    const r=JSON.parse(exp.CadWasmTrial.ConvertSample(btoa(s)));
    if(r.safe!==true||r.own!==true||r.geo!==true||r.vp!==true||r.ly!==true||r.unknown!==0||r.newUnknown!==0||typeof r.dxf!=='string'||r.dxf.length>Math.ceil(64*1024*1024/3)*4)throw Error('DWG fallback safety guard');
    const bytes=Uint8Array.from(atob(r.dxf),c=>c.charCodeAt(0));
    if(bytes.byteLength>64*1024*1024)throw Error('DWG fallback output size');
    self.postMessage({drawing:bytes.buffer},[bytes.buffer]);
  }catch(e){self.postMessage({error:'DWG fallback rejected'});}
};
