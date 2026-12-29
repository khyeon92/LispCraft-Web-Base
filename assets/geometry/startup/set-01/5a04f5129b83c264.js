"use strict";

const drawingDimFields=Object.freeze({
 DIMTXT:[140,2.5,0.01,100000],DIMSCALE:[40,1,0.01,10000],DIMLFAC:[144,1,-10000,10000],
 DIMASZ:[41,2.5,0,100000],DIMEXO:[42,.625,0,100000],DIMDLI:[43,3.75,0,100000],DIMEXE:[44,1.25,0,100000],
 DIMFXL:[49,1,0,100000],DIMFXLON:[290,0,0,1,1],DIMSE1:[75,0,0,1,1],DIMSE2:[76,0,0,1,1],
 DIMGAP:[147,.625,0,100000],DIMTMOVE:[279,0,0,2,1],DIMDEC:[271,2,0,8,1],DIMADEC:[179,2,-1,8,1],
 DIMZIN:[78,8,0,15,1],DIMAZIN:[79,3,0,3,1],DIMCLRT:[178,0,0,256,1],DIMCLRD:[176,0,0,256,1],
 DIMCLRE:[177,0,0,256,1],DIMTAD:[77,1,0,4,1],DIMTIX:[174,0,0,1,1],DIMTIH:[73,0,0,1,1],
 DIMTOH:[74,0,0,1,1],DIMTOFL:[172,1,0,1,1],DIMATFIT:[289,3,0,3,1],DIMSOXD:[175,0,0,1,1],DIMLUNIT:[277,2,1,6,1],DIMDSEP:[278,44,0,127,1],DIMAUNIT:[275,0,0,4,1]
});

const fixedExtDimFields=new Set(['DIMFXL','DIMFXLON']);

const dimFieldSupported=(key,version)=>version>=1021||!fixedExtDimFields.has(key);

if(typeof module!=='undefined')module.exports={drawingDimFields,dimFieldSupported,drawingNeedsFixedExt,blankDrawingStyles,findDrawingStyle,validateDrawingStyleName,drawingStyleTablePairs,bindDimensionStyle,dimensionStyleSettings,validDimOverride};


"use strict";

const tau=Math.PI*2, ang=a=>((a%tau)+tau)%tau;

const point=(x,y)=>[x,y,0];

const LINETYPES={CONTINUOUS:[],DASHED:[7.5,-3.75],HIDDEN:[4,-2],CENTER:[14,-2.5,2.5,-2.5],PHANTOM:[12,-2,2,-2,2,-2],DOT:[0,-3]};

const STYLE_COLOR={1:'#ff4444',2:'#ffe04c',3:'#56e35b',4:'#54eaff',5:'#557bff',6:'#ff56d8',7:'#eff4fa',8:'#777f89',9:'#bcc5cf',185:'#4f3f7f',254:'#cccccc'};

const TYPE_LABEL={BYLAYER:'ByLayer',BYBLOCK:'ByBlock',CONTINUOUS:'실선 · Continuous',DASHED:'파선 · Dashed',HIDDEN:'숨은선 · Hidden',CENTER:'중심선 · Center',PHANTOM:'가상선 · Phantom',DOT:'점선 · Dot'};

const styleType=e=>e.lineType||'BYLAYER',styleAci=e=>e.aci??256;

const styleColor=e=>e.rgb?'#'+e.rgb.toString(16).padStart(6,'0'):e.rgb===0?'#000000':STYLE_COLOR[styleAci(e)];

const styleColorValue=e=>e.rgb!=null?'#'+e.rgb.toString(16).padStart(6,'0'):String(styleAci(e));

if(typeof module!=='undefined')module.exports={LINETYPES,TYPE_LABEL,styleType,styleAci,styleColor,styleColorValue,withColor,withLineType,styleFromPairs,stylePairs,styleOf,screenPattern,lineTypeRecord};


"use strict";

const fillShape=e=>e.type==='HATCH'||e.type==='SOLID';

const constructionLine=e=>e.type==='XLINE'||e.type==='RAY';

const fillCache=new WeakMap();


if(typeof module!=='undefined')module.exports={fillShape,constructionLine,fillOutlines,solidCorners,solidPairs,hatchLoops,hatchBoundaryPairs,infiniteProjection,infiniteCross,insideFill};

"use strict";

const curvedPoly=e=>Boolean(e.bulges?.some(b=>b!==0));

const segmentCache=new WeakMap();

const dxfSaveVersions=Object.freeze([1015,1018,1021,1024,1027,1032]);

if(typeof module!=='undefined'){Object.assign(globalThis,require('./runtime'),require('./style'),require('./planar'));module.exports={archiveBlocks,archiveBlockPairs,dxfRead,dxfWrite,drawingHasTrueColor,demo,curve,ellipsePoint,dxfText,dxfEntityPairs,readPolyline,polySegments,polyOutline,curvedPoly,xdataPairs,appIdPairs};}


"use strict";


if(typeof module!=='undefined')module.exports={importedBlockPreview,importedTopCurve,importedPolylinePreview,legacyPolylineSequences};


"use strict";

const drawingMiB=1024*1024;

const drawingFileLimits={dxf:64*drawingMiB,dwg:32*drawingMiB};

const drawingInterchangeMax=64*drawingMiB,importedEntityMax=30000;

const importedRecordMax=90000,importedGroupMax=1500000;

const EDITABLE=new Set(['LINE','ARC','CIRCLE','LWPOLYLINE','POINT','ELLIPSE','XLINE','RAY','SOLID','HATCH']);

const plainTextCodes=new Set([0,1,3,5,6,7,8,10,20,30,40,48,50,62,71,72,100,330,370,420]);

const singleTextCodes=new Set([...plainTextCodes,11,21,31,41,51,73,210,220,230]);

const decodeParagraphs=s=>s.replace(/\\(?:P|[\\{}]|U\+[\da-f]{4})/gi,escape=>escape==='\\P'?'\n':escape.length===7?decEsc(escape):escape.slice(1));

const ANNOTATION=new Set(['TEXT','MTEXT','DIMENSION','ARC_DIMENSION']);

const decEsc=s=>String(s??'').replace(/\\U\+([0-9A-Fa-f]{4})/g,(_,n)=>String.fromCharCode(parseInt(n,16)));

const displayCadSymbols=s=>s.replace(/%%([dpc%])/gi,(_,key)=>({d:'°',p:'±',c:'⌀','%':'%'}[key.toLowerCase()]));

// Preserve the primary engine. Only its explicit entity-preservation guard may
// trigger the local, independently checked alternate reader (<= 8 MiB).
const alternateDwgMax=8*1024*1024;

const alternateDwgGuard='Parse error: 원본 DWG와 변환본 사이에 객체 종류 또는 수 차이가 있습니다.';

if(typeof module!=='undefined'){Object.assign(globalThis,require('./runtime'),require('./geometry'),require('./style'),require('./cadextras'),require('./dimensions'),require('./block-preview'));module.exports={readEnvelope,saveEnvelope,importedDrawingStyles,polyVisible,reliefConcern,protectCircles}}


"use strict";

const SNAP_NAMES={END:'끝점',MID:'중간점',CEN:'중심',QUA:'사분점',INT:'교차점',PER:'수직점',NEA:'최근접점',TAN:'접점',NOD:'노드',INS:'삽입점',GCEN:'도심',APP:'가상 교차점',EXT:'연장선',PAR:'평행',NON:'스냅 없음'};

const SNAP_BITS={END:1,MID:2,CEN:4,NOD:8,QUA:16,INT:32,INS:64,PER:128,TAN:256,NEA:512,GCEN:1024,APP:2048,EXT:4096,PAR:8192};

const SNAP_DEFAULT=['END','MID','CEN','QUA','INT'];

const vv=(a,b)=>[b[0]-a[0],b[1]-a[1]], cross2=(a,b)=>a[0]*b[1]-a[1]*b[0], dot2=(a,b)=>a[0]*b[0]+a[1]*b[1], norm2=a=>Math.hypot(a[0],a[1]);

const off=(p,v,t=1)=>point(p[0]+v[0]*t,p[1]+v[1]*t), theta=(a,b)=>ang(Math.atan2(b[1]-a[1],b[0]-a[0])), at=(e,t)=>off(e.a,[Math.cos(t),Math.sin(t)],e.r);

if(typeof module!=='undefined'){Object.assign(globalThis,require('./runtime'),require('./geometry'));module.exports={snapPick,intersects,orthoPoint,CADpoint,onCurve,withinArc,vv,cross2,dot2,norm2,off,theta,at};}


"use strict";

const EXTRA_ALIASES={M:'MOVE',RO:'ROTATE',RR:'ROTATE',SC:'SCALE',SA:'SCALE',MM:'MIRROR',MI:'MIRROR',O:'OFFSET',E:'ERASE',ER:'ERASE',EE:'EXTEND',EX:'EXTEND',ET:'EXTEND',TR:'TRIM','`':'LENGTHEN',LEN:'LENGTHEN',T:'-MTEXT',MT:'MTEXT','4':'DIMLINEAR',DLI:'DIMLINEAR',DAL:'DIMALIGNED',DA:'DIMALIGNED',DRA:'DIMRADIUS',DAR:'DIMARC',DAN:'DIMANGULAR',DCE:'DIMCENTER',D0:'DIMCENTER',DCO:'DIMCONTINUE',DC:'DIMCONTINUE',PR:'PROPERTIES',PRC:'PROPERTIESCLOSE',LI:'PROPERTIES',LS:'PROPERTIES'};

const G=(a,b,layer='0')=>({type:'LINE',a,b,layer});

const TXT=(a,text,h=2.5,angle=0,layer='0')=>({type:'TEXT',a,text,h,angle,layer});

const ARC=(a,r,start,end,layer='0')=>({type:'ARC',a,r,start:ang(start),end:ang(end),layer});

const numText=n=>Number(n.toFixed(3)).toString();

const unit=v=>{const n=norm2(v);if(n<1e-9)throw Error('서로 다른 점을 지정하세요.');return v.map(x=>x/n)};

// A fillet center lies on a pair of offset supports. A circle is never
// shortened; its contact may be external, internal, or on an enclosing fillet.
const filletCircleSupports=(e,r)=>[
 {a:e.a,r:e.r+r,sign:1},
 ...(Math.abs(e.r-r)>1e-9?[{a:e.a,r:Math.abs(e.r-r),sign:Math.sign(e.r-r)}]:[])
];

const filletCircleContact=(circle,center,support)=>off(circle.a,unit(vv(circle.a,center)),support.sign*circle.r);

if(typeof module!=='undefined'){Object.assign(globalThis,require('./runtime'),require('./geometry'),require('./snap'));module.exports={moveEntity,shiftOffset,editLine,linearGraphics,curveGraphics,angularGraphics,filletLines,filletEntities,entityGrips,moveGrip,EXTRA_ALIASES,G,TXT,ARC,numText,unit,tick};}


"use strict";

const dimensionTypes={DIMLINEAR:0,DIMALIGNED:1,DIMDIAMETER:3,DIMRADIUS:4,DIMANGULAR:5,DIMARC:8};

const nativeDimension=e=>e.type==='DIMENSION';

const dimensionCache=new WeakMap();

if(typeof module!=='undefined')Object.assign(globalThis,require('./drawing-styles'));

if(typeof module!=='undefined')module.exports={nativeDimension,dimensionParts,dimensionPairs,readDimensionRecord,createDimensionBlocks,dimensionBlockRecord,dimensionBlockPairs};

"use strict";

// Definitions describe input and geometry. The session owns dispatch and command lifetime.

