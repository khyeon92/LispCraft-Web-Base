
"use strict";

// Application chrome only. File names, CAD values, command tokens and LISP/DCL are not translated.
const lcLanguageKey='lispcraft-display-language-v1';
const lcEnglish=Object.freeze({
 "⚙ 설정": "⚙ Settings",
 "빠른 도구": "Quick tools",
 "커뮤니티 · 새 탭": "Community · new tab",
 "커뮤니티": "Community",
 "정보": "Info",
 "속성": "Properties",
 "전체 보기": "Zoom Extents",
 "제도 도구": "Drafting tools",
 "새 도면": "New drawing",
 "열기": "Open",
 "저장": "Save",
 "사본 저장": "Save a Copy",
 "되돌리기": "Undo",
 "파일": "File",
 "선": "Line",
 "원": "Circle",
 "호": "Arc",
 "사각형": "Rectangle",
 "해치": "Hatch",
 "폴리라인": "Polyline",
 "문자": "Text",
 "그리기": "Draw",
 "이동": "Move",
 "복사": "Copy",
 "간격": "Offset",
 "필렛": "Fillet",
 "자르기": "Trim",
 "폭파": "Explode",
 "중복 정리": "Remove Duplicates",
 "삭제": "Delete",
 "수정": "Modify",
 "치수": "Dimension",
 "거리": "Distance",
 "주석": "Annotation",
 "레이어": "Layer",
 "선 색": "Color",
 "선 종류": "Linetype",
 "특성": "Properties",
 "현재 도면": "Current drawing",
 "폴더 표시": "Show Folder",
 "별도 브라우저 탭에서 빈 CAD 열기 (N 후 Enter)": "Open a blank drawing in a new browser tab (N, then Enter)",
 "＋ 새 CAD 탭": "＋ New Drawing Tab",
 "내 명령 버튼": "My command buttons",
 "원본 치수에 참고 표시": "Add a Reference Note to a Dimension",
 "실제 치수값·화살표·스타일은 바꾸지 않습니다.": "The dimension value, arrows, and style will not change.",
 "REF 주석 표시": "Show REF note",
 "적용": "Apply",
 "취소": "Cancel",
 "도면 작업 단위 확인": "Confirm Drawing Units",
 "어느 쪽이든 좌표와 크기는 바꾸지 않습니다. 원본은 그대로 두고 DXF 사본으로 저장합니다.": "Neither option changes coordinates or sizes. Save a DXF copy to keep the original intact.",
 "mm로 작업": "Use Millimeters",
 "인치 유지": "Keep Inches",
 "객체 스냅 설정": "Object Snap Settings",
 "사용할 스냅을 선택하세요.": "Choose the object snaps you want to use.",
 "스냅 인식 반경": "Snap aperture",
 "닫기": "Close",
 "한 점 객체 스냅": "Single-Point Object Snap",
 "여러 줄 문자": "Multiline Text",
 "서비스 정보 · 데이터 안내": "About This App and Your Data",
 "도면": "Drawings",
 "2026.12.14 공개판": "2026.12.14 public release",
 "· 일반 편집과 도면 파일 처리는 브라우저에서 진행합니다. 도면 파일을 서버로 보내지 않습니다.": "· Basic editing and drawing file processing run in your browser. Drawing files are not sent to a server.",
 "· 로그인 후 지정된 네 가지 서버 계산을 이용할 수 있습니다. 백틱 없는 TA는 기존 문자 정렬입니다.": "· LISP calculation commands will return once sign-in integration is verified. Plain TA still aligns text.",
 "· 이 공개판에서는 APPLOAD와 자동전개를 사용할 수 없습니다.": "· APPLOAD and automatic unfolding are not available in this public edition.",
 "계산 명령": "Calculation commands",
 "미지원": "Not available",
 "내 설정": "Your settings",
 "· 별칭, 화면 배치와 일부 LISP 설정은 이 기기의 브라우저에 남습니다. 사이트 데이터를 지우면 저장한 설정이 사라질 수 있으니 필요한 설정은 먼저 내보내세요.": "· Aliases, layout, and some LISP settings stay in this browser. Export any settings you want to keep before clearing site data.",
 "계정과 동기화": "Accounts and sync",
 "· 카카오 로그인만 제공합니다. Google Drive 연동과 유료 결제는 제공하지 않습니다.": "· Accounts and Google Drive integration are not currently available.",
 "웹 호스팅": "Web hosting",
 "· GitHub Pages는 보안을 위해 접속 IP 주소를 기록·저장한다고 안내합니다.": "· GitHub Pages says it logs and stores visitors’ IP addresses for security.",
 "GitHub 안내 보기": "GitHub’s information",
 "오픈소스 라이선스와 출처": "Open-source licenses and sources",
 "DWG 읽기와 저장에 acadrust 0.6.9 (MPL 2.0)를 사용합니다.": "DWG import and export use acadrust 0.6.9 (MPL 2.0).",
 "해당 버전 소스": "Source for this version",
 "MPL 2.0 원문": "MPL 2.0 license",
 "설정": "Settings",
 "이 브라우저에 저장되는 작업 환경을 관리합니다.": "Manage settings stored in this browser.",
 "제도와 조작": "Drafting and Controls",
 "끝점·중간점 인식 범위, 별칭과 도구 버튼": "Set up object snaps, command aliases, and tool buttons.",
 "객체 스냅": "Object Snap",
 "명령·배치 설정": "Commands and Layout",
 "사용자화": "Customization",
 "상단 제도 도구의 위치, 줄 수, 표시 여부를 편집합니다.": "Choose which tools to show, where to put them, and how many rows to use.",
 "UI 편집": "Edit Toolbar",
 "도면 저장": "Drawing Save Options",
 "새 도면과 선택 객체는 2000 버전부터 표시합니다. 열린 원본은 기존 버전을 유지합니다.": "New drawings and selections can use formats from version 2000 onward. Imported drawings keep their original version.",
 "기본 형식": "Default format",
 "LISP 데이터": "LISP Data",
 "WK 연결, 브라우저 INI 및 PC 저장 폴더": "WK folder, browser INI files, and local copies",
 "LISP INI 관리": "Manage LISP INI Files",
 "설정 백업": "Settings Backup",
 "설정 파일로 복원하거나 다른 브라우저로 옮기기": "Restore settings or move them to another browser.",
 "설정 내보내기": "Export Settings",
 "설정 가져오기": "Import Settings",
 "문의": "Support",
 "오류나 개선 요청을 관리자에게 보냅니다.": "Report a problem or suggest an improvement.",
 "관리자에게 요청": "Contact Support",
 "상단 UI 편집": "Edit the Toolbar",
 "빠른 도구와 리본 사이를 끌어서 이동하세요. 화살표와 위치 선택으로도 바꿀 수 있습니다.": "Drag tools between Quick Tools and the ribbon. You can also use the arrows or choose a location.",
 "리본 줄 수": "Ribbon rows",
 "1줄": "1 row",
 "2줄": "2 rows",
 "3줄": "3 rows",
 "4줄": "4 rows",
 "5줄": "5 rows",
 "6줄": "6 rows",
 "추가할 명령 검색": "Find a command to add",
 "명령 검색": "Find a command",
 "추가할 명령": "Command to add",
 "추가할 명령 선택": "Choose a command to add",
 "명령 추가 위치": "Command location",
 "명령 추가": "Add Command",
 "숨겨도 명령창에서 같은 명령을 사용할 수 있습니다. 설정 버튼은 항상 남습니다.": "Hidden tools still work from the command line. The Settings button is always visible.",
 "변경 저장": "Save Changes",
 "기본 배치 복원": "Restore Default Layout",
 "받는 사람:": "To:",
 "메일 주소 복사": "Copy Email Address",
 "제목": "Subject",
 "예: 도면을 열었는데 문자가 보이지 않아요": "Example: Text is missing after opening a drawing",
 "내용": "Content",
 "어떤 작업 중이었고, 어떻게 재현할 수 있나요?": "What were you doing, and how can we reproduce the issue?",
 "첨부 파일": "Attachments",
 "이 창에서 캡처를 Ctrl+V로 붙여넣거나 파일을 끌어놓을 수 있어요. 최대 5개, 합계 15 MiB.": "Paste screenshots with Ctrl+V or drag in files. Up to 5 files and 15 MiB total.",
 "첨부 파일 목록": "List of attachments",
 "작성 중에는 파일이 업로드되지 않습니다. 비밀번호나 공유하면 안 되는 도면은 첨부하지 마세요.": "Files are not uploaded while you draft. Do not attach passwords or drawings you cannot share.",
 "첨부 포함 메일 초안 내려받기": "Download Email Draft with Attachments",
 "메일 앱에서 작성": "Compose in Email App",
 "‘메일 앱에서 작성’은 Outlook을 기본 메일 앱으로 연결한 환경 기준입니다. 제목과 내용만 열리므로 첨부는 직접 넣어 주세요. 앱이 열리지 않으면 위 주소를 복사해 Gmail 등에서 직접 작성할 수 있습니다. 첨부 포함 초안(.eml)은 호환 메일 앱에서 열어 보내세요.": "Compose in Email App is intended for Outlook set as the default email app. Attach files yourself; only the subject and body are passed to Outlook. If nothing opens, copy the address and compose in Gmail or another email app. Open a downloaded .eml draft in a compatible email app.",
 "이 브라우저에 바로 저장합니다. 원래 명령 이름은 유지됩니다.": "Changes are saved in this browser. Original command names stay the same.",
 "명령 별칭": "Command Aliases",
 "별칭": "Alias",
 "실행할 명령": "Command to run",
 "LINE 또는 LISP:TX": "LINE or LISP:TX",
 "별칭 저장": "Save Alias",
 "내 상단 버튼": "My Toolbar Buttons",
 "버튼 이름": "Button label",
 "코너 처리": "Corner treatment",
 "버튼 명령": "Button command",
 "LINE 또는 LISP:RC": "LINE or LISP:RC",
 "버튼 추가": "Add Button",
 "기본 리본 순서": "Default Ribbon Order",
 "PGP 별칭 가져오기": "Import PGP Aliases",
 "PGP 별칭 내보내기": "Export PGP Aliases",
 "기본값 복구": "Restore Defaults",
 "기본 저장소는 이 브라우저입니다. PC 폴더에는 사본만 저장합니다.": "Files stay in this browser. Only copies are saved to local folders.",
 "저장된 INI": "Saved INI files",
 "INI 가져오기": "Import INI",
 "다운로드": "Download",
 "폴더에 사본 저장": "Save a Copy to a Folder",
 "WK 업체 데이터 폴더": "WK Company Data Folder",
 "WK에서 업체 정보를 보려면 WK.ini가 들어 있는 폴더를 선택하세요. 연결은 읽기 전용이며 선택 사항입니다.": "Choose the folder containing WK.ini to use WK company data. This connection is optional and read-only.",
 "폴더 연결": "Connect Folder",
 "WK.ini 다시 읽기": "Reload WK.ini",
 "연결 해제": "Disconnect",
 "연결된 폴더 없음": "No folder connected",
 "LISP 파일 관리": "Manage LISP Files",
 "파일을 등록하면 바로 쓸 수 있습니다. 자동 갱신은 선택 사항입니다.": "Registered files are ready to use. Automatic updates are optional.",
 "＋ 파일 추가": "＋ Add Files",
 "PC 파일 변경 시 자동 반영 (선택)": "Auto-reload changed files (optional)",
 "PC에서 리습을 자주 수정할 때만 파일이 있는 폴더를 한 번 선택하세요. 폴더를 선택하지 않아도 등록한 파일은 계속 쓸 수 있습니다.": "Choose a folder if you often edit LISP files on this computer. Registered files still work without a folder.",
 "자동 갱신용 폴더 선택": "Choose Auto-reload Folder",
 "지금 변경 확인": "Check for Changes",
 "자동 갱신 끄기": "Turn Off Auto-reload",
 "실행되는 명령의 파일": "Command source files",
 "LISP 및 DCL 파일": "LISP and DCL files",
 ".LSP · .DCL 지원 / 파일당 4 MB · 합계 12 MB · 최대 128개": "LSP and DCL supported · 4 MB per file · 12 MB total · up to 128 files",
 "DXF 사본 저장": "Save a DXF Copy",
 "도면 사본 저장": "Save a Drawing Copy",
 "도면 블록 사본 저장": "Save a Block Copy",
 "불러온 전체 도면은 원본 DXF 버전으로 저장됩니다.": "The DXF copy keeps the original file version.",
 "파일 이름": "File name",
 "형식": "Format",
 "이름·위치 선택": "Choose Name and Location",
 "배열": "Array",
 "유형": "Type",
 "직사각형": "Rectangular",
 "원형": "Polar",
 "객체 선택": "Select Objects",
 "행 수": "Rows",
 "열 수": "Columns",
 "행 간격": "Row spacing",
 "행 간격 측정": "Measure row spacing",
 "측정": "Measure",
 "열 간격": "Column spacing",
 "열 간격 측정": "Measure column spacing",
 "중심점": "Center point",
 "도면에서 중심점 지정": "Pick Center in Drawing",
 "항목 수": "Items",
 "채울 각도": "Fill angle",
 "항목 회전": "Rotate items",
 "미리보기": "Preview",
 "명령 기록": "Command History",
 "DXF 모델 작업공간": "DXF model workspace",
 "DXF · DWG 파일을 놓아서 열기": "Drop a DXF or DWG file to open it",
 "평면도 · 2D 와이어프레임": "Top View · 2D Wireframe",
 "형상 검수 결과": "Geometry audit results",
 "DXTAUDIT · 절단 형상 검수": "DXTAUDIT · Cut Geometry Audit",
 "빨강 중복": "Red: duplicates",
 "노랑 열린 끝점": "Yellow: open endpoints",
 "자홍 분기점": "Magenta: junctions",
 "주황 레이어 겹침": "Orange: overlapping layers",
 "선택 형상 맞춤": "Zoom to Selected Geometry",
 "DXF 저장": "Save DXF",
 "객체 속성": "Object properties",
 "속성 닫기": "Close properties",
 "명령창 높이": "Command panel height",
 "최근 명령 기록": "Recent command history",
 "명령:": "Command:",
 "명령 입력": "Enter a command",
 "모형": "Model",
 "F2 기록": "F2 History",
 "F7 격자": "F7 Grid",
 "F9 격자 스냅": "F9 Grid Snap",
 "F3 객체 스냅": "F3 Object Snap",
 "F11 추적": "F11 Tracking",
 "스냅 설정": "Snap Settings",
 "F8 직교": "F8 Ortho",
 "33 · 인쇄 미리보기": "33 · Print Preview",
 "인쇄 또는 PDF 저장": "Print or Save as PDF",
 "문자 윤곽 변환": "Convert Text to Outlines",
 "글꼴 파일": "Font file",
 "윤곽 만들기": "Create Outlines",
 "표시 언어": "Display language",
 "메뉴와 설정에 사용할 언어를 선택하세요.": "Choose the language for menus and settings.",
 "표시 언어를 저장했습니다.": "Display language saved.",
 "이 탭에만 표시 언어를 적용했습니다.": "Display language changed for this tab.",
 "기본 저장 형식을 저장했습니다.": "Default save format saved.",
 "이 탭에서만 기본 저장 형식을 변경했습니다.": "Default save format changed for this tab.",
 "설정 파일 다운로드를 요청했습니다.": "Settings file download requested.",
 "프로필을 적용하고 저장했습니다.": "Profile applied and saved.",
 "현재 탭에 프로필을 적용했습니다. 브라우저 저장소를 사용할 수 없습니다.": "Profile applied in this tab. Browser storage is unavailable.",
 "상단 빠른 도구": "Top Quick Tools",
 "숨김": "Hidden",
 "레이어·선 속성": "Layer and Line Properties",
 "앞으로": "Move earlier",
 "뒤로": "Move later",
 "일치하는 명령 없음": "No matching commands",
 "선택한 위치에 추가했습니다.": "Added at the selected location.",
 "표시": "Show",
 "숨기기": "Hide",
 "빨강": "Red",
 "노랑": "Yellow",
 "초록": "Green",
 "하늘": "Cyan",
 "파랑": "Blue",
 "자홍": "Magenta",
 "흰색 / 검정": "White / Black",
 "회색": "Gray",
 "밝은 회색": "Light Gray",
 "여러 색": "Multiple colors",
 "여러 선 종류": "Multiple linetypes",
 "여러 값": "Multiple values",
 "여러 레이어": "Multiple layers",
 "실선 · Continuous": "Continuous",
 "파선 · Dashed": "Dashed",
 "숨은선 · Hidden": "Hidden",
 "중심선 · Center": "Center",
 "가상선 · Phantom": "Phantom",
 "점선 · Dot": "Dot",
 "선택": "Selection",
 "객체 없음": "Nothing selected",
 "도면 단위": "Drawing units",
 "객체 유형": "Object type",
 "점": "Point",
 "구성선": "Construction Line",
 "반직선": "Ray",
 "채움 면": "Filled Surface",
 "솔리드 해치": "Solid Hatch",
 "타원": "Ellipse",
 "2D 폴리라인": "2D Polyline",
 "편집": "Editing",
 "다른 객체에서 참조하는 문자": "Text referenced by another object",
 "문자를 두 번 클릭하여 편집": "Double-click the text to edit it",
 "블록 속성 태그": "Block attribute tag",
 "RGB 색 (#RRGGBB)": "RGB color (#RRGGBB)",
 "닫힘": "Closed",
 "예": "Yes",
 "아니요": "No",
 "꼭짓점": "Vertices",
 "치수 유형": "Dimension type",
 "치수 스타일": "Dimension style",
 "유효 문자 높이": "Effective text height",
 "표시 문자": "Displayed text",
 "치수 위치 XY": "Dimension position XY",
 "경계 수": "Boundaries",
 "기준점 XY": "Base point XY",
 "방향점 XY": "Direction point XY",
 "점 XY": "Point XY",
 "중심 XY": "Center XY",
 "장반경 (mm)": "Major radius (mm)",
 "단반경 (mm)": "Minor radius (mm)",
 "시작점 XY": "Start point XY",
 "삽입점 XY": "Insertion point XY",
 "끝점 XY": "End point XY",
 "길이 (mm)": "Length (mm)",
 "각도 (°)": "Angle (°)",
 "문자 높이": "Text height",
 "반지름 (mm)": "Radius (mm)",
 "지름 (mm)": "Diameter (mm)",
 "시작각 (°)": "Start angle (°)",
 "끝각 (°)": "End angle (°)",
 "끝점": "Endpoint",
 "중간점": "Midpoint",
 "중심": "Center",
 "사분점": "Quadrant",
 "교차점": "Intersection",
 "수직점": "Perpendicular",
 "최근접점": "Nearest",
 "접점": "Tangent",
 "노드": "Node",
 "삽입점": "Insertion",
 "도심": "Geometric Center",
 "가상 교차점": "Apparent Intersection",
 "연장선": "Extension",
 "평행": "Parallel",
 "스냅 없음": "None",
 "로드됨": "Loaded",
 "시작 목록에만 있음": "Startup only",
 "시작 시 로드": "Load at startup",
 "시작 목록을 저장했습니다.": "Startup list saved.",
 "로드 해제": "Unload",
 "지금 로드": "Load now",
 "선택한 파일을 불러왔습니다.": "Selected file loaded.",
 "추가한 파일이 없습니다.": "No files added.",
 "PC 파일 변경 시 자동 반영 · 폴더 선택됨": "Auto-reload changed files · folder connected",
 "등록한 파일은 지금 바로 사용할 수 있습니다.": "Registered files are ready to use.",
 "로드된 리습 없음": "No LISP loaded",
 "읽기 전용": "Read-only",
 "mm 작업": "Working in mm",
 "인치 작업": "Working in inches",
 "객체 클릭 또는 박스 선택 · Ctrl+A로 전체 선택": "Click an object or drag a selection box · Ctrl+A selects all",
 "명령을 종료했습니다.": "Command ended.",
 "치수와 좌표 대조 결과 인치일 가능성이 있습니다. 도면의 단위를 확인한 뒤 작업하세요.": "The dimensions and coordinates suggest the drawing uses inches. Confirm the units before editing.",
 "원본은 인치로 저장되어 있지만 치수만으로 실제 단위를 확정할 수 없습니다. 작업 단위를 확인하세요.": "The source is marked as inches, but the dimensions do not confirm the units. Choose the units you want to work in.",
 "좌표는 그대로 두고 DXF 사본의 단위를 mm로 저장합니다.": "Coordinates stay the same. The DXF copy will use millimeters.",
 "인치 단위를 유지해 DXF 사본으로 저장합니다.": "The DXF copy will keep inches.",
 "불러온 전체 도면은 원본 DXF 버전으로 사본을 저장합니다.": "The DXF copy keeps the original file version.",
 "추천 명령": "Suggested commands",
 "작업 도구": "Workflow tools",
 "작업 도구 사용법": "Workflow tool guide",
 "형상 오류 검사": "Drawing geometry check",
 "외곽에서 끊긴 끝점이나 겹친 선을 표시합니다.": "Mark open ends and duplicate lines on the outline.",
 "도면 문자 번역": "Drawing text translation",
 "TEXT·MTEXT를 선택하고 번역안을 확인한 뒤 적용합니다.": "Select TEXT or MTEXT, then review and apply a translation.",
 "교차점 검증": "Intersection check",
 "직선과 다른 선·원·호를 선택해 교차점 좌표를 읽습니다.": "Pick a line and another line, circle or arc to read intersection coordinates.",
 "도면 모으기": "Merge drawings",
 "지원하는 도면을 골라 현재 도면 오른쪽에 나란히 배치합니다.": "Place supported drawings to the right of the current drawing."
});
let lcLanguage=(()=>{try{return localStorage.getItem(lcLanguageKey)==='en-US'?'en-US':'ko-KR';}catch{return 'ko-KR';}})();
const lcUi=s=>lcLanguage==='en-US'&&Object.hasOwn(lcEnglish,s)?lcEnglish[s]:s;
const lcPair=(ko,en)=>lcLanguage==='en-US'?en:ko;
function getLcDisplayLanguage(){return lcLanguage;}
const lcStaticChrome=[];
function captureLcChrome(){
 const omit='#drawing-name,#drawing-path,#profile-language,#quick-layer,#cmd,#status,#error,#log,#count,#command-history,#history-content,#lisp-dcl-dialog,script,style,pre';
 const selectors='header, body > dialog, #cad-body, footer';
 const attributes=['aria-label','title','placeholder'];
 function add(raw,write){
  const key=raw.trim();
  if(!Object.hasOwn(lcEnglish,key)&&!key.startsWith('2D 제도 · '))return;
  lcStaticChrome.push(()=>write(raw.replace(key,key.startsWith('2D 제도 · ')?lcPair(key,key.replace('2D 제도','2D Drafting')):lcUi(key))));
 }
 for(const root of document.querySelectorAll(selectors)){
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  for(let node=walker.nextNode();node;node=walker.nextNode()){
   if(node.parentElement?.closest(omit))continue;
   const text=node;add(text.data,v=>{if(text.isConnected&&text.data!==v)text.data=v;});
  }
  for(const el of [root,...root.querySelectorAll('[aria-label],[title],[placeholder]')]){
   if(el.closest(omit))continue;
   for(const a of attributes){const original=el.getAttribute(a);if(original)add(original,v=>{if(el.isConnected&&el.getAttribute(a)!==v)el.setAttribute(a,v);});}
  }
 }
}
function renderLcLanguage(){
 document.documentElement.lang=lcLanguage==='en-US'?'en-US':'ko';
 for(const change of lcStaticChrome)change();
 const menu=$('profile-language');menu.value=lcLanguage;
 $('command-suggestions')?.setAttribute('aria-label',lcUi('추천 명령'));
 if(!job&&!session)cmd.placeholder=lcUi('명령 입력');
 for(const button of $('snap-menu-options').querySelectorAll('[data-override]')){
  const key=button.dataset.override;
  button.textContent=lcUi(SNAP_NAMES[key])+' '+key+' ('+snapMenuKeys[key]+')';
 }
 for(const box of $('snap-checks').querySelectorAll('[data-snap]')){
  const key=box.dataset.snap;
  const suffix=box.nextSibling;
  if(suffix?.nodeType===Node.TEXT_NODE)suffix.data=lcUi(SNAP_NAMES[key])+' '+key;
 }
 // Rebuild only presentation caches. No model, profile layout, transcript, or command session is reset.
 quickKey='';propsKey='';settings();
 
}
function initLcLanguage(){
 $('profile-language').onchange=event=>{
  const value=event.target.value,previous=lcLanguage;
  lcLanguage=value==='en-US'?'en-US':'ko-KR';
  let saved=false;try{localStorage.setItem(lcLanguageKey,lcLanguage);saved=true;}catch{}
  renderLcLanguage();
  if(previous!==lcLanguage)window.dispatchEvent(new CustomEvent('lispcraft-display-language-change',{detail:{language:lcLanguage}}));
  profileFeedback(saved?'표시 언어를 저장했습니다.':'이 탭에만 표시 언어를 적용했습니다.');
 };
 renderLcLanguage();
}

if(typeof document!=='undefined')captureLcChrome();
const commands=new Map(),commandNames=new Map();
let session=null,lastRectDims=null,lastCircleRadius=null,previousCommandSelection=[];
function registerCommand(name,aliases,definition){
 commands.set(name,definition);
 for(const alias of [name,...aliases])commandNames.set(alias,name);
}
function startCommand(name,seed={}){
 if(meta?.viewUnit){err('이 단위의 DXF는 읽기 전용입니다. 편집·저장에는 mm 도면이 필요합니다.');return;}
 const definition=commands.get(name);
 selectTool(name);
 session={name,definition,data:seed,transaction:{}};
 if(!definition.internal)lastCommand=name;
 enterStage(definition.start,Boolean(definition.preselect&&selected.size));
 definition.onStart?.(session.data);
 if(definition.onStart)return;
 cmd.focus({preventScroll:true});
}
function enterStage(name,preselected=false){
 session.stage=name;
 refreshSnap();
 if(preselected){
  takeSelection();
  return;
 }
 promptStage();
}
function stage(){return session?.definition.stages[session.stage];}
function promptStage(){
 const s=stage(),prompt=s.prompt;
 msg(typeof prompt==='function'?prompt(session.data):prompt);
 refreshSnap();render();
}
function endCommand(message='명령을 종료했습니다.',keepSelection=false){
 selectTool('SEL');if(!keepSelection)selected.clear();msg(message);render();
}
function stageBase(){return stage()?.base?.(session.data)??null;}
function drawCommandPreview(p){
 const input=stage();
 if(!input||(!input.preview&&!input.geometryPreview)||(!p&&!input.fixedPreview&&!input.previewValue))return;
 const data=session.data;
 let paths,entities;
 try{
  const point=input.previewValue?.(data,p)??p;
  paths=input.preview?.(data,point)??[];
  entities=input.geometryPreview?.(data,point)??[];
 }catch{return;} // Invalid candidates must not modify geometry or show a ghost.
 const color='#7edfff';
 for(const points of paths)path(points,color,1.4,[5,3]);
 for(const e of entities){
  if(e.type==='TEXT')drawAnnotation(e,color);
  else if(e.type==='DIMENSION')paintDimension(e,color,1.4,true);
  else for(const points of fillShape(e)?fillOutlines(e):[curve(e)])path(points,color,1.4,[5,3]);
 }
 if(stage().annotationPreview){
  for(const source of session.data.sources??[]){
   if(source.type!=='TEXT')continue;
   drawAnnotation(moveEntity(source,session.data.first,p),'#7edfff');
  }
 }
}
function acceptCommand(value){
 if(stage().kind==='point')clearTracking();
 advanceCommand(stage().accept(session.data,value,session));
}
function advanceCommand(result){
 if(typeof result==='string')enterStage(result);
 else if(result?.done)endCommand(result.done,result.keepSelection);
 else promptStage();
}
function takeSelection(){
 const entities=model.filter(e=>selected.has(e.id));
 if(!entities.length)throw Error('객체를 먼저 선택하세요.');
 acceptCommand(entities);
 previousCommandSelection=entities.map(e=>e.id);
}
function submitCommand(s){
 const input=stage(),key=s.toUpperCase().replace(/^_(?=[A-Z][A-Z0-9_-]*$)/,'');
 const option=input.options?.find(o=>o.keys.includes(key));
 if(option){
  advanceCommand(option.run(session.data,session));
  return;
 }
 if(input.kind==='selection'){
  if(key==='ALL'){selectAll();return;}
  if(key==='P'||key==='PREVIOUS'){
   const previous=new Set(previousCommandSelection);
   const available=model.filter(e=>previous.has(e.id));
   if(!available.length)throw Error('이 도면에 다시 선택할 이전 객체가 없습니다.');
   for(const e of available)selected.add(e.id);
   msg('이전 선택 '+available.length+'개 · 총 '+selected.size+'개 선택 · Enter로 확정');render();return;
  }
  if(s)throw Error('객체를 선택한 뒤 Enter를 누르세요.');
  takeSelection();return;
 }
 if(!s){
  if(input.empty==='accept')acceptCommand(input.defaultValue?.(session.data));
  else if(input.empty==='required')throw Error('현재 단계의 값을 지정하세요.');
  else endCommand();
  return;
 }
 if(input.kind==='point'){
  if(key in SNAP_NAMES){
   snapOverride=key;refreshSnap();msg(SNAP_NAMES[key]+' · 다음 한 점에만 적용');render();return;
  }
  if(input.distance&&isCommandNumber(s)){acceptCommand(Number(s));return;}
  const point=CADpoint(s,stageBase(),mouse?cursorPoint():null);
  snapOverride=null;acceptCommand(point);return;
 }
 if(input.kind==='scalar'){
  const n=input.parse?input.parse(s):isCommandNumber(s)?Number(s):NaN;
  if(!Number.isFinite(n))throw Error('유효한 숫자를 입력하세요.');
  acceptCommand(n);return;
 }
 if(input.kind==='text'){acceptCommand(s);return;}
 if(input.typed){advanceCommand(input.typed(session.data,s,session));return;}
 throw Error('도면에서 대상 객체를 클릭하세요.');
}
function clickCommand(p,shift){
 const kind=stage().kind;
 if(kind==='selection'){toggle(hit(p),shift);return;}
 if(kind==='entity'){
  const e=hit(p);
  if(!e)throw Error('대상 객체를 클릭하세요.');
  acceptCommand({e,p});return;
 }
 if(kind==='point'){
  const q=cursorPoint();
  snapOverride=null;acceptCommand(q);
 }
}
const isCommandNumber=s=>/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(s);
const done=(message='완료했습니다.',keepSelection=false)=>({done:message,keepSelection});
const pointInput=(prompt,accept,options={})=>({kind:'point',prompt,accept,...options});
const scalarInput=(prompt,accept,options={})=>({kind:'scalar',prompt,accept,...options});
const entityInput=(prompt,accept)=>({kind:'entity',prompt,accept});
const selectionInput=(prompt,accept)=>({kind:'selection',prompt,accept});
const fromFirst=d=>d.first;
const drawAdd=(...entities)=>applyGeometry({add:entities.map(e=>({...e,...currentStyle}))});
const captureFirst=next=>(d,p)=>{d.first=p;return next;};
const captureSources=next=>(d,entities)=>{d.sources=entities;return next;};
const doneAdd=(entity,message)=>{drawAdd(entity);return done(message);};

function rectangle(a,p){
 if(Math.min(Math.abs(p[0]-a[0]),Math.abs(p[1]-a[1]))<=1e-9)throw Error('가로와 세로가 모두 0보다 커야 합니다.');
 return {type:'LWPOLYLINE',vertices:[a,point(p[0],a[1]),p,point(a[0],p[1])],closed:true,layer:'0'};
}
function sizedCorner(d,p){
 const [x,y]=d.first;
 return point(x+(p[0]<x?-d.width:d.width),y+(p[1]<y?-d.height:d.height));
}
const rectPreview=corner=>(d,p)=>{
 const a=d.first,b=corner(d,p);
 return [[a,point(b[0],a[1]),b,point(a[0],b[1]),a]];
};
const rectCommit=corner=>(d,p)=>{
 const result=doneAdd(rectangle(d.first,corner(d,p)),'사각형을 만들었습니다.');
 if(d.width!=null)lastRectDims={width:d.width,height:d.height};
 return result;
};
function rectSize(key,next){
 const label=key==='width'?'가로':'세로';
 return scalarInput(()=>label+' 길이(mm)'+(lastRectDims?' <'+lastRectDims[key]+'>':'')+':',(d,n)=>{
  if(!(n>0))throw Error('0보다 큰 길이를 입력하세요.');
  d[key]=n;
  return next;
 },{empty:'accept',defaultValue:()=>lastRectDims?.[key]});
}
registerCommand('RECTANG',['REC','REW','R2','RECTANGLE'],{start:'first',stages:{
 first:pointInput('사각형 첫 모서리를 찍거나 x,y 좌표를 입력하세요.',captureFirst('corner')),
 corner:pointInput('반대쪽 모서리 지정 또는 [D 치수].',rectCommit((_,p)=>p),{
  base:fromFirst,preview:rectPreview((_,p)=>p),
  options:[{keys:['D','DIMENSIONS'],run:()=> 'width'}]
 }),
 width:rectSize('width','height'),
 height:rectSize('height','placement'),
 placement:pointInput(d=>'배치할 방향을 찍으세요. 가로 '+numText(d.width)+' × 세로 '+numText(d.height)+' mm.',
  rectCommit(sizedCorner),{base:fromFirst,empty:'required',preview:rectPreview(sizedCorner)})
}});

const copyPreview=(d,p)=>[...d.sources.flatMap(e=>{
 const moved=moveEntity(e,d.first,p);
 return fillShape(moved)?fillOutlines(moved):[curve(moved)];
}),[d.first,p]];
registerCommand('COPY',['CC','CO','CP'],{start:'selection',preselect:true,stages:{
 selection:selectionInput('COPY: 복사할 객체를 선택하고 Enter를 누르세요.',captureSources('base')),
 base:pointInput('COPY: 기준점을 지정하세요.',captureFirst('target')),
 target:pointInput(d=>'COPY: '+(d.placed?'배치 '+d.placed+'회 · ':'')+'다음 위치 또는 Enter 종료.',(d,p,s)=>{
  if(norm2(vv(d.first,p))<1e-9)throw Error('기준점과 다른 위치를 지정하세요.');
  applyGeometry({add:d.sources.map(e=>moveEntity(e,d.first,p))},s.transaction);
  d.placed=(d.placed??0)+1;
 },{base:fromFirst,ortho:true,preview:copyPreview})
}});

registerCommand('PASTECLIP',[],{internal:true,start:'target',stages:{
 target:pointInput('클립보드 객체를 붙여넣을 위치를 찍으세요. Esc 취소.',(d,p)=>{
  if(!d.sources?.length)throw Error('도면 객체를 Ctrl+C 또는 Ctrl+X 한 뒤 Ctrl+V로 붙여넣으세요.');
  const add=d.sources.map(e=>moveEntity(e,d.first,p));
  applyGeometry({add});
  return done(add.length+'개 객체를 붙여넣었습니다.');
 },{base:fromFirst,ortho:true,preview:copyPreview,annotationPreview:true})
}});

function undoLine(d){
 if(!d.steps?.length||history.at(-1)?.token!==d.steps.at(-1).change)throw Error('이 명령에서 되돌릴 선이 없습니다.');
 const step=d.steps.pop();
 restoreChange(history.pop());
 d.first=step.from;
}
function addLine(d,p){
 const change=drawAdd(G(d.first,p));
 (d.steps??=[]).push({from:d.first,change});d.first=p;
}
registerCommand('LINE',['L'],{start:'first',stages:{
 first:pointInput('선의 시작점을 찍거나 x,y 좌표를 입력하세요.',captureFirst('end')),
 end:pointInput(d=>d.steps?.length?'다음 점 지정 또는 [C 닫기 / U 되돌리기] · Enter 종료':'끝점을 찍으세요.',addLine,{
  base:fromFirst,ortho:true,preview:(d,p)=>[[d.first,p]],options:[
   {keys:['U','UNDO'],run:undoLine},
   {keys:['C','CLOSE'],run:d=>{if((d.steps?.length??0)<2)throw Error('두 선 이상을 먼저 그리세요.');addLine(d,d.steps[0].from);return done('선을 닫았습니다.');}}
  ]
 })
}});
function finishPolyline(d,closed){
 const bulges=[...d.bulges,0],curved=bulges.some(Boolean);
 if(d.vertices.length<(closed&&!curved?3:2))throw Error(closed?'직선으로 닫으려면 꼭짓점을 3개 이상 지정하세요.':'꼭짓점을 2개 이상 지정하세요.');
 return doneAdd({type:'LWPOLYLINE',vertices:d.vertices,closed,layer:'0',...(curved?{bulges}:{})},'폴리라인을 만들었습니다.');
}
function polylineVertex(d,p,bulge=0){
 if(norm2(vv(d.vertices.at(-1),p))<=1e-9)throw Error('직전 점과 다른 꼭짓점을 지정하세요.');
 d.vertices.push(p);d.bulges.push(bulge);
}
function throughBulge(a,m,b){
 const center=circleThrough(a,m,b).a;
 const start=theta(center,a),mid=ang(theta(center,m)-start),end=ang(theta(center,b)-start);
 return Math.tan((mid<end?end:end-tau)/4);
}
function polylinePreview(d,p,bulge=0){
 return [polyOutline({vertices:[...d.vertices,p],closed:false,bulges:[...d.bulges,bulge,0]})];
}
registerCommand('PLINE',['PL','POLYLINE'],{start:'first',stages:{
 first:pointInput('폴리라인 첫 점을 찍으세요.',(d,p)=>{d.vertices=[p];d.bulges=[];return 'vertex';}),
 vertex:pointInput('다음 꼭짓점 또는 [A 3점 호 / C 닫기 / U 점 취소] · Enter로 열린 폴리라인 확정.',(d,p)=>polylineVertex(d,p),{
  base:d=>d.vertices.at(-1),ortho:true,preview:(d,p)=>polylinePreview(d,p),options:[
   {keys:['','OPEN'],run:d=>finishPolyline(d,false)},
   {keys:['C','CLOSE'],run:d=>finishPolyline(d,true)},
   {keys:['A','ARC'],run:()=> 'arcMiddle'},
   {keys:['U','UNDO'],run:d=>{if(d.vertices.length>1){d.vertices.pop();d.bulges.pop();}}}
  ]
 }),
 arcMiddle:pointInput('호가 지날 중간점을 지정하세요.',(d,p)=>{d.middle=p;return 'arcEnd';},{base:d=>d.vertices.at(-1)}),
 arcEnd:pointInput('호의 끝점을 지정하세요.',(d,p)=>{
  polylineVertex(d,p,throughBulge(d.vertices.at(-1),d.middle,p));
  return 'vertex';
 },{base:d=>d.vertices.at(-1),preview:(d,p)=>polylinePreview(d,p,throughBulge(d.vertices.at(-1),d.middle,p))})
}});
function circleThrough(a,m,b){
 const u=vv(a,m),v=vv(a,b),det=2*cross2(u,v);
 if(!det||Math.abs(det)<1e-10*norm2(u)*norm2(v))throw Error('세 점은 한 직선에 놓일 수 없습니다.');
 const u2=dot2(u,u),v2=dot2(v,v);
 const center=off(a,[(u2*v[1]-v2*u[1])/det,(v2*u[0]-u2*v[0])/det]);
 return {type:'CIRCLE',a:center,r:norm2(vv(center,a)),layer:'0'};
}
function circleOf(a,r){return {type:'CIRCLE',a,r,layer:'0'};}
function tangentLoci(e,r){
 if(['LINE','XLINE','RAY'].includes(e.type)){
  const u=unit(vv(e.a,e.b)),n=[-u[1],u[0]];
  return [-r,r].map(d=>({type:'XLINE',a:off(e.a,n,d),b:off(e.b,n,d)}));
 }
 return [e.r+r,Math.abs(e.r-r)].filter(q=>q>1e-9).map(q=>circleOf(e.a,q));
}
function tangentContact(e,center,r,pick){
 const tolerance=Math.max(1e-7,r*1e-9);
 if(['LINE','XLINE','RAY'].includes(e.type)){
  const q=e.type==='LINE'?foot(center,e,false):infiniteProjection(center,e);
  if(!q||Math.abs(norm2(vv(center,q))-r)>tolerance)return null;
  if(e.type==='RAY'&&dot2(vv(e.a,center),vv(e.a,e.b))< -tolerance)return null;
  return q;
 }
 const radial=vv(e.a,center),l=norm2(radial);
 if(l<1e-9)return null;
 return [-1,1].map(sign=>off(e.a,radial,sign*e.r/l))
  .filter(q=>Math.abs(norm2(vv(center,q))-r)<=tolerance&&withinArc(e,theta(e.a,q)))
  .sort((a,b)=>norm2(vv(pick,a))-norm2(vv(pick,b)))[0]??null;
}
function tangentCircle(first,second,r){
 if(!(r>0))throw Error('반지름은 0보다 커야 합니다.');
 let best=null,score=Infinity;
 for(const a of tangentLoci(first.e,r))for(const b of tangentLoci(second.e,r)){
  for(const center of intersects(a,b)){
   const pa=tangentContact(first.e,center,r,first.p),pb=tangentContact(second.e,center,r,second.p);
   if(!pa||!pb)continue;
   const distance=norm2(vv(first.p,pa))+norm2(vv(second.p,pb));
   if(distance<score){best=center;score=distance;}
  }
 }
 if(!best)throw Error('선택한 두 객체에 지정한 반지름으로 접하는 원이 없습니다.');
 return circleOf(best,r);
}
function commitCircle(entity){
 const result=doneAdd(entity);
 lastCircleRadius=entity.r;
 return result;
}
const radiusStage=diameter=>pointInput(()=>
 (diameter?'지름':'반지름')+' 숫자를 입력하거나 끝점을 찍으세요.'+
 (lastCircleRadius==null?'':' <'+Number((lastCircleRadius*(diameter?2:1)).toPrecision(12))+'>'),(d,p)=>{
 const distance=typeof p==='number'?p:p?norm2(vv(d.first,p)):0;
 if(!(distance>0))throw Error('크기는 0보다 커야 합니다.');
 return commitCircle(circleOf(d.first,distance/(diameter?2:1)));
},{base:fromFirst,distance:true,empty:'accept',defaultValue:()=>lastCircleRadius==null?null:lastCircleRadius*(diameter?2:1),
 preview:(d,p)=>[curve(circleOf(d.first,norm2(vv(d.first,p))/(diameter?2:1)))],
 options:diameter?[]:[{keys:['D','DIAMETER'],run:()=> 'diameter'}]});
function tangentObject(next,key){
 return entityInput('접할 위치에서 직선·원·호를 클릭하세요.',(d,contact)=>{
  if(!['LINE','XLINE','RAY','CIRCLE','ARC'].includes(contact.e.type)||d.firstTangent?.e.id===contact.e.id)
   throw Error('접할 서로 다른 직선·원·호를 선택하세요.');
  d[key]=contact;return next;
 });
}
registerCommand('CIRCLE',['C'],{start:'first',stages:{
 first:pointInput('원의 중심점 또는 [2P 지름 양끝 / 3P 세 점 / TTR 접선·접선·반지름].',captureFirst('radius'),{options:[
  {keys:['2P','2'],run:()=> 'firstDiameter'},
  {keys:['3P','3'],run:()=> 'firstThrough'},
  {keys:['TTR','T'],run:()=> 'tangent1'}
 ]}),
 radius:radiusStage(false),diameter:radiusStage(true),
 firstDiameter:pointInput('지름의 첫 번째 끝점.',captureFirst('endDiameter')),
 endDiameter:pointInput('지름의 두 번째 끝점 또는 방향을 가리킨 뒤 지름 입력.',(d,p)=>{
  const u=vv(d.first,p);return commitCircle(circleOf(off(d.first,u,.5),norm2(u)/2));
 },{base:fromFirst,ortho:true,preview:(d,p)=>[curve(circleOf(off(d.first,vv(d.first,p),.5),norm2(vv(d.first,p))/2))]}),
 firstThrough:pointInput('원이 지날 첫 점.',captureFirst('secondThrough')),
 secondThrough:pointInput('원이 지날 두 번째 점.',(d,p)=>{d.middle=p;return 'thirdThrough';},{base:fromFirst}),
 thirdThrough:pointInput('원이 지날 세 번째 점.',(d,p)=>commitCircle(circleThrough(d.first,d.middle,p)),
 {base:d=>d.middle,preview:(d,p)=>[curve(circleThrough(d.first,d.middle,p))]}),
 tangent1:tangentObject('tangent2','firstTangent'),
 tangent2:tangentObject('tangentRadius','secondTangent'),
 tangentRadius:scalarInput('두 객체에 접하는 원의 반지름(mm).',(d,r)=>commitCircle(tangentCircle(d.firstTangent,d.secondTangent,r)))
}});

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
registerCommand('ARC',[],{start:'first',stages:{
 first:pointInput('호의 중심점 또는 [S 시작점 방식].',captureFirst('start'),{options:[{keys:['S','START'],run:()=> 'startChord'}]}),
 start:pointInput('호의 시작점을 찍으세요.',(d,p)=>{
  if(norm2(vv(d.first,p))<1e-8)throw Error('중심과 다른 점을 선택하세요.');
  d.start=p;return 'end';
 },{base:fromFirst,preview:(d,p)=>[[d.first,p]]}),
 end:pointInput('호가 끝날 방향을 찍으세요(반시계).',(d,p)=>doneAdd(arcFromPoints(d,p)),{
  base:d=>d.start,preview:(d,p)=>[curve(arcFromPoints(d,p))]
 }),
 startChord:pointInput('호의 시작점을 찍으세요.',captureFirst('endChord')),
 endChord:pointInput('[E]를 누르거나 호의 끝점을 지정하세요.',(d,p)=>{
  unit(vv(d.first,p));d.end=p;return 'arcRadiusOption';
 },{base:fromFirst,options:[{keys:['E','END'],run:()=> 'endChord'}],preview:(d,p)=>[[d.first,p]]}),
 arcRadiusOption:scalarInput('[R]을 누르거나 반지름을 직접 입력하세요(음수는 장호).',(d,r)=>doneAdd(radiusArc(d,r,mouse)),{
  options:[{keys:['R','RADIUS'],run:()=> 'arcRadius'}]
 }),
 arcRadius:scalarInput('호 반지름(mm). 마우스로 호가 놓일 쪽을 지정하세요.',(d,r)=>doneAdd(radiusArc(d,r,mouse)),{
  preview:(d,p)=>isCommandNumber(cmd.value.trim())?[curve(radiusArc(d,Number(cmd.value),p))]:[]
 })
}});
registerCommand('DIST',['DI'],{start:'first',stages:{
 first:pointInput('첫 점을 찍어 거리를 측정하세요.',captureFirst('end')),
 end:pointInput('두 번째 점을 찍으세요.',(d,p)=>done('거리 '+norm2(vv(d.first,p)).toFixed(4)+' mm'),{
  base:fromFirst,preview:(d,p)=>[[d.first,p]]
 })
}});

/* LispCraft optional read-only intersection check.
 * Includes CADCraft v0.21.0 CADCraft geometry © upstream contributors (MIT OR Apache-2.0).
 * See the accompanying notices/ files; only the XCHECK command uses this engine.
 */
let lcIntersectInstance;
function lcIntersectionKernel(){
 if(lcIntersectInstance)return lcIntersectInstance;
 try{
  const bytes=Uint8Array.from(atob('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AkUNBAwCCyADIAI2AhAgAg0BDAILAkAgAiAAKAIIIgRGDQAgBCACNgIMIAIgBDYCCA8LQQBBACgCzIjAgABBfiABQQN2d3E2AsyIwIAADwsgAiADNgIYAkAgACgCECIBRQ0AIAIgATYCECABIAI2AhgLIAAoAhQiAUUNACACIAE2AhQgASACNgIYDwsPC0EAQQAoAtCIwIAAQX4gACgCHHdxNgLQiMCAAAu0BAECfyAAIAFqIQICQAJAAkAgACgCBCIDQQFxDQAgA0ECcUUNASAAKAIAIgMgAWohAQJAIAAgA2siAEEAKALciMCAAEcNACACKAIEQQNxQQNHDQFBACABNgLUiMCAACACIAIoAgRBfnE2AgQgACABQQFyNgIEIAIgATYCAA8LIAAgAxCmgICAAAsCQAJAAkAgAigCBCIDQQJxDQAgAkEAKALgiMCAAEYNAiACQQAoAtyIwIAARg0EIAIgA0F4cSIDEKaAgIAAIAAgAyABaiIBQQFyNgIEIAAgAWogATYCACAAQQAoAtyIwIAARw0BQQAgATYC1IjAgAAPCyACIANBfnE2AgQgACABQQFyNgIEIAAgAWogATYCAAsCQCABQYACSQ0AIAAgARCrgICAAA8LAkACQEEAKALMiMCAACICQQEgAUEDdnQiA3ENAEEAIAIgA3I2AsyIwIAAIAFB+AFxQcSGwIAAaiIBIQIMAQsgAUH4AXEiAUHEhsCAAGohAiABQcyGwIAAaigCACEBCyACIAA2AgggASAANgIMIAAgAjYCDCAAIAE2AggPC0EAIAA2AuCIwIAAQQBBACgC2IjAgAAgAWoiATYC2IjAgAAgACABQQFyNgIEIABBACgC3IjAgABHDQBBAEEANgLUiMCAAEEAQQA2AtyIwIAACw8LQQAgADYC3IjAgABBAEEAKALUiMCAACABaiIBNgLUiMCAACAAIAFBAXI2AgQgACABaiABNgIACzgCAX8BfiOAgICAAEEQayIBJICAgIAAIAApAgAhAiABIAA2AgwgASACNwIEIAFBBGoQmICAgAAACw0AIAEgABCqgICAAAALLwEBfyOAgICAAEEQayICJICAgIAAIAIgATYCDCACIAA2AgggAkEIahCWgICAAAALzgIBBH9BACECAkAgAUEIdiIDRQ0AQR8hAiABQYCAgAhPDQAgAUEmIANnIgJrdkEBcSACQQF0ckE+cyECCyAAQgA3AhAgACACNgIcIAJBAnRBtIXAgABqIQMCQEEAKALQiMCAAEEBIAJ0IgRxDQAgAyAANgIAIAAgAzYCGCAAIAA2AgwgACAANgIIQQBBACgC0IjAgAAgBHI2AtCIwIAADwsCQAJAAkAgAygCACIEKAIEQXhxIAFHDQAgBCECDAELIAFBAEEZIAJBAXZrIAJBH0YbdCEDA0AgBCADQR12QQRxaiIFKAIQIgJFDQIgA0EBdCEDIAIhBCACKAIEQXhxIAFHDQALCyACKAIIIgMgADYCDCACIAA2AgggAEEANgIYIAAgAjYCDCAAIAM2AggPCyAFQRBqIAA2AgAgACAENgIYIAAgADYCDCAAIAA2AggLXgECf0EAIQFBAEEAKAKYicCAACICQQFqNgKYicCAAAJAIAJBAEgNAEEBIQFBAC0AhInAgAANAEEAIAA6AISJwIAAQQBBACgCgInAgABBAWo2AoCJwIAAQQIhAQsgAQseACAAQQApAuiAwIAANwIIIABBACkC4IDAgAA3AgALHgAgAEEAKQLYgMCAADcCCCAAQQApAtCAwIAANwIAC0QAAkAgACgCAEF/Rg0AIAEgACgCBCAAKAIIEMWAgIAADwsgASgCACABKAIEIAAoAgwoAgAiACgCACAAKAIEEMGAgIAACxQAIABBnITAgAA2AgQgACABNgIACwwAIAAgASkCADcDAAtUAQJ/IAEoAgQhAiABKAIAIQMQh4CAgAACQEEIQQQQhICAgAAiAQ0AQQRBCBC9gICAAAALIAEgAjYCBCABIAM2AgAgAEGchMCAADYCBCAAIAE2AgALFAAgASAAKAIAIAAoAgQQxYCAgAALngIBBn8gACgCCCECAkACQCABQYABTw0AQQEhAwwBCwJAIAFBgBBPDQBBAiEDDAELQQNBBCABQYCABEkbIQMLAkAgAyAAKAIAIAJrTQ0AIAAgAiADQQFBARCagICAAAsgACgCBCACaiEEAkACQCABQYABSQ0AIAFBP3FBgH9yIQUgAUEGdiEGAkAgAUGAEE8NACAEIAU6AAEgBCAGQcABcjoAAAwCCyABQQx2IQcgBkE/cUGAf3IhBgJAIAFB//8DSw0AIAQgBToAAiAEIAY6AAEgBCAHQeABcjoAAAwCCyAEIAU6AAMgBCAGOgACIAQgB0E/cUGAf3I6AAEgBCABQRJ2QXByOgAADAELIAQgAToAAAsgACADIAJqNgIIQQALXgEBfwJAAkACQCACIAAoAgAgACgCCCIDa00NACAAIAMgAkEBQQEQmoCAgAAgACgCCCEDDAELIAJFDQELIAJFDQAgACgCBCADaiABIAL8CgAACyAAIAMgAmo2AghBAAuhAQICfwF+I4CAgIAAQSBrIgIkgICAgAACQCABKAIAQX9HDQAgASgCDCEDIAJBADYCHCACQoCAgIAQNwIUIAJBFGpBgIDAgAAgAygCACIDKAIAIAMoAgQQwYCAgAAaIAIgAigCHCIDNgIQIAIgAikCFCIENwMIIAEgAzYCCCABIAQ3AgALIABBrITAgAA2AgQgACABNgIAIAJBIGokgICAgAALhQICAn8BfiOAgICAAEEgayICJICAgIAAAkAgASgCAEF/Rw0AIAEoAgwhAyACQQA2AhggAkKAgICAEDcCECACQRBqQYCAwIAAIAMoAgAiAygCACADKAIEEMGAgIAAGiACIAIoAhgiAzYCCCACIAIpAhAiBDcDACABIAM2AgggASAENwIACyABKAIIIQMgAUEANgIIIAEpAgAhBCABQoCAgIAQNwIAIAIgAzYCGCACIAQ3AxAQh4CAgAACQEEMQQQQhICAgAAiAQ0AQQRBDBC9gICAAAALIAEgAigCGDYCCCABIAIpAxA3AgAgAEGshMCAADYCBCAAIAE2AgAgAkEgaiSAgICAAAsJACAAQQA2AgALFAAgAEGAgMCAACABIAIQwYCAgAALCQAQooCAgAAAC8ABAQJ/AkACQCACRQ0AQQAtAJ2JwIAAIQNBAEEBOgCdicCAAEGgicCAACEEQYCAxIAAQaCJwIAATQ0AIAJBgIDEgABBoInAgABrSw0AIANB/wFxDQBBgIDEgABBoInAgABrIQIMAQtBACEEAkAgAkEQdiACQf//A3FBAEdqIgJAACIDQX9HDQBBACECDAELIAJBEHQiAkFwaiACIANBEHQiBEEAIAJrRhshAgsgAEEANgIIIAAgAjYCBCAAIAQ2AgALHAACQCAARQ0AIAAgARC9gICAAAALEL6AgIAAAAsNACABIAAQqYCAgAAACxcAQfSEwIAAQSNBiIXAgAAQwoCAgAAACxUAIAAgAUEBdEEBciACEMKAgIAAAAsUACABIAAoAgAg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QgGGIgZ8IAYgCX1+IAdCAYYiByAHfnwiCkI/hyILQgF8IgYgC3whDCALIAiFIAt9QgOGQgSEIQcgC0IDhkJ8hSENIAggBn0hBiALQgKGIAhCAoZ9QgOEIQkgCCALfKdBAXMhDiAKIQgDQCAJIA18IQkgDkEBcyEOIAYgDHwhBiAIIg8gB30hCCAHQgh8IQcgCCAPhUIAVQ0ACwJAIAggC4NCACAPIApCAFMbfCIIUA0AAkBCACAIfSAJUg0AIA6tQgGDIAZ8vyEADAQLIAggCXxCf4VCP4ggBnwhBgsgBr8hAAwCCyAHIAd5IghCNXyGQv////////8HgyAIQjSGfUKAgICAgICA4AB8IQcLAkACQAJAAkAgBiAHfUKAgICAgICA2AFWDQACQEKAgICAgICA+D8gBkKAgICAgICA+P8Ag30iDCAGfCIPvyIDIAOiIgUgByAMfCINvyIBIAGiIhCgIgSfIgBEAAAAAAAA4D8gBKOiIAMgAyAFmhDMgICAACABIAEgEJoQzICAgACgIBAgBSAEoaCgIAAgACAEmhDMgICAAKGiIgMgACADoCIDIAChob1C////////////AIMgA70iCEKAgICAgICA+P8Ag30iCULw////////pwN8Ql9WDQAgCUKAgICAgICAmAZ8QoH////////3AlQNBAsgAL0iCEI0iKchDgJAAkACQAJAIAhC/////////weDIglCAVYNAAJAAkAgCKcOAgABAAsgDkGAeGohDkL+////////DyEIDAILIA5BgHhqIQ5C/////////w8hCAwBCyAJQv7///////8HfCIIQoCAgICAgIAIUQ0BIA5BgXhqIQ4LIAhCf3whCAwBCyAOQYB4aiEOQv////////8PIQgLIA1CNIinIA9CNIinIhFrIhJBAmohEyAHQv////////8Hg0KAgICAgICACIQhByAGQgKGQvz///////8fg0KAgICAgICAIIQiBiAGfiEGIBJBfUoNASACQSBqIAdCACAHQgAQzoCAgAAgAkEQaiACKQMgIgcgAikDKCIJQQAgE0EBdCITa0H+AHEQyoCAgAAgAiAHIAkgE0H+AHEQzYCAgAAgBiACKQMQfCACKQMAIAIpAwiEQgBSrYQhBgwCCyADRAAAAAAAAEA+IAAQzICAgAAhAAwDCyAHIBOthiIHIAd+IAZ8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'),q=>q.charCodeAt(0));
  const module=new WebAssembly.Module(bytes);
  lcIntersectInstance=new WebAssembly.Instance(module,{}).exports.lc_pair_hit;
  return lcIntersectInstance;
 }catch{
  throw Error('교차점 검증 엔진을 이 브라우저에서 열 수 없습니다. 도면은 변경하지 않았습니다.');
 }
}
function lcCheckIntersection(a,b){
 if(a.id===b.id)throw Error('서로 다른 두 객체를 고르세요.');
 if(['CIRCLE','ARC'].includes(a.type)&&b.type==='LINE')[a,b]=[b,a];
 if(a.type!=='LINE'||!['LINE','CIRCLE','ARC'].includes(b.type))
  throw Error('직선 2개 또는 직선과 원·원호를 선택하세요.');
 if(b.type==='ARC'&&(!Number.isFinite(b.start)||!Number.isFinite(b.end)||ang(b.end-b.start)<=1e-9))
  throw Error('유효한 원호가 아닙니다. 도면은 변경하지 않았습니다.');
 const points=[a.a,a.b,b.a,...(b.type==='LINE'?[b.b]:[])];
 const z=points[0][2]??0;
 if(points.some(p=>!Number.isFinite(p[2]??0)||Math.abs((p[2]??0)-z)>1e-8))
  throw Error('같은 평면의 객체만 확인할 수 있습니다.');
 const params=[a.a[0],a.a[1],a.b[0],a.b[1],b.a[0],b.a[1],
  b.type==='LINE'?b.b[0]:b.r,b.type==='LINE'?b.b[1]:0];
 const kind=b.type==='LINE'?0:1, run=lcIntersectionKernel();
 const count=run(kind,0,...params);
 if(!Number.isInteger(count)||count<0||count>2)
  throw Error('유효한 좌표 또는 반지름이 아닙니다. 도면은 변경하지 않았습니다.');
 const xy=Array.from({length:count},(_,i)=>[run(kind,2*i+1,...params),run(kind,2*i+2,...params)]);
 if(xy.some(q=>!q.every(Number.isFinite)))throw Error('유효한 교차점을 계산하지 못했습니다.');
 // Reuse the finite segment/circle solver, then clip to the arc sweep
 // the LispCraft viewport actually draws (including crossing 0°). This
 // branch is read-only, and cannot change existing TRIM or snap behavior.
 return b.type==='ARC'?xy.filter(p=>withinArc(b,theta(b.a,p))):xy;
}
registerCommand('XCHECK',[],{start:'first',stages:{
 first:entityInput('교차점 검증: 직선·원·원호 중 하나를 고르세요.',(d,{e})=>{
  if(!['LINE','CIRCLE','ARC'].includes(e.type))throw Error('직선·원·원호 중 하나를 고르세요.');
  d.firstObject=e;return 'second';
 }),
 second:entityInput('다른 객체를 고르세요. 직선은 하나 이상 필요합니다.',(d,{e})=>{
  const xy=lcCheckIntersection(d.firstObject,e);
  return done(xy.length?'교차점 검증 · '+xy.length+'점 · '+xy.map(p=>'('+pp(p)+')').join(' / '):
   '교차점 검증 · 유일한 교차점이 없습니다. (평행·중첩 포함)',true);
 })
}});

registerCommand('ID',[],{start:'point',stages:{
 point:pointInput('좌표를 확인할 점을 지정하세요.',(_,p)=>done('X = '+p[0].toFixed(coordPrecision)+' · Y = '+p[1].toFixed(coordPrecision)+' · Z = '+(p[2]??0).toFixed(coordPrecision)),{empty:'required'})
}});

"use strict";
let lastDim=null;
const editAliases=name=>Object.keys(EXTRA_ALIASES).filter(key=>EXTRA_ALIASES[key]===name);
const editCommand=(name,stages,start='first',preselect=false)=>
 registerCommand(name,editAliases(name),{start,stages,preselect});
const selectObjects=selectionInput('객체를 선택한 뒤 Enter를 누르세요.',captureSources('base'));
const replaceGeometry=replace=>{applyGeometry({replace});return done();};
const addGeometry=add=>{applyGeometry({add});return done();};
const positive=(n,label)=>{if(!(n>0))throw Error(label+'에 0보다 큰 값을 입력하세요.');return n;};

editCommand('MOVE',{
 selection:selectObjects,
 base:pointInput('이동 기준점을 지정하세요.',captureFirst('target')),
 target:pointInput('이동할 점을 지정하세요.',(d,p)=>replaceGeometry(d.sources.map(e=>moveEntity(e,d.first,p))),{
  base:fromFirst,ortho:true,preview:copyPreview,annotationPreview:true
 })
},'selection',true);
function mirroredGeometry(d,p){
 unit(vv(d.first,p));
 return d.sources.map(e=>moveEntity(e,d.first,p,'MIRROR'));
}
editCommand('MIRROR',{
 selection:selectObjects,
 base:pointInput('대칭축의 첫 점을 찍으세요.',captureFirst('axis')),
 axis:pointInput('대칭축의 두 번째 점을 찍으세요.',(d,p)=>{
  d.mirrored=mirroredGeometry(d,p);d.axisEnd=p;return 'retain';
 },{base:fromFirst,ortho:true,preview:(d,p)=>[[d.first,p]],geometryPreview:mirroredGeometry}),
 retain:{kind:'text',fixedPreview:true,preview:d=>[[d.first,d.axisEnd]],geometryPreview:d=>d.mirrored,prompt:'원본을 지울까요? [Y/N] <N>',empty:'accept',defaultValue:()=> 'N',accept:(d,s)=>{
  if(/^Y(?:ES)?$/i.test(s))return replaceGeometry(d.mirrored);
  if(/^N(?:O)?$/i.test(s))return addGeometry(d.mirrored);
  throw Error('Y 또는 N을 입력하세요.');
 }}
},'selection',true);
function rotateAngle(d,n){
 const values=rotatedGeometry(d,n);
 return d.copy?addGeometry(values):replaceGeometry(values);
}
function referenceAngle(d,n){
 d.reference=n*Math.PI/180;return 'newAngle';
}
function rotationOptions(){
 return [{keys:['C','COPY'],run:d=>{d.copy=true;}},{keys:['R','REFERENCE'],run:()=> 'ref1'}];
}
editCommand('ROTATE',{
 selection:selectObjects,
 base:pointInput('회전 기준점을 지정하세요.',captureFirst('amount')),
 amount:pointInput(d=>'회전 각도나 방향점 또는 [C 복사 / R 참조]'+(d.copy?' · 복사 중':''),(d,p)=>{
  return rotateAngle(d,rotationInputAngle(d,p));
 },{base:fromFirst,distance:true,options:rotationOptions(),previewValue:rotationPreviewValue,geometryPreview:(d,p)=>rotatedGeometry(d,rotationInputAngle(d,p))}),
 ref1:pointInput('현재 각도를 숫자로 입력하거나 기준선의 첫 점.',(d,p)=>{
  if(typeof p==='number')return referenceAngle(d,p);
  d.refPoint=p;return 'ref2';
 },{distance:true}),
 ref2:pointInput('기준선의 두 번째 점.',(d,p)=>{
  unit(vv(d.refPoint,p));return referenceAngle(d,theta(d.refPoint,p)*180/Math.PI);
 },{base:d=>d.refPoint,preview:(d,p)=>[[d.refPoint,p]]}),
 newAngle:pointInput('새 각도나 방향점을 지정하거나 [P 두 점].',(d,p)=>{
  return rotateAngle(d,rotationInputAngle(d,p));
 },{base:fromFirst,distance:true,options:[{keys:['P','POINTS'],run:()=> 'new1'}],previewValue:rotationPreviewValue,geometryPreview:(d,p)=>rotatedGeometry(d,rotationInputAngle(d,p))}),
 new1:pointInput('새 방향의 첫 점.',(d,p)=>{d.refPoint=p;return 'new2';}),
 new2:pointInput('새 방향의 두 번째 점.',(d,p)=>{
  return rotateAngle(d,rotationInputAngle(d,p,d.refPoint));
 },{base:d=>d.refPoint,preview:(d,p)=>[[d.refPoint,p]],geometryPreview:(d,p)=>rotatedGeometry(d,rotationInputAngle(d,p,d.refPoint))})
},'selection',true);
function rotationInputAngle(d,p,base=d.first){
 if(typeof p==='number')return p;
 unit(vv(base,p));return theta(base,p)*180/Math.PI;
}
function rotationPreviewValue(d,p){
 const angle=cmd.value.trim();
 return isCommandNumber(angle)?Number(angle):p;
}
function rotatedGeometry(d,n){
 const angle=n*Math.PI/180-(d.reference??0);
 return d.sources.map(e=>moveEntity(e,d.first,d.first,'ROTATE',angle));
}
function scaleByFactor(d,n){
 if(!Number.isFinite(n))throw Error('유효한 길이나 축척을 입력하세요.');
 return replaceGeometry(d.sources.map(e=>moveEntity(e,d.first,d.first,'SCALE',positive(n,'축척'))));
}
editCommand('SCALE',{
 selection:selectObjects,
 base:pointInput('축척 기준점을 지정하세요.',captureFirst('amount')),
 amount:scalarInput('양수 축척 배율을 입력하거나 [R 참조]를 선택하세요.',scaleByFactor,{options:[{keys:['R','REFERENCE'],run:()=> 'refStart'}]}),
 refStart:pointInput('기준 길이를 입력하거나 기준 거리의 첫 점을 지정하세요.',(d,p)=>{
  if(typeof p==='number'){d.originalLength=positive(p,'기준 길이');return 'newLength';}
  d.measureFrom=p;return 'refEnd';
 },{distance:true}),
 refEnd:pointInput('기준 거리의 두 번째 점을 지정하세요.',(d,p)=>{
  d.originalLength=positive(norm2(vv(d.measureFrom,p)),'기준 길이');return 'newLength';
 },{base:d=>d.measureFrom,preview:(d,p)=>[[d.measureFrom,p]]}),
 newLength:pointInput('새 길이 또는 기준점으로부터의 점을 입력하거나 [P 두 점].',(d,p)=>{
  return scaleByFactor(d,(typeof p==='number'?p:norm2(vv(d.first,p)))/d.originalLength);
 },{base:fromFirst,distance:true,options:[{keys:['P','POINTS'],run:()=> 'newFrom'}]}),
 newFrom:pointInput('새 거리의 첫 점을 지정하세요.',(d,p)=>{d.measureFrom=p;return 'newTo';}),
 newTo:pointInput('새 거리의 두 번째 점을 지정하세요.',(d,p)=>scaleByFactor(d,norm2(vv(d.measureFrom,p))/d.originalLength),
  {base:d=>d.measureFrom,preview:(d,p)=>[[d.measureFrom,p]]})
},'selection',true);
editCommand('ERASE',{selection:selectionInput('삭제할 객체를 선택하고 Enter를 누르세요.',(_,entities)=>{
 applyGeometry({remove:entities.map(e=>e.id)});return done();
})},'selection',true);

const offsetTypes=new Set(['LINE','ARC','CIRCLE','LWPOLYLINE','XLINE','RAY']);
const offsetModes={distance:null,erase:false,layer:'source'};
function offsetThroughDistance(e,p){
 if(e.type==='ARC'||e.type==='CIRCLE')return Math.abs(norm2(vv(e.a,p))-e.r);
 if(e.type==='LWPOLYLINE'){
  const orientation=Math.sign(e.vertices.reduce((area,v,i)=>area+cross2(v,e.vertices[(i+1)%e.vertices.length]),0));
  return Math.abs(polySegments(e).reduce((near,{a,b})=>
   Math.min(near,orientation*cross2(unit(vv(a,b)),vv(a,p))),Infinity));
 }
 return Math.abs(cross2(unit(vv(e.a,e.b)),vv(e.a,p)));
}
function offsetResult(e,distance,p,layer=e.layer){
 if(!offsetTypes.has(e.type))throw Error('간격띄우기를 지원하는 객체를 선택하세요.');
 const n=distance==='through'?offsetThroughDistance(e,p):distance;
 if(!Number.isFinite(n)||n<=1e-9)throw Error('원본에서 떨어진 점 또는 양수 간격을 지정하세요.');
 return validate({...shiftOffset(e,n,p),layer});
}
function offsetUndo(d){
 const step=d.steps?.at(-1);
 if(!step||history.at(-1)?.token!==step.token)throw Error('이 명령에서 되돌릴 간격띄우기가 없습니다.');
 d.steps.pop();restoreChange(history.pop());selected.clear();
 if(d.multiple){d.target=model.find(e=>e.id===step.source);if(d.target)return offsetSide(d);}
 return 'entity';
}
const offsetExit={keys:['X','EXIT'],run:()=>done()};
const offsetUndoOption={keys:['U','UNDO'],run:offsetUndo};
const offsetSide=d=>d.distance==='through'?'through':'side';
function offsetAdd(d,p){
 const source=d.target;
 const result=offsetResult(source,d.distance,p,d.layer==='current'?currentStyle.layer??'0':source.layer);
 const token=applyGeometry({add:[result],remove:d.erase?[source.id]:[]});
 (d.steps??=[]).push({token,source:source.id});
 if(d.multiple){d.target=model.at(-1);return offsetSide(d);}
 return 'entity';
}
const offsetPreview=(d,p)=>[curve(offsetResult(d.target,d.distance,p))];
const offsetSideOptions=[offsetExit,offsetUndoOption,
 {keys:['M','MULTIPLE'],run:d=>{d.multiple=true;} }];
editCommand('OFFSET',{
 first:scalarInput(()=>('간격 입력 또는 [T 통과점 / E 원본 삭제 / L 레이어]'+
  (offsetModes.distance==null?'':' <'+(offsetModes.distance==='through'?'통과점':numText(offsetModes.distance))+'>')),(d,n)=>{
  Object.assign(d,offsetModes,{distance:n==='through'?n:positive(n,'간격')});
  offsetModes.distance=d.distance;return 'entity';
 },{options:[
  {keys:['T','THROUGH'],run:d=>{Object.assign(d,offsetModes,{distance:'through'});offsetModes.distance='through';return 'entity';}},
  {keys:['E','ERASE'],run:()=> 'erase'},{keys:['L','LAYER'],run:()=> 'layer'},offsetExit,
  {keys:[''],run:d=>{if(offsetModes.distance==null)return done();Object.assign(d,offsetModes);return 'entity';}}
 ]}),
 erase:{kind:'text',prompt:()=>('원본을 지울까요? [Y 예 / N 아니오] <'+(offsetModes.erase?'Y':'N')+'>'),
  empty:'accept',defaultValue:()=>offsetModes.erase?'Y':'N',accept:(_,s)=>{
   if(!/^(Y(?:ES)?|N(?:O)?)$/i.test(s))throw Error('Y 또는 N을 입력하세요.');
   offsetModes.erase=/^Y/i.test(s);return 'first';
  }},
 layer:{kind:'text',prompt:()=>('새 객체의 레이어 [C 현재 / S 원본] <'+(offsetModes.layer==='current'?'C':'S')+'>'),
  empty:'accept',defaultValue:()=>offsetModes.layer==='current'?'C':'S',accept:(_,s)=>{
   if(!/^(C(?:URRENT)?|S(?:OURCE)?)$/i.test(s))throw Error('C 또는 S를 입력하세요.');
   offsetModes.layer=/^C/i.test(s)?'current':'source';return 'first';
  }},
 entity:{...entityInput('간격띄울 객체를 선택하세요. [U 되돌리기 / X 종료]',(d,{e})=>{
  if(!offsetTypes.has(e.type))throw Error('간격띄우기를 지원하는 객체를 선택하세요.');
  d.target=e;d.multiple=false;return offsetSide(d);
 }),options:[offsetUndoOption,offsetExit]},
 side:pointInput(d=>'방향을 찍으세요. [M 다중 / U 되돌리기 / X 종료]'+(d.multiple?' · 다중':''),offsetAdd,
  {unSnapped:true,preview:offsetPreview,options:offsetSideOptions}),
 through:pointInput(d=>'새 객체가 지날 점을 찍으세요. [M 다중 / U 되돌리기 / X 종료]'+(d.multiple?' · 다중':''),offsetAdd,
  {preview:offsetPreview,options:offsetSideOptions})
});
const boundaryType=e=>['LINE','CIRCLE','ARC','LWPOLYLINE','XLINE','RAY'].includes(e.type);
const cutModes={TRIM:'quick',EXTEND:'quick'};
function trimBoundaries(d,target){
 if(d.boundaryIDs)return model.filter(e=>d.boundaryIDs.has(e.id)&&e.id!==target.id);
 if(model.some(e=>e.type==='ELLIPSE')||meta?.opaque.some(type=>type!=='CIRCLE'&&type!=='연관 치수')){
  throw Error('빠른 모드에서 해석할 수 없는 경계가 있습니다. [S]를 눌러 경계를 직접 선택하세요.');
 }
 return model.filter(e=>e.id!==target.id&&boundaryType(e));
}
const trimBoundsCache=new WeakMap();
function trimBounds(e){
 if(constructionLine(e))return null;
 if(!trimBoundsCache.has(e)){
  const bounds=[Infinity,Infinity,-Infinity,-Infinity];
  for(const part of e.type==='LWPOLYLINE'?polySegments(e):[e]){
   const [x,y]=part.a;
   const a=part.type==='LINE'?[Math.min(x,part.b[0]),Math.min(y,part.b[1]),Math.max(x,part.b[0]),Math.max(y,part.b[1])]:
    [x-part.r,y-part.r,x+part.r,y+part.r];
   for(let k=0;k<4;k++)bounds[k]=(k<2?Math.min:Math.max)(bounds[k],a[k]);
  }
  trimBoundsCache.set(e,bounds);
 }
 return trimBoundsCache.get(e);
}
const trimBoundsCross=(a,b)=>!a||!b||a[0]<=b[2]+1e-8&&b[0]<=a[2]+1e-8&&a[1]<=b[3]+1e-8&&b[1]<=a[3]+1e-8;
const cutTarget=(e,kind)=>e.type==='LINE'||e.type==='ARC'||kind==='TRIM'&&['CIRCLE','LWPOLYLINE'].includes(e.type);
function polylineTrim(e,picks,boundaries){
 const segments=polySegments(e),n=segments.length,eps=1e-7;
 const sweep=i=>4*Math.atan(e.bulges?.[i]??0);
 const param=(part,i,q)=>part.type==='LINE'?dot2(vv(part.a,q),vv(part.a,part.b))/dot2(vv(part.a,part.b),vv(part.a,part.b)):
  (sweep(i)<0?ang(part.end-theta(part.a,q)):ang(theta(part.a,q)-part.start))/Math.abs(sweep(i));
 const atParam=(i,t)=>{
  const part=segments[i],b=sweep(i);
  if(t<eps)return e.vertices[i];
  if(t>1-eps)return e.vertices[(i+1)%e.vertices.length];
  return part.type==='LINE'?off(part.a,vv(part.a,part.b),t):at(part,(b<0?part.end:part.start)+b*t);
 };
 const cuts=[];
 segments.forEach((part,i)=>{
  for(const boundary of boundaries){
   if(!trimBoundsCross(trimBounds(part),trimBounds(boundary)))continue;
   for(const q of intersects(part,boundary)){
    const t=norm2(vv(q,e.vertices[i]))<=eps?i:norm2(vv(q,e.vertices[(i+1)%e.vertices.length]))<=eps?i+1:
     i+Math.min(1,Math.max(0,param(part,i,q)));
    if(e.closed||t>eps&&t<n-eps)cuts.push(e.closed&&t>=n-eps?0:t);
   }
  }
 });
 const stations=cuts.sort((a,b)=>a-b).filter((v,i,vs)=>i===0||v-vs[i-1]>eps);
 if(stations.length<(e.closed?2:1))throw Error('폴리라인을 자를 교차점이 부족합니다.');
 if(!e.closed){stations.unshift(0);stations.push(n);}
 const groups=e.closed?stations.length:stations.length-1,remove=new Set();
 for(const p of picks){
  let key=null,dist=Infinity;
  segments.forEach((part,i)=>{
   const q=onCurve(p,part),d=norm2(vv(p,q));
   if(d<dist){dist=d;key=i+Math.min(1,Math.max(0,param(part,i,q)));}
  });
  if(key==null||cuts.some(t=>Math.abs(t-key)<eps||e.closed&&Math.abs(Math.abs(t-key)-n)<eps))continue;
  let interval=stations.findIndex(t=>t>key)-1;
  if(e.closed&&interval<0)interval=groups-1;
  if(!e.closed&&key>=n-eps)interval=groups-1;
  if(interval>=0)remove.add(interval);
 }
 if(!remove.size)throw Error('교차점에서 떨어진 폴리라인 구간을 선택하세요.');
 // Reconstruct each connected survivor, wrapping closed polylines across station zero.
 const start=e.closed?(remove.values().next().value+1)%groups:0;
 const spans=[];
 for(let k=0;k<groups;k++){
  const i=(start+k)%groups;
  if(remove.has(i))continue;
  const lo=stations[i]+(e.closed&&i<start?n:0);
  const hi=(stations[i+1]??stations[0]+n)+(e.closed&&i<start?n:0);
  if(spans.length&&Math.abs(lo-spans.at(-1)[1])<eps)spans.at(-1)[1]=hi;
  else spans.push([lo,hi]);
 }
 const kept=spans.map(([lo,hi])=>{
  const vertices=[],bulges=[];
  for(let j=Math.floor(lo);j<Math.ceil(hi);j++){
   const a=Math.max(0,lo-j),b=Math.min(1,hi-j),i=j%n;
   if(b-a<eps)continue;
   if(!vertices.length)vertices.push(atParam(i,a));
   vertices.push(atParam(i,b));
   bulges.push(Math.tan(sweep(i)*(b-a)/4));
  }
  const out={...e,closed:false,vertices};
  delete out.bulges;
  if(bulges.some(Boolean))out.bulges=[...bulges,0];
  return out;
 });
 if(meta?.originalIDs.has(e.id)){
  const original=meta.entries.find(entry=>entry.original?.id===e.id);
  // Replacing the vertex count in a raw record is unsupported. Rebuild only
  // ordinary planar source records; leave extra data untouched instead of losing it.
  const ordinary=new Set([0,5,8,6,10,20,39,40,41,42,43,48,62,67,70,90,100,210,220,230,330,370,410,420,440]);
  if(!original||e.unhandledXdata?.length||original.r.some(([code,value])=>!ordinary.has(code)||code===70&&(Number(value)&~1)!==0))
   throw Error('원본 데이터가 있는 폴리라인은 자르기 전에 복사본을 만드세요.');
  return {remove:[e.id],add:kept};
 }
 return kept.length?{replace:[kept[0]],add:kept.slice(1)}:{remove:[e.id]};
}
function curvedEdit(e,p,boundaries,kind){
 const start=e.start??0,span=e.type==='CIRCLE'?tau:ang(e.end-start),picked=theta(e.a,p);
 const source=kind==='EXTEND'?{...e,type:'CIRCLE'}:e;
 const hits=boundaries.flatMap(boundary=>intersects(source,boundary));
 const unique=values=>values.sort((a,b)=>a-b).filter((n,i,a)=>i===0||n-a[i-1]>1e-7);
 if(kind==='EXTEND'){
  const extendStart=norm2(vv(p,at(e,start)))<norm2(vv(p,at(e,e.end)));
  const angles=hits.map(q=>theta(e.a,q));
  const distance=t=>extendStart?ang(start-t):ang(t-e.end);
  const target=angles.filter(t=>distance(t)>1e-7&&distance(t)<tau-span-1e-7)
   .sort((a,b)=>distance(a)-distance(b))[0];
  if(target==null)throw Error('호 끝에서 연장할 수 있는 교차점이 없습니다.');
  return {replace:[{...e,[extendStart?'start':'end']:target}]};
 }
 if(e.type==='CIRCLE'){
  const cuts=unique(hits.map(q=>ang(theta(e.a,q)-picked)));
  if(cuts.length<2)throw Error('원을 자르려면 서로 다른 교차점이 두 개 이상 필요합니다.');
  if(cuts[0]<1e-7||tau-cuts.at(-1)<1e-7)throw Error('교차점에서 떨어진 자를 구간을 클릭하세요.');
  return {remove:[e.id],add:[{...e,type:'ARC',start:ang(picked+cuts[0]),end:ang(picked+cuts.at(-1))}]};
 }
 const cuts=unique(hits.map(q=>ang(theta(e.a,q)-start)).filter(t=>t>1e-7&&t<span-1e-7));
 if(!cuts.length)throw Error('자를 호 안쪽에 교차점이 없습니다.');
 const stations=[0,...cuts,span],pick=ang(picked-start);
 const segment=stations.findIndex(t=>t>=pick-1e-8);
 if(segment<=0||cuts.some(t=>Math.abs(t-pick)<1e-7))throw Error('교차점에서 떨어진 호 구간을 클릭하세요.');
 const lo=stations[segment-1],hi=stations[segment],kept=[];
 if(lo>0)kept.push({...e,end:ang(start+lo)});
 if(hi<span)kept.push({...e,start:ang(start+hi)});
 return {replace:[kept[0]],add:kept.slice(1)};
}
function geometryCut(d,{e,p},kind){
 const all=trimBoundaries(d,e);
 if(kind==='TRIM'&&e.type==='LWPOLYLINE')return polylineTrim(e,[p],all);
 if(e.type==='LINE'){
  const [a,b]=editLine(e,p,all,kind);
  return {replace:[a],add:b?[b]:[]};
 }
 if(e.type==='ARC'||e.type==='CIRCLE'&&kind==='TRIM')return curvedEdit(e,p,all,kind);
 throw Error(kind==='TRIM'?'자를 직선·원·호·폴리라인을 선택하세요.':'연장할 직선·호를 선택하세요.');
}
function boxProbe(e,a,b){
 const corners=[a,point(b[0],a[1]),b,point(a[0],b[1])];
 const walls=corners.map((p,i)=>G(p,corners[(i+1)%4]));
 const line=e.type==='LINE',u=line?vv(e.a,e.b):null,start=e.start??0;
 const span=e.type==='ARC'?ang(e.end-start):tau;
 const t=p=>line?dot2(vv(e.a,p),u)/dot2(u,u):ang(theta(e.a,p)-start)/span;
 const atT=n=>line?off(e.a,u,n):at(e,start+n*span);
 const cuts=[0,...walls.flatMap(wall=>intersects(e,wall)).map(t).filter(n=>n>0&&n<1),1].sort((x,y)=>x-y);
 const center=off(a,vv(a,b),.5);
 return cuts.slice(1).map((n,i)=>atT((cuts[i]+n)*.5)).filter(p=>inWindow(a,b,p))
  .sort((p,q)=>norm2(vv(center,p))-norm2(vv(center,q)))[0];
}
function crossTrim(d,p,kind){
 if(Math.min(Math.abs(d.corner[0]-p[0]),Math.abs(d.corner[1]-p[1]))<1e-9)throw Error('교차 창의 가로와 세로가 필요합니다.');
 return cutBatch(d,kind,e=>(e.type==='LWPOLYLINE'?polySegments(e):[e]).map(part=>boxProbe(part,d.corner,p)).filter(Boolean),'교차 창');
}
function fenceTrim(d,points){
 const fence=points.slice(1).map((b,i)=>({type:'LINE',a:points[i],b})).filter(s=>norm2(vv(s.a,s.b))>1e-9);
 // Reject distant geometry before running exact segment intersection tests.
 const fenceArea=[Infinity,Infinity,-Infinity,-Infinity];
 for(const [x,y] of points){fenceArea[0]=Math.min(fenceArea[0],x);fenceArea[1]=Math.min(fenceArea[1],y);
  fenceArea[2]=Math.max(fenceArea[2],x);fenceArea[3]=Math.max(fenceArea[3],y);}
 return cutBatch(d,'TRIM',e=>!trimBoundsCross(fenceArea,trimBounds(e))?[]:fence.flatMap(s=>
  trimBoundsCross(trimBounds(s),trimBounds(e))?intersects(s,e).sort((a,b)=>norm2(vv(s.a,a))-norm2(vv(s.a,b))):[]),'드래그 경로');
}
function cutBatch(d,kind,probes,scope){
 const changes={replace:[],add:[],remove:[]};
 let skipped=0,edited=0;
 for(const e of model){
  if(d.boundaryIDs?.has(e.id)||!cutTarget(e,kind))continue;
  const picks=probes(e);
  if(!picks.length)continue;
  let result;
  if(e.type==='LWPOLYLINE'){
   try{result=polylineTrim(e,picks,trimBoundaries(d,e));}catch{}
  }else for(const p of picks){
   try{result=geometryCut(d,{e,p},kind);break;}catch{}
  }
  if(!result){skipped++;continue;}
  for(const key of Object.keys(changes))changes[key].push(...(result[key]??[]));
  edited++;
 }
 if(!edited)throw Error(scope+'에 해당 경계로 편집할 수 있는 구간이 없습니다.');
 applyGeometry(changes);
 d.ready=true;d.feedback=edited+'개 편집'+(skipped?' · 교차점 또는 방향이 맞지 않는 '+skipped+'개 유지':'');
 return 'entity';
}
for(const [kind,label] of [['TRIM','자를'],['EXTEND','연장할']]){
 const pickBoundary=selectionInput('경계를 선택하고 Enter · 빈 선택은 전체 · [M 모드 / Q 빠른].',(d,es)=>{
  if(es.some(e=>!boundaryType(e)))throw Error('경계로 쓸 선·원·호·폴리라인만 선택하세요.');
  d.boundaryIDs=new Set(es.map(e=>e.id));d.ready=true;selected.clear();return 'entity';
 });
 pickBoundary.options=[{keys:[''],run:d=>{
  const es=model.filter(e=>selected.has(e.id));
  if(es.length)return pickBoundary.accept(d,es);
  d.boundaryIDs=null;d.ready=true;return 'entity';
 }},{keys:['M','MODE'],run:()=> 'mode'},{keys:['Q','QUICK'],run:d=>quick(d)}];
 const chooseMode={kind:'text',prompt:'[Q 빠른 / S 표준] 모드를 선택하세요.',empty:'required',accept:(d,s)=>{
  if(/^S(?:TANDARD)?$/i.test(s))return standard(d);
  if(/^Q(?:UICK)?$/i.test(s))return quick(d);
  throw Error('Q 또는 S를 입력하세요.');
 }};
 const standard=d=>{cutModes[kind]='standard';d.boundaryIDs=null;return 'boundary';};
 const quick=d=>{cutModes[kind]='quick';d.boundaryIDs=null;selected.clear();return 'entity';};
 const entity=entityInput(d=>(d.feedback?d.feedback+' · ':'')+label+' 구간 클릭'+(kind==='TRIM'?' 또는 드래그':'')+' · [M 모드 / S 표준 / C 교차 창] · '+(!d.ready&&kind==='TRIM'?'Enter 전체 경계':'Enter 종료.'),(d,hit)=>{
  d.ready=true;applyGeometry(geometryCut(d,hit,kind));d.feedback='';
 });
 if(kind==='TRIM')entity.dragFence=fenceTrim;
 entity.options=[{keys:['M','MODE'],run:()=> 'mode'},{keys:['S','STANDARD'],run:standard},
  {keys:['Q','QUICK'],run:quick},{keys:['C','CROSSING'],run:()=> 'cross1'},
  {keys:[''],run:d=>{
   if(d.ready)return done('명령을 종료했습니다.');
   d.ready=true;d.feedback='전체 경계 사용';
  }}];
 const definition={get start(){return cutModes[kind]==='standard'?'boundary':'entity';},stages:{
  entity,boundary:pickBoundary,mode:chooseMode,
  cross1:pointInput('교차 창 첫 모서리를 클릭하거나 드래그하세요.',(d,p)=>{d.corner=p;return 'cross2';},{windowStart:true,unSnapped:true}),
  cross2:pointInput('교차 창 두 번째 모서리.',(d,p)=>crossTrim(d,p,kind),{
   base:d=>d.corner,unSnapped:true,preview:(d,p)=>[[d.corner,point(p[0],d.corner[1]),p,point(d.corner[0],p[1]),d.corner]]
  })
 }};
 registerCommand(kind,editAliases(kind),definition);
}
function lengthenLength(e){
 if(e.type==='LINE')return norm2(vv(e.a,e.b));
 if(e.type==='ARC')return e.r*ang(e.end-e.start);
 if(e.type==='LWPOLYLINE'&&!e.closed&&!curvedPoly(e))
  return polySegments(e).reduce((n,{a,b})=>n+norm2(vv(a,b)),0);
 throw Error('길이 변경은 선·호·열린 직선 폴리라인만 지원합니다.');
}
function lengthenResult(e,p,total,amount){
 const len=lengthenLength(e),delta=total?amount-len:amount;
 if(!Number.isFinite(delta)||len+delta<=1e-7)throw Error('변경 후 길이는 0보다 커야 합니다.');
 if(e.type==='ARC'){
  const span=(len+delta)/e.r;
  if(span>=tau-1e-9)throw Error('변경 후 호 길이는 한 바퀴보다 짧아야 합니다.');
  const nearStart=norm2(vv(p,at(e,e.start)))<=norm2(vv(p,at(e,e.end)));
  return validate({...e,...(nearStart?{start:ang(e.end-span)}:{end:ang(e.start+span)})});
 }
 const vertices=e.type==='LINE'?[e.a,e.b]:e.vertices;
 const first=vertices[0],last=vertices.at(-1);
 const nearStart=norm2(vv(p,first))<=norm2(vv(p,last));
 const terminal=nearStart?first:last,next=nearStart?vertices[1]:vertices.at(-2);
 const leg=norm2(vv(next,terminal));
 if(leg+delta<=1e-7)throw Error('끝 구간이 사라지거나 뒤집히는 길이는 지원하지 않습니다.');
 const changed=off(terminal,unit(vv(next,terminal)),delta);
 if(e.type==='LINE')return validate({...e,[nearStart?'a':'b']:changed});
 return validate({...e,vertices:vertices.map((q,i)=>i===(nearStart?0:vertices.length-1)?changed:q)});
}
editCommand('LENGTHEN',{
 first:{...entityInput('대상 선·호를 클릭하여 길이 확인 / [DE 증감 / T 전체].',(d,{e})=>{
  d.length=lengthenLength(e);
 }),prompt:d=>(d.length==null?'대상 선·호를 클릭하여 길이 확인.':'길이 '+numText(d.length)+' mm.')+' [DE 증감 / T 전체]',
 typed:(d,s)=>lengthenAmount(d,s),options:[
  {keys:['DE','DELTA','IN','INCREMENT'],run:d=>{d.total=false;return 'amount';}},
  {keys:['T','TOTAL'],run:d=>{d.total=true;return 'amount';}}
 ]},
 amount:{...entityInput(d=>(d.total?'변경 후 전체 길이':'증가량')+'(mm)를 입력하세요.',()=>{
  throw Error('값을 입력한 뒤 변경할 끝을 클릭하세요.');
 }),typed:(d,s)=>lengthenAmount(d,s)},
 entity:entityInput('길이를 바꿀 객체의 끝을 클릭하거나 Enter로 끝냅니다.',(d,{e,p})=>{applyGeometry({replace:[lengthenResult(e,p,d.total,d.amount)]});})
});
function lengthenAmount(d,s){
 if(!isCommandNumber(s)||!Number.isFinite(Number(s)))throw Error('유효한 길이 값을 입력하세요.');
 const n=Number(s);
 d.amount=d.total?positive(n,'전체 길이'):n;return 'entity';
}

const filletPickable=e=>e&&['LINE','CIRCLE'].includes(e.type);
registerCommand('FILLET',['F'],{start:'first',stages:{
 first:{...entityInput(d=>'첫 번째 직선·원을 클릭하거나 [R 반지름 / T 자르기]를 입력하세요. <'+(d.radius??filletRadius)+'>',(d,{e,p})=>{
  if(!filletPickable(e))throw Error('필렛할 직선 또는 원을 선택하세요.');
  d.source=e;d.pick=p;return 'second';
 }),options:[{keys:['R','RADIUS'],run:()=> 'radius'},{keys:['T','TRIM'],run:()=> 'trim'}]},
 radius:scalarInput('필렛 반지름을 입력하세요. 직선끼리 0이면 모서리를 맞춥니다.',(d,n)=>{
  if(n<0)throw Error('반지름은 0 이상이어야 합니다.');
  d.radius=filletRadius=n;return 'first';
 },{empty:'accept',defaultValue:()=>filletRadius}),
 trim:{...entityInput('필렛 자르기 모드 [T 자르기 / N 자르지 않음] · 원은 항상 유지됩니다.',()=>{throw Error('T 또는 N을 입력하세요.');}),options:[
  {keys:['T','TRIM'],run:()=>{filletTrim=true;return 'first';}},
  {keys:['N','NOTRIM'],run:()=>{filletTrim=false;return 'first';}}
 ]},
 second:{...entityInput('두 번째 직선·원에서 원하는 접점 쪽을 클릭하세요.',(d,{e,p})=>{
  if(!filletPickable(e)||e.id===d.source.id)throw Error('다른 직선 또는 원을 선택하세요.');
  applyGeometry(filletEntities(d.source,d.pick,e,p,d.radius??filletRadius,filletTrim));return done();
 }),preview:(d,p)=>{
  const e=hit(p);
  if(!filletPickable(e)||e.id===d.source.id)return [];
  const patch=filletEntities(d.source,d.pick,e,p,d.radius??filletRadius,filletTrim);
  return [...patch.replace,...(patch.add??[])].map(curve);
 }}
}});
let filletRadius=0,filletTrim=true;

const activeTextHeight=()=>findDrawingStyle(documentStyles?.text??[],documentStyles?.activeText)?.height||2.5;
const textStages={
 first:pointInput('문자 삽입점을 찍으세요.',captureFirst('height')),
 height:scalarInput(()=> '문자 높이 <'+activeTextHeight()+'>',(d,n)=>{d.height=positive(n,'문자 높이');return 'text';},{
  empty:'accept',defaultValue:activeTextHeight
 }),
 text:{kind:'text',allowSpaces:true,prompt:'문자 내용을 입력한 뒤 Enter.',empty:'required',
  accept:(d,s)=>doneAdd(TXT(d.first,s,d.height))}
};
registerCommand('-MTEXT',['T','-T','TEXT','DT','TT'],{start:'first',stages:textStages});
registerCommand('MTEXT',['MT'],{start:'first',stages:{...textStages,
 height:scalarInput(()=> '문자 높이 <'+activeTextHeight()+'>',(d,n)=>{
  d.height=positive(n,'문자 높이');openMultiline(d);return 'editor';
 },{empty:'accept',defaultValue:activeTextHeight}),
 editor:{kind:'text',allowSpaces:true,empty:'required',prompt:'여러 줄 문자를 입력한 뒤 적용하세요.',accept:(d,s)=>doneAdd({...TXT(d.first,s,d.height),mtext:true})}
}});
function openMultiline(d,single=false){
 $('multiline-error').textContent='';
 $('multiline-label').textContent=d.rawText!=null?'문자 편집 · 원본 서식 코드':single?'문자 편집':'여러 줄 문자';
 $('multiline-value').dataset.single=single?'1':'0';
 $('multiline-value').rows=single?2:6;
 $('multiline-value').value=d.rawText??d.text??'';
 $('multiline-dialog').showModal();
 $('multiline-value').focus();
}
function setupMultiline(){
 const input=$('multiline-value'),apply=()=>{
  try{
   if(!input.value.trim())throw Error('문자 내용을 입력하세요.');
   if(input.dataset.single==='1'&&/[\r\n]/.test(input.value))throw Error('한 줄 문자만 입력하세요.');
   acceptCommand(input.value.replace(/\r\n?/g,'\n'));
  }catch(error){$('multiline-error').textContent=error.message;}
 };
 $('multiline-apply').onclick=apply;
 $('multiline-cancel').onclick=cancel;
 $('multiline-dialog').oncancel=event=>{event.preventDefault();cancel();};
 input.onkeydown=event=>{if((input.dataset.single==='1'||event.ctrlKey||event.metaKey)&&event.key==='Enter'){event.preventDefault();apply();}};
}
function drawDimension(add,dim){
 applyGeometry({add:add.map(e=>({...e,...currentStyle}))});
 if(dim)lastDim=dim;
}
function dimensionPlacement(prompt,geometry,opts={}){
 const output=(d,p)=>{
  const {out,dim}=geometry(d,p);
  return {out:out.map(e=>e.type==='TEXT'&&d.text!=null?{...e,text:d.text.replaceAll('<>',e.text)}:e),dim};
 };
 const options=[{keys:['T','TEXT'],run:()=> 'dimText'},...(opts.options??[])];
 return {
  location:pointInput(prompt+' · [T 문자]' + (opts.label??''),(d,p)=>{
   if(opts.entity){
    const {entity,follow}=opts.entity(d,p);
    drawAdd({...entity,textOverride:d.text??undefined});
    if(follow)lastDim=follow;
    return done('치수를 작성했습니다.');
   }
   const {out,dim}=output(d,p);drawDimension(out,dim);return done('그래픽 치수를 그렸습니다.');
  },{base:opts.base,options,preview:(d,p)=>{
    if(!opts.entity)return output(d,p).out.map(curve);
    const {entity}=opts.entity(d,p);
    return dimensionParts(bindDimensionStyle({...entity,textOverride:d.text??undefined},documentStyles),documentStyles).map(curve);
   }}),
  dimText:{kind:'text',allowSpaces:true,prompt:'치수 문자 · <>는 측정값입니다. 예: 8×<>.',empty:'accept',defaultValue:()=>null,accept:(d,s)=>{
   d.text=s;return 'location';
  }}
 };
}
function linearDimensionPreview(d,p,kind){
 const aligned=kind==='DIMALIGNED',circle=d.circle;
 if(!circle){
  const [dx,dy]=vv(d.first,d.second),tol=1e-8;
  // A horizontal/vertical measurement has only one nonzero projection.
  // Cursor placement controls the extension side, not a zero-length axis.
  const axis=aligned?null:Math.abs(dy)<tol&&Math.abs(dx)>=tol?'X':Math.abs(dx)<tol&&Math.abs(dy)>=tol?'Y':null;
  return {...linearGraphics(d.first,d.second,p,aligned,axis,!d.hideExtensions),a:d.first,b:d.second};
 }
 const [dx,dy]=vv(circle.a,p),axis=Math.abs(dx)>Math.abs(dy)?'Y':'X';
 const direction=aligned?d.circleDirection:axis==='Y'?Math.PI/2:0;
 const a=at(circle,direction+Math.PI),b=at(circle,direction);
 return {...linearGraphics(a,b,p,aligned,axis,!d.hideExtensions),a,b};
}
for(const kind of ['DIMLINEAR','DIMALIGNED']){
 editCommand(kind,{
  first:pointInput('첫 치수보조선 원점 또는 Enter로 객체 선택.',captureFirst('second'),{
   options:[{keys:['','O','OBJECT'],run:()=> 'object'}]
  }),
  object:entityInput('치수를 표시할 선·원·호 또는 폴리라인 구간을 클릭하세요.',(d,{e,p})=>{
   if(e.type==='CIRCLE'){
    d.circle=e;d.circleDirection=theta(e.a,p);return 'location';
   }
   const candidates=['LINE','ARC'].includes(e.type)?[e]:e.type==='LWPOLYLINE'?polySegments(e):[];
   const segment=candidates.sort((a,b)=>norm2(vv(p,onCurve(p,a)))-norm2(vv(p,onCurve(p,b))))[0];
   if(!segment)throw Error('선·원·호 또는 폴리라인 구간을 선택하세요.');
   d.first=segment.type==='ARC'?at(segment,segment.start):segment.a;
   d.second=segment.type==='ARC'?at(segment,segment.end):segment.b;return 'location';
  }),
  second:pointInput('두 번째 치수보조선 원점을 찍으세요.',(d,p)=>{d.second=p;return 'location';},{base:fromFirst}),
  ...dimensionPlacement('치수선 위치를 찍으세요.',(d,p)=>linearDimensionPreview(d,p,kind),{
   base:d=>d.second,label:' / [S 보조선 전환]',options:[{keys:['S','SUPPRESS'],run:d=>{d.hideExtensions=!d.hideExtensions;}}],
   entity:(d,p)=>{
    const {dim,a,b}=linearDimensionPreview(d,p,kind);
    return {entity:{type:'DIMENSION',kind,a,b,p,axis:dim.axis==='Y'?Math.PI/2:0,
     hideExtensions:d.hideExtensions,layer:'0'},follow:dim};
   }
  })
 });
}
editCommand('DIMCONTINUE',{first:pointInput('다음 치수보조선 원점을 찍으세요. Enter 종료.',(_,p)=>{
 if(!lastDim)throw Error('먼저 선형 또는 정렬 치수를 작성하세요.');
 const previous=lastDim;
 const {dim}=linearGraphics(previous.b,p,previous.p,previous.aligned,previous.axis);
 drawAdd({type:'DIMENSION',kind:previous.aligned?'DIMALIGNED':'DIMLINEAR',a:previous.b,b:p,p:previous.p,
  axis:previous.axis==='Y'?Math.PI/2:0,layer:'0'});
 lastDim=dim;
},{base:()=>lastDim?.b})});
editCommand('DIMANGULAR',{
 first:pointInput('각의 꼭짓점을 찍거나 [L 두 직선].',captureFirst('ray1'),{options:[{keys:['','L','LINE'],run:()=> 'line1'}]}),
 ray1:pointInput('첫 번째 방향의 점을 찍으세요.',(d,p)=>{d.ray1=p;return 'ray2';},{base:fromFirst}),
 ray2:pointInput('두 번째 방향의 점을 찍으세요.',(d,p)=>{d.ray2=p;return 'location';},{base:d=>d.ray1}),
 line1:entityInput('첫 번째 직선에서 치수를 놓을 방향 쪽을 클릭하세요.',(d,hit)=>{
  if(hit.e.type!=='LINE')throw Error('직선을 선택하세요.');
  d.angularLine=hit;return 'line2';
 }),
 line2:entityInput('두 번째 직선에서 치수를 놓을 방향 쪽을 클릭하세요.',(d,{e,p})=>{
  const a=d.angularLine;
  if(e.type!=='LINE'||e.id===a.e.id)throw Error('다른 직선을 선택하세요.');
  d.first=lineIntersection(a.e.a,unit(vv(a.e.a,a.e.b)),e.a,unit(vv(e.a,e.b)));
  d.ray1=onCurve(a.p,a.e);d.ray2=onCurve(p,e);
  unit(vv(d.first,d.ray1));unit(vv(d.first,d.ray2));return 'location';
 }),
 ...dimensionPlacement('각도 치수 위치를 찍으세요.',(d,p)=>({out:angularGraphics(d.first,d.ray1,d.ray2,p)}),{base:d=>d.ray2,
  entity:(d,p)=>({entity:{type:'DIMENSION',kind:'DIMANGULAR',a:d.first,b:d.ray1,c:d.ray2,p,layer:'0'}})
 })
});
for(const kind of ['DIMRADIUS','DIMARC','DIMCENTER','DIMDIAMETER']){
 const external=kind==='DIMRADIUS'||kind==='DIMDIAMETER';
 const stages={
  first:entityInput('대상 '+(kind==='DIMARC'?'호':'원 또는 호')+'를 클릭하세요.',(d,{e})=>{
   if(!['CIRCLE','ARC'].includes(e.type)||kind==='DIMARC'&&e.type!=='ARC')throw Error('지원하는 원 또는 호를 선택하세요.');
   if(kind==='DIMCENTER'){drawDimension(curveGraphics(kind,e));return done('중심 표시를 그렸습니다.');}
   d.target=e;return 'location';
  }),
  ...dimensionPlacement('치수 위치를 찍으세요.',(d,p)=>({out:curveGraphics(kind,d.target,p,!d.outsideOnly)}),{
   base:d=>d.target.a,label:external?' / [F 내부 치수선 전환]':'',
   options:external?[{keys:['F','FORCELINE'],run:d=>{d.outsideOnly=!d.outsideOnly;}}]:[],
   entity:kind==='DIMCENTER'?null:(d,p)=>({entity:{type:'DIMENSION',kind,a:d.target.a,
    b:kind==='DIMARC'?at(d.target,d.target.start):onCurve(p,d.target),p,
    ...(kind==='DIMARC'?{c:at(d.target,d.target.end)}:{}),outsideOnly:d.outsideOnly,layer:'0'}})
  })
 };
 if(kind==='DIMDIAMETER')registerCommand(kind,['DD'],{start:'first',stages});
 else editCommand(kind,stages);
}
registerCommand('PAN',['P'],{start:'first',stages:{
 first:pointInput('중간/오른쪽 버튼으로 끌거나 기준점을 찍으세요.',captureFirst('target')),
 target:pointInput('이동점을 찍으세요.',(d,p)=>{
  const [dx,dy]=vv(d.first,p);rememberView();ox+=dx*zoom;oy-=dy*zoom;return done();
 },{base:fromFirst})
}});
registerCommand('ZOOM',['Z'],{start:'factor',stages:{
 factor:scalarInput('배율 또는 [W 윈도우 / A 전체 / E 범위 / P 이전].',(_,n)=>{
  positive(n,'배율');rememberView();
  const p=s2w(width/2,height/2);
  zoom=Math.min(10000,Math.max(.00001,zoom*n));
  ox=width/2-p[0]*zoom;oy=height/2+p[1]*zoom;return done();
 },{parse:s=>Number(s.replace(/x$/i,'')),options:[
  {keys:['E','EXTENTS','A','ALL'],run:()=>{fit();return done();}},
  {keys:['P','PREVIOUS'],run:()=>{previousView();return done();}},
  {keys:['W','WINDOW'],run:()=> 'first'}
 ]}),
 first:pointInput('확대할 영역의 첫 모서리. 클릭하거나 드래그하세요.',captureFirst('corner'),{windowStart:true,unSnapped:true}),
 corner:pointInput('확대 영역의 반대 모서리.',(d,p)=>{
  if(Math.min(Math.abs(d.first[0]-p[0]),Math.abs(d.first[1]-p[1]))<1e-9)throw Error('가로와 세로가 있는 영역을 지정하세요.');
  rememberView();fitPoints([d.first,p],42);return done('영역을 확대했습니다.');
 },{base:fromFirst,unSnapped:true,preview:rectPreview((_,p)=>p)})
}});

registerCommand('GRIP',[],{internal:true,start:'location',stages:{
 location:pointInput('그립의 새 위치를 찍거나 좌표를 입력하세요.',(d,p)=>replaceGeometry([moveGrip(d.e,d.grip,p)]),{
  base:d=>d.grip.p,ortho:true,preview:(d,p)=>[curve(moveGrip(d.e,d.grip,p))]
 })
}});

"use strict";

const selectedCommand=(name,aliases,prompt,accept)=>registerCommand(name,aliases,{
 start:'selection',preselect:true,stages:{selection:selectionInput(prompt,accept)}
});
const newGeometry=(add,message)=>{
 drawAdd(...add);
 return done(message);
};
const appearance=e=>({layer:e.layer,aci:e.aci,rgb:e.rgb,lineType:e.lineType,lineWeight:e.lineWeight,entityLineScale:e.entityLineScale,transparency:e.transparency});
const sameAppearance=(a,b)=>JSON.stringify(appearance(a))===JSON.stringify(appearance(b));
const samePoint=(a,b)=>norm2(vv(a,b))<1e-8;

selectedCommand('EXPLODE',['X','EP'],'폭파할 평면 폴리라인을 선택하고 Enter.',(_,entities)=>{
 const polylines=entities.filter(e=>e.type==='LWPOLYLINE');
 if(!polylines.length)throw Error('폭파할 평면 폴리라인을 선택하세요.');
 const add=polylines.flatMap(e=>polySegments(e).map(segment=>({...segment,...appearance(e)})));
 applyGeometry({remove:polylines.map(e=>e.id),add});
 return done(polylines.length+'개 폴리라인을 선·호 '+add.length+'개로 폭파했습니다.');
});

function chainPart(e){
 if(e.type==='LWPOLYLINE'){
  if(e.closed)throw Error('먼저 닫힌 폴리라인을 여세요.');
  return {vertices:e.vertices.slice(),bulges:e.vertices.slice(1).map((_,i)=>e.bulges?.[i]??0)};
 }
 if(e.type==='LINE')return {vertices:[e.a,e.b],bulges:[0]};
 if(e.type==='ARC')return {vertices:[at(e,e.start),at(e,e.end)],bulges:[Math.tan(ang(e.end-e.start)/4)]};
 throw Error('선·호·열린 폴리라인만 결합할 수 있습니다.');
}
function reversedChain(chain){
 return {vertices:[...chain.vertices].reverse(),bulges:[...chain.bulges].reverse().map(n=>-n)};
}
function joinPath(entities,requireStyle=true){
 if(requireStyle&&entities.some(e=>!sameAppearance(e,entities[0])))throw Error('같은 특성의 객체를 선택하세요.');
 const [chain,...pending]=entities.map(chainPart);
 while(pending.length){
  const head=chain.vertices[0],tail=chain.vertices.at(-1);
  const index=pending.findIndex(c=>[c.vertices[0],c.vertices.at(-1)].some(p=>samePoint(p,head)||samePoint(p,tail)));
  if(index<0)throw Error('끝점이 이어지는 객체만 결합할 수 있습니다.');
  let [part]=pending.splice(index,1);
  if(samePoint(tail,part.vertices[0])||samePoint(tail,part.vertices.at(-1))){
   if(!samePoint(tail,part.vertices[0]))part=reversedChain(part);
   chain.vertices.push(...part.vertices.slice(1));chain.bulges.push(...part.bulges);
  }else{
   if(!samePoint(head,part.vertices.at(-1)))part=reversedChain(part);
   chain.vertices.unshift(...part.vertices.slice(0,-1));chain.bulges.unshift(...part.bulges);
  }
 }
 const closed=chain.vertices.length>=3&&samePoint(chain.vertices[0],chain.vertices.at(-1));
 if(closed)chain.vertices.pop();
 const sorted=chain.vertices.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 if(sorted.some((p,i)=>i&&samePoint(p,sorted[i-1])))throw Error('중복 꼭짓점이나 분기점이 있는 경로입니다.');
 return validate({type:'LWPOLYLINE',vertices:chain.vertices,closed,
  ...(chain.bulges.some(Boolean)?{bulges:closed?chain.bulges:[...chain.bulges,0]}:{}),...appearance(entities[0])});
}
function sameLine(a,b,tolerance=1e-7){
 const u=unit(vv(a.a,a.b));
 return [b.a,b.b].every(p=>Math.abs(cross2(u,vv(a.a,p)))<=tolerance);
}
function lineInterval(source,e){
 const u=unit(vv(source.a,source.b));
 return [dot2(vv(source.a,e.a),u),dot2(vv(source.a,e.b),u)].sort((a,b)=>a-b);
}
function spanLine(source,lo,hi){
 const u=unit(vv(source.a,source.b));
 return {...source,a:off(source.a,u,lo),b:off(source.a,u,hi)};
}
function joinSelected(entities){
 if(entities.length<2)throw Error('객체 두 개 이상을 선택하세요.');
 const [source,...others]=entities;
 if(source.type==='LINE'&&others.every(e=>e.type==='LINE'&&sameLine(source,e))){
  const bounds=entities.map(e=>lineInterval(source,e));
  applyGeometry({replace:[spanLine(source,Math.min(...bounds.map(b=>b[0])),Math.max(...bounds.map(b=>b[1])))],
   remove:others.map(e=>e.id)});
  return done('같은 직선의 객체를 LINE 하나로 결합했습니다.');
 }
 applyGeometry({remove:entities.map(e=>e.id),add:[joinPath(entities)]});
 return done('폴리라인 하나로 결합했습니다.');
}
registerCommand('JOIN',['J'],{start:'selection',preselect:true,stages:{
 selection:selectionInput('결합할 객체 또는 기준 객체를 선택하고 Enter.',(d,es)=>{
  d.source=es.find(e=>e.id===selected.values().next().value)??es[0];
  if(es.length>1)return joinSelected([d.source,...es.filter(e=>e.id!==d.source.id)]);
  return 'others';
 }),
 others:selectionInput('결합할 다른 객체를 선택하고 Enter.',(d,es)=>
  joinSelected([d.source,...es.filter(e=>e.id!==d.source.id)]))
}});
function editPolyline(d,e,transaction){
 applyGeometry({remove:[d.target.id],add:[e]},transaction);
 d.target=model.at(-1);selected.clear();selected.add(d.target.id);
 return 'action';
}
registerCommand('PEDIT',['PE'],{start:'entity',stages:{
 entity:entityInput('편집할 선·호·폴리라인을 클릭하세요.',(d,{e})=>{
  if(!['LINE','ARC','LWPOLYLINE'].includes(e.type))throw Error('선·호·폴리라인을 선택하세요.');
  d.target=e;selected=new Set([e.id]);return e.type==='LWPOLYLINE'?'action':'convert';
 }),
 convert:{kind:'text',prompt:'폴리라인으로 변환할까요? [Y/N] <Y>',empty:'accept',defaultValue:()=> 'Y',accept:(d,text,s)=>{
  if(/^N(?:O)?$/i.test(text))return done('폴리라인 변환을 취소했습니다.');
  if(!/^Y(?:ES)?$/i.test(text))throw Error('Y 또는 N을 입력하세요.');
  return editPolyline(d,joinPath([d.target]),s.transaction);
 }},
 action:{kind:'text',prompt:d=>'[J 결합 / '+(d.target.closed?'O 열기':'C 닫기')+' / R 방향 반전] · Enter 종료',accept:(d,text,s)=>{
  const key=text.toUpperCase(),e=d.target;
  if(key==='J'){
   if(e.closed)throw Error('닫힌 폴리라인을 먼저 여세요.');
   selected=new Set([e.id]);return 'join';
  }
  if(key==='C'||key==='O'){
   if(e.closed===(key==='C'))throw Error(key==='C'?'이미 닫힌 폴리라인입니다.':'이미 열린 폴리라인입니다.');
   const bulges=e.bulges?.map((b,i)=>i===e.vertices.length-1?0:b);
   const updated={...e,closed:key==='C',...(bulges?{bulges}:{})};
   if(meta?.originalIDs.has(e.id)&&curvedPoly(e))return editPolyline(d,updated,s.transaction);
   applyGeometry({replace:[updated]},s.transaction);d.target=updated;return;
  }
  if(key==='R'){
   const chain=reversedChain(chainPart(e.closed?{...e,closed:false}:e));
   const last=e.closed?-(e.bulges?.at(-1)??0):0;
   return editPolyline(d,{...e,vertices:chain.vertices,bulges:[...chain.bulges,last]},s.transaction);
  }
  throw Error('표시된 폴리라인 옵션을 선택하세요.');
 }},
 join:selectionInput('결합할 다른 객체를 선택하고 Enter.',(d,es,s)=>{
  const other=es.filter(e=>e.id!==d.target.id);
  if(!other.length)throw Error('결합할 다른 객체를 선택하세요.');
  const e=joinPath([d.target,...other],false);
  applyGeometry({remove:[d.target.id,...other.map(o=>o.id)],add:[e]},s.transaction);
  d.target=model.at(-1);selected=new Set([d.target.id]);return 'action';
 })
}});

registerCommand('POINT',['PO'],{start:'location',stages:{
 location:pointInput('점의 위치를 지정하세요.',(_,p)=>doneAdd({type:'POINT',a:p,layer:'0'}))
}});
const polygonVertices=(center,n,r,angle)=>Array.from({length:n},(_,i)=>at({a:center,r},angle+tau*i/n));
const polygonEntity=(vertices,closed=true)=>({type:'LWPOLYLINE',vertices,closed,layer:'0'});
registerCommand('POLYGON',['POL'],{start:'sides',stages:{
 sides:scalarInput('다각형 변 수 (3~256).',(d,n)=>{
  if(!Number.isInteger(n)||n<3||n>256)throw Error('3~256 사이 정수를 입력하세요.');
  d.n=n;return 'center';
 }),
 center:pointInput('다각형 중심을 지정하세요.',captureFirst('type'),{options:[{keys:['E','EDGE'],run:()=> 'edge1'}]}),
 type:{kind:'text',prompt:'[I 내접 / C 외접] <I>',empty:'accept',defaultValue:()=> 'I',accept:(d,s)=>{
  if(!/^[IC]$/i.test(s))throw Error('I 또는 C를 입력하세요.');
  d.circumscribed=s.toUpperCase()==='C';return 'radius';
 }},
 radius:pointInput('원의 반지름 또는 반지름 방향점을 지정하세요.',(d,p)=>{
  const angle=typeof p==='number'?0:theta(d.first,p);
  const r=positive(typeof p==='number'?p:norm2(vv(d.first,p)),'반지름');
  return doneAdd(polygonEntity(polygonVertices(d.first,d.n,d.circumscribed?r/Math.cos(Math.PI/d.n):r,
   angle+(d.circumscribed?Math.PI/d.n:0))));
 },{base:fromFirst,distance:true}),
 edge1:pointInput('첫 번째 변의 시작점을 지정하세요.',captureFirst('edge2')),
 edge2:pointInput('첫 번째 변의 끝점을 지정하세요.',(d,p)=>{
  const u=unit(vv(d.first,p)),side=norm2(vv(d.first,p));
  const midpoint=off(d.first,u,side/2),center=off(midpoint,[-u[1],u[0]],side/2/Math.tan(Math.PI/d.n));
  return doneAdd(polygonEntity(polygonVertices(center,d.n,norm2(vv(center,d.first)),theta(center,d.first))));
 },{base:fromFirst,preview:(d,p)=>[[d.first,p]]})
}});

function polygonReport(vertices){
 if(vertices.length<3)throw Error('면적을 계산하려면 서로 다른 점 세 개 이상이 필요합니다.');
 const edges=polySegments(polygonEntity(vertices));
 const area=Math.abs(edges.reduce((sum,{a,b})=>sum+cross2(vv(vertices[0],a),vv(vertices[0],b)),0))/2;
 return done('면적 '+numText(area)+' mm² · 둘레 '+numText(edges.reduce((sum,e)=>sum+norm2(vv(e.a,e.b)),0))+' mm');
}
registerCommand('AREA',['AA'],{start:'first',stages:{
 first:pointInput('첫 면적점을 지정하거나 [O 객체].',(d,p)=>{d.vertices=[p];return 'point';},{
  options:[{keys:['O','OBJECT'],run:()=> 'entity'}]
 }),
 point:pointInput('다음 점을 지정하거나 Enter로 계산.',(d,p)=>{
  if(!samePoint(d.vertices.at(-1),p))d.vertices.push(p);
 },{base:d=>d.vertices.at(-1),preview:(d,p)=>[[...d.vertices,p,d.vertices[0]]],options:[
  {keys:[''],run:d=>polygonReport(d.vertices)}
 ]}),
 entity:entityInput('원 또는 직선 폴리라인을 선택하세요.',(_,{e})=>{
  if(e.type==='CIRCLE')return done('면적 '+numText(Math.PI*e.r**2)+' mm² · 둘레 '+numText(tau*e.r)+' mm');
  if(e.type==='LWPOLYLINE'&&!curvedPoly(e))return polygonReport(e.vertices);
  if(e.type==='LWPOLYLINE')return curvedAreaReport(e);
  throw Error('원의 면적과 직선 폴리라인의 면적을 계산할 수 있습니다.');
 })
}});

function breakAtPointPieces(e,p){
 const EPS=1e-8;
 if(e.type==='LINE'||e.type==='ARC'){
  const q=onCurve(p,e);
  if(e.type==='LINE'){
   if([e.a,e.b].some(x=>norm2(vv(x,q))<=EPS))throw Error('객체의 양 끝 사이에서 분할점을 지정하세요.');
   return [{...e,b:q},{...e,a:q}];
  }
  const t=theta(e.a,q),s=ang(t-e.start),span=ang(e.end-e.start);
  if(s<EPS||span-s<EPS)throw Error('호의 양 끝 사이에서 분할점을 지정하세요.');
  return [{...e,end:t},{...e,start:t}];
 }
 if(e.type!=='LWPOLYLINE'||e.closed)throw Error('직선, 호 또는 열린 폴리라인만 한 점에서 분할할 수 있습니다.');
 let best;
 polySegments(e).forEach((segment,i)=>{
  const q=onCurve(p,segment),dist=norm2(vv(p,q));
  if(!best||dist<best.dist)best={q,i,dist};
 });
 if(!best)throw Error('유효한 분할점이 없습니다.');
 const {q,i}=best,vs=e.vertices,bs=vs.slice(1).map((_,j)=>e.bulges?.[j]??0);
 const hitStart=norm2(vv(vs[i],q))<=EPS,hitEnd=norm2(vv(vs[i+1],q))<=EPS;
 const make=(vertices,bulges)=>{const {bulges:_,...rest}=e;return {...rest,vertices,...(bulges.some(x=>x!==0)?{bulges:[...bulges,0]}:{})};};
 if(hitStart||hitEnd){
  const k=i+(hitEnd?1:0);
  if(k===0||k===vs.length-1)throw Error('폴리라인의 양 끝 사이에서 분할점을 지정하세요.');
  return [make(vs.slice(0,k+1),bs.slice(0,k)),make(vs.slice(k),bs.slice(k))];
 }
 let b1=0,b2=0;
 if(bs[i]){
  const arc=polySegments(e)[i],start=theta(arc.a,vs[i]),hit=theta(arc.a,q),positive=bs[i]>0;
  const a=positive?ang(hit-start):-ang(start-hit),total=4*Math.atan(bs[i]);
  b1=Math.tan(a/4);b2=Math.tan((total-a)/4);
 }
 return [make([...vs.slice(0,i+1),q],[...bs.slice(0,i),b1]),make([q,...vs.slice(i+1)],[b2,...bs.slice(i+1)])];
}
registerCommand('BREAKATPOINT',[],{start:'entity',stages:{
 entity:entityInput('직선·호·열린 폴리라인을 선택하세요.',(d,{e})=>{
  if(!['LINE','ARC','LWPOLYLINE'].includes(e.type)||e.closed)throw Error('닫힌 객체를 한 점에서 분할할 수 없습니다.');
  d.entity=e;return 'split';
 }),
 split:pointInput('분할점을 지정하세요. 객체 밖의 점은 객체에 투영됩니다.',(d,p)=>{
  const [first,second]=breakAtPointPieces(d.entity,p);
  if(d.entity.type==='LWPOLYLINE'&&meta?.originalIDs.has(d.entity.id)){
   const record=meta.entries.find(e=>e.original?.id===d.entity.id)?.r;
   const known=new Set([0,5,6,8,10,20,38,39,40,41,42,43,48,62,70,90,100,210,220,230,330,370,420,440]);
   if(!record||record.some(([code,val])=>!known.has(code)||code===70&&Number(val)!==0))
    throw Error('추가 속성이 있는 원본 폴리라인은 안전하게 분할할 수 없습니다.');
   // Preserve the untouched original envelope on Undo. Only known planar records
   // may be replaced by two complete records; referenced entities stay protected.
   applyGeometry({remove:[d.entity.id],add:[first,second]});
  }else applyGeometry({replace:[first],add:[second]});
  return done('간격 없이 두 객체로 분할했습니다.');
 })
}});
registerCommand('BREAK',['BR'],{start:'entity',stages:{
 entity:entityInput('자르기를 시작할 직선 위치를 클릭하세요.',(d,{e,p})=>{
  if(e.type!=='LINE')throw Error('현재 BREAK는 직선만 지원합니다.');
  d.line=e;d.first=onCurve(p,e);return 'end';
 }),
 first:pointInput('첫 자르기 점을 지정하세요.',(d,p)=>{d.first=onCurve(p,d.line);return 'end';}),
 end:pointInput('두 번째 자르기 점을 찍거나 [F 첫 번째 점].',(d,p)=>{
  const e=d.line,length=norm2(vv(e.a,e.b)),u=unit(vv(e.a,e.b));
  const q=onCurve(p,e);
  const [a,b]=[d.first,q].sort((x,y)=>dot2(vv(x,y),u)*-1);
  const pieces=[];
  if(norm2(vv(e.a,a))>1e-8)pieces.push({...e,b:a});
  if(norm2(vv(b,e.b))>1e-8)pieces.push({...e,a:b});
  if(pieces.length===1&&norm2(vv(pieces[0].a,pieces[0].b))>=length-1e-8)throw Error('직선 안쪽에서 자를 위치를 지정하세요.');
  if(pieces.length)applyGeometry({replace:[pieces[0]],add:pieces.slice(1)});
  else applyGeometry({remove:[e.id]});
  return done('직선을 잘랐습니다.');
 },{base:fromFirst,options:[{keys:['F','FIRST'],run:()=> 'first'}],preview:(d,p)=>[[d.first,onCurve(p,d.line)]]})
}});

registerCommand('MATCHPROP',['MA'],{start:'source',stages:{
 source:entityInput('특성을 복사할 원본을 클릭하세요.',(d,{e})=>{d.source=e;selected.clear();return 'targets';}),
 targets:selectionInput('특성을 적용할 객체를 선택하고 Enter.',(d,es)=>
  replaceGeometry(es.map(e=>({...e,...appearance(d.source)}))))
}});
selectedCommand('LIST',['LI','LS'],'정보를 볼 객체를 선택하고 Enter.',(_,es)=>{
 for(const e of es){
  const geometry=e.vertices?.map(pp).join(' → ')??e.loops?.map(loop=>loop.vertices.map(pp).join(' → ')).join(' / ')??[e.a&&pp(e.a),e.b&&pp(e.b),e.r&&'R '+numText(e.r)].filter(Boolean).join(' → ');
  recordCommandLine(e.type+' · 레이어 '+e.layer+' · '+geometry);
 }
 showCommandHistory(true);
 return done(es.length+'개 객체의 특성을 기록했습니다.');
});

function duplicateKey(e){
 const key=p=>p.join(',');
 const line=e.type==='LINE'?[key(e.a),key(e.b)].sort():null;
 if(line)return JSON.stringify([e.type,appearance(e),line]);
 return JSON.stringify([e.type,appearance(e),e.a,e.b,e.c,e.p,e.kind,e.axis,e.textOverride,e.hideExtensions,
  e.outsideOnly,e.vertices,e.bulges,e.loops,e.closed,e.r,e.start,e.end,e.ratio,e.text,e.h,e.angle]);
}
function overkillChanges(es,options=null){
 const replace=[],remove=[],seen=new Set(),lines=[];
 const tolerance=options?.tolerance??1e-7;
 const close=(a,b)=>norm2(vv(a,b))<=tolerance;
 const sameCurve=(a,b)=>a.type===b.type&&sameAppearance(a,b)&&
  (a.type==='LINE'?(close(a.a,b.a)&&close(a.b,b.b)||close(a.a,b.b)&&close(a.b,b.a)):
   close(a.a,b.a)&&Math.abs(a.r-b.r)<=tolerance&&["start","end"].every(k=>close(at(a,a[k]),at(b,b[k]))));
 es=es.filter(e=>!e.xdata?.length&&!e.unhandledXdata?.length);
 const curves=[],polys=options?.optimize?es.filter(e=>e.type==='LWPOLYLINE'):[];
 const segments=polys.flatMap(poly=>polySegments(poly).map(segment=>({...segment,...appearance(poly)})));
 for(const e of es){
  const curve=e.type==='LINE'||e.type==='ARC',key=duplicateKey(e);
  const duplicate=options&&curve?curves.some(other=>sameCurve(e,other))||segments.some(segment=>sameCurve(e,segment)):seen.has(key);
  if(duplicate){remove.push(e.id);continue;}
  if(curve)curves.push(e);
  seen.add(key);
  if(e.type==='LINE')lines.push(e);
 }
 while(lines.length){
  const reference=lines.shift(),group=[reference];
  for(let i=lines.length-1;i>=0;i--){
   if(sameAppearance(reference,lines[i])&&sameLine(reference,lines[i],tolerance))group.push(...lines.splice(i,1));
  }
  const ranges=group.map(e=>({e,span:lineInterval(reference,e)})).sort((a,b)=>a.span[0]-b.span[0]);
  const combined=[];
  for(const item of ranges){
   const [lo,end]=item.span;
   const prior=combined.find(({hi})=>!options?lo<=hi+tolerance:
    (options.partial&&lo<hi-tolerance||options.endToEnd&&Math.abs(lo-hi)<=tolerance));
   if(!prior){combined.push({item,hi:end});continue;}
   prior.hi=Math.max(prior.hi,end);prior.merged=true;remove.push(item.e.id);
  }
  for(const {item,hi,merged} of combined){
   if(merged)replace.push({...spanLine(reference,item.span[0],hi),id:item.e.id});
  }
 }
 return {replace,remove};
}
function lispOverkillChanges(entities,args){
 const options={tolerance:1e-7,optimize:true,partial:true,endToEnd:true};
 const keywords=new Map([['O','tolerance'],['TOLERANCE','tolerance'],['P','optimize'],['T','partial'],['E','endToEnd']]);
 const keyword=v=>String(v).replace(/^_/,'').toUpperCase();
 if(args.length%2!==1||!['D','DONE',''].includes(keyword(args.at(-1))))throw Error('-OVERKILL 옵션 끝에 Done 또는 Enter가 필요합니다.');
 for(let i=0;i<args.length-1;i+=2){
  const key=keywords.get(keyword(args[i])),value=keyword(args[i+1]);
  if(key==='tolerance'&&value&&Number.isFinite(Number(value))&&Number(value)>=0)options.tolerance=Number(value);
  else if(key&&key!=='tolerance'&&['Y','YES','N','NO'].includes(value))options[key]=value.startsWith('Y');
  else throw Error('미지원 -OVERKILL 옵션: '+args[i]);
 }
 return overkillChanges(entities.filter(e=>['LINE','ARC','LWPOLYLINE'].includes(e.type)),options);
}
selectedCommand('OVERKILL',['WE','OK'],'중복·중첩된 객체를 선택하고 Enter.',(_,es)=>{
 const changes=overkillChanges(es);
 if(changes.remove.length)applyGeometry(changes);
 return done('중복·겹친 객체 '+changes.remove.length+'개 정리 · 직선 '+changes.replace.length+'개 병합.');
});

function linearSamples(e){
 const edges=e.type==='LWPOLYLINE'?polySegments(e):e.type==='LINE'?[e]:null;
 if(edges){
  const lengths=edges.map(segment=>segment.type==='LINE'?norm2(vv(segment.a,segment.b)):segment.r*ang(segment.end-segment.start));
  const total=lengths.reduce((a,b)=>a+b,0);
  return {length:total,pointAt:d=>{
   let i=0;
   while(i<edges.length-1&&d>lengths[i])d-=lengths[i++];
   const edge=edges[i],{a,b}=edge;
   if(edge.type==='LINE')return off(a,vv(a,b),d/lengths[i]);
   return at(edge,e.bulges[i]<0?edge.end-d/edge.r:edge.start+d/edge.r);
  }};
 }
 if(e.type==='CIRCLE'||e.type==='ARC')return {
  length:e.r*(e.type==='CIRCLE'?tau:ang(e.end-e.start)),pointAt:d=>at(e,(e.start??0)+d/e.r)
 };
 throw Error('선, 폴리라인, 원 또는 호를 선택하세요.');
}
for(const mode of ['DIVIDE','MEASURE']){
 const divide=mode==='DIVIDE';
 registerCommand(mode,divide?['DIV']:['ME'],{start:'entity',stages:{
  entity:entityInput('분할점을 놓을 객체를 클릭하세요.',(d,{e,p})=>{
   d.path=linearSamples(e);
   const start=d.path.pointAt(0),end=d.path.pointAt(d.path.length);
   d.reverse=norm2(vv(end,p))<norm2(vv(start,p));
   return 'spacing';
  }),
  spacing:scalarInput(divide?'분할 개수.':'간격(mm).',(d,n)=>{
   positive(n,'값');
   if(divide&&(!Number.isInteger(n)||n<2))throw Error('분할 개수는 2 이상 정수여야 합니다.');
   const length=d.path.length,spacing=divide?length/n:n;
   const count=divide?n-1:Math.ceil((length-length*1e-10)/spacing)-1;
   if(count<1)throw Error('객체 길이보다 작은 간격을 입력하세요.');
   if(count>2000-model.length)throw Error('도면 객체 한도 2,000개');
   const points=Array.from({length:count},(_,i)=>{
    const d1=spacing*(i+1);
    return {type:'POINT',a:d.path.pointAt(d.reverse?length-d1:d1),layer:'0'};
   });
   return newGeometry(points,'분할점 '+count+'개를 배치했습니다.');
  })
 }});
}

function matrixCopies(es,rows,cols,rowGap,columnGap){
 if(es.length*(rows*cols-1)>2000-model.length)throw Error('도면 객체 한도 2,000개');
 const add=[];
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  if(row||col)add.push(...es.map(e=>moveEntity(e,[0,0,0],point(col*columnGap,row*rowGap))));
 }
 return add;
}
function arrayCount(n){
 if(!Number.isInteger(n)||n<1||n>2000)throw Error('1~2,000 사이 정수를 입력하세요.');
 return n;
}
registerCommand('ARRAY',['A','-AR','-ARRAY','_ARRAY'],{start:'selection',preselect:true,stages:{
 selection:selectionInput('배열할 객체를 선택하고 Enter.',captureSources('type')),
 type:{kind:'text',prompt:'[R 직사각형 / P 원형] <R>',empty:'accept',defaultValue:()=> 'R',accept:(d,s)=>{
  if(/^R$/i.test(s))return 'rows';
  if(/^P$/i.test(s))return 'center';
  throw Error('R 또는 P를 입력하세요.');
 }},
 rows:scalarInput('행 개수.',(d,n)=>{d.rows=arrayCount(n);return 'cols';}),
 cols:scalarInput('열 개수.',(d,n)=>{d.cols=arrayCount(n);return 'rowGap';}),
 rowGap:scalarInput('행 간격 (음수는 아래쪽).',(d,n)=>{d.rowGap=n;return 'colGap';}),
 colGap:scalarInput('열 간격 (음수는 왼쪽).',(d,n)=>{
  if(d.rows*d.cols<2||d.rows>1&&!d.rowGap||d.cols>1&&!n)throw Error('중복되지 않는 배열을 지정하세요.');
  const add=matrixCopies(d.sources,d.rows,d.cols,d.rowGap,n);
  applyGeometry({add});return done(add.length+'개 객체를 배치했습니다.');
 }),
 center:pointInput('원형 배열 중심.',captureFirst('count')),
 count:scalarInput('원본을 포함한 항목 수.',(d,n)=>{d.count=arrayCount(n);return 'angle';}),
 angle:scalarInput('채울 각도 <360>.',(d,n)=>{
  if(d.count<2||!n||Math.abs(n)>360)throw Error('항목 두 개 이상과 0~360도 사이의 각도를 입력하세요.');
  const add=polarCopies(d.sources,d.first,d.count,n);
  applyGeometry({add});return done(add.length+'개 객체를 배치했습니다.');
 },{empty:'accept',defaultValue:()=>360})
}});


const arrayPanel=()=>$('array-dialog');
function arrayValues(d){
 if(!d.sources?.length)throw Error('배열할 객체를 먼저 선택하세요.');
 const get=id=>Number($(id).value);
 if($('array-kind').value==='rect'){
  const rows=arrayCount(get('array-rows')),cols=arrayCount(get('array-cols'));
  const dy=get('array-dy'),dx=get('array-dx');
  if(!Number.isFinite(dx)||!Number.isFinite(dy)||rows*cols<2||rows>1&&!dy||cols>1&&!dx)
   throw Error('배치가 겹치지 않도록 행·열 수와 간격을 확인하세요.');
  return matrixCopies(d.sources,rows,cols,dy,dx);
 }
 const center=d.center??CADpoint($('array-center').value),count=arrayCount(get('array-count'));
 const angle=get('array-angle');
 if(count<2||!angle||Math.abs(angle)>360)throw Error('항목 두 개 이상과 0~360도 사이 각도를 지정하세요.');
 return polarCopies(d.sources,center,count,angle,$('array-rotate').checked);
}
function polarCopies(es,center,count,angle,rotate=true){
 if(es.length*(count-1)>2000-model.length)throw Error('도면 객체 한도 2,000개');
 const step=angle*Math.PI/180/(Math.abs(angle)===360?count:count-1),result=[];
 for(let i=1;i<count;i++)for(const e of es){
  if(rotate){result.push(moveEntity(e,center,center,'ROTATE',step*i));continue;}
  const anchor=e.a??e.vertices?.[0]??e.loops[0].vertices[0];
  const [x,y]=vv(center,anchor),c=Math.cos(step*i),s=Math.sin(step*i);
  result.push(moveEntity(e,anchor,off(center,[x*c-y*s,x*s+y*c])));
 }
 return result;
}
function arrayPanelOpen(d){
 $('array-included').textContent=(d.sources?.length??0)+'개 선택';
 $('array-feedback').textContent='';
 if(!arrayPanel().open)arrayPanel().show();
 const saved=storedData('draftops-array-position');
 if(saved)moveArrayPanel(saved.x,saved.y);
}
registerCommand('ARRAYCLASSIC',['AR','_ARRAYCLASSIC'],{start:'dialog',onStart:d=>{
 d.sources=model.filter(e=>selected.has(e.id));arrayPanelOpen(d);
},stages:{
 dialog:{kind:'text',empty:'accept',prompt:'배열 창에서 설정을 확인하세요.',accept:()=>{}},
 selection:selectionInput('배열할 객체를 선택한 뒤 Enter.',(d,es)=>{
  d.sources=es;arrayPanelOpen(d);return 'dialog';
 }),
 center:pointInput('원형 배열의 중심을 지정하세요.',(d,p)=>{
  d.center=p;$('array-center').value=pp(p);arrayPanelOpen(d);return 'dialog';
 },{preferCenter:true}),
 measureStart:pointInput(d=>d.spacing.label+' 측정의 첫 점을 지정하세요.',(d,p)=>{
  d.spacing.first=p;return 'measureEnd';
 }),
 measureEnd:pointInput(d=>d.spacing.label+' 측정의 두 번째 점을 지정하세요.',(d,p)=>{
  const {first,axis,id}=d.spacing,spacing=p[axis]-first[axis];
  if(Math.abs(spacing)<1e-9)throw Error('해당 방향의 간격이 0입니다. 다른 점을 지정하세요.');
  $(id).value=String(spacing);d.preview=null;arrayPanelOpen(d);return 'dialog';
 },{base:d=>d.spacing.first,preview:(d,p)=>{
  const a=d.spacing.first,b=a.slice();b[d.spacing.axis]=p[d.spacing.axis];return [[a,b]];
 }})
}});
function moveArrayPanel(x,y){
 if(!Number.isFinite(x)||!Number.isFinite(y))return;
 const panel=arrayPanel(),rect=panel.getBoundingClientRect();
 const left=Math.max(8,Math.min(innerWidth-rect.width-8,x));
 const top=Math.max(8,Math.min(innerHeight-rect.height-8,y));
 Object.assign(panel.style,{left:left+'px',top:top+'px',right:'auto',bottom:'auto'});
}
function arrayPanelSetup(){
 const panel=arrayPanel(),kind=$('array-kind');
 const toggle=()=>{
  $('array-rect').hidden=kind.value!=='rect';$('array-polar').hidden=kind.value!=='polar';
  if(session?.name==='ARRAYCLASSIC'){session.data.preview=null;render();}
 };
 const title=$('array-drag');
 let grip=null;
 title.onpointerdown=e=>{
  if(e.button!==0)return;
  const rect=panel.getBoundingClientRect();
  grip={x:e.clientX-rect.left,y:e.clientY-rect.top};
  title.setPointerCapture(e.pointerId);
 };
 title.onpointermove=e=>{if(grip)moveArrayPanel(e.clientX-grip.x,e.clientY-grip.y);};
 title.onlostpointercapture=()=>{
  if(!grip)return;
  grip=null;
  const rect=panel.getBoundingClientRect();
  try{localStorage.setItem('draftops-array-position',JSON.stringify({x:rect.left,y:rect.top}));}catch{}
 };
 window.addEventListener('resize',()=>{if(panel.open){const r=panel.getBoundingClientRect();moveArrayPanel(r.left,r.top);}});
 kind.onchange=toggle;
 panel.oninput=e=>{
  if(session?.name==='ARRAYCLASSIC'){
   if(e.target===$('array-center'))session.data.center=null;
   session.data.preview=null;render();
  }
 };
 panel.onkeydown=e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancel();}
 };
 $('array-select').onclick=()=>{
  panel.close();enterStage('selection');cmd.focus({preventScroll:true});
 };
 $('array-pick-center').onclick=()=>{
  panel.close();enterStage('center');cmd.focus({preventScroll:true});
 };
 for(const [axis,id,label] of [[1,'array-dy','행 간격'],[0,'array-dx','열 간격']]){
  $(id+'-measure').onclick=()=>{
   if(session?.name!=='ARRAYCLASSIC')return;
   session.data.spacing={axis,id,label};
   panel.close();enterStage('measureStart');cmd.focus({preventScroll:true});
  };
 }
 const act=commit=>()=>{
  const state=session?.data;
  if(!state||session.name!=='ARRAYCLASSIC')return;
  try{
   const add=arrayValues(state);
   if(commit){applyGeometry({add});endCommand(add.length+'개 객체를 배열했습니다.');return;}
   state.preview=add;$('array-feedback').textContent=add.length+'개 복사본 미리보기';render();
  }catch(error){
   state.preview=null;$('array-feedback').textContent=error.message;render();
  }
 };
 $('array-preview').onclick=act(false);
 $('array-commit').onclick=act(true);
 $('array-cancel').onclick=cancel;
}
registerCommand('-PAN',['-P'],commands.get('PAN'));

registerCommand('SNAP',['SN'],{start:'value',stages:{
 value:scalarInput('격자 스냅 간격(mm) / [ON/OFF].',(_,n)=>{
  gridSpacing=positive(n,'간격');gridSnap=true;settings();return done('격자 스냅 간격 '+numText(n)+' mm.');
 },{options:['ON','OFF'].map(key=>({keys:[key],run:()=>{gridSnap=key==='ON';settings();return done();}}))})
}});

function listText(prompt,accept,allowSpaces=false){
 return {kind:'text',prompt,empty:'required',accept,allowSpaces};
}

registerCommand('CHAMFER',['CF','CHA'],{start:'distance1',stages:{
 distance1:scalarInput('첫 번째 모따기 거리(mm).',(d,n)=>{d.firstDistance=positive(n,'거리');return 'distance2';}),
 distance2:scalarInput('두 번째 모따기 거리(mm).',(d,n)=>{d.secondDistance=positive(n,'거리');return 'first';}),
 first:entityInput('첫 직선에서 남길 쪽을 클릭하세요.',(d,{e,p})=>{
  if(e.type!=='LINE')throw Error('직선을 선택하세요.');
  d.line=e;d.pick=p;return 'second';
 }),
 second:entityInput('두 번째 직선에서 남길 쪽을 클릭하세요.',(d,{e,p})=>{
  if(e.type!=='LINE'||e.id===d.line.id)throw Error('다른 직선을 선택하세요.');
  const corner=lineIntersection(d.line.a,unit(vv(d.line.a,d.line.b)),e.a,unit(vv(e.a,e.b)));
  const {replace}=filletLines(d.line,d.pick,e,p,0);
  const ends=replace.map((line,i)=>{
   const key=samePoint(line.a,corner)?'a':'b',far=key==='a'?line.b:line.a;
   const distance=i?d.secondDistance:d.firstDistance;
   if(norm2(vv(corner,far))<=distance+1e-9)throw Error('모따기 거리가 남길 직선보다 큽니다.');
   const end=off(corner,unit(vv(corner,far)),distance);
   return {line:{...line,[key]:end},end};
  });
  applyGeometry({replace:ends.map(o=>o.line),add:[{...G(ends[0].end,ends[1].end),...appearance(d.line)}]});
  return done('두 직선의 모서리를 잘랐습니다.');
 })
}});

registerCommand('ALIGN',['AL'],{start:'selection',preselect:true,stages:{
 selection:selectionInput('정렬할 객체를 선택하고 Enter.',captureSources('source1')),
 source1:pointInput('첫 번째 원본점.',captureFirst('destination1')),
 destination1:pointInput('첫 번째 대상점.',(d,p)=>{d.destination=p;return 'source2';},{base:fromFirst}),
 source2:pointInput('두 번째 원본점.',(d,p)=>{
  d.sourceDelta=vv(d.first,p);unit(d.sourceDelta);return 'destination2';
 },{base:fromFirst}),
 destination2:pointInput('두 번째 대상점.',(d,p)=>{
  d.destinationDelta=vv(d.destination,p);unit(d.destinationDelta);return 'scale';
 },{base:d=>d.destination}),
 scale:{kind:'text',prompt:'대상점의 거리에 맞게 축척하시겠습니까? [Y/N] <N>',empty:'accept',defaultValue:()=> 'N',accept:(d,text)=>{
  if(!/^[YN]$/i.test(text))throw Error('Y 또는 N을 입력하세요.');
  const slope=v=>Math.atan2(v[1],v[0]);
  const angle=slope(d.destinationDelta)-slope(d.sourceDelta);
  const scale=/^Y$/i.test(text)?norm2(d.destinationDelta)/norm2(d.sourceDelta):1;
  return replaceGeometry(d.sources.map(e=>{
   const rotated=moveEntity(e,d.first,d.first,'ROTATE',angle);
   return moveEntity(moveEntity(rotated,d.first,d.first,'SCALE',scale),d.first,d.destination);
  }));
 }}
}});

function inWindow(a,b,p){
 return [0,1].every(i=>p[i]>=Math.min(a[i],b[i])&&p[i]<=Math.max(a[i],b[i]));
}
function stretchSelection(first,corner){
 const inside=q=>inWindow(first,corner,q);
 const a=w2s(first),b=w2s(corner);
 return model.flatMap(e=>{
  if(e.type==='DIMENSION'){
   // Only editable, nonassociative linear/aligned definition points are independent.
   if(!['DIMLINEAR','DIMALIGNED'].includes(e.kind)||meta?.protectedIDs.has(e.id)||
      meta?.originalIDs.has(e.id)&&meta.opaque.includes('연관 치수'))return [];
   const mask=[e.a,e.b,e.p].map(inside);
   return mask.some(Boolean)?[{e,mask}]:[];
  }
  const vertices=e.type==='LINE'?[e.a,e.b]:['SOLID','LWPOLYLINE'].includes(e.type)?e.vertices:null;
  if(vertices){
   const mask=vertices.map(inside);
   return mask.some(Boolean)?[{e,mask}]:[];
  }
  if(e.type==='HATCH'&&e.loops.every(loop=>loop.vertices.every(inside)))return [{e}];
  // A circle moves from its center; STRETCH never changes its radius.
  if(e.a&&inside(e.a)&&(['POINT','TEXT','CIRCLE'].includes(e.type)||boxHits(e,a,b,false)))return [{e}];
  return [];
 });
}
function stretchTargets(d,p){
 const delta=vv(d.base,p);
 return d.parts.map(({e,mask})=>{
  if(!mask)return moveEntity(e,d.base,p);
  if(e.type==='DIMENSION')return validate({...e,a:mask[0]?off(e.a,delta):e.a,
   b:mask[1]?off(e.b,delta):e.b,p:mask[2]?off(e.p,delta):e.p});
  if(e.type==='LINE')return {...e,a:mask[0]?off(e.a,delta):e.a,b:mask[1]?off(e.b,delta):e.b};
  return {...e,vertices:e.vertices.map((q,i)=>mask[i]?off(q,delta):q)};
 });
}
registerCommand('STRETCH',['S'],{start:'first',stages:{
 first:pointInput('오른쪽에서 왼쪽으로 늘일 끝점·꼭짓점 또는 원 중심을 둘러싸세요. 클릭 또는 드래그.',captureFirst('corner'),{windowStart:true,unSnapped:true}),
 corner:pointInput('교차 영역의 반대 모서리를 찍으세요.',(d,p)=>{
  d.parts=p[0]<d.first[0]&&p[1]!==d.first[1]?stretchSelection(d.first,p):[];
  selected=new Set(d.parts.map(({e})=>e.id));
  if(!d.parts.length){
   err(p[0]>=d.first[0]?'늘이기는 오른쪽에서 왼쪽으로 교차 선택하세요. 첫 모서리부터 다시 지정하세요.':
    '늘일 끝점·꼭짓점 또는 이동할 중심이 없습니다. 첫 모서리부터 다시 지정하세요.');
   return 'first';
  }
  return 'base';
 },{
  base:fromFirst,unSnapped:true,preview:rectPreview((_,p)=>p)
 }),
 base:pointInput(d=>d.parts.length+'개 객체 선택 · 늘이기 기준점을 지정하세요.',(d,p)=>{
  if(p){d.base=p;return 'target';}
 },{empty:'accept'}),
 target:pointInput('늘이기 대상점.',(d,p)=>{
  if(samePoint(d.base,p))throw Error('기준점과 다른 대상점을 지정하세요.');
  return replaceGeometry(stretchTargets(d,p));
 },{base:d=>d.base,ortho:true,geometryPreview:stretchTargets})
}});

selectedCommand('SELECT',[],'객체를 선택하고 Enter.',(_,es)=>done(es.length+'개 객체를 선택했습니다.',true));
registerCommand('QSELECT',['QS','FILTER','FIL'],{start:'filter',stages:{
 filter:listText('객체 유형(예: LINE) 또는 [L 레이어].',(_,text)=>{
  const type=text.toUpperCase();
  if(type==='L'||type==='LAYER')return 'layer';
  if(!['LINE','ARC','CIRCLE','LWPOLYLINE','TEXT','POINT','ELLIPSE','SOLID','HATCH','XLINE','RAY','DIMENSION','ALL','*'].includes(type))throw Error('유효한 객체 유형을 입력하세요.');
  selected=new Set(model.filter(e=>e.type===type||type==='ALL'||type==='*').map(e=>e.id));
  return done(selected.size+'개 객체를 선택했습니다.',true);
 }),
 layer:listText('선택할 레이어 이름.',(_,text)=>{
  selected=new Set(model.filter(e=>e.layer.toUpperCase()===text.toUpperCase()).map(e=>e.id));
  return done(selected.size+'개 객체를 선택했습니다.',true);
 },true)
}});

function layerValue(text){
 if(!text||/[\x00-\x1f<>\/\\":;?*|=]/.test(text)||text.length>255)throw Error('유효한 레이어명을 입력하세요.');
 const added=Object.keys(documentStyles?.layers??{}).find(n=>n.toUpperCase()===text.toUpperCase());
 if(added)return added;
 if(meta&&text!=='0'){
  const layer=meta.layerNames[text.toUpperCase()];
  if(!layer)throw Error('불러온 도면에서는 기존 레이어를 선택하세요.');
  return layer.name;
 }
 return Object.keys(documentStyles?.layers??{}).find(n=>n.toUpperCase()===text.toUpperCase())??model.find(e=>e.layer.toUpperCase()===text.toUpperCase())?.layer??text;
}
registerCommand('LAYER',['LA','-LA','-LAYER'],{start:'name',stages:{
 name:listText('현재 레이어 이름을 입력하세요. 선택 객체가 있으면 해당 객체에 적용합니다.',(_,text)=>{
  const layer=layerValue(text);
  if(selected.size)applyGeometry({replace:model.filter(e=>selected.has(e.id)).map(e=>({...e,layer}))});
  else currentStyle={...currentStyle,layer};
  return done('레이어 '+layer+'를 적용했습니다.');
 },true)
}});
for(const [name,alias,set] of [['COLOR',['COL'],withColor],['LINETYPE',['LT','-LT','-LINETYPE'],withLineType]]){
 registerCommand(name,alias,{start:'value',stages:{
  value:listText(name==='COLOR'?'ACI 번호 (0~256) 또는 #RRGGBB.':'선 종류 이름 (예: DASHED, BYLAYER).',(_,text)=>{
   if(name==='LINETYPE'){
    text=text.toUpperCase();
    if(!Object.hasOwn(TYPE_LABEL,text)&&!Object.hasOwn(meta?.ltPatterns??{},text))
     throw Error('도면에 정의된 선 종류 이름을 입력하세요.');
   }
   if(selected.size)applyGeometry({replace:model.filter(e=>selected.has(e.id)).map(e=>set(e,text))});
   else currentStyle=set(currentStyle,text);
   return done('특성을 적용했습니다.');
  },name==='LINETYPE')
 }});
}
selectedCommand('CHANGE',['CH','CG'],'특성을 바꿀 객체를 선택하고 Enter.',(_,es)=>{
 setProps(true);return done(es.length+'개 객체의 특성을 열었습니다.',true);
});
registerCommand('DDEDIT',['DE','ED','TEXTEDIT'],{start:'entity',stages:{
 entity:entityInput('수정할 문자 또는 치수를 클릭하세요.',(d,{e})=>{
  if(!['TEXT','DIMENSION'].includes(e.type))throw Error('편집할 문자 또는 치수를 선택하세요.');
  if(e.type==='TEXT'&&e.preservedText&&meta?.protectedIDs.has(e.id))throw Error('다른 객체에서 참조하는 문자는 편집할 수 없습니다.');
  d.target=e;
  if(e.type==='TEXT'&&(e.mtext||e.preservedText||d.openEditor)){openMultiline(e,e.sourceTextType==='TEXT'||!e.mtext);return 'editor';}
  return 'text';
 }),
 editor:{kind:'text',allowSpaces:true,empty:'required',prompt:'문자를 수정한 뒤 적용하세요.',accept:(d,s)=>{
  if(d.target.textContentOnly&&/%%|%</.test(s))throw Error('이 원본 문자에는 일반 텍스트만 입력하세요.');
  if(d.target.rawText!=null){
   if(/[\x00-\x09\x0b-\x1f]/.test(s))throw Error('원본 서식 창에는 제어 문자를 입력할 수 없습니다.');
   const rawText=s.replace(/\n/g,'\\P');
   const text=d.target.sourceTextType==='MTEXT'?visiblePreservedMtext(rawText):decEsc(rawText);
   return replaceGeometry([{...d.target,rawText,text}]);
  }
  return replaceGeometry([{...d.target,text:s}]);
 }},
 text:listText(d=>'새 문자 내용을 입력하세요. 현재 값: '+(d.target.textOverride??d.target.text??'<>'),(d,text)=>replaceGeometry([{...d.target,[d.target.type==='DIMENSION'?'textOverride':'text']:text}]),true)
}});

// Text translation is opt-in. Never send drawing content, run a page translator,
// or silently swap an engineering value. Rich CAD formatting stays untouched.
const textTranslateGlossary=new Map([
 ['FRONT VIEW','정면도'],['REAR VIEW','배면도'],['BACK VIEW','배면도'],
 ['TOP VIEW','평면도'],['BOTTOM VIEW','저면도'],['SIDE VIEW','측면도'],
 ['LEFT SIDE VIEW','좌측면도'],['RIGHT SIDE VIEW','우측면도'],
 ['SECTION VIEW','단면도'],['CROSS SECTION','단면도'],['DETAIL VIEW','상세도'],
 ['ISOMETRIC VIEW','등각도'],['FLAT PATTERN','전개도'],['BEND LINE','절곡선'],
 ['CUT LINE','절단선'],['CENTER LINE','중심선'],['HIDDEN LINE','숨은선'],
 ['MATERIAL','재질'],['THICKNESS','두께'],['QUANTITY','수량'],['SCALE','축척'],
 ['DRAWING NO.','도면 번호'],['PART NO.','부품 번호'],['REVISION','개정'],
 ['GENERAL TOLERANCE','일반 공차'],['BEND RADIUS','절곡 반경'],['DIAMETER','직경'],
 ['REMOVE ALL BURRS','버를 모두 제거하세요'],['DEBURR ALL EDGES','모든 모서리의 버를 제거하세요'],
 ['DO NOT SCALE DRAWING','도면을 재서 치수를 정하지 마세요'],
 ['ALL DIMENSIONS IN MM','모든 치수 단위는 mm입니다'],
 ['正面図','정면도'],['背面図','배면도'],['平面図','평면도'],['底面図','저면도'],
 ['側面図','측면도'],['左側面図','좌측면도'],['右側面図','우측면도'],
 ['断面図','단면도'],['詳細図','상세도'],['展開図','전개도'],['曲げ線','절곡선'],
 ['切断線','절단선'],['中心線','중심선'],['隠れ線','숨은선'],['材質','재질'],
 ['板厚','판 두께'],['厚さ','두께'],['数量','수량'],['尺度','축척'],
 ['図面番号','도면 번호'],['部品番号','부품 번호'],['一般公差','일반 공차'],
 ['曲げ半径','절곡 반경'],['直径','직경'],['バリ取り','버 제거'],
]);
const textTranslateHangeul=/[\u1100-\u11ff\u3131-\u318e\uac00-\ud7a3]/u;
const textTranslateJapanese=/[\u3041-\u30ff\u3400-\u9fff\uff66-\uff9f]/u;
const textTranslateKana=/[\u3041-\u30ff\uff66-\uff9f]/u;
const textTranslateSyntax=/%%|%<|[\\{}\x00-\x08\x0b-\x1f\x7f]|\p{Cf}/u;
let textTranslateLive=null;

const textTranslateEnglish=Object.freeze({
 '도면 문자 번역 · TEXTTRANSLATE':'Translate Drawing Text · TEXTTRANSLATE',
 '영어·일본어 문자를 한국어로 바꿉니다. 기본 CAD 용어 제안이나 직접 입력을 먼저 확인하세요. 기기 번역을 누르면 모델을 내려받을 수 있지만 도면과 문자는 서버로 보내지지 않습니다.':
  'Translate English or Japanese drawing text into Korean. Review the CAD glossary suggestions or enter a translation yourself. On-device translation may download a language model, but does not send the drawing or its text to a server.',
 '기기 번역 원문 언어':'Source language for on-device translation',
 '영어':'English',
 '일본어':'Japanese',
 '기기에서 번역 제안':'Suggest On-Device Translation',
 '체크한 번역 적용':'Apply Checked Translations',
 '취소':'Cancel',
 '블록 속성은 번역하지 않습니다.':'Block attributes are not translated.',
 '다른 객체가 참조하는 문자입니다.':'Another object references this text.',
 '잠금 또는 동결된 레이어의 문자입니다.':'Text on a locked or frozen layer.',
 '내부 서식, 특수 기호 또는 필드가 있는 문자는 원본을 유지합니다.':
  'Text containing formatting, special codes, or fields is left unchanged.',
 '원문과 다른 한국어 번역을 입력하세요.':'Enter a Korean translation that differs from the source.',
 '제어 문자·CAD 서식 코드를 제거하거나 길이를 줄이세요.':'Remove control characters or CAD formatting codes, or shorten the text.',
 '원문과 같은 줄 수를 유지하세요.':'Keep the same number of lines as the source.',
 '원문의 수치·부품번호·기호를 같은 순서로 남겨주세요.':'Keep the source values, part numbers, and symbols in the same order.',
 '한 줄 문자에는 줄바꿈을 넣을 수 없습니다.':'Single-line text cannot contain a line break.',
 '한 줄 문자 DXF 길이 한도(249바이트)를 넘었습니다.':'Single-line text exceeds the DXF limit of 249 bytes.',
 '기기 번역 응답 시간이 지났습니다. 용어 제안이나 직접 입력을 사용하세요.':
  'On-device translation timed out. Use glossary suggestions or enter a translation yourself.',
 '일부 용어 제안 · 남은 원문은 직접 확인':'Partial glossary suggestion. Review the remaining source text.',
 '기본 CAD 용어 제안':'CAD glossary suggestion',
 '용어 사전에 없음 · 기기 번역이나 직접 입력':'Not in the glossary. Try on-device translation or enter a translation yourself.',
 '직접 수정 · 적용 전에 대조하세요.':'Manually edited. Compare with the source before applying.',
 '선택한 언어에 새로 제안할 문자가 없습니다. 언어나 선택 목록을 확인하세요.':
  'There is no new text to translate in the chosen language. Check the language or selection.',
 '이 기기에서 번역 지원 여부를 확인하는 중…':'Checking on-device translation support…',
 '이 기기에서는 선택한 언어를 번역할 수 없습니다. 용어 제안이나 직접 입력을 사용하세요.':
  'This device cannot translate the chosen language. Use glossary suggestions or enter a translation yourself.',
 '기기 번역 모델을 준비하는 중…':'Preparing the on-device translation model…',
 '기기용 번역 모델을 내려받는 중…':'Downloading the on-device translation model…',
 '기기 번역 제안 · 확인 후 체크하세요.':'On-device suggestion. Review it, then check the box.',
 '기기 제안이 수치·서식 검사를 통과하지 못했습니다. 직접 확인하세요.':
  'This suggestion did not pass the value or formatting checks. Review it manually.',
 '기기 번역 모델을 사용할 수 없습니다. 기본 용어 제안이나 직접 입력을 사용하세요.':
  'The on-device translation model is unavailable. Use glossary suggestions or enter a translation yourself.',
 '도면이 바뀌었습니다. 취소한 뒤 다시 실행하세요.':'The drawing changed. Cancel and run the command again.',
 '편집할 수 없는 문자가 있어 변경하지 않았습니다.':'Some text cannot be edited. No changes were made.',
 '적용할 문자를 체크하세요. 원본은 변경하지 않았습니다.':'Check at least one translation to apply. The drawing is unchanged.',
});
function textTranslateUi(ko,en){
 return typeof getLcDisplayLanguage==='function'&&getLcDisplayLanguage()==='en-US'?(en??(Object.hasOwn(textTranslateEnglish,ko)?textTranslateEnglish[ko]:ko)):ko;
}
function textTranslateStatus(state,ko,en){
 state.status={ko,en};
 $('text-translate-status').textContent=textTranslateUi(ko,en);
}
function renderTextTranslateLanguage(){
 const dialog=$('text-translate-dialog'),select=$('text-translate-language');
 for(const [id,ko] of [
  ['text-translate-title','도면 문자 번역 · TEXTTRANSLATE'],
  ['text-translate-help','영어·일본어 문자를 한국어로 바꿉니다. 기본 CAD 용어 제안이나 직접 입력을 먼저 확인하세요. 기기 번역을 누르면 모델을 내려받을 수 있지만 도면과 문자는 서버로 보내지지 않습니다.'],
  ['text-translate-device','기기에서 번역 제안'],
  ['text-translate-apply','체크한 번역 적용'],
  ['text-translate-cancel','취소']
 ])$(id).textContent=textTranslateUi(ko);
 dialog.querySelector('label[for="text-translate-language"]').textContent=textTranslateUi('기기 번역 원문 언어');
 select.options[0].textContent=textTranslateUi('영어');select.options[1].textContent=textTranslateUi('일본어');
 const state=textTranslateLive;
 if(!state)return;
 if(state.status)$('text-translate-status').textContent=textTranslateUi(state.status.ko,state.status.en);
 $('text-translate-error').textContent=textTranslateUi(state.alert);
 for(const row of state.rows){
  row.pick.setAttribute('aria-label',textTranslateUi('문자 '+row.number+' 적용','Apply translation '+row.number));
  const label=textTranslateUi('한국어 제안 '+row.number,'Korean suggestion '+row.number);
  row.labelText.data=label;
  row.input.setAttribute('aria-label',label);
  row.note.textContent=textTranslateUi(row.blocked||row.error||row.label);
 }
}

function textTranslatePadding(line, transform){
 const m=/^([ \t]*)(.*?)([ \t]*)$/u.exec(line);
 return m?m[1]+transform(m[2])+m[3]:line;
}
function textTranslateGlossaryHint(source){
 let uncovered=false,changes=0;
 const text=source.split('\n').map(line=>textTranslatePadding(line,core=>{
  if(!core)return core;
  const name=s=>s.normalize('NFKC').replace(/[ \t]+/g,' ').toUpperCase();
  const exact=textTranslateGlossary.get(name(core));
  if(exact){changes++;return exact;}
  const label=/^([^:：]+?)([ \t]*[:：][ \t]*)(.*)$/u.exec(core),labelText=label&&textTranslateGlossary.get(name(label[1]));
  if(labelText&&label[3]&&!/[a-z]{3} [a-z]{3}|[\u3041-\u30ff\u3400-\u9fff]/iu.test(label[3])){changes++;return labelText+label[2]+label[3];}
  if(/[A-Za-z]/.test(core)||textTranslateJapanese.test(core))uncovered=true;
  return core;
 })).join('\n');
 return {text,changes,uncovered};
}
function textTranslateOnly(before,after){
 if(before?.type!=='TEXT'||after?.type!=='TEXT'||before.text===after.text||before.rawText!=null||after.rawText!=null)return false;
 const rest=({text,...fields})=>fields;
 return JSON.stringify(rest(before))===JSON.stringify(rest(after));
}
function textTranslateBlocked(e){
 if(!['TEXT','MTEXT'].includes(e.sourceTextType??(e.mtext?'MTEXT':'TEXT'))||e.blockAttributeTag)return '블록 속성은 번역하지 않습니다.';
 if(meta?.protectedIDs.has(e.id)||meta?.opaque.includes('연관 치수')&&meta.originalIDs.has(e.id))return '다른 객체가 참조하는 문자입니다.';
 const layer=documentStyles?.layers?.[e.layer]??meta?.layers?.[e.layer.toUpperCase()];
 if(layer?.layerFlags&5)return '잠금 또는 동결된 레이어의 문자입니다.';
 if(e.rawText!=null||textTranslateSyntax.test(e.text))return '내부 서식, 특수 기호 또는 필드가 있는 문자는 원본을 유지합니다.';
 return '';
}
function textTranslateCheck(e,value){
 if(typeof value!=='string'||!value.trim()||value===e.text||!textTranslateHangeul.test(value))throw Error('원문과 다른 한국어 번역을 입력하세요.');
 if(value.length>4000||textTranslateSyntax.test(value))throw Error('제어 문자·CAD 서식 코드를 제거하거나 길이를 줄이세요.');
 const src=e.text.split('\n'),out=value.split('\n');
 if(src.length!==out.length)throw Error('원문과 같은 줄 수를 유지하세요.');
 const technical=s=>s.match(/(?:\b[A-Z][A-Z0-9]*(?:[-_/][A-Z0-9]+)+\b|[A-Za-z][A-Za-z0-9._/-]*[0-9][A-Za-z0-9._/-]*|[+\-−]?(?:[0-9０-９]+(?:[.,][0-9０-９]+)*|[.,][0-9０-９]+)|[Ø⌀°±×]|(?:^|\s)(?:mm|cm|kg|MPa|rpm|N·m)\b)/gu)?.map(v=>v.trim())??[];
 if(src.some((line,i)=>JSON.stringify(technical(line))!==JSON.stringify(technical(out[i]))))throw Error('원문의 수치·부품번호·기호를 같은 순서로 남겨주세요.');
 if(!e.mtext){
  if(out.length!==1)throw Error('한 줄 문자에는 줄바꿈을 넣을 수 없습니다.');
  const encoded=meta?.version<1021?value.replace(/[^\x20-\x7e]/g,'1234567'):value;
  if(new TextEncoder().encode(encoded).length>249)throw Error('한 줄 문자 DXF 길이 한도(249바이트)를 넘었습니다.');
 }
 return value;
}
function textTranslateCanRun(){return false;}
function textTranslateDeadline(p,ms,signal){
 return new Promise((resolve,reject)=>{
  if(signal.aborted){reject(new DOMException('Cancelled','AbortError'));return;}
  const cleanup=()=>{clearTimeout(timer);signal.removeEventListener('abort',aborted);};
  const aborted=()=>{cleanup();reject(new DOMException('Cancelled','AbortError'));};
  const timer=setTimeout(()=>{cleanup();reject(new Error('기기 번역 응답 시간이 지났습니다. 용어 제안이나 직접 입력을 사용하세요.'));},ms);
  signal.addEventListener('abort',aborted,{once:true});
  Promise.resolve(p).then(v=>{cleanup();resolve(v);},e=>{cleanup();reject(e);});
 });
}
function textTranslateSourceMatches(text,source){
 if(textTranslateHangeul.test(text))return false;
 return source==='ja'?textTranslateJapanese.test(text):/[A-Za-z]/.test(text)&&!textTranslateJapanese.test(text);
}
function textTranslateElement(name, text){
 const e=document.createElement(name);if(text!=null)e.textContent=text;return e;
}
function textTranslateReview(row,{autoCheck=false}={}){
 if(row.blocked)return;
 const old=row.error;
 try{textTranslateCheck(row.entity,row.input.value);row.error='';}
 catch(error){row.error=row.input.value.trim()?error.message:'';}
 row.pick.disabled=!!row.error||!row.input.value.trim();
 if(row.pick.disabled)row.pick.checked=false;
 else if(autoCheck)row.pick.checked=true;
 row.note.textContent=textTranslateUi(row.error||row.label);
 row.input.setAttribute('aria-invalid',String(!!row.error));
 return old!==row.error;
}
function textTranslateClose(){
 const live=textTranslateLive;
 if(live){live.controller?.abort();textTranslateLive=null;}
 const dialog=$('text-translate-dialog');
 if(dialog?.open)dialog.close();
 $('text-translate-rows')?.replaceChildren(); // Do not retain drawing strings after dismissing.
 if($('text-translate-status'))$('text-translate-status').textContent='';
 if($('text-translate-error'))$('text-translate-error').textContent='';
}
function startTextTranslate(entities,owner){
 const eligible=entities.filter(e=>e.type==='TEXT');
 if(!eligible.length)throw Error('번역할 TEXT 또는 MTEXT를 선택하세요.');
 if(eligible.length>40)throw Error('한 번에 문자 40개까지 선택하세요. 원본은 변경하지 않았습니다.');
 const host=$('text-translate-rows'),dialog=$('text-translate-dialog');
 const state={owner,model,meta,rows:[],busy:false,controller:null,status:null,alert:''};
 textTranslateLive=state;
 host.replaceChildren();
 $('text-translate-error').textContent='';
 $('text-translate-language').value=eligible.some(e=>textTranslateKana.test(e.text))?'ja':'en';
 $('text-translate-device').disabled=!textTranslateCanRun();
 $('text-translate-apply').disabled=false;
 const canRun=textTranslateCanRun(),skipped=entities.length-eligible.length;
 textTranslateStatus(state,eligible.length+'개 문자 · '+skipped+'개 다른 객체 제외. '+
  (canRun?'기본 용어 제안과 직접 입력은 기기 번역 없이도 사용할 수 있습니다.':'이 브라우저에서는 기기 번역을 사용할 수 없습니다. 기본 용어 제안과 직접 입력은 가능합니다.'),
  eligible.length+(eligible.length===1?' text object':' text objects')+' · '+skipped+' other '+(skipped===1?'object':'objects')+' excluded. '+
  (canRun?'Glossary suggestions and manual entry work without on-device translation.':'This browser does not support on-device translation. Glossary suggestions and manual entry are still available.'));
 eligible.forEach((entity,i)=>{
  const box=textTranslateElement('div'),pick=textTranslateElement('input'),source=textTranslateElement('pre',entity.text);
  box.className='text-translate-row';pick.type='checkbox';
  const note=textTranslateElement('small'),label=textTranslateElement('label'),labelText=document.createTextNode('');
  const input=textTranslateElement('textarea');input.rows=Math.min(4,Math.max(2,entity.text.split('\n').length));input.maxLength=4000;
  label.append(labelText,input);
  const blocked=textTranslateBlocked(entity),row={entity,pick,input,note,blocked,number:i+1,labelText,manual:false,label:'',error:''};
  state.rows.push(row);
  box.append(pick,source,label,note);host.append(box);
  if(blocked){pick.disabled=input.disabled=true;return;}
  const hint=textTranslateGlossaryHint(entity.text);
  row.label=hint.changes?(hint.uncovered?'일부 용어 제안 · 남은 원문은 직접 확인':'기본 CAD 용어 제안'):'용어 사전에 없음 · 기기 번역이나 직접 입력';
  if(hint.changes)input.value=hint.text;
  textTranslateReview(row,{autoCheck:hint.changes>0&&!hint.uncovered});
  input.oninput=()=>{row.manual=true;row.label='직접 수정 · 적용 전에 대조하세요.';textTranslateReview(row,{autoCheck:true});};
 });
 renderTextTranslateLanguage();
 dialog.showModal();
 $('text-translate-language').focus();
}
async function textTranslateUsingDevice(){err('서버 없는 개인 모드는 기본 용어 제안과 직접 입력만 지원합니다.');}
function setupTextTranslate(){
 window.addEventListener('lispcraft-display-language-change',renderTextTranslateLanguage);
 renderTextTranslateLanguage();
 $('text-translate-device').onclick=()=>void textTranslateUsingDevice();
 $('text-translate-cancel').onclick=cancel;
 $('text-translate-dialog').oncancel=e=>{e.preventDefault();cancel();};
 $('text-translate-apply').onclick=()=>{
  const state=textTranslateLive,alert=$('text-translate-error');
  try{
   if(!state||state.busy)return;
   if(session!==state.owner||model!==state.model||meta!==state.meta)throw Error('도면이 바뀌었습니다. 취소한 뒤 다시 실행하세요.');
   const replace=state.rows.filter(r=>!r.blocked&&r.pick.checked).map(r=>{
    if(textTranslateBlocked(r.entity))throw Error('편집할 수 없는 문자가 있어 변경하지 않았습니다.');
    return {...r.entity,text:textTranslateCheck(r.entity,r.input.value.replace(/\r\n?/g,'\n'))};
   });
   if(!replace.length)throw Error('적용할 문자를 체크하세요. 원본은 변경하지 않았습니다.');
   applyGeometry({replace},state.owner.transaction);
   endCommand('도면 문자 '+replace.length+'개를 번역했습니다. 실행 취소 1회로 복원할 수 있습니다.',true);
  }catch(error){if(state)state.alert=error.message;alert.textContent=textTranslateUi(error.message);}
 };
}
registerCommand('TEXTTRANSLATE',['TTL'],{start:'selection',preselect:true,stages:{
 selection:selectionInput('번역할 TEXT·MTEXT를 선택하고 Enter. 원문은 적용 전까지 유지됩니다.',(_,entities,owner)=>{
  // selectionInput does not capture the owner; use the active command session.
  startTextTranslate(entities,owner??session);
  return 'preview';
 }),
 preview:{kind:'text',allowSpaces:true,prompt:'번역 제안을 확인하고 대화상자에서 적용하거나 취소하세요.',accept:()=>undefined}
}});


function quickCalc(expression){
 if(expression.length>180)throw Error('계산식이 너무 깁니다.');
 const input=expression.replace(/\s/g,''),tokens=input.match(/(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?|[()+*/^-]/gi)??[];
 if(!input||tokens.join('')!==input)throw Error('숫자와 사칙연산, 거듭제곱, 괄호를 입력하세요.');
 let i=0;
 function atom(){
  if(tokens[i]==='('){
   i++;const value=sum();
   if(tokens[i++]!==')')throw Error('닫는 괄호를 입력하세요.');
   return value;
  }
  if(!/^[\d.]/.test(tokens[i]??''))throw Error('숫자가 필요합니다.');
  return Number(tokens[i++]);
 }
 function power(){
  const value=atom();
  if(tokens[i]!=='^')return value;
  i++;
  return value**signed();
 }
 function signed(){
  if(tokens[i]==='-'||tokens[i]==='+'){const sign=tokens[i++];return sign==='-'?-signed():signed();}
  return power();
 }
 function product(){
  let value=signed();
  while(tokens[i]==='*'||tokens[i]==='/'){
   const op=tokens[i++],next=signed();value=op==='*'?value*next:value/next;
  }
  return value;
 }
 function sum(){
  let value=product();
  while(tokens[i]==='+'||tokens[i]==='-'){
   const op=tokens[i++],next=product();value=op==='+'?value+next:value-next;
  }
  return value;
 }
 const result=sum();
 if(i!==tokens.length||!Number.isFinite(result))throw Error('유효한 계산 결과를 얻을 수 없습니다.');
 return result;
}
registerCommand('QUICKCALC',['QC'],{start:'formula',stages:{
 formula:listText('계산식을 입력하세요.',(_,text)=>done('계산 결과 '+quickCalc(text)),true)
}});


function ellipseEntity(d,p){
 const axis=vv(d.center,d.major),length=norm2(axis),u=unit(axis);
 const minor=typeof p==='number'?p:Math.abs(cross2(u,vv(d.center,p)));
 positive(minor,'단반경');
 if(minor>length)throw Error('단반경은 장반경보다 길 수 없습니다.');
 return {type:'ELLIPSE',a:d.center,b:d.major,ratio:minor/length,layer:'0'};
}
registerCommand('ELLIPSE',['EL'],{start:'first',stages:{
 first:pointInput('장축의 첫 끝점이나 [C 중심].',captureFirst('end'),{
  options:[{keys:['C','CENTER'],run:()=> 'center'}]
 }),
 end:pointInput('장축의 반대쪽 끝점.',(d,p)=>{
  const v=vv(d.first,p);unit(v);
  d.center=off(d.first,v,.5);d.major=p;return 'minor';
 },{base:fromFirst,preview:(d,p)=>[[d.first,p]]}),
 center:pointInput('타원 중심.',captureFirst('axis')),
 axis:pointInput('장축의 끝점.',(d,p)=>{unit(vv(d.first,p));d.center=d.first;d.major=p;return 'minor';},{
  base:fromFirst,preview:(d,p)=>[[d.first,p]]
 }),
 minor:pointInput('단반경 길이 또는 방향점.',(d,p)=>doneAdd(ellipseEntity(d,p)),{
  distance:true,base:d=>d.center,preview:(d,p)=>[curve(ellipseEntity(d,p))]
 })
}});

function closedLineLoops(){
 const lines=model.filter(e=>e.type==='LINE');
 const key=p=>p.join(',');
 const connections=new Map();
 for(const e of lines)for(const p of [e.a,e.b]){
  const k=key(p),atPoint=connections.get(k)??[];
  atPoint.push(e);connections.set(k,atPoint);
 }
 const seen=new Set(),loops=[];
 for(const e of lines){
  if(seen.has(e.id))continue;
  const stack=[e],component=[];
  let closed=true;
  while(stack.length){
   const next=stack.pop();
   if(seen.has(next.id))continue;
   seen.add(next.id);component.push(G(next.a,next.b));
   for(const p of [next.a,next.b]){
    const adjacent=connections.get(key(p));
    if(adjacent.length!==2)closed=false;
    stack.push(...adjacent.filter(line=>!seen.has(line.id)));
   }
  }
  if(closed&&component.length>=3){
   const polygon=joinPath(component);
   if(polygon.closed)loops.push(polygon);
  }
 }
 return loops;
}
function areaAtPoint(e,p){
 const edges=polySegments(e);
 let contains=false,area=0;
 for(const {a,b} of edges){
  if(norm2(vv(p,onCurve(p,{type:'LINE',a,b})))<1e-8)return Infinity;
  if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<a[0]+(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1]))contains=!contains;
  area+=cross2(vv(p,a),vv(p,b));
 }
 return contains?Math.abs(area)/2:Infinity;
}
registerCommand('BOUNDARY',['BO','-BO','BP','-BOUNDARY','BPOLY'],{start:'point',stages:{
 point:pointInput('닫힌 직선 경계 내부를 클릭하세요.',(_,p)=>{
  const polygons=[...model.filter(e=>e.type==='LWPOLYLINE'&&e.closed&&!curvedPoly(e)),...closedLineLoops()];
  let found,smallest=Infinity;
  for(const polygon of polygons){
   const area=areaAtPoint(polygon,p);
   if(area<smallest&&area>1e-9){found=polygon;smallest=area;}
  }
  if(!found)throw Error('닫힌 직선 폴리라인이나 분기 없는 선 루프 내부를 지정하세요.');
  return doneAdd(polygonEntity(found.vertices),'닫힌 경계 폴리라인을 만들었습니다.');
 })
}});

registerCommand('DRAWORDER',['DW'],{start:'selection',preselect:true,stages:{
 selection:selectionInput('표시 순서를 바꿀 객체를 선택하고 Enter.',captureSources('order')),
 order:listText('[F 앞으로 / B 뒤로].',(d,s)=>{
  if(meta)throw Error('불러온 DXF의 원본 레코드 순서는 보존됩니다. 새 도면에서 사용하세요.');
  if(!/^[FB]$/i.test(s))throw Error('F 또는 B를 입력하세요.');
  const ids=new Set(d.sources.map(e=>e.id));
  const rest=model.filter(e=>!ids.has(e.id));
  const source=model.filter(e=>ids.has(e.id));
  beginChange();model=/^F$/i.test(s)?[...rest,...source]:[...source,...rest];
  return done('표시 순서를 바꿨습니다.');
 })
}});

registerCommand('LTSCALE',['LTS'],{start:'factor',stages:{
 factor:scalarInput(()=> '도면 전체의 선 종류 축척 <'+numText(lineTypeScale)+'>.',(_,n)=>{
  positive(n,'축척');
  if(meta&&!meta.head.some(([code,value])=>code===2&&value.trim()==='HEADER'))throw Error('이 DXF에는 선종류 축척을 저장할 헤더가 없습니다.');
  beginChange();lineTypeScale=n;
  return done('선 종류 축척 '+numText(n)+'을 적용했습니다.');
 })
}});
const cadWeights=new Set([0,5,9,13,15,18,20,25,30,35,40,50,53,60,70,80,90,100,106,120,140,158,200,211]);
registerCommand('LWEIGHT',['LW','LINEWEIGHT'],{start:'value',stages:{
 value:listText('선가중치(mm) 또는 BYLAYER를 입력하세요. 예: 0.25, 0.50, 1.00.',(_,s)=>{
  const byLayer=s.toUpperCase()==='BYLAYER',weight=Number(s)*100,rounded=Math.round(weight);
  if(!byLayer&&(!isCommandNumber(s)||Math.abs(weight-rounded)>1e-8||!cadWeights.has(rounded)))
   throw Error('표준 DXF 선가중치를 입력하세요.');
  if(meta&&meta.version<1015)throw Error('DXF 선가중치는 R2000 이상에서 지원합니다.');
  const apply=e=>({...e,lineWeight:byLayer?undefined:rounded});
  if(selected.size)applyGeometry({replace:model.filter(e=>selected.has(e.id)).map(apply)});
  else currentStyle=apply(currentStyle);
  return done('선가중치를 적용했습니다.');
 })
}});

registerCommand('UNITS',['UN','-UN','-UNITS'],{start:'precision',stages:{
 precision:scalarInput(()=> '도면 단위 mm · 좌표 표시 소수 자릿수 (0~6) <'+coordPrecision+'>.',(_,n)=>{
  if(!Number.isInteger(n)||n<0||n>6)throw Error('0~6 사이 정수를 입력하세요.');
  coordPrecision=n;return done('좌표 표시 소수 자릿수 '+n+'을 적용했습니다.');
 })
}});
registerCommand('DDGRIPS',['GR'],{start:'value',stages:{
 value:listText('그립 표시 [ON/OFF].',(_,s)=>{
  if(!/^(ON|OFF)$/i.test(s))throw Error('ON 또는 OFF를 입력하세요.');
  showGrips=s.toUpperCase()==='ON';
  return done('그립 표시 '+s.toUpperCase()+' 상태입니다.',true);
 })
}});

registerCommand('TEXTALIGN',['TA'],{start:'selection',preselect:true,stages:{
 selection:selectionInput('정렬할 문자 객체를 선택하고 Enter.',(d,es)=>{
  d.sources=es.filter(e=>e.type==='TEXT');
  if(!d.sources.length)throw Error('편집 가능한 문자 객체를 선택하세요.');
  return 'first';
 }),
 first:pointInput('정렬 기준선의 첫 점.',captureFirst('end')),
 end:pointInput('정렬 기준선의 끝점.',(d,p)=>{
  const u=unit(vv(d.first,p));
  return replaceGeometry(d.sources.map(e=>({...e,a:off(d.first,u,dot2(vv(d.first,e.a),u))})));
 },{base:fromFirst,preview:(d,p)=>[[d.first,p]]})
}});
registerCommand('TEXTTOFRONT',['TTF'],{start:'kind',stages:{
 kind:listText('앞으로 가져올 문자 객체 [T 문자].',(_,s)=>{
  if(!/^(T|TEXT)$/i.test(s))throw Error('T를 입력하세요. 원본 연관 치수 표시 순서는 유지됩니다.');
  const texts=model.filter(e=>e.type==='TEXT'&&!meta?.originalIDs.has(e.id));
  if(!texts.length)throw Error('표시 순서를 바꿀 수 있는 문자 객체가 없습니다.');
  const textIDs=new Set(texts.map(e=>e.id));
  beginChange();model=[...model.filter(e=>!textIDs.has(e.id)),...texts];
  return done('문자 객체를 앞으로 가져왔습니다.');
 })
}});
registerCommand('QLEADER',['QL'],{start:'tip',stages:{
 tip:pointInput('지시선 화살표 위치.',captureFirst('label')),
 label:pointInput('지시선 끝점.',(d,p)=>{
  d.label=p;unit(vv(d.first,p));return 'caption';
 },{base:fromFirst,preview:(d,p)=>[[d.first,p]]}),
 caption:listText('지시선 내용을 입력하세요.',(d,text)=>{
  const u=unit(vv(d.first,d.label)),length=Math.min(2.5,norm2(vv(d.first,d.label))*.25);
  const arms=[[-u[1],u[0]],[u[1],-u[0]]].map(n=>G(d.first,off(off(d.first,u,length),n,length*.35)));
  return newGeometry([G(d.first,d.label),...arms,TXT(d.label,text)],'그래픽 지시선을 그렸습니다.');
 },true)
}});
const inputVariables={
 OSMODE:{get:()=>getOsMode(),set:n=>setOsMode(n)},
 PICKBOX:{get:()=>pickbox,set:n=>{
  if(!Number.isInteger(n)||n<0||n>50)throw Error('PICKBOX는 0~50 사이 정수입니다.');
  pickbox=n;settings();return done('PICKBOX = '+n);
 }},
 APERTURE:{get:()=>aperture,set:n=>{
  if(!Number.isInteger(n)||n<1||n>50)throw Error('APERTURE는 1~50 사이 정수입니다.');
  aperture=n;clearTracking();settings();return done('APERTURE = '+n);
 }}
};
for(const [name,variable] of Object.entries(inputVariables)){
 registerCommand(name,[],{start:'value',stages:{
  value:scalarInput(()=>name+' 새 값 <'+variable.get()+'>.',(_,n)=>variable.set(n))
 }});
}
registerCommand('SETVAR',['SET'],{start:'variable',stages:{
 variable:listText('변수 이름 [GRIDMODE / SNAPMODE / ORTHOMODE / LTSCALE / OSMODE / PICKBOX / APERTURE].',(d,s)=>{
  d.name=s.toUpperCase();
  if(!Object.hasOwn(inputVariables,d.name)&&!['GRIDMODE','SNAPMODE','ORTHOMODE','LTSCALE'].includes(d.name))
   throw Error('지원하는 변수 이름을 입력하세요.');
  return 'value';
 }),
 value:scalarInput(d=>d.name+' 값.',(d,n)=>{
  if(Object.hasOwn(inputVariables,d.name))return inputVariables[d.name].set(n);
  if(d.name==='LTSCALE')return commands.get('LTSCALE').stages.factor.accept(d,n);
  if(n!==0&&n!==1)throw Error('0 또는 1을 입력하세요.');
  if(d.name==='GRIDMODE')grid=Boolean(n);
  if(d.name==='SNAPMODE')gridSnap=Boolean(n);
  if(d.name==='ORTHOMODE')ortho=Boolean(n);
  settings();return done(d.name+' = '+n);
 })
}});

function polyMetrics(e){
 const vertexList=e.vertices;
 let twiceArea=0,perimeter=0;
 const segments=polySegments({...e,closed:true,bulges:e.closed?e.bulges:e.bulges?.map((q,i)=>i===vertexList.length-1?0:q)});
 segments.forEach((edge,i)=>{
  const a=vertexList[i],b=vertexList[(i+1)%vertexList.length];
  twiceArea+=cross2(vv(vertexList[0],a),vv(vertexList[0],b));
  if(edge.type==='LINE'){perimeter+=norm2(vv(a,b));return;}
  const sweep=4*Math.atan(e.bulges[i]);
  twiceArea+=edge.r**2*(sweep-Math.sin(sweep));
  perimeter+=edge.r*Math.abs(sweep);
 });
 return {area:Math.abs(twiceArea)/2,perimeter};
}
function curvedAreaReport(e){
 const {area,perimeter}=polyMetrics(e);
 return done('면적 '+numText(area)+' mm² · 둘레 '+numText(perimeter)+' mm');
}

function circleLoop(center,r){
 const [x,y]=center;
 return {...polygonEntity([point(x+r,y),point(x-r,y)]),bulges:[1,1]};
}
const hatchEntity=loops=>({type:'HATCH',loops,layer:'0'});
function hatchBoundary(e){
 if(e.type==='CIRCLE')return circleLoop(e.a,e.r);
 if(e.type==='LWPOLYLINE'&&e.closed)return {...polygonEntity(e.vertices),...(e.bulges?{bulges:e.bulges}:{})};
 throw Error('원 또는 닫힌 평면 폴리라인을 선택하세요.');
}
registerCommand('HATCH',['H','BH','BHATCH','-H','-HATCH'],{start:'seed',stages:{
 seed:pointInput('SOLID 해치 내부점을 찍거나 [O 객체].',(_,p)=>{
  const objects=model.filter(e=>e.type==='CIRCLE'||e.type==='LWPOLYLINE'&&e.closed);
  const loops=[...objects.map(hatchBoundary),...closedLineLoops()];
  let best=null,smallest=Infinity;
  for(const loop of loops){
   if(!insideFill(hatchEntity([loop]),p))continue;
   const area=polyMetrics(loop).area;
   if(area>1e-9&&area<smallest){best=loop;smallest=area;}
  }
  if(!best)throw Error('닫힌 경계 안쪽을 클릭하세요.');
  return doneAdd(hatchEntity([best]),'선택한 내부를 채웠습니다.');
 },{options:[{keys:['O','OBJECT'],run:()=> 'object'}]}),
 object:entityInput('원 또는 닫힌 평면 폴리라인을 선택하세요.',(_,{e})=>doneAdd(hatchEntity([hatchBoundary(e)]),'경계 내부를 채웠습니다.'))
}});

registerCommand('DONUT',['DO'],{start:'inside',stages:{
 inside:scalarInput('안쪽 지름(mm) · 꽉 채우려면 0.',(d,n)=>{
  if(n<0)throw Error('0 이상을 입력하세요.');
  d.inside=n;return 'outside';
 }),
 outside:scalarInput('바깥쪽 지름(mm).',(d,n)=>{
  if(n<=d.inside)throw Error('안쪽보다 큰 바깥 지름을 입력하세요.');
  d.outside=n;return 'center';
 }),
 center:pointInput('중심점을 찍으세요. Enter 또는 Esc로 종료.',(d,p,s)=>{
  const loops=[circleLoop(p,d.outside/2)];
  if(d.inside)loops.push(circleLoop(p,d.inside/2));
  applyGeometry({add:[{...hatchEntity(loops),...currentStyle}]},s.transaction);
 },{preview:(d,p)=>[polyOutline(circleLoop(p,d.outside/2)),...(d.inside?[polyOutline(circleLoop(p,d.inside/2))]:[])]})
}});

const solidEntity=vertices=>({type:'SOLID',vertices,layer:'0'});
registerCommand('SOLID',['SO'],{start:'first',stages:{
 first:pointInput('채움 면의 첫 꼭짓점을 찍으세요.',captureFirst('second')),
 second:pointInput('두 번째 꼭짓점.',(d,p)=>{d.second=p;return 'third';},{base:fromFirst}),
 third:pointInput('세 번째 꼭짓점.',(d,p)=>{
  validate(solidEntity([d.first,d.second,p]));
  d.third=p;return 'fourth';
 },{base:d=>d.second,preview:(d,p)=>[[d.first,d.second,p,d.first]]}),
 fourth:pointInput('바깥 둘레의 네 번째 꼭짓점 · Enter로 삼각형.',(d,p)=>
  doneAdd(solidEntity([d.first,d.second,d.third,...(p?[p]:[])]),'채움 면을 만들었습니다.'),
 {base:d=>d.third,empty:'accept',preview:(d,p)=>[[d.first,d.second,d.third,p,d.first]]})
}});

for(const kind of ['XLINE','RAY']){
 const ray=kind==='RAY';
 const prompt=ray?'반직선의 시작점.':'구성선이 지날 점 또는 [H 수평 / V 수직 / A 각도].';
 const aliases=ray?[]:['XL'];
 const line=(a,b)=>({type:kind,a,b,layer:'0'});
 const orientation=dir=>(d,p)=>doneAdd(line(p,off(p,dir)));
 registerCommand(kind,aliases,{start:'first',stages:{
  first:pointInput(prompt,captureFirst('direction'),{
   options:ray?[]:[{keys:['H','HOR'],run:()=> 'horizontal'},{keys:['V','VER'],run:()=> 'vertical'},{keys:['A','ANG'],run:()=> 'angle'}]
  }),
  direction:pointInput('두 번째 통과점을 찍으세요. Enter 또는 Esc로 종료.',(d,p,s)=>{
   applyGeometry({add:[{...line(d.first,p),...currentStyle}]},s.transaction);
  },{base:fromFirst,ortho:true,preview:(d,p)=>samePoint(d.first,p)?[]:[constructionStroke(line(d.first,p))]}),
  horizontal:pointInput('수평 구성선의 통과점.',orientation([1,0])),
  vertical:pointInput('수직 구성선의 통과점.',orientation([0,1])),
  angle:scalarInput('구성선 각도(도).',(d,n)=>{d.angle=n*Math.PI/180;return 'pass';}),
  pass:pointInput('구성선의 통과점.',(d,p)=>orientation([Math.cos(d.angle),Math.sin(d.angle)])(d,p))
 }});
}


function selectedPrintPreview(entities){
 const drawable=e=>{const l=documentStyles?.layers?.[e.layer]??meta?.layers?.[e.layer.toUpperCase()];return l?.layerPlot!==false&&l?.layerOn!==false&&!(l?.layerFlags&1);};
 const entire=entities.flatMap(e=>!drawable(e)?[]:e.type==='INSERT'?archivedInsertParts(e).filter(drawable):e.type==='DIMENSION'?dimensionParts(e,documentStyles):[e]);
 if(!entire.length)throw Error('33: 선택한 객체에 출력 가능한 레이어가 없습니다.');
 if(entire.some(constructionLine))throw Error('33: 무한선이 포함돼 있습니다. 유한 객체만 선택하세요.');
 const paths=entire.map(e=>({e,lines:fillShape(e)?fillOutlines(e):e.type==='TEXT'?[dxtReviewTextPoints(e)]:[curve(e)]}));
 let lo=[Infinity,Infinity],hi=[-Infinity,-Infinity],vertices=0;
 for(const x of paths)for(const points of x.lines)for(const p of points){
  if(++vertices>150000||!p.slice(0,2).every(Number.isFinite))throw Error('33: 인쇄 영역 한도를 넘었습니다. 객체를 나누어 선택하세요.');
  lo=lo.map((v,i)=>Math.min(v,p[i]));hi=hi.map((v,i)=>Math.max(v,p[i]));
 }
 if(!vertices)throw Error('33: 인쇄 영역을 계산하지 못했습니다.');
 const dx=hi[0]-lo[0],dy=hi[1]-lo[1],pad=Math.max(dx,dy,10)*.06;
 const vb=[lo[0]-pad,-hi[1]-pad,dx+2*pad,dy+2*pad];
 const element=(tag,p={})=>{
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(p))el.setAttribute(k,String(v));
  return el;
 };
 const svg=element('svg',{viewBox:vb.join(' '),role:'img','aria-label':'선택 객체 인쇄 미리보기'});
 for(const {e,lines} of paths){
  if(e.type==='TEXT'){
   const [x,y]=e.a,align=e.mtext?['start','middle','end'][(e.mtextAttachment??1)-1<0?0:((e.mtextAttachment??1)-1)%3]:['start','middle','end'][e.hJust??0];
   const glyph=element('text',{x:0,y:0,'font-size':e.h,fill:'#111','font-family':'sans-serif','text-anchor':align??'start',transform:'translate('+x+' '+(-y)+') rotate('+(-e.angle*180/Math.PI)+')'});
   for(const [i,line] of displayCadSymbols(e.text).split('\n').entries()){
    const row=element('tspan',{x:0,dy:i?e.h*1.3:0});row.textContent=line;glyph.append(row);
   }
   svg.append(glyph);
  }else if(e.type==='POINT'){
   svg.append(element('circle',{cx:e.a[0],cy:-e.a[1],r:Math.max(dx,dy,1)/650,fill:'#111'}));
  }else{
   const shape=fillShape(e),d=lines.filter(ps=>ps.length>1).map(ps=>ps.map(([x,y],i)=>(i?'L':'M')+x+' '+(-y)).join(' ')+(shape?' Z':'')).join(' ');
   svg.append(element('path',{d,fill:shape?'#111':'none','fill-rule':'evenodd',stroke:'#111','stroke-width':.85,'vector-effect':'non-scaling-stroke'}));
  }
 }
 const dialog=$('lc-plot-dialog'),sheet=$('lc-plot-sheet'),caption=$('lc-plot-result');
 sheet.replaceChildren(svg);
 caption.textContent='선택한 객체의 흑백 출력입니다. 출력 제외 레이어는 빠집니다. Windows CTB·프린터 설정, SHX 글꼴, 자동 절곡 라벨은 적용되지 않습니다.';
 $('lc-plot-close').onclick=()=>dialog.close();
 $('lc-plot-confirm').onclick=()=>{
  document.body.classList.add('lc-plotting');
  try{window.print();}finally{document.body.classList.remove('lc-plotting');}
 };
 dialog.showModal();
}
registerCommand('LC_PRINT_SELECTION',[],{
 internal:true,start:'selection',preselect:true,stages:{selection:selectionInput('인쇄할 객체를 선택한 뒤 Enter.',(_,entities)=>{
  selectedPrintPreview(entities);return done('33: 선택 객체 인쇄 미리보기.');
 })}
});

"use strict";
let propsKey='',propsDimStyles=null;
// Keep the CAD selection and all existing editing targets independent of these read-only aggregates.
const propertyEntityTypes=Object.freeze({
 LINE:['선','Line'],ARC:['호','Arc'],CIRCLE:['원','Circle'],LWPOLYLINE:['2D 폴리라인','2D polyline'],
 ELLIPSE:['타원','Ellipse'],TEXT:['한 줄 문자','Text'],MTEXT:['여러 줄 문자','Multiline text'],
 ATTRIB:['블록 속성','Block attribute'],ATTDEF:['속성 정의','Attribute definition'],
 DIMENSION:['치수','Dimension'],POINT:['점','Point'],XLINE:['구성선','Construction line'],
 RAY:['반직선','Ray'],SOLID:['채움 면','Solid'],HATCH:['솔리드 해치','Solid hatch'],INSERT:['블록','Block']
});
let propTotalsType='';
const propertyEntityType=e=>e.type==='TEXT'?(e.blockAttributeTag?'ATTRIB':
 e.sourceTextType==='ATTDEF'?'ATTDEF':(e.mtext||e.sourceTextType==='MTEXT')?'MTEXT':'TEXT'):e.type;
const propertyTypeName=key=>Object.hasOwn(propertyEntityTypes,key)?lcPair(...propertyEntityTypes[key]):key;
const propertyCount=n=>lcPair(n+'개',String(n));
const propertyLengthUnit=()=>meta?.workingUnit===1?'in':'mm';
const propertyTotalMetrics=Object.freeze({
 LINE:[['line-length','선 길이 합계','Total line length',1]],
 ARC:[['arc-length','호 길이 합계','Total arc length',1]],
 CIRCLE:[['circle-length','원 둘레 합계','Total circumference',1],
  ['circle-area','원 면적 합계','Sum of circle areas',2]],
 LWPOLYLINE:[['polyline-length','폴리라인 길이 합계','Total polyline length',1]]
});
function propertyPolylineLength(e){
 let sum=0;
 for(let i=0;i<e.vertices.length-(e.closed?0:1);i++){
  const chord=norm2(vv(e.vertices[i],e.vertices[(i+1)%e.vertices.length]));
  const b=Math.abs(e.bulges?.[i]??0);
  // Chord times (1+b^2) atan(b)/b; evaluates the swept arc directly, not screen pixels.
  sum+=chord*(b>0?(1+b*b)*(Math.atan(b)/b):1);
 }
 return sum;
}
function propertyMetrics(e){
 switch(e.type){
  case 'LINE':return [norm2(vv(e.a,e.b))];
  case 'ARC':return [e.r*ang(e.end-e.start)];
  case 'CIRCLE':return [tau*e.r,Math.PI*e.r**2];
  case 'LWPOLYLINE':return [propertyPolylineLength(e)];
  default:return [];
 }
}
function propertySelectionGroups(es){
 const groups=new Map();
 for(const e of es){
  const key=propertyEntityType(e);
  if(!groups.has(key))groups.set(key,{count:0,values:propertyMetrics(e)});
  else propertyMetrics(e).forEach((value,i)=>{groups.get(key).values[i]+=value;});
  groups.get(key).count++;
 }
 // A fixed order makes the menu and totals easier to find regardless of drawing order.
 return new Map([...groups].sort(([a],[b])=>{
  const order=key=>{const i=Object.keys(propertyEntityTypes).indexOf(key);return i<0?1000:i;};
  return order(a)-order(b)||a.localeCompare(b);
 }));
}
function renderPropertyTotals(es,body){
 const groups=propertySelectionGroups(es),mixed=groups.size>1;
 if(!mixed||!groups.has(propTotalsType))propTotalsType='';
 const labeled=(tag,label)=>{const el=document.createElement(tag);el.textContent=label;return el;};
 const typeRow=document.createElement(mixed?'label':'div');typeRow.className='prop-row';
 const typeLabel=mixed?lcPair('집계할 유형','Totals by type'):lcUi('객체 유형');
 typeRow.append(labeled('span',typeLabel));
 let dropdown;
 if(mixed){
  dropdown=document.createElement('select');
  dropdown.id='prop-total-type';dropdown.setAttribute('aria-label',typeLabel);
  dropdown.setAttribute('aria-describedby','prop-total-scope');
  dropdown.append(new Option(lcPair('전체','All')+' ('+propertyCount(es.length)+')',''));
  for(const [key,group] of groups)dropdown.append(new Option(propertyTypeName(key)+' ('+propertyCount(group.count)+')',key));
  dropdown.value=propTotalsType;
  typeRow.append(dropdown);
 }else typeRow.append(labeled('output',propertyTypeName(groups.keys().next().value)));
 body.append(typeRow);
 const out=document.createElement('div');out.id='prop-total-values';out.setAttribute('aria-live','polite');body.append(out);
 const summary=(label,value,key)=>{const line=document.createElement('div');line.className='prop-row lc-total-row';
  const data=labeled('output',value);data.dataset.metric=key;line.append(labeled('span',label),data);out.append(line);};
 const draw=()=>{
  out.replaceChildren();
  let shown=0;
  for(const [key,{values}] of groups){
   if(propTotalsType&&key!==propTotalsType)continue;
   for(const [i,[metric,ko,en,degree]] of (propertyTotalMetrics[key]??[]).entries()){
    const value=values[i];if(!Number.isFinite(value))continue;
    const unit=propertyLengthUnit()+(degree===2?'²':'');
    summary(lcPair(ko,en),numText(value)+' '+unit,metric);shown++;
   }
  }
  if(!shown)out.append(labeled('small',lcPair('이 유형은 개수만 표시합니다.','Only a count is available for this selection.')));
 };
 if(mixed){
  const note=labeled('small',lcPair('집계만 바뀌고 도면 선택은 유지됩니다.','Totals only. Drawing selection stays unchanged.'));
  note.id='prop-total-scope';body.append(note);
  dropdown.addEventListener('change',()=>{propTotalsType=groups.has(dropdown.value)?dropdown.value:'';draw();});
 }
 draw();
}


function nextID(){
 return 1+Math.max(0,...model.map(e=>e.id),...(meta?.originalIDs??[]));
}
function applyGeometry({replace=[],add=[],remove=[],styles=documentStyles},transaction){
 if(styles)add=add.map(e=>bindDimensionStyle(e,styles));
 if(documentStyles?.activeText&&documentStyles.activeText!=='Standard')add=add.map(e=>e.type==='TEXT'&&!e.textStyle?{...e,textStyle:documentStyles.activeText}:e);
 const removed=new Set(remove),changed=new Map(replace.map(e=>[e.id,e]));
 if(add.some(e=>e.blockAttributeTag)||model.some(e=>e.blockAttributeTag&&removed.has(e.id)))
  throw Error('블록 속성은 복사·삭제할 수 없습니다. 문자 값만 변경하세요.');
 if(model.some(e=>e.preservedText&&changed.has(e.id)&&!nativeTextChange(e,changed.get(e.id))))
  throw Error('원본 문자는 내용·위치를 편집할 수 있습니다. 서식과 다른 특성은 원본에서 유지됩니다.');
 if(add.some(e=>e.preservedText&&(!meta?.originalIDs.has(e.nativeTextSource)||meta.protectedIDs.has(e.nativeTextSource))))
  throw Error('다른 객체가 참조하는 원본 문자는 복제할 수 없습니다.');
 if(add.some(e=>e.unhandledXdata?.length))throw Error('지원하지 않는 XData가 있는 객체를 복제할 수 없습니다.');
 if(!changed.size&&!add.length&&!removed.size)return;
 if(model.length+add.length-removed.size>importedEntityMax)throw Error('브라우저 편집 객체 30,000개 한도를 넘습니다.');
 for(const e of [...replace,...add]){
  validate(e);
  if(e.type==='INSERT'){
   const prior=model.find(x=>x.id===e.id);
   if(prior?.type==='INSERT'&&changed.has(e.id)&&JSON.stringify(e)!==JSON.stringify(prior))
    throw Error('보관 블록은 현재 편집할 수 없습니다. 원본 블록은 변경하지 않았습니다.');
   for(const p of e.blockParts)if(p.layer!=='0'&&!Object.hasOwn(meta?.layerNames??{},p.layer.toUpperCase())&&
    !Object.hasOwn(styles?.layers??{},p.layer)&&!model.some(x=>x.layer===p.layer))throw Error('블록 내부 레이어를 찾을 수 없습니다.');
  }
  if(typeof e.layer!=='string'||!e.layer||/[\x00-\x1f<>/\\":;?*|=]/.test(e.layer))throw Error('유효한 레이어 이름을 입력하세요.');
  if(meta&&!Object.hasOwn(meta.layerNames,e.layer.toUpperCase())&&e.layer!=='0'&&
     !Object.keys(styles?.layers??{}).some(name=>name.toUpperCase()===e.layer.toUpperCase())&&
     (!changed.has(e.id)||model.find(o=>o.id===e.id)?.layer!==e.layer))throw Error('불러온 DXF에서는 기존 레이어만 사용할 수 있습니다.');
 }
 if(meta){
  if([...removed,...changed.keys()].some(id=>meta.protectedIDs.has(id)))throw Error('치수·그룹 등에서 참조 중인 원본 객체는 변경할 수 없습니다.');
  if(meta.opaque.includes('연관 치수')&&[...removed,...changed.keys()].some(id=>meta.originalIDs.has(id)))
   throw Error('연관 치수가 있는 DXF의 기존 객체 편집은 지원하지 않습니다.');
  if(meta.version<1018&&[...replace,...add].some(e=>e.rgb!=null&&
     (!changed.has(e.id)||model.find(o=>o.id===e.id)?.rgb!==e.rgb)))throw Error('RGB는 DXF R2004 이상에서 지원합니다.');
  if(add.length&&(meta.version<1015||!meta.owner))throw Error('새 객체를 추가하려면 DXF R2000 이상 사본이 필요합니다.');
 }
 if(replace.some(e=>model.find(x=>x.id===e.id)?.type!==e.type))throw Error('객체 유형 변경은 지원하지 않습니다.');
 let id=nextID();
 const updated=[...model.filter(e=>!removed.has(e.id)).map(e=>changed.get(e.id)??e),...add.map(e=>({...e,id:id++}))];
 let change;
 if(!transaction?.changed){
  change=beginChange();
  if(transaction)transaction.changed=true;
 }
 model=updated;
 if(session)session.committed=true;
 for(const id of removed)selected.delete(id);
 return change;
}
function setProps(open){
 propertiesOpen=open;$('properties').hidden=!open;$('prop-toggle').setAttribute('aria-pressed',open);
 persistProfile();propsKey='';render();if(!open)cmd.focus({preventScroll:true});
}
function propertyPanel(){
 const panel=$('properties'),body=$('prop-body');if(panel.hidden)return;
 const es=model.filter(e=>selected.has(e.id)),key=JSON.stringify(es),dimStyles=es.some(e=>e.type==='DIMENSION')?documentStyles:null;
 if(key===propsKey&&dimStyles===propsDimStyles)return;propsKey=key;propsDimStyles=dimStyles;
 body.replaceChildren();
 const line=(label,value,fn,options)=>{
  const r=document.createElement('label');r.className='prop-row';
  const t=document.createElement('span');t.textContent=lcUi(label);r.append(t);
  if(fn){
   const i=document.createElement(options?'select':'input');
   if(options){for(const [k,v] of options){const o=document.createElement('option');o.value=k;o.textContent=v;i.append(o);}}
   i.value=value;i.setAttribute('aria-label',lcUi(label));
   i.onchange=()=>{try{
    if(job||session)throw Error('명령을 종료한 뒤 속성을 편집하세요.');
    fn(i.value);err('');propsKey='';render();
   }catch(e){err(e.message);i.value=value;}};
   i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();i.blur();}};
   r.append(i);
  }else{const v=document.createElement('output');v.textContent=value;r.append(v);}
  body.append(r);
 };
 if(!es.length){propTotalsType='';line('선택',lcUi('객체 없음'));line('도면 단위',meta?.viewUnit??propertyLengthUnit());return;}
 line('선택',propertyCount(es.length));
 if(es.length>1)renderPropertyTotals(es,body);
 else{propTotalsType='';line('객체 유형',propertyTypeName(propertyEntityType(es[0])));}
 if(es.some(e=>e.preservedText)){
  line('편집',lcUi(es.some(e=>meta?.protectedIDs.has(e.id))?'다른 객체에서 참조하는 문자':'문자를 두 번 클릭하여 편집'));
  if(es.length===1){if(es[0].blockAttributeTag)line('블록 속성 태그',es[0].blockAttributeTag);line('유형',es[0].sourceTextType);line('레이어',es[0].layer);line('내용',es[0].text);}
  return;
 }
 const layerValue=es.every(x=>x.layer===es[0].layer)?es[0].layer:'';
 const options=meta?[...new Set(['0',...Object.values(meta.layerNames).map(l=>l.name),...es.map(e=>e.layer)])].map(n=>[n,n]):null;
 if(options&&!layerValue)options.unshift(['',lcUi('여러 레이어')]);
 line('레이어',layerValue,v=>{if(v.trim())applyGeometry({replace:es.map(e=>({...e,layer:v.trim()}))});},options);
 const uniform=f=>es.every(e=>f(e)===f(es[0]))?f(es[0]):'';
 line('선 색',uniform(styleColorValue),v=>applyStyleToSelection(withColor,v),colorOptions(uniform(styleColorValue)));
 line('선 종류',uniform(styleType),v=>applyStyleToSelection(withLineType,v),typeOptions(uniform(styleType)));
 if(es.length===1)line('RGB 색 (#RRGGBB)',es[0].rgb==null?'':styleColorValue(es[0]),v=>{if(!/^#[0-9a-f]{6}$/i.test(v.trim()))throw Error('#RRGGBB 형식으로 입력하세요.');applyStyleToSelection(withColor,v.trim());});
 if(es.length!==1)return;
 const e=es[0];
 if(e.type==='LWPOLYLINE'){line('닫힘',lcUi(e.closed?'예':'아니요'));line('꼭짓점',String(e.vertices.length));return;}
 const set=diff=>applyGeometry({replace:[{...e,...diff}]});
 const scalar=(label,v,fn)=>line(label,numText(v),fn?s=>{if(!s.trim()||!Number.isFinite(Number(s)))throw Error('수치를 입력하세요.');fn(Number(s));}:null);
 const p=(label,k)=>line(label,pp(e[k]),x=>set({[k]:CADpoint(x)}));
 if(e.type==='DIMENSION'){
  line('치수 유형',e.kind);
  const name=e.dimStyle??'Standard',rows=dimStyles?.dim??[];
  if(rows.some(row=>row.name.toUpperCase()===name.toUpperCase()))
   line('치수 스타일',findDrawingStyle(rows,name).name,dimStyle=>set({dimStyle}),rows.map(row=>[row.name,row.name]));
  else line('치수 스타일',name);
  scalar('유효 문자 높이',dimensionParts(e,dimStyles).find(part=>part.type==='TEXT').h);
  line('표시 문자',e.textOverride??'<>',textOverride=>set({textOverride}));
  p('치수 위치 XY','p');
  return;
 }
 if(fillShape(e)){line('경계 수',String(e.loops?.length??1));return;}
 if(constructionLine(e)){p('기준점 XY','a');p('방향점 XY','b');return;}
 if(e.type==='POINT'){p('점 XY','a');return;}
 if(e.type==='ELLIPSE'){
  const major=norm2(vv(e.a,e.b));
  line('중심 XY',pp(e.a));scalar('장반경 (mm)',major);scalar('단반경 (mm)',major*e.ratio);return;
 }
 p(e.type==='LINE'?'시작점 XY':e.type==='TEXT'?'삽입점 XY':'중심 XY','a');
 if(e.type==='LINE'){p('끝점 XY','b');scalar('길이 (mm)',norm2(vv(e.a,e.b)));scalar('각도 (°)',theta(e.a,e.b)*180/Math.PI);}
 else if(e.type==='TEXT'){line('내용',e.text,x=>set({text:x}));scalar('문자 높이',e.h,n=>set({h:n}));}
 else{scalar('반지름 (mm)',e.r,n=>set({r:n}));scalar('지름 (mm)',e.r*2,n=>set({r:n/2}));
 if(e.type==='ARC'){scalar('시작각 (°)',e.start*180/Math.PI,n=>set({start:ang(n*Math.PI/180)}));scalar('끝각 (°)',e.end*180/Math.PI,n=>set({end:ang(n*Math.PI/180)}));}}
}

function colorOptions(current){
 const ready=[['256','ByLayer'],['0','ByBlock'],['1','빨강'],['2','노랑'],['3','초록'],['4','하늘'],['5','파랑'],['6','자홍'],['7','흰색 / 검정'],['8','회색'],['9','밝은 회색']];
 if(current!=null&&!ready.some(([k])=>k===current))ready.unshift([current,current||'여러 색']);
 return ready.map(([key,label])=>[key,lcUi(label)]);
}
function typeOptions(current){
 const ready=Object.entries(TYPE_LABEL).map(([key,label])=>[key,lcUi(label)]),known=new Set(ready.map(e=>e[0]));
 for(const n of [...Object.keys(meta?.ltPatterns??{}),...model.map(styleType)]){if(!known.has(n)){known.add(n);ready.push([n,n]);}}
 if(current!=null&&!known.has(current))ready.unshift([current,current||lcUi('여러 선 종류')]);
 return ready;
}
function applyStyleToSelection(set,v){
 if(!v)return;
 const es=model.filter(e=>selected.has(e.id));
 if(es.length){if(job||session)throw Error('명령을 종료한 뒤 속성을 바꾸세요.');applyGeometry({replace:es.map(e=>set(e,v))});}
 else currentStyle=set(currentStyle,v);
 propsKey='';render();
}
let quickKey='';
function syncQuickLayer(){
 const es=model.filter(e=>selected.has(e.id));
 const value=fn=>es.length?(es.every(e=>fn(e)===fn(es[0]))?fn(es[0]):''):fn(currentStyle);
 const names=[...new Set(['0',currentStyle.layer??'0',...Object.values(meta?.layerNames??{}).map(layer=>layer.name),...Object.keys(documentStyles?.layers??{}),...model.map(e=>e.layer)])];
 const layer=value(e=>e.layer??'0'),color=value(styleColorValue),type=value(styleType);
 const lists=[
  ['quick-layer',layer,names.map(n=>[n,n])],
  ['quick-color',color,colorOptions(color)],
  ['quick-type',type,typeOptions(type)]
 ];
 const key=JSON.stringify(lists);
 if(key===quickKey)return;
 quickKey=key;
 for(const [id,v,options] of lists){
  const select=$(id);
  select.replaceChildren();
  if(!v&&!options.some(([k])=>!k))options.unshift(['',lcUi('여러 값')]);
  for(const [k,label] of options){
   const option=document.createElement('option');option.value=k;option.textContent=label;select.append(option);
  }
  select.value=v;
 }
}
function setupQuickStyle(){
 const bind=(id,set)=>{$(id).onchange=()=>{
  try{
   if(job||session)throw Error('명령을 종료한 뒤 특성을 바꾸세요.');
   applyStyleToSelection(set,$(id).value);
   msg(selected.size?'선택 객체의 특성을 바꿨습니다.':'새 객체의 기본 특성을 바꿨습니다.');err('');
  }catch(error){quickKey='';syncQuickLayer();err(error.message);}
  cmd.focus({preventScroll:true});
 };};
 bind('quick-color',withColor);
 bind('quick-type',withLineType);
 bind('quick-layer',(e,v)=>({...e,layer:layerValue(v)}));
}
function deleteSelection(){
 if(job||session)throw Error('명령을 끝낸 뒤 Delete를 누르세요.');
 const ids=[...selected];if(!ids.length)return;
 applyGeometry({remove:ids});propsKey='';err('');msg(ids.length+'개 객체를 삭제했습니다. Ctrl+Z로 복구할 수 있어요.');refreshSnap();render();
}

"use strict";
function glyphContours(commands,tolerance=.008){
 const outlines=[];let contour=[],last=null,total=0;
 const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1e-8;
 const add=p=>{
  if(!p.every(Number.isFinite)||Math.max(...p.map(Math.abs))>1e8)throw Error('글꼴 좌표 범위를 벗어났습니다.');
  if(contour.length&&near(p,contour.at(-1)))return;
  if(++total>20000||contour.length>=4096)throw Error('문자 윤곽이 복잡합니다. 문자를 나누세요.');
  contour.push(p);
 };
 const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 const offset=(p,a,b)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;
  const t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)):0;
  return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t);
 };
 function flatten(a,b,c,d,depth=0){
  if(offset(b,a,d)<=tolerance&&(!c||offset(c,a,d)<=tolerance)){add(d);return;}
  if(depth>=17)throw Error('문자 곡선을 지정 공차로 처리할 수 없습니다.');
  const ab=mid(a,b);
  if(c){
   const bc=mid(b,c),cd=mid(c,d),m1=mid(ab,bc),m2=mid(bc,cd),m=mid(m1,m2);
   flatten(a,ab,m1,m,depth+1);flatten(m,m2,cd,d,depth+1);
  }else{
   const bd=mid(b,d),m=mid(ab,bd);flatten(a,ab,null,m,depth+1);flatten(m,bd,null,d,depth+1);
  }
 }
 for(const c of commands){
  if(c.type==='M'){if(contour.length)throw Error('닫히지 않은 글꼴 윤곽입니다.');last=[c.x,c.y];add(last);}
  else if(c.type==='L'){if(!last)throw Error('윤곽 시작점이 없습니다.');last=[c.x,c.y];add(last);}
  else if(c.type==='Q'||c.type==='C'){
   if(!last)throw Error('윤곽 시작점이 없습니다.');
   const hit=[c.x,c.y];flatten(last,[c.x1,c.y1],c.type==='C'?[c.x2,c.y2]:null,hit);last=hit;
  }else if(c.type==='Z'){
   if(contour.length>1&&near(contour[0],contour.at(-1)))contour.pop();
   if(contour.length>=3)outlines.push(contour);else if(contour.length)throw Error('너무 짧은 글꼴 윤곽입니다.');
   contour=[];last=null;
  }else throw Error('지원하지 않는 글꼴 곡선입니다.');
 }
 if(contour.length)throw Error('닫히지 않은 글꼴 윤곽입니다.');
 return outlines;
}
const localFontCode=()=>document.getElementById('lc-opentype-parser').textContent;
function outlineFontWorker(bytes,labels){
 const workerScript=localFontCode()+'\n'+glyphContours.toString()+`
 onmessage=({data:{bytes,labels}})=>{
  try{
   const font=opentype.parse(bytes);
   if(font.tables.fvar)throw Error('가변 글꼴은 아직 지원하지 않습니다.');
   const cap=font.tables.os2?.sCapHeight||font.charToGlyph('H').getBoundingBox().y2;
   if(!Number.isFinite(cap)||cap<=0||!Number.isFinite(font.unitsPerEm)||font.unitsPerEm<=0)throw Error('글꼴의 대문자 높이를 확인할 수 없습니다.');
   let count=0;
   const result=labels.map(({text,h})=>{
    if([...text].some(ch=>font.charToGlyphIndex(ch)<=0))throw Error('글꼴에 없는 문자가 포함되어 있습니다.');
    const result=glyphContours(font.getPath(text,0,0,h*font.unitsPerEm/cap,{kerning:true}).commands);
    if(!result.length)throw Error('변환할 문자 윤곽이 없습니다.');
    for(const contour of result)count+=contour.length;
    if(count>50000)throw Error('한 번에 변환할 윤곽 한도를 넘었습니다.');
    return result;
   });
   postMessage({result});
  }catch(e){postMessage({error:String(e.message).slice(0,260)});}
 };
 `;
 return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(new Blob([workerScript],{type:'text/javascript'}));let worker,timer;
  const finish=(fn,result)=>{clearTimeout(timer);worker?.terminate();URL.revokeObjectURL(url);fn(result);};
  try{
   worker=new Worker(url);
   timer=setTimeout(()=>finish(reject,Error('글꼴의 처리 시간을 넘었습니다.')),3500);
   worker.onmessage=e=>e.data.error?finish(reject,Error(e.data.error)):finish(resolve,e.data.result);
   worker.onerror=()=>finish(reject,Error('글꼴을 해석하지 못했습니다.'));
   worker.postMessage({bytes,labels},[bytes]);
  }catch(e){finish(reject,e);}
 });
}
function fontFileName(path){return String(path??'').split(/[\\/]/).at(-1).trim().toLowerCase();}
let fontOutlineRequest=0;
function fontOutlinePrompt(entities){
 const text=entities.filter(e=>e.type==='TEXT');
 if(!text.length||text.length!==entities.length||text.length>64)throw Error('일반 문자(TEXT)만 최대 64개 선택하세요.');
 const fonts=new Set();
 for(const e of text){
  const style=e.textStyle??documentStyles?.activeText??'Standard';
  const row=findDrawingStyle(documentStyles?.text??[],style);
  const original=meta?.lispSymbolTables?.STYLE?.find(s=>s.some(([k,v])=>k===2&&v.toUpperCase()===style.toUpperCase()));
  const field=k=>original?.find(([code])=>code===k)?.[1];
  const font=fontFileName(row?.font);
  if(e.preservedText||e.sourceTextType!=='TEXT'||e.hJust||e.vJust||e.text.length>200||/[\x00-\x1f]/.test(e.text)||
   row?.big||Number(field(41)??1)!==1||Number(field(50)??0)!==0||Number(field(71)??0)!==0||
   !/\.(ttf|otf)$/.test(font))throw Error('기본 정렬의 평면 TEXT와 실제 TTF·OTF 글꼴만 지원합니다. SHX 및 특수 서식은 변경하지 않았습니다.');
  fonts.add(font);
 }
 if(fonts.size!==1)throw Error('같은 글꼴을 쓰는 문자를 한 번에 선택하세요.');
 const font=[...fonts][0],drawing=meta,modelRef=model,styleRef=documentStyles,request=++fontOutlineRequest;
 const dialog=$('lc-textexp'),input=$('lc-textexp-file'),status=$('lc-textexp-result'),apply=$('lc-textexp-apply');
 input.value='';status.textContent='도면과 동일한 '+font+' 파일을 선택하세요. 글꼴은 브라우저 밖으로 전송되지 않습니다.';
 apply.disabled=false;
 $('lc-textexp-close').onclick=()=>dialog.close();
 apply.onclick=async()=>{
  if(apply.disabled)return;
  apply.disabled=true;
  try{
   const file=input.files[0];
   if(!file||fontFileName(file.name)!==font||file.size<32||file.size>12*1024*1024)throw Error('도면 스타일과 이름이 같은 12 MiB 이하 TTF·OTF 파일이 필요합니다.');
   const results=await outlineFontWorker(await file.arrayBuffer(),text.map(({text,h})=>({text,h})));
   if(!dialog.open||request!==fontOutlineRequest)return;
   if(meta!==drawing||model!==modelRef||documentStyles!==styleRef)throw Error('작업 도면이 바뀌었습니다. 명령을 다시 시작하세요.');
   const add=results.flatMap((contours,i)=>{
    const e=text[i],c=Math.cos(e.angle),s=Math.sin(e.angle),{layer,aci,rgb,lineType,lineWeight,entityLineScale,transparency}=e;
    return contours.map(contour=>({type:'LWPOLYLINE',closed:true,vertices:contour.map(([x,y])=>[e.a[0]+c*x+s*y,e.a[1]+s*x-c*y,0]),layer,aci,rgb,lineType,lineWeight,entityLineScale,transparency}));
   });
   applyGeometry({remove:text.map(e=>e.id),add});dialog.close();
   msg('TXTEXP: 문자 '+text.length+'개를 닫힌 폴리라인 '+add.length+'개로 바꿨습니다.');render();
  }catch(e){if(request===fontOutlineRequest)status.textContent=e.message;}
  finally{if(request===fontOutlineRequest)apply.disabled=false;}
 };
 dialog.showModal();
}
registerCommand('TXTEXP',[],{start:'selection',preselect:true,stages:{selection:selectionInput('같은 TTF·OTF를 사용하는 일반 문자를 선택한 뒤 Enter.',(_,entities)=>{
 fontOutlinePrompt(entities);return done('글꼴을 선택하세요.');
})}});


"use strict";
function storedData(key){
 try{return JSON.parse(localStorage.getItem(key)??'null');}
 catch{return null;}
}
function profileOptions(){
 return {
  snap,ortho,grid,gridSnap,gridSpacing,pickbox,aperture,tracking,trackingExplicit,modes:snapModes.slice(),
  coordPrecision,showGrips,propertiesOpen,historyHeight:commandHistoryHeight,defaultSaveFormat
 };
}
function readProfileOptions(data){
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('LispCraft CAD 설정 데이터 형식이 잘못됐습니다.');
 for(const [key,set] of Object.entries({
  snap:v=>snap=v,ortho:v=>ortho=v,grid:v=>grid=v,gridSnap:v=>gridSnap=v,
  showGrips:v=>showGrips=v,propertiesOpen:v=>propertiesOpen=v
 }))if(typeof data[key]==='boolean')set(data[key]);
 if(data.trackingExplicit===true||data.tracking===true){tracking=data.tracking===true;trackingExplicit=true;}
 if(Number.isFinite(data.gridSpacing)&&data.gridSpacing>0&&data.gridSpacing<=1000000)gridSpacing=data.gridSpacing;
 if(Number.isInteger(data.pickbox)&&data.pickbox>=0&&data.pickbox<=50)pickbox=data.pickbox;
 if(Number.isInteger(data.aperture)&&data.aperture>=1&&data.aperture<=50)aperture=data.aperture;
 if(Number.isInteger(data.coordPrecision)&&data.coordPrecision>=0&&data.coordPrecision<=6)coordPrecision=data.coordPrecision;
 if(Number.isFinite(data.historyHeight)&&data.historyHeight>=18&&data.historyHeight<=1000)commandHistoryHeight=data.historyHeight;
 if(data.defaultSaveFormat==="dxf"||data.defaultSaveFormat==="dwg")defaultSaveFormat=data.defaultSaveFormat;
 if(Array.isArray(data.modes))snapModes=[...new Set(data.modes.filter(m=>Object.hasOwn(SNAP_BITS,m)))];
}
function persistProfile(){
 try{localStorage.setItem(draftKey,JSON.stringify(profileOptions()));return true;}catch{return false;}
}
function openProfile(){
 $('profile-result').textContent='';
 $('profile-save-format').value=defaultSaveFormat;
 $('profile-dialog').showModal();
}
function profileFeedback(message){$('profile-result').textContent=lcUi(message);}
function initProfileControls(){
 $('profile').onclick=openProfile;
 $('profile-save-format').onchange=event=>{
  defaultSaveFormat=event.target.value==='dwg'?'dwg':'dxf';
  profileFeedback(persistProfile()?'기본 저장 형식을 저장했습니다.':'이 탭에서만 기본 저장 형식을 변경했습니다.');
 };
 $('profile-close').onclick=()=>$('profile-dialog').close();
 $('profile-export').onclick=()=>{
  const payload={type:'LispCraftUserProfile',version:1,settings:profileOptions(),commandWorkspace};
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
  a.href=url;a.download='LispCraft-프로필.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
  profileFeedback('설정 파일 다운로드를 요청했습니다.');
 };
 $('profile-import').onclick=()=>$('profile-file').click();
 $('profile-file').onchange=async event=>{
  const file=event.target.files[0];event.target.value='';
  if(!file)return;
  try{
   if(file.size>25000)throw Error('프로필 파일 한도는 25KB입니다.');
   const data=JSON.parse(await file.text());
   if(!['LispCraftUserProfile','DraftOpsUserProfile'].includes(data?.type)||data.version!==1)throw Error('지원하는 CAD 프로필 파일이 아닙니다.');
   const workspace=data.commandWorkspace===undefined?null:normalizeCommandWorkspace(data.commandWorkspace);
   const importedLayout=data.commandWorkspace?.layout;
   if([1,2].includes(importedLayout?.version)&&!workspace?.layout)throw Error('프로필의 메뉴 배치 형식 또는 추가 명령 한도(100개)가 올바르지 않습니다. 기존 설정을 유지합니다.');
   readProfileOptions(data.settings);
   $('profile-save-format').value=defaultSaveFormat;
   if(workspace)setCommandWorkspace(workspace);
   for(const checkbox of document.querySelectorAll('[data-snap]'))checkbox.checked=snapModes.includes(checkbox.dataset.snap);
   clearTracking();setProps(propertiesOpen);setHistoryHeight(commandHistoryHeight);settings();
   profileFeedback(persistProfile()?'프로필을 적용하고 저장했습니다.':'현재 탭에 프로필을 적용했습니다. 브라우저 저장소를 사용할 수 없습니다.');
  }catch(error){profileFeedback(error.message);}
 };
}

"use strict";
const supportAddress='lispcraft.support@gmail.com';
const supportMaxFiles=5,supportMaxBytes=15*1024*1024;
const supportImageTypes=new Set(['image/png','image/jpeg','image/webp','image/gif']);
const supportLookup=id=>document.getElementById(id);
function supportB64(bytes){
 const chunks=[];
 for(let i=0;i<bytes.length;i+=8190){
  chunks.push(btoa(String.fromCharCode(...bytes.subarray(i,i+8190))));
 }
 return chunks.join('');
}
const supportWrap=b64=>b64.match(/.{1,76}/g)?.join('\r\n')??'';
const supportUtf8=value=>new TextEncoder().encode(value);
function supportHeader(value){
 const words=[];let text='',length=0;
 for(const point of value){
  const n=supportUtf8(point).length;
  if(length+n>36){words.push(text);text='';length=0;}
  text+=point;length+=n;
 }
 if(text)words.push(text);
 return words.map(w=>'=?UTF-8?B?'+supportB64(supportUtf8(w))+'?=').join('\r\n ');
}
function supportFilename(v){
 return [...v.normalize('NFC').replace(/[\\/:*?"<>|\x00-\x1f\x7f]/g,'_')].slice(0,48).join('')||'attachment';
}
async function supportMessageBlob(subject,body,files){
 const boundary='LispCraft_'+crypto.randomUUID().replaceAll('-','');
 const lines=['To: '+supportAddress,'Subject: '+supportHeader(subject),'MIME-Version: 1.0','X-Unsent: 1',
  'Content-Type: multipart/mixed; boundary="'+boundary+'"','',
  '--'+boundary,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',supportWrap(supportB64(supportUtf8(body)))];
 for(const item of files){
  const name=supportFilename(item.name);
  const encoding=encodeURIComponent(name).replace(/[!'()*]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase());
  const mime=supportImageTypes.has(item.file.type)?item.file.type:'application/octet-stream';
  lines.push('--'+boundary,'Content-Type: '+mime,'Content-Transfer-Encoding: base64',
   'Content-Disposition: attachment;',' filename*=UTF-8'+"''"+encoding,'',supportWrap(supportB64(new Uint8Array(await item.file.arrayBuffer()))));
 }
 lines.push('--'+boundary+'--','');
 return new Blob([lines.join('\r\n')],{type:'message/rfc822'});
}
function initSupportMail(){
 const $=supportLookup,dialog=$('support-dialog'),status=$('support-status'),form=$('support-form');
 const items=[];
 let sequence=0;
 const alert=text=>{status.textContent=text;};
 const btn=(text,handler)=>{const e=document.createElement('button');e.type='button';e.textContent=text;e.onclick=handler;return e;};
 function download(blob,name){
  const link=document.createElement('a'),url=URL.createObjectURL(blob);
  link.download=name;link.href=url;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 function renderFiles(){
  const content=items.map(item=>{
   const li=document.createElement('li'),label=document.createElement('span');
   if(item.preview){const img=document.createElement('img');img.src=item.preview;img.alt='';li.append(img);}
   label.textContent=item.name+' · '+(item.file.size/1024).toFixed(1)+' KiB';
   const save=btn('받기',()=>download(item.file,item.name)),remove=btn('제거',()=>{
    if(item.preview)URL.revokeObjectURL(item.preview);
    items.splice(items.indexOf(item),1);renderFiles();alert(item.name+' 제거됨');
   });
   remove.setAttribute('aria-label',item.name+' 제거');
   li.append(label,save,remove);return li;
  });
  $('support-list').replaceChildren(...content);
 }
 function add(files){
  let rejected=0;
  for(const file of files){
   if(!file.size||items.length>=supportMaxFiles||file.size+items.reduce((n,item)=>n+item.file.size,0)>supportMaxBytes){rejected++;continue;}
   const ext=({ 'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif'})[file.type];
   const name=file.name&&file.name!=='image.png'?supportFilename(file.name):'capture-'+(++sequence)+'.'+(ext??'bin');
   items.push({file,name,preview:supportImageTypes.has(file.type)?URL.createObjectURL(file):null});
  }
  renderFiles();
  alert(rejected?'빈 파일 또는 첨부 한도를 초과한 '+rejected+'개는 추가하지 않았습니다.':items.length+'개 첨부됨. 아직 발송되지 않았습니다.');
 }
 const recipient=$('support-recipient');
 recipient.textContent=supportAddress;
 $('support-copy-recipient').onclick=async()=>{
  try{
   await navigator.clipboard.writeText(supportAddress);
   alert('메일 주소를 복사했습니다.');
  }catch{
   const range=document.createRange(),selection=window.getSelection();
   range.selectNodeContents(recipient);
   selection.removeAllRanges();selection.addRange(range);
   alert('자동 복사가 차단됐습니다. 선택된 메일 주소를 Ctrl+C(맥은 ⌘C)로 복사해 주세요.');
  }
 };
 $('profile-support').onclick=()=>{$('profile-dialog').close();dialog.showModal();$('support-subject').focus();};
 $('support-close').onclick=()=>dialog.close();
 $('support-files').onchange=e=>{add(Array.from(e.target.files));e.target.value='';};
 dialog.addEventListener('paste',event=>{
  const files=[...(event.clipboardData?.items??[])].filter(item=>item.kind==='file'&&supportImageTypes.has(item.type)).map(item=>item.getAsFile()).filter(Boolean);
  if(files.length){event.preventDefault();add(files);}
 });
 dialog.addEventListener('dragover',e=>{if(Array.from(e.dataTransfer?.types??[]).includes('Files')){e.preventDefault();e.stopPropagation();}});
 dialog.addEventListener('drop',e=>{if(e.dataTransfer?.files?.length){e.preventDefault();e.stopPropagation();add(Array.from(e.dataTransfer.files));}});
 function values(){
  const title=$('support-subject').value.trim(),body=$('support-body').value.trim();
  if(!form.reportValidity()||!title||!body){alert('제목과 내용을 입력해 주세요.');return null;}
  return ['[LispCraft CAD] '+title,body];
 }
 form.onsubmit=async e=>{
  e.preventDefault();const valuesNow=values();if(!valuesNow)return;
  $('support-draft').disabled=true;
  try{
   download(await supportMessageBlob(...valuesNow,items.slice()),'LispCraft-CAD-request.eml');
   alert('첨부가 들어 있는 초안을 내려받았습니다. 아직 발송되지 않았습니다.');
  }catch{alert('메일 초안을 만들지 못했습니다. 파일을 다시 선택해 주세요.');}
  finally{$('support-draft').disabled=false;}
 };
 $('support-mailto').onclick=()=>{
  const v=values();if(!v)return;
  const href='mailto:'+supportAddress+'?subject='+encodeURIComponent(v[0])+'&body='+encodeURIComponent(v[1].replace(/\r?\n/g,'\r\n'));
  if(href.length>1800){alert('내용이 길어요. 첨부 포함 초안 내려받기를 사용하세요.');return;}
  // mailto deliberately omits local attachment paths and never sends on its own.
  alert(items.length?'메일 앱에서 첨부를 직접 넣고 보내세요. 아직 발송되지 않았습니다.':'메일 앱에서 받는 사람·내용을 확인한 후 보내세요.');
  window.location.href=href;
 };
}
initSupportMail();

"use strict";
// Web-only presentation settings; retain the original WK.ini keys and DCL actions.
const dxfYears=new Map([[1015,2000],[1018,2004],[1021,2007],[1024,2010],[1027,2013],[1032,2018]]);
let defaultSaveFormat='dxf',drawingOrigin=null,originalSaveBusy=false;
async function drawingFingerprint(bytes){
 if(!globalThis.crypto?.subtle)return null;
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
}
async function saveOriginalDrawing(){
 if(meta?.viewUnit){err('이 도면 단위는 읽기 전용입니다. 원본은 변경하지 않았습니다.');return;}
 if(job||session){err('명령을 종료한 뒤 저장하세요.');return;}
 if(originalSaveBusy)return;
 const origin=drawingOrigin;
 if(!origin?.handle){
  openSaveDialog();
  if(origin?.format==='dwg'&&!meta?.workingUnit)$('save-result').textContent='불러온 '+(dxfYears.get(origin.version)??'')+' DWG는 원본을 덮어쓰지 않습니다. 보존 DXF 사본으로 저장하세요.';
  return;
 }
 const envelope=meta,data=model,scale=lineTypeScale,styles=documentStyles,notes=referenceNotes,handle=origin.handle;
 let writer;
 originalSaveBusy=true;
 try{
  // Request in the actual Save click before lengthy serialization or file reads.
  if(typeof handle.requestPermission==='function'&&await handle.requestPermission({mode:'readwrite'})!=='granted')
   throw Error('원본에 쓸 권한이 없습니다.');
  if(origin!==drawingOrigin)return;
  const current=await handle.getFile();
  checkDrawingInputSize(current.size,'dxf');
  if(origin.fingerprint!==await drawingFingerprint(await current.arrayBuffer()))
   throw Error('다른 프로그램에서 원본을 바꿨습니다. 덮어쓰지 않았습니다.');
  if(origin!==drawingOrigin)return;
  const saved=saveEnvelope(envelope,data,scale,styles,notes);
  const blob=new Blob([saved],{type:'application/dxf'});
  const bytes=await blob.arrayBuffer();
  if(readEnvelope(bytes).version!==origin.version)throw Error('원본 DXF 버전을 유지할 수 없습니다.');
  const fingerprint=await drawingFingerprint(bytes);
  if(origin!==drawingOrigin)return;
  writer=await handle.createWritable({mode:'exclusive'});
  if(origin!==drawingOrigin){await writer.abort();return;}
  // The browser's exclusive writer cannot lock other desktop applications.
  const latest=await handle.getFile();
  checkDrawingInputSize(latest.size,'dxf');
  if(origin.fingerprint!==await drawingFingerprint(await latest.arrayBuffer()))
   throw Error('다른 프로그램에서 원본을 바꿨습니다. 덮어쓰지 않았습니다.');
  if(origin!==drawingOrigin){await writer.abort();return;}
  await writer.write(blob);await writer.close();writer=null;
  origin.fingerprint=fingerprint;
  if(origin===drawingOrigin){
   if(model===data&&lineTypeScale===scale&&documentStyles===styles&&referenceNotes===notes)dirty=false;
   msg(origin.name+' 원본에 저장했습니다.');
  }
 }catch(error){
  if(writer)try{await writer.abort();}catch{}
  if(origin===drawingOrigin){
   openSaveDialog();
   if($('save-dialog').open)$('save-result').textContent=(error.name==='AbortError'?'원본 저장을 취소했습니다.':error.message)+' 사본으로 저장할 수 있습니다.';
  }
 }finally{originalSaveBusy=false;}
}
let blockSave=null;
let dwgRequest=0,preparedDwg=null,preparedDxf=null;
const dwgOptions=new Map([['dwg2000',1015],['dwg2004',1018],['dwg2007',1021],['dwg2010',1024],['dwg2013',1027],['dwg2018',1032]]);
const dwgWritableTypes=new Set(['LINE','ARC','CIRCLE','LWPOLYLINE','POINT','TEXT']);
const fullImportedSave=()=>Boolean(meta&&!blockSave?.portable);
function validateDwgCopy(source,readback,version){
 const opts={selectPreservedText:true},before=readEnvelope(source,opts),after=readEnvelope(readback,opts);
 const types=e=>e.type==='TEXT'?(e.sourceTextType??'MTEXT'):e.type;
 const key=e=>{
  const num=v=>v==null?null:Math.abs(v)<1e-10?0:Number(v.toPrecision(11));
  const point=v=>v?.map(num)??null;
  return JSON.stringify([types(e),e.layer,styleColorValue(e),styleType(e).toUpperCase(),e.lineWeight??-1,num(e.entityLineScale??1),
   point(e.a),point(e.b),num(e.r),num(e.start),num(e.end),e.closed??null,e.vertices?.map(point)??null,
   e.vertices?.map((_,i)=>num(e.bulges?.[i]??0))??null,
   e.text??null,num(e.h),num(e.angle??0),e.textStyle??'Standard',e.hJust??0,e.vJust??0,
   types(e)==='MTEXT'?e.mtextAttachment??(e.mtext?1:7):null,e.transparency??null,
   (e.xdata??[]).map(([app,values])=>[app.toUpperCase(),values]).sort()]);
 };
 const layerKey=e=>Object.entries(e.layers).map(([name,layer])=>
  JSON.stringify([e.layerNames[name]?.name??name,styleColorValue(layer),styleType(layer).toUpperCase(),layer.layerOn,layer.layerFlags&1])).sort();
 const fixed=e=>{
  const state=importedDrawingStyles(e);
  if(!drawingNeedsFixedExt([],state))return '';
  return JSON.stringify([state.settings.DIMFXL,state.settings.DIMFXLON,
   state.dim.filter(row=>drawingNeedsFixedExt([],{settings:row.settings})).map(row=>[row.name,row.settings.DIMFXL,row.settings.DIMFXLON]).sort()]);
 };
 const appIds=e=>new Set(e.lispSymbolTables.APPID?.flatMap(row=>row.filter(([code])=>code===2).map(([,v])=>v.toUpperCase())));
 const actualApps=appIds(after);
 const samePattern=(a,b=[])=>a.length===b.length&&a.every((v,i)=>Math.abs(v-b[i])<1e-8);
 if(before.version!==1032||after.version!==version||before.data.length!==before.entries.length||after.data.length!==after.entries.length||
   [...appIds(before)].some(app=>!actualApps.has(app))||after.data.some(e=>e.unhandledXdata?.length)||
   Math.abs(before.lineTypeScale-after.lineTypeScale)>1e-8||
   Object.entries(before.ltPatterns).some(([name,pattern])=>!samePattern(pattern,after.ltPatterns[name]))||
   JSON.stringify(before.data.map(key).sort())!==JSON.stringify(after.data.map(key).sort())||
   JSON.stringify(layerKey(before))!==JSON.stringify(layerKey(after))||fixed(before)!==fixed(after))
  throw Error('DWG 재열기에서 객체·문자·레이어 특성이 달라졌습니다. DXF 사본을 사용하세요.');
}
function setSaveReady(ready){
 $('save-location').disabled=$('save-download').disabled=!ready;
}
async function updateSaveFormat(){
 const request=++dwgRequest;preparedDwg=null;preparedDxf=null;
 const result=$('save-result'),version=dwgOptions.get($('save-version').value);
 if(!version){
  const target=Number($('save-version').value);
  if(!fullImportedSave()||target===meta.version){setSaveReady(true);result.textContent='';return;}
  setSaveReady(false);
  try{
   preparedDxf=convertPreservedDxfCopy(saveEnvelope(meta,model,lineTypeScale,documentStyles,referenceNotes),target);
   setSaveReady(true);result.textContent=dxfYears.get(target)+' DXF · 원본 기록 및 버전 재열기 검사 완료';
  }catch(error){result.textContent=error.message;}
  return;
 }
 const label=dxfYears.get(version)+' DWG';
 setSaveReady(false);
 result.textContent=label+'를 만들고 다시 읽어 확인하는 중입니다.';
 try{
  if(fullImportedSave())throw Error('가져온 전체 도면은 DXF 사본 저장을 사용하세요.');
  const data=blockSave?.entities??model;
  if(!data.length)throw Error('저장할 객체가 없습니다.');
  if(data.some(e=>e.unhandledXdata?.length))throw Error('이 도면의 XData는 DXF 사본을 사용하세요.');
  const unsupported=[...new Set(data.filter(e=>!dwgWritableTypes.has(e.type)).map(e=>e.type))];
  if(unsupported.length)throw Error('이 객체는 DWG 저장 검증 범위 밖입니다. '+unsupported.join(', ')+'. DXF를 사용하세요.');
  if(version===1015&&drawingHasTrueColor(data,blockSave?.styles??documentStyles))throw Error('RGB 색상은 2004 DWG 이상으로 저장하세요.');
  if(version<1021&&drawingNeedsFixedExt(data,blockSave?.styles??documentStyles))throw Error('고정 길이 보조선 설정은 2007 DWG 이상으로 저장하세요.');
  const source=dxfWrite(data,lineTypeScale,1032,blockSave?.styles??documentStyles);
  const {drawing,checked}=await convertDwg(new TextEncoder().encode(source).buffer,version);
  if(request!==dwgRequest)return;
  const signature=new TextDecoder().decode(drawing.slice(0,6));
  if(signature!=='AC'+version)throw Error('출력 DWG 버전이 선택한 형식과 다릅니다.');
  validateDwgCopy(source,checked,version);
  preparedDwg=drawing;setSaveReady(true);result.textContent=label+' ('+signature+') 저장 준비 완료';
 }catch(error){if(request===dwgRequest)result.textContent=error.message;}
}
function openSaveDialog(block=null){
 if(meta?.viewUnit){err('이 도면 단위는 읽기 전용입니다. 원본은 변경하지 않았습니다.');return;}
 if(block&&meta?.workingUnit===1){err('인치 도면의 부분 내보내기는 지원하지 않습니다. 전체 DXF 사본을 저장하세요.');return;}
 if(!block&&(job||session)){err('명령을 끝낸 뒤 저장하세요.');return;}
 blockSave=block;
 $('save-title').textContent=lcUi(block?'도면 블록 사본 저장':'도면 사본 저장');
 $('save-block-filename').hidden=!block;
 if(block)$('save-name').value=filename+'-블록';
 const locked=fullImportedSave(),select=$('save-version'),versions=locked?[...new Set([...dxfSaveVersions,meta.version])]:dxfSaveVersions;
 const scope=$('save-scope');scope.hidden=!block?.base;
 if(block?.base)scope.textContent='객체 '+block.entities.length+'개 · 새 원점 '+pp(block.base)+(block.portable?' · 선택 가능한 객체만 포함':'');
 select.replaceChildren(...versions.map(version=>{
  const option=document.createElement('option'),year=dxfYears.get(version);
  option.value=String(version);option.textContent=year?year+' DXF':'원본 DXF';
  return option;
 }));
 if(!locked)for(const [value,version] of dwgOptions){
  const option=document.createElement('option');option.value=value;option.textContent=dxfYears.get(version)+' DWG';select.append(option);
 }
 const entities=block?.entities??model,styles=block?.styles??documentStyles;
 const hasRgb=drawingHasTrueColor(entities,styles),fixedExt=drawingNeedsFixedExt(entities,styles);
 const nonAsciiLayer=[...Object.keys(styles?.layers??{}),...entities.map(e=>e.layer)].some(layer=>/[^\x20-\x7e]/.test(layer??''));
 const unicodeText=entities.some(e=>/[^\x00-\x7f]/.test(e.text??e.textOverride??'')||e.xdata?.some(([,values])=>values.some(v=>/[^\x00-\x7f]/.test(v))));
 const safeDxf=(nonAsciiLayer||unicodeText)?1024:fixedExt?1021:hasRgb?1018:versions[0];
 const safeDwg=(nonAsciiLayer||unicodeText)?'dwg2010':fixedExt?'dwg2007':hasRgb?'dwg2004':'dwg2000';
 select.value=locked?String(meta.version):(defaultSaveFormat==='dwg'?safeDwg:String(safeDxf));
 select.disabled=false;
 dwgRequest++;preparedDwg=null;preparedDxf=null;setSaveReady(true);
 $('save-result').textContent=locked?lcUi(meta.workingUnit===4?'좌표는 그대로 두고 DXF 사본의 단위를 mm로 저장합니다.':meta.workingUnit===1?'인치 단위를 유지해 DXF 사본으로 저장합니다.':'기본값은 원본 DXF 버전입니다. 다른 버전은 전체 기록을 확인한 후 저장할 수 있습니다.'):'';
 $('save-dialog').showModal();
 if(!locked&&dwgOptions.has(select.value))void updateSaveFormat();
}
function initSaveDialog(){
 $('save').onclick=saveOriginalDrawing;
 $('save-as').onclick=()=>openSaveDialog();
 $('save-close').onclick=()=>$('save-dialog').close();
 $('save-location').hidden=typeof window.showSaveFilePicker!=='function';
 $('save-version').onchange=updateSaveFormat;
 $('save-dialog').onclose=()=>{dwgRequest++;preparedDwg=null;preparedDxf=null;};
 async function save(chooseLocation){
  let writer;
  const location=$('save-location'),download=$('save-download'),result=$('save-result');
  try{
   const format=$('save-version').value,dwg=dwgOptions.has(format),version=Number(format);
   if(dwg&&!preparedDwg||fullImportedSave()&&!dwg&&version!==meta.version&&!preparedDxf)return;
   location.disabled=download.disabled=true;
   $('save-version').disabled=true;
   const ext=dwg?'.dwg':'.dxf',mime=dwg?'image/vnd.dwg':'application/dxf',label=dwg?'DWG':'DXF';
   const outputName=blockSave?$('save-name').value.trim().replace(/\.(dwg|dxf)$/i,''):filename+(meta?'-편집본':'');
   if(!outputName||blockSave&&/[\x00-\x1f<>/\\:"|?*]/.test(outputName))throw Error('유효한 파일 이름을 입력하세요.');
   const data=dwg?preparedDwg:fullImportedSave()?(version===meta.version?saveEnvelope(meta,model,lineTypeScale,documentStyles,referenceNotes):convertPreservedDxfCopy(saveEnvelope(meta,model,lineTypeScale,documentStyles,referenceNotes),version)):
    dxfWrite(blockSave?.entities??model,lineTypeScale,version,blockSave?.styles??documentStyles);
   const suggestedName=outputName+ext,blob=new Blob([data],{type:mime});
   if(chooseLocation){
    const handle=await window.showSaveFilePicker({suggestedName,types:[{description:label,accept:{[mime]:[ext]}}],excludeAcceptAllOption:true});
    const source=drawingOrigin;
    // A Save As copy must never overwrite the input. Only the verified Save flow may do so.
    if(source&&(typeof source.sourceHandle?.isSameEntry==='function'?await source.sourceHandle.isSameEntry(handle):source.name.toLowerCase()===handle.name.toLowerCase()))
     throw Error('사본을 저장하려면 원본이 아닌 파일을 선택하세요.');
    writer=await handle.createWritable();
    await writer.write(blob);await writer.close();writer=null;
   }else{
    const anchor=document.createElement('a'),url=URL.createObjectURL(blob);
    anchor.href=url;anchor.download=suggestedName;anchor.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
   }
   $('save-dialog').close();msg(chooseLocation?label+' 사본을 저장했습니다.':label+' 사본 다운로드를 요청했습니다.');
  }catch(error){
   if(writer)try{await writer.abort();}catch{}
   if(error.name!=='AbortError')result.textContent=error.message;
  }finally{$('save-version').disabled=false;const value=$('save-version').value;setSaveReady(dwgOptions.has(value)?Boolean(preparedDwg):!fullImportedSave()||Number(value)===meta.version||Boolean(preparedDxf));}
 }
 $('save-location').onclick=()=>save(true);
 $('save-download').onclick=()=>save(false);
}
function saveDrawingBlock(entities,base=null,styles=null){
 openSaveDialog({entities,base,styles,portable:Boolean(styles)});
 return done('저장할 도면 파일의 이름과 형식을 지정하세요.',true);
}
function blockSelectionStyles(entities){
 const entries=new Map(meta.entries.filter(entry=>entry.original).map(entry=>[entry.original.id,entry.r]));
 const fields=new Set([0,5,6,8,10,11,20,21,30,31,38,39,40,41,42,43,48,50,51,62,67,70,90,91,100,210,220,230,330,370,410,420,440,1000,1001]);
 const layers=Object.create(null),appids=new Set();
 for(const e of entities){
  const source=entries.get(e.id),layer=meta.layers[e.layer.toUpperCase()]??{};
  if(!dwgWritableTypes.has(e.type)||e.type==='TEXT'||e.unhandledXdata?.length||meta.protectedIDs.has(e.id)||
     source?.some(([code,value])=>!fields.has(code)||code===70&&e.type==='LWPOLYLINE'&&(Number(value)&~1)))
   throw Error('선택에 원본 특성 또는 참조를 보존할 수 없는 객체가 있습니다. 전체 도면은 [D]로 저장하세요.');
  if(layer.rgb!=null||layer.lineWeight>=0||/^BYBLOCK$/i.test(styleType(e)))
   throw Error('선택 객체의 레이어 또는 블록 특성은 전체 도면 [D]로 보존하세요.');
  for(const type of [styleType(e),styleType(layer)].map(t=>t.toUpperCase())){
   if(type==='BYLAYER')continue;
   if(!Object.hasOwn(LINETYPES,type)||((meta.ltPatterns[type]?.length??0)>0&&JSON.stringify(LINETYPES[type])!==JSON.stringify(meta.ltPatterns[type])))
    throw Error('사용자 정의 선 종류는 전체 도면 [D]로 보존하세요: '+type);
  }
  layers[e.layer]={aci:layer.aci??7,lineType:layer.lineType??'CONTINUOUS'};
  for(const [app] of e.xdata??[])if(app.toUpperCase()!=='ACAD')appids.add(app);
 }
 return {...blankDrawingStyles(),layers,appids:[...appids]};
}
registerCommand('WBLOCK',['W','WB','-WBLOCK'],{start:'selection',preselect:true,stages:{
 selection:{...selectionInput('내보낼 객체를 선택하고 Enter. 전체 도면은 [D].',(d,entities)=>{
  if(meta)d.styles=blockSelectionStyles(entities);
  d.entities=entities;return 'base';
 }),options:[{keys:['D','DRAWING','*'],run:()=>{
  if(!meta&&!model.length)throw Error('내보낼 객체가 없습니다.');
  return saveDrawingBlock(model);
 }}]},
 base:pointInput('새 파일의 원점으로 사용할 기준점을 지정하세요. <0,0>',(d,base)=>
  saveDrawingBlock(d.entities.map(e=>moveEntity(e,base,point(0,0))),base,d.styles),{empty:'accept',defaultValue:()=>point(0,0)})
}});

// These two owned utilities use Windows htmlfile/COM in a desktop CAD.
// Expose only browser-approved handles; do not emulate arbitrary clipboard COM.
const dxtTypes=new Set(['LINE','ARC','CIRCLE','LWPOLYLINE']);
const dxtPoint=(e,t)=>[e.a[0]+e.r*Math.cos(t),e.a[1]+e.r*Math.sin(t)];
function auditDxt(entities,tol=.01){
 if(!Number.isFinite(tol)||tol<.0001||tol>1)throw Error('공차는 0.0001~1 mm입니다.');
 const close=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<=tol;
 const span=e=>((e.end-e.start)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);
 const same=(a,b)=>{
  if(a.type!==b.type)return false;
  if(a.type==='LINE')return close(a.a,b.a)&&close(a.b,b.b)||close(a.a,b.b)&&close(a.b,b.a);
  if(a.type==='LWPOLYLINE')return a.closed===b.closed&&a.vertices.length===b.vertices.length&&a.vertices.every((p,i)=>close(p,b.vertices[i])&&(a.bulges?.[i]??0)===(b.bulges?.[i]??0));
  if(!close(a.a,b.a)||Math.abs(a.r-b.r)>tol)return false;
  return a.type==='CIRCLE'||close(dxtPoint(a,a.start),dxtPoint(b,b.start))&&close(dxtPoint(a,a.end),dxtPoint(b,b.end))&&Math.abs(span(a)-span(b))*a.r<=tol;
 };
 const shapes=entities.filter(e=>dxtTypes.has(e.type)),seen=[],markers=[];let duplicates=0,overlap=0;
 const midpoint=e=>e.type==='CIRCLE'?dxtPoint(e,0):e.type==='ARC'?dxtPoint(e,e.start+span(e)/2):
  e.type==='LINE'?[(e.a[0]+e.b[0])/2,(e.a[1]+e.b[1])/2]:e.vertices[0];
 // Normalize geometry for endpoint degree so exact duplicate cuts do not create fake branches.
 const byType=new Map();
 for(const e of shapes){
  const group=byType.get(e.type)??[];
  const hit=group.find(g=>same(e,g.e)),layer=String(e.layer??'0').toUpperCase();
  if(hit){
   if(hit.layers.has(layer)){duplicates++;markers.push({point:midpoint(e),kind:'duplicate'});}
   else{overlap++;markers.push({point:midpoint(e),kind:'overlap'});}
   hit.layers.add(layer);
  }else{group.push({e,layers:new Set([layer])});byType.set(e.type,group);seen.push(e);}
 }
 const endpoints=seen.flatMap(e=>e.type==='LINE'?[e.a,e.b]:e.type==='ARC'?[dxtPoint(e,e.start),dxtPoint(e,e.end)]:
  e.type==='LWPOLYLINE'&&!e.closed?[e.vertices[0],e.vertices.at(-1)]:[]);
 const grid=new Map(),parent=endpoints.map((_,i)=>i);
 const root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};
 endpoints.forEach((p,i)=>{
  const x=Math.floor(p[0]/tol),y=Math.floor(p[1]/tol);
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)
   for(const j of grid.get((x+dx)+','+(y+dy))??[])if(close(p,endpoints[j]))parent[root(i)]=root(j);
  const key=x+','+y;let bucket=grid.get(key);if(!bucket)grid.set(key,bucket=[]);bucket.push(i);
 });
 const nodes=new Map();
 endpoints.forEach((p,i)=>{
  const k=root(i),prev=nodes.get(k);if(prev)prev.count++;else nodes.set(k,{p,count:1});
 });
 let open=0,branch=0;
 for(const {p,count} of nodes.values()){
  if(count===1){open++;markers.push({point:p,kind:'open'});}
  else if(count>2){branch++;markers.push({point:p,kind:'branch'});}
 }
 return {shapes,duplicates,overlap,open,branch,markers,skipped:entities.length-shapes.length};
}
let dxtPreview=null;
const dxtColors={duplicate:'#fb7777',overlap:'#ffad62',open:'#fbe269',branch:'#f68ae9'};
function showDxt(entities){
 const report=auditDxt(entities);
 if(!report.shapes.length)throw Error('DXT: 선·호·원·2D 폴리선을 선택하세요.');
 dxtPreview={model,report};
 const line='동일 레이어 중복 '+report.duplicates+' · 열린 끝점 '+report.open+' · 분기점 '+report.branch+' · 레이어 간 겹침 '+report.overlap;
 $('dxt-result').textContent=line;
 $('dxt-scope').textContent='형상 '+report.shapes.length+'개 · 제외 '+report.skipped+'개'+
  (meta?.warn?.length?' · 원본에서 미지원/보존 표시된 항목은 별도 확인':'');
 const exportButton=$('dxt-export');
 exportButton.disabled=!!(report.duplicates||report.open||report.branch||report.overlap||report.skipped||meta);
 $('dxt-export-hint').textContent=meta?'불러온 도면은 원본 정보 보존을 위해 사본 저장을 사용하세요.':
  exportButton.disabled?'검수 표시를 먼저 확인하세요. 자동 삭제하거나 수정하지 않습니다.':'선택 형상만 새 DXF로 저장합니다.';
 $('dxt-panel').hidden=false;
 return done('DXTAUDIT · '+line);
}
function clearDxt(){
 dxtPreview=null;$('dxt-panel').hidden=true;
}
function paintDxt(){
 if(!dxtPreview)return;
 if(model!==dxtPreview.model){clearDxt();return;}
 ctx.save();
 for(const mark of dxtPreview.report.markers){
  const [x,y]=w2s(mark.point);
  if(x<-10||y<-10||x>width+10||y>height+10)continue;
  ctx.beginPath();ctx.strokeStyle=dxtColors[mark.kind];ctx.lineWidth=2;
  ctx.arc(x,y,mark.kind==='duplicate'?9:6,0,Math.PI*2);ctx.stroke();
 }
 ctx.restore();
}
function initDxt(){
 $('dxt-close').onclick=()=>{clearDxt();render();};
 $('dxt-fit').onclick=()=>{if(dxtPreview){rememberView();fitPoints(dxtPreview.report.shapes.flatMap(displayCurve));}};
 $('dxt-export').onclick=()=>{if(dxtPreview?.model===model&&!$('dxt-export').disabled){
  openSaveDialog({entities:dxtPreview.report.shapes});$('save-name').value=filename+'-DXT';
 }};
}

// Product extraction intentionally stays browser-local. The source of members
// is the original DXT Lisp row, not an inferred window from an approximate font.
const dmgTypes=new Set(['LINE','ARC','CIRCLE','LWPOLYLINE','POINT','TEXT']);
const dmgFileCount=16,dmgBatchBytes=128*1024*1024;
function dmgDrawingBounds(entities,curve){
 const b=[Infinity,Infinity,-Infinity,-Infinity];
 for(const e of entities)for(const [x,y] of curve(e)){
  if(!Number.isFinite(x)||!Number.isFinite(y))continue;
  b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y);
 }
 return b[0]===Infinity?null:b;
}
function dmgPlan(drawings,target,curve){
 const result=[];let right=target?.[2],baseline=target?.[1]??0;
 for(const {drawing} of drawings){
  if(!drawing.data.length||drawing.warn.length||drawing.entries.length!==drawing.data.length||
     drawing.entries.some(({r,original})=>!original||!dmgTypes.has(original.type)||
      original.type==='TEXT'&&(!original.mtext||original.preservedText||r[0]?.[1].trim()!=='MTEXT')||
      r.some(([k,v])=>k===102||k===360||k>=1000||[40,41,43].includes(k)&&original.type==='LWPOLYLINE'&&Number(v)!==0)))
   throw Error('지원하지 않는 객체나 부가 데이터가 있습니다. 이번 합치기는 전부 취소합니다.');
  const bounds=dmgDrawingBounds(drawing.data,curve);
  if(!bounds)throw Error('객체 범위를 계산할 수 없습니다.');
  const [loX,loY,hiX]=bounds;
  const dx=right==null?-loX:right+20-loX,dy=baseline-loY;
  const shift=([x,y,z])=>[x+dx,y+dy,z];
  for(const entity of drawing.data){
   const {id,...e}=entity;
   if(e.a)e.a=shift(e.a);
   if(e.b)e.b=shift(e.b);
   if(e.vertices)e.vertices=e.vertices.map(shift);
   result.push(e);
  }
  right=hiX+dx;
 }
 return result;
}
function dmgCheckStyle(drawing,destination,destScale,state){
 const staged=state&&{...state,text:state.text.slice(),layers:Object.assign(Object.create(null),state.layers)};
 const spellings=new Map(),textSpellings=new Map();
 const type=o=>(o?.lineType??'CONTINUOUS').toUpperCase();
 const ident=o=>JSON.stringify([o.aci??7,o.rgb??null,type(o),o.lineWeight>=0?o.lineWeight:null,o.transparency??null]);
 const known=new Map(Object.keys(staged?.layers??{}).map(n=>[n.toUpperCase(),n]));
 const importedLayers=new Set();
 for(const e of drawing.data){
  const key=e.layer.toUpperCase(),src=drawing.layers[key]??{};
  const original=destination?.layerNames?.[key],existing=known.get(key);
  let name=existing??original?.name;
  let dst={...destination?.layers?.[key],...(existing?staged.layers[existing]:{})};
  if(!name&&key!=='0'){
   // Only layers whose fields the existing DXF writer can reproduce are added.
   const source=drawing.layerNames[key];
   const row=source&&drawing.head.findIndex(([code,value],i,a)=>code===0&&value.trim()==='LAYER'&&
    a.slice(i+1,a.findIndex(([k],j)=>j>i&&k===0)).some(([k,v])=>k===2&&v.trim()===source.raw));
   const raw=row>=0?drawing.head.slice(row+1,drawing.head.findIndex(([code],i)=>i>row&&code===0)):[];
   const field=(k,defaultValue)=>raw.find(([code])=>code===k)?.[1]??defaultValue;
   const aci=Number(field(62,0)),lt=type(src);
   if(!staged||!source||!raw.length||Number(field(70,0))!==0||!Number.isInteger(aci)||aci<1||aci>255||
      src.rgb!=null||src.transparency!=null||Number(field(370,-3))!==-3||!Object.hasOwn(LINETYPES,lt)||
      raw.some(([code])=>![2,5,6,62,70,100,290,330,370,390,347].includes(code))||Number(field(290,1))!==1)
    throw Error('복제할 수 없는 레이어 속성: '+e.layer);
   if(destination&&(destination.version<1015||!destination.owner||
      !destination.head.some(([code,v],i,a)=>code===0&&v.trim()==='TABLE'&&a[i+1]?.[1].trim()==='LAYER')))
    throw Error('현재 도면에는 새 레이어를 안전하게 추가할 수 없습니다: '+e.layer);
   name=source.name;dst={aci,lineType:lt};staged.layers[name]=dst;known.set(key,name);importedLayers.add(name);
  }
  spellings.set(key,name??'0');
  if((styleAci(e)===256||styleType(e).toUpperCase()==='BYLAYER'||!(e.lineWeight>=0))&&ident(src)!==ident(dst))
   throw Error('레이어 속성이 달라 선의 모양이 바뀔 수 있습니다: '+e.layer);
  const line=styleType(e).toUpperCase()==='BYLAYER'?type(src):styleType(e).toUpperCase();
  if(line==='BYBLOCK')throw Error('ByBlock 객체는 안전하게 합칠 수 없습니다.');
  const a=drawing.ltPatterns[line]??LINETYPES[line],b=destination?.ltPatterns?.[line]??LINETYPES[line];
  if(!a||!b||JSON.stringify(a)!==JSON.stringify(b)||a.length&&drawing.lineTypeScale!==destScale)
   throw Error('선 종류가 달라 도면 모양이 바뀔 수 있습니다: '+line);
  if(e.type==='TEXT'){
   const wanted=e.textStyle??'Standard',tk=wanted.toUpperCase();
   if(textSpellings.has(tk))continue;
   const read=(raw,k,def)=>raw?.find(([code])=>code===k)?.[1]??def;
   const simple=raw=>[70,71,50].every(k=>read(raw,k,0)===0)&&read(raw,41,1)===1&&read(raw,42,2.5)===2.5;
   const table=(env,n)=>env?.lispSymbolTables?.STYLE?.find(row=>read(row,2,'').toUpperCase()===n);
   const srcRow=table(drawing,tk),dstRow=table(destination,tk);
   const hit=staged&&findDrawingStyle(staged.text,wanted);
   const shape=srcRow?{name:read(srcRow,2,''),font:read(srcRow,3,''),big:read(srcRow,4,''),height:read(srcRow,40,0)}:null;
   if(!staged||!shape||!simple(srcRow)||!simple(dstRow)||!shape.font||!Number.isFinite(shape.height)||shape.height<0||
      /[\r\n]/.test(shape.font+shape.big))
    throw Error('복제할 수 없는 문자 스타일: '+wanted);
   if(hit){
    if(shape.font.toUpperCase()!==hit.font.toUpperCase()||shape.big.toUpperCase()!==hit.big.toUpperCase()||shape.height!==hit.height)
     throw Error('같은 이름의 문자 스타일 속성이 다릅니다: '+wanted);
   }else{
    validateDrawingStyleName(shape.name);
    if(destination&&!importedDrawingStyles(destination))throw Error('현재 도면에는 새 문자 스타일을 안전하게 추가할 수 없습니다: '+wanted);
    staged.text.push(shape);
   }
   textSpellings.set(tk,hit?.name??shape.name);
  }
 }
 if(staged&&!Object.keys(staged.layers).length&&!state.layers)delete staged.layers;
 return {staged,spellings,textSpellings,changed:Boolean(importedLayers.size||staged?.text.length!==state?.text.length)};
}
function dmgStart(d){
 const owner=session,currentModel=model,currentMeta=meta,currentScale=lineTypeScale,currentStyles=documentStyles;
 const input=document.createElement('input');
 input.type='file';input.multiple=true;input.accept='.dxf,.dwg';
 const fail=error=>{if(session===owner){endCommand('DMG 합치기를 취소했습니다.');if(error)err(error.message);}};
 input.addEventListener('cancel',()=>fail(),{once:true});
 input.addEventListener('change',async()=>{
  try{
   const files=Array.from(input.files);
   if(!files.length){fail();return;}
   if(files.length>dmgFileCount||files.reduce((n,f)=>n+f.size,0)>dmgBatchBytes)
    throw Error('한 번에 최대 16개, 합계 128 MiB까지 선택할 수 있습니다.');
   msg('DMG: 선택한 파일을 브라우저에서 읽는 중입니다.');
   const added=[];let count=currentModel.length,styles=currentStyles,styleChanged=false;
   const boundsCurve=e=>{
    if(e.type==='CIRCLE'||e.type==='ARC')return [[e.a[0]-e.r,e.a[1]-e.r],[e.a[0]+e.r,e.a[1]+e.r]];
    if(e.type==='LWPOLYLINE')return polySegments(e).flatMap(boundsCurve);
    if(e.type==='TEXT')return dxtReviewTextPoints(e).concat([e.a]);
    return displayCurve(e);
   };
   let target=dmgDrawingBounds(currentModel,boundsCurve);
   const overlay=dmgDrawingBounds(currentMeta?.overlay??[],e=>e.type==='poly'?polyVisible(e):[e.a]);
   if(overlay)target=target?[Math.min(target[0],overlay[0]),Math.min(target[1],overlay[1]),Math.max(target[2],overlay[2]),Math.max(target[3],overlay[3])]:overlay;
   for(const file of files){
    if(session!==owner||model!==currentModel||meta!==currentMeta||documentStyles!==currentStyles)return;
    const format=file.name.match(/\.(dxf|dwg)$/i)?.[1].toLowerCase();
    if(!format)throw Error(file.name+': DXF 또는 DWG만 선택하세요.');
    checkDrawingInputSize(file.size,format);
    const bytes=await file.arrayBuffer();
    const drawing=format==='dwg'?await readDwg(bytes):readEnvelope(bytes);
    if(session!==owner||model!==currentModel||meta!==currentMeta||documentStyles!==currentStyles)return;
    count+=drawing.data.length;
    if(count>importedEntityMax)throw Error('편집 객체 30,000개 한도를 초과합니다.');
    try{
     const group=dmgPlan([{name:file.name,drawing}],target,boundsCurve);
     const checked=dmgCheckStyle(drawing,currentMeta,currentScale,styles);
     styles=checked.staged;styleChanged||=checked.changed;
     for(const item of group){
      item.layer=checked.spellings.get(item.layer.toUpperCase());
      if(item.type==='TEXT')item.textStyle=checked.textSpellings.get((item.textStyle??'Standard').toUpperCase());
     }
     const b=dmgDrawingBounds(group,boundsCurve);
     target=target?[Math.min(target[0],b[0]),target[1],b[2],Math.max(target[3],b[3])]:b;
     added.push(...group);
    }catch(error){throw Error(file.name+': '+error.message);}
   }
   d.added=added;d.count=files.length;d.currentModel=currentModel;d.currentMeta=currentMeta;d.currentStyles=currentStyles;d.styles=styleChanged?Object.freeze(styles):currentStyles;
   advanceCommand('confirm');
  }catch(error){fail(error);}
 },{once:true});
 try{input.click();}catch(error){fail(error);}
}
if(typeof module!=='undefined')module.exports={dmgDrawingBounds,dmgPlan};
else registerCommand('DMG',[],{start:'choose',onStart:dmgStart,stages:{
 choose:{kind:'text',prompt:'DMG: 합칠 DXF 또는 DWG 파일을 선택하세요.',accept:()=>undefined},
 confirm:{kind:'text',empty:'accept',prompt:d=>'DMG: '+d.count+'개 파일 · 객체 '+d.added.length+'개 · 현재 도면 오른쪽에 배치. Enter 적용 / Esc 취소.',
  accept:(d,value)=>{
   if(value!==undefined)throw Error('Enter로 적용하거나 Esc로 취소하세요.');
   if(model!==d.currentModel||meta!==d.currentMeta||documentStyles!==d.currentStyles)throw Error('현재 도면이 바뀌었습니다. DMG를 다시 실행하세요.');
   applyGeometry({add:d.added,styles:d.styles});documentStyles=d.styles;fit();
   return done('DMG: '+d.count+'개 파일 · 객체 '+d.added.length+'개를 추가했습니다. 한 번에 되돌릴 수 있습니다.');
  }}
}});

"use strict";
const userCommandKey='draftops-command-workspace-v1';
const defaultRibbonGroups=['files','workflow','draw','edit','annotation','properties'];
const ribbonTitles={files:'파일',workflow:'작업 도구',draw:'그리기',edit:'수정',annotation:'주석',properties:'특성'};
const userShortcutName=/^[A-Z0-9가-힣_-]{1,24}$/u;
const directUiCommands=['DIMREF','UNDO','REDO','MREDO','COMMUNITY','PROFILE','OPTIONS','PROPERTIES','PROPERTIESCLOSE','COMMANDLINE',
 'OSNAP','ORTHO','GRID','FIT','SEL','PLOT','PREVIEW','REDRAW','REDRAWALL','REGENALL','CUSTOMIZE','ALIASEDIT',
 'NEW','QNEW','OPEN','SAVE','QSAVE','SAVEAS'];
// A profile created before these names were added may already use them as aliases.
// Additional toolbar controls register once, using stable keys. Layout storage only
// records positions; it does not recreate controls or route CAD commands itself.
let layoutBase=new Map(),layoutDraft=null,layoutDrag=null;
const layoutShortcutLimit=100;
const newWorkflowTools=new Set(['BASE:DXTAUDIT','BASE:TEXTTRANSLATE','BASE:DMG']);
const layoutQuickIds=['load','site-info','prop-toggle'],layoutQuickKeys=layoutQuickIds.map(id=>'BASE:'+id);
function initRibbonLayout(){
 const ribbon=$('ribbon'),parking=document.createElement('div'),custom=document.createElement('div');
 parking.className='toolbar-park';parking.hidden=true;custom.id='ribbon-custom';custom.hidden=true;
 for(const [groupId,group] of ribbonGroups){
  if(!group)continue;
  const tools=group.querySelector('.tools');
  if(tools.classList.contains('quick')){
   layoutBase.set('BASE:properties',{label:'레이어·선 속성',node:tools,parent:group,before:group.querySelector('small'),groupId});
   continue;
  }
  for(const node of tools.querySelectorAll(':scope > button')){
   const descriptor=node.id||node.dataset.mode||node.dataset.op;
   if(!descriptor)continue;
   const name=[...node.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
   layoutBase.set('BASE:'+descriptor,{label:name,node,parent:tools,before:null,groupId});
  }
 }
 const quick=$('settings-group').querySelector('.quick-actions');
 for(const [i,id] of layoutQuickIds.entries()){
  const node=$(id);
  if(!node)continue;
  layoutBase.set('BASE:'+id,{label:['APPLOAD','정보','속성'][i],node,parent:quick,before:null,groupId:null});
 }
 ribbon.append(custom,parking);
 const dialog=$('ui-layout-dialog');
 $('profile-layout').onclick=()=>{$('profile-dialog').close();openRibbonLayout();};
 $('layout-close').onclick=()=>$('ui-layout-dialog').close();
 $('layout-cancel').onclick=$('layout-close').onclick;
 dialog.addEventListener('close',()=>{layoutDrag=null;$('profile').focus({preventScroll:true});});
 $('layout-count').onchange=e=>{
  const count=Number(e.target.value),old=layoutDraft.rows;
  layoutDraft.rows=Array.from({length:count},(_,i)=>old[i]??[]);
  if(old.length>count)layoutDraft.rows[count-1].push(...old.slice(count).flat());
  refreshRibbonLayoutEditor('layout-count');
 };
 $('layout-add').onclick=()=>{
  const select=$('layout-command'),value=select.value;
  if(!value)return;
  if([layoutDraft.hidden,layoutDraft.quick,...layoutDraft.rows].some(row=>row.includes(value)))return;
  if([layoutDraft.hidden,layoutDraft.quick,...layoutDraft.rows].flat().filter(key=>key.startsWith('CMD:')).length>=layoutShortcutLimit){$('layout-result').textContent='추가 명령은 '+layoutShortcutLimit+'개까지 배치할 수 있습니다. 기본 도구는 별도입니다.';return;}
  const destination=Number($('layout-add-target').value);
  moveLayoutItem(value,destination);refreshRibbonLayoutEditor('layout-command');
  $('layout-result').textContent=lcUi('선택한 위치에 추가했습니다.');
 };
 $('layout-search').oninput=()=>refreshLayoutCommandOptions();
 const save=(layout,reset=false)=>{
  try{setCommandWorkspace({...commandWorkspace,...(reset?{order:defaultRibbonGroups.slice(),hidden:[]}:{}),layout});dialog.close();}
  catch(error){$('layout-result').textContent=error.message;}
 };
 $('layout-save').onclick=()=>save(layoutDraft);
 $('layout-reset').onclick=()=>save(null,true);
}
function normalizeRibbonLayout(raw){
 if(raw===undefined||raw===null)return null;
 if(!raw||![1,2].includes(raw.version)||!Array.isArray(raw.rows)||raw.rows.length<1||raw.rows.length>(raw.version===1?3:6)||
    raw.rows.some(row=>!Array.isArray(row))||!Array.isArray(raw.hidden)||(raw.version===2&&!Array.isArray(raw.quick))||
    raw.rows.reduce((n,row)=>n+row.length,raw.hidden.length+(raw.version===2?raw.quick.length:0))-(raw.version===2&&[...raw.rows.flat(),...raw.hidden,...raw.quick].includes('BASE:fit')?1:0)>(raw.version===1?80:layoutShortcutLimit+layoutBase.size))return null;
 // Invalid or future layout metadata cannot erase aliases and personal buttons.
 const known=new Set(),base=new Set(layoutBase.keys());
 let addedShortcutCount=0;
 const filter=row=>row.filter(key=>{
  if(typeof key!=='string'||known.has(key)||(raw.version===1&&layoutQuickKeys.includes(key)))return false;
  const native=key.startsWith('CMD:CAD:')?key.slice(8):'';
  const lsp=key.startsWith('CMD:LISP:')?key.slice(9):'';
  if(!base.has(key)&&!(native&&userShortcutName.test(native)&&isNativeCommand(native)&&!commands.get(native)?.internal)&&!(lsp&&userShortcutName.test(lsp)))return false;
  if(!base.has(key))addedShortcutCount++;
  known.add(key);return true;
 });
 const rows=raw.rows.map(filter),hidden=filter(raw.hidden);
 const quick=raw.version===1?layoutQuickKeys.slice():filter(raw.quick);
 if(raw.version===1)for(const key of quick)known.add(key);
 if(addedShortcutCount>layoutShortcutLimit)return null;
 // New registered actions appear in their original zone.
 for(const key of base)if(!known.has(key))(layoutQuickKeys.includes(key)?quick:newWorkflowTools.has(key)?hidden:rows[0]).push(key);
 return {version:2,rows,hidden,quick};
}
function renderRibbonLayout(){
 const ribbon=$('ribbon'),wrap=$('ribbon-custom'),parking=ribbon.querySelector('.toolbar-park');
 if(!wrap||!parking)return;
 const layout=commandWorkspace.layout,quick=$('settings-group').querySelector('.quick-actions');
 quick.querySelectorAll('[data-layout-generated]').forEach(node=>node.remove());
 ribbon.toggleAttribute('data-custom',Boolean(layout));wrap.hidden=!layout;
 if(!layout){
  for(const {node,parent,before} of layoutBase.values())parent.insertBefore(node,before);
  wrap.replaceChildren();
  return;
 }
 // Hidden native controls remain attached so existing application lookups stay valid.
 for(const {node} of layoutBase.values())parking.append(node);
 function appendTools(row,keys){
  for(const key of keys){
   const native=layoutBase.get(key);
   if(native){row.append(native.node);continue;}
   const target=key.slice(4),button=document.createElement('button');
   button.type='button';button.textContent=target.split(':')[1];button.title=target;button.dataset.layoutGenerated='';
   button.onclick=()=>{
    if(job||session){err('현재 명령을 먼저 종료하세요.');return;}
    if(target.startsWith('LISP:')&&!lspCommands.has(target.slice(5))){err('APPLOAD에서 이 리습을 먼저 불러오세요.');return;}
    submit(target);
   };
   row.append(button);
  }
 }
 appendTools(quick,layout.quick);
 wrap.replaceChildren(...layout.rows.map((keys,i)=>{
  const row=document.createElement('div');row.className='toolbar-row tools';
  row.setAttribute('role','group');row.setAttribute('aria-label',lcPair('제도 도구 '+(i+1)+'줄','Drafting tools row '+(i+1)));
  appendTools(row,keys);return row;
 }));
}
function moveLayoutItem(key,row,anchor=null,after=false){
 const lists=[layoutDraft.hidden,layoutDraft.quick,...layoutDraft.rows];
 for(const list of lists){const i=list.indexOf(key);if(i>=0)list.splice(i,1);}
 const dest=row===-1?layoutDraft.hidden:row===-2?layoutDraft.quick:layoutDraft.rows[row];
 const i=anchor===null?-1:dest.indexOf(anchor);
 dest.splice(i<0?dest.length:i+(after?1:0),0,key);
}
function openRibbonLayout(){
 const active=commandWorkspace.layout;
 layoutDraft=active?{version:2,rows:active.rows.map(row=>row.slice()),hidden:active.hidden.slice(),quick:active.quick.slice()}:
  {version:2,rows:[[...layoutBase].filter(([,v])=>v.groupId&&!commandWorkspace.hidden.includes(v.groupId)).sort(([,a],[,b])=>commandWorkspace.order.indexOf(a.groupId)-commandWorkspace.order.indexOf(b.groupId)).map(([key])=>key)],
   hidden:[...layoutBase].filter(([,v])=>v.groupId&&commandWorkspace.hidden.includes(v.groupId)).map(([key])=>key),quick:layoutQuickKeys.slice()};
 $('layout-search').value='';$('layout-result').textContent='';refreshRibbonLayoutEditor();$('ui-layout-dialog').showModal();$('layout-count').focus({preventScroll:true});
}
function refreshRibbonLayoutEditor(focusId=null){
 $('layout-count').value=String(layoutDraft.rows.length);
 const rowName=i=>i===-2?lcUi('상단 빠른 도구'):i===-1?lcUi('숨김'):lcPair((i+1)+'줄','Row '+(i+1));
 function dropAt(e){
  const region=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-layout-row]');
  if(!region)return null;
  const item=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-layout-key]');
  const bounds=item?.getBoundingClientRect();
  return {row:Number(region.dataset.layoutRow),key:item?.dataset.layoutKey??null,after:bounds&&e.clientY>bounds.top+bounds.height/2,target:item??region};
 }
 const list=[[-2,layoutDraft.quick],...layoutDraft.rows.map((items,i)=>[i,items]),[-1,layoutDraft.hidden]];
 const placement=$('layout-add-target'),previous=placement.value;
 placement.replaceChildren(...list.filter(([id])=>id!==-1).map(([id])=>new Option(rowName(id),String(id))));
 placement.value=[...placement.options].some(o=>o.value===previous)?previous:'0';
 $('layout-rows').replaceChildren(...list.map(([i,items])=>{
  const section=document.createElement('section'),heading=document.createElement('h3'),ul=document.createElement('ul');
  section.className='layout-row';section.dataset.layoutRow=i;
  heading.textContent=rowName(i);ul.setAttribute('aria-label',lcPair(rowName(i)+' 도구',rowName(i)+' tools'));section.append(heading,ul);
  for(const [pos,key] of items.entries()){
   const li=document.createElement('li'),span=document.createElement('span'),name=layoutBase.has(key)?lcUi(layoutBase.get(key).label):key.split(':')[2];
   const stableId='layout-item-'+key,grip=document.createElement('button');
   li.dataset.layoutKey=key;span.textContent=name;
   grip.type='button';grip.dataset.layoutGrip='';grip.id=stableId+'-grip';grip.textContent='⠿';grip.setAttribute('aria-label',lcPair(name+' 끌어서 이동','Drag '+name));grip.setAttribute('aria-describedby','ui-layout-title');
   grip.onpointerdown=e=>{if(e.button!==0)return;layoutDrag={key,pointerId:e.pointerId,target:null};grip.setPointerCapture(e.pointerId);};
   grip.onpointermove=e=>{
    if(layoutDrag?.pointerId!==e.pointerId)return;
    const target=dropAt(e)?.target??null;if(target===layoutDrag.target)return;
    layoutDrag.target?.classList.remove('layout-drop');layoutDrag.target=target;target?.classList.add('layout-drop');
   };
   grip.onlostpointercapture=()=>{layoutDrag?.target?.classList.remove('layout-drop');layoutDrag=null;};
   grip.onpointerup=e=>{
    if(layoutDrag?.pointerId!==e.pointerId)return;
    const drop=dropAt(e);layoutDrag.target?.classList.remove('layout-drop');layoutDrag=null;
    if(!drop||drop.key===key)return;
    if(grip.hasPointerCapture(e.pointerId))grip.releasePointerCapture(e.pointerId);
    moveLayoutItem(key,drop.row,drop.key,drop.after);refreshRibbonLayoutEditor(grip.id);
   };
   const button=(text,label,delta)=>{
    const b=document.createElement('button');b.type='button';b.textContent=text;b.setAttribute('aria-label',name+' '+lcUi(label));
    b.id=stableId+'-'+label;b.disabled=pos+delta<0||pos+delta>=items.length;
    b.onclick=()=>{[items[pos],items[pos+delta]]=[items[pos+delta],items[pos]];refreshRibbonLayoutEditor(b.id);};return b;
   };
   const select=document.createElement('select');select.id=stableId+'-row';select.setAttribute('aria-label',lcPair(name+' 줄 선택','Choose a row for '+name));
   for(const [row] of list)select.add(new Option(rowName(row),String(row),false,row===i));
   select.onchange=e=>{moveLayoutItem(key,Number(e.target.value));refreshRibbonLayoutEditor(select.id);};
   li.append(grip,span,button('↑','앞으로',-1),button('↓','뒤로',1),select);
   if(key.startsWith('CMD:')){
    const remove=document.createElement('button');remove.type='button';remove.textContent=lcUi('삭제');remove.setAttribute('aria-label',lcPair(name+' 도구 삭제','Remove '+name));
    remove.onclick=()=>{items.splice(pos,1);refreshRibbonLayoutEditor('layout-command');};li.append(remove);
   }
   ul.append(li);
  }
  return section;
 }));
 refreshLayoutCommandOptions();
 if(focusId){const element=$(focusId);(element?.disabled?element.closest('li')?.querySelector('[data-layout-grip]'):element)?.focus({preventScroll:true});}
}
function refreshLayoutCommandOptions(){
 const add=$('layout-command'),present=new Set([...layoutDraft.rows.flat(),...layoutDraft.hidden,...layoutDraft.quick]),current=add.value;
 const term=$('layout-search').value.trim().toUpperCase();
 const native=[...new Set([...commands.keys(),...directUiCommands])].filter(k=>userShortcutName.test(k)&&!commands.get(k)?.internal&&!layoutBase.has('BASE:'+k)).sort().map(k=>['CMD:CAD:'+k,k]);
 const lisp=[...lspCommands].filter(k=>userShortcutName.test(k)).sort().map(k=>['CMD:LISP:'+k,k+' (LISP)']);
 const options=[...native,...lisp].filter(([key,label])=>!present.has(key)&&key!=='CMD:CAD:COMMUNITY'&&(!term||label.toUpperCase().includes(term)));
 add.replaceChildren(new Option(lcUi(options.length?'추가할 명령 선택':'일치하는 명령 없음'),''),...options.map(([key,label])=>new Option(label,key)));
 if(options.some(([key])=>key===current))add.value=current;
}

const compatibleAliasKeys=new Set(['NEW','QNEW','OPEN','SAVE','QSAVE','SAVEAS','ID','TEXTEDIT','ORTHO','MREDO','BREAKATPOINT']);
const isReservedCommandKey=key=>isNativeCommand(key)&&!compatibleAliasKeys.has(key);
let commandWorkspace={aliases:{},favorites:[],order:defaultRibbonGroups.slice(),hidden:[]};
let ribbonGroups;
function isNativeCommand(key){return commands.has(key)||directUiCommands.includes(key);}
function normalizeUserTarget(raw){
 const text=String(raw??'').trim().toUpperCase();
 if(['`TA','`CA','`TAP','ROR','`ROR'].includes(text))return text;
 if(text.startsWith('LISP:')&&userShortcutName.test(text.slice(5)))return text;
 const key=text.replace(/^CAD:/,'');
 if(!userShortcutName.test(key)||(!isNativeCommand(key)||commands.get(key)?.internal))throw Error('기본 명령 이름 또는 LISP:명령 형태로 입력하세요.');
 return 'CAD:'+key;
}
function normalizeCommandWorkspace(data){
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('명령 설정 형식이 올바르지 않습니다.');
 const entries=Object.entries(data.aliases??{}),out=Object.create(null);
 if(entries.length>120)throw Error('명령 별칭은 120개까지 등록할 수 있습니다.');
 for(const [raw,value] of entries){
  const key=raw.trim().toUpperCase();
  if(!userShortcutName.test(key)||isReservedCommandKey(key)||Object.hasOwn(out,key))throw Error('기본 명령 전체 이름 또는 중복 이름은 별칭으로 쓸 수 없습니다: '+key);
  out[key]=normalizeUserTarget(value);
 }
 const favorites=data.favorites??[];
 if(!Array.isArray(favorites)||favorites.length>12)throw Error('상단 버튼은 12개까지 등록할 수 있습니다.');
 const shortcuts=favorites.map(row=>{
  if(!row||typeof row.label!=='string'||!row.label.trim()||row.label.trim().length>24)throw Error('버튼 이름은 1~24자로 입력하세요.');
  return {label:row.label.trim(),target:normalizeUserTarget(row.target)};
 });
 const groups=Array.isArray(data.order)?data.order.filter(key=>defaultRibbonGroups.includes(key)):[];
 const hidden=Array.isArray(data.hidden)?[...new Set(data.hidden.filter(key=>defaultRibbonGroups.includes(key)))]:[];
 return {aliases:out,favorites:shortcuts,order:[...new Set([...groups,...defaultRibbonGroups])],hidden,layout:normalizeRibbonLayout(data.layout)};
}
function setCommandWorkspace(raw){
 const next=normalizeCommandWorkspace(raw);
 localStorage.setItem(userCommandKey,JSON.stringify(next));commandWorkspace=next;renderCommandWorkspace();
}
function resolveUserCommand(text){
 if(typeof text!=='string'||text.includes(':'))return text;
 return Object.hasOwn(commandWorkspace.aliases,text)?commandWorkspace.aliases[text]:text;
}
function renderCommandWorkspace(){
 if(!ribbonGroups)return;
 const ribbon=$('ribbon');
 for(const key of commandWorkspace.order){
  const n=ribbonGroups.get(key);if(n){n.hidden=commandWorkspace.hidden.includes(key);ribbon.append(n);}
 }
 const bar=$('personal-tools'),buttons=commandWorkspace.favorites.map(({label,target})=>{
  const b=document.createElement('button');b.type='button';b.textContent=label;b.title=target;b.onclick=()=>{if(job||session){err('현재 명령을 먼저 종료하세요.');return;}submit(target);};return b;
 });
 bar.replaceChildren(...buttons);bar.hidden=buttons.length===0;renderRibbonLayout();
}
function openCommandWorkspace(){
 if(job||session){err('현재 명령을 먼저 종료하세요.');return;}
 $('commands-result').textContent='';refreshCommandEditor();$('commands-dialog').showModal();
}
function refreshCommandEditor(){
 const info=$('commands-targets');
 const keys=[...new Set([...commands.keys(),...directUiCommands])].filter(k=>userShortcutName.test(k)&&!commands.get(k)?.internal);
 info.replaceChildren(...[...keys.sort(),...lspCommands].map((key,index)=>{
  const o=document.createElement('option');o.value=index<keys.length?key:'LISP:'+key;return o;
 }));
 const feedback=$('commands-result');
 const update=(next,message)=>{
  try{setCommandWorkspace(next);feedback.textContent=message;refreshCommandEditor();}
  catch(error){feedback.textContent=error.message;}
 };
 const line=(text,buttons)=>{
  const row=document.createElement('li'),span=document.createElement('span');span.textContent=text;row.append(span,...buttons);return row;
 };
 const action=(text,label,work,disabled=false)=>{
  const b=document.createElement('button');b.type='button';b.textContent=lcUi(text);b.setAttribute('aria-label',label);b.disabled=disabled;b.onclick=work;return b;
 };
 const move=(list,index,delta)=>{
  const next=list.slice();[next[index],next[index+delta]]=[next[index+delta],next[index]];return next;
 };
 const moveButtons=(name,index,count,fn)=>[
  action('↑',name+' 위로',()=>fn(-1),index===0),action('↓',name+' 아래로',()=>fn(1),index===count-1)];
 const safe=commandWorkspace;
 $('alias-items').replaceChildren(...Object.entries(safe.aliases).sort().map(([key,target])=>line(key+' → '+target,[
  action('삭제',key+' 별칭 삭제',()=>{const aliases={...safe.aliases};delete aliases[key];update({...safe,aliases},'별칭을 삭제했습니다.');})
 ])));
 $('favorite-items').replaceChildren(...safe.favorites.map(({label,target},i)=>line(label+' · '+target,[
  ...moveButtons(label,i,safe.favorites.length,d=>update({...safe,favorites:move(safe.favorites,i,d)},'버튼 순서를 저장했습니다.')),
  action('삭제',label+' 버튼 삭제',()=>update({...safe,favorites:safe.favorites.filter((_,j)=>i!==j)},'버튼을 삭제했습니다.'))
 ])));
 $('ribbon-items').replaceChildren(...safe.order.map((key,i)=>{
  const title=lcUi(ribbonTitles[key]),hidden=safe.hidden.includes(key);
  return line(title+(hidden?' · '+lcUi('숨김'):''),[
   ...moveButtons(title,i,safe.order.length,d=>update({...safe,order:move(safe.order,i,d)},'리본 순서를 저장했습니다.')),
   action(hidden?'표시':'숨기기',title+(hidden?' 표시':' 숨기기'),()=>update({...safe,hidden:hidden?safe.hidden.filter(x=>x!==key):[...safe.hidden,key]},'리본 표시를 저장했습니다.'))
  ]);
 }));
}
// Deliberately exchange only common CAD command aliases, never PGP shell lines.
const portablePgpCommands=new Set(('LINE ARC CIRCLE RECTANG PLINE ELLIPSE POINT MTEXT HATCH MOVE COPY ROTATE SCALE MIRROR ERASE OFFSET TRIM EXTEND FILLET CHAMFER STRETCH BREAK JOIN LENGTHEN EXPLODE PEDIT POLYGON ARRAY DIVIDE ALIGN DIMLINEAR DIMALIGNED DIST WBLOCK PROPERTIES UNDO REDO').split(' '));
const pgpKey=/^[A-Z0-9_-]{1,24}$/;
function readPersonalPgp(text,current){
 const aliases={...current},pending=Object.create(null);
 let ignored=0,conflicts=0;
 for(const line of text.replace(/^\uFEFF/,'').split(/\r\n|\n|\r/)){
  const s=line.trim();if(!s||s.startsWith(';'))continue;
  const m=/^([A-Z0-9_-]{1,24})\s*,\s*\*([A-Z0-9_-]{1,24})\s*(?:;.*)?$/i.exec(s);
  if(!m){ignored++;continue;}
  const key=m[1].toUpperCase(),cmd=m[2].toUpperCase();
  if(!portablePgpCommands.has(cmd)||!isNativeCommand(cmd)||commands.get(cmd)?.internal||isReservedCommandKey(key)){ignored++;continue;}
  pending[key]='CAD:'+cmd; // Desktop PGP: last definition wins within the imported file.
 }
 for(const [key,value] of Object.entries(pending)){
  if(Object.hasOwn(aliases,key)){if(aliases[key]!==value)conflicts++;else ignored++;continue;}
  if(Object.keys(aliases).length>=120){ignored++;continue;}
  aliases[key]=value;
 }
 return {aliases,added:Object.keys(aliases).length-Object.keys(current).length,ignored,conflicts};
}
function writePersonalPgp(aliases){
 const lines=[],excludes=[];
 for(const [key,target] of Object.entries(aliases).sort()){
  const cmd=target.startsWith('CAD:')?target.slice(4):'';
  if(pgpKey.test(key)&&portablePgpCommands.has(cmd)&&isNativeCommand(cmd))lines.push(key+', *'+cmd);
  else excludes.push(key);
 }
 return {text:['; LispCraft CAD - portable user aliases','; Merge these lines into a backup copy of your CAD user PGP.','; Shell commands, LISP source and application settings are not included.',...lines,''].join('\r\n'),count:lines.length,excluded:excludes.length};
}
function initPgpTransfer(){
 const result=$('commands-result'),file=$('pgp-file');
 $('pgp-import').onclick=()=>file.click();
 file.onchange=async event=>{
  const picked=event.target.files[0];event.target.value='';if(!picked)return;
  try{
   if(!/\.pgp$/i.test(picked.name)||picked.size>262144)throw Error('256KB 이하 .pgp 파일을 선택하세요.');
   const raw=await picked.arrayBuffer();let text;
   try{text=new TextDecoder('utf-8',{fatal:true}).decode(raw);}catch{text=new TextDecoder('euc-kr').decode(raw);}
   const review=readPersonalPgp(text,commandWorkspace.aliases);
   if(review.added){setCommandWorkspace({...commandWorkspace,aliases:review.aliases});refreshCommandEditor();}
   result.textContent='PGP 가져오기 · 새 별칭 '+review.added+'개 · 기존 설정 유지 '+review.conflicts+'개 · 제외 '+review.ignored+'줄';
  }catch(error){result.textContent=error.message;}
 };
 $('pgp-export').onclick=()=>{
  const resultData=writePersonalPgp(commandWorkspace.aliases);
  if(!resultData.count){result.textContent='정식 CAD에 보낼 공통 기본 명령 별칭이 없습니다.';return;}
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([resultData.text],{type:'text/plain'}));
  a.href=url;a.download='LispCraft-user-aliases.pgp';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
  result.textContent='PGP 사본 '+resultData.count+'개 · 웹 전용 또는 LISP 대상 제외 '+resultData.excluded+'개';
 };
}

function initCommandWorkspace(){
 ribbonGroups=new Map(defaultRibbonGroups.map((id,i)=>[id,$('ribbon').children[i]]));
 for(const [key,group] of ribbonGroups)if(group)group.dataset.workspaceGroup=key;
 initRibbonLayout();
 try{const saved=storedData(userCommandKey);if(saved)commandWorkspace=normalizeCommandWorkspace(saved);}catch{}
 renderCommandWorkspace();initPgpTransfer();
 $('profile-commands').onclick=()=>{$('profile-dialog').close();openCommandWorkspace();};
 $('commands-done').onclick=()=>$('commands-dialog').close();
 const save=(data,message)=>{
  try{setCommandWorkspace(data);refreshCommandEditor();$('commands-result').textContent=message;}
  catch(error){$('commands-result').textContent=error.message;}
 };
 $('alias-form').onsubmit=ev=>{
  ev.preventDefault();
  const key=$('alias-name').value.trim().toUpperCase(),target=$('alias-target').value;
  if(!userShortcutName.test(key)){$('commands-result').textContent='별칭은 한글·영문·숫자·-·_로 입력하세요.';return;}
  save({...commandWorkspace,aliases:{...commandWorkspace.aliases,[key]:target}},'별칭을 저장했습니다. 다시 입력하면 같은 별칭을 수정할 수 있습니다.');
 };
 $('favorite-form').onsubmit=ev=>{
  ev.preventDefault();save({...commandWorkspace,favorites:[...commandWorkspace.favorites,{label:$('favorite-name').value,target:$('favorite-target').value}]},'상단 버튼을 추가했습니다.');
 };
 $('commands-reset').onclick=()=>{if(confirm('개인 명령 별칭과 도구 배치를 기본값으로 되돌릴까요?'))save({},'기본값으로 되돌렸습니다.');};
}

"use strict";
const $=id=>document.getElementById(id), cv=$('view'), ctx=cv.getContext('2d'), cmd=$('cmd'), status=$('status'), log=$('log'), error=$('error');
let zoom=1, ox=0, oy=0, width=0,height=0, model=[],selected=new Set(),mode='SEL',snap=true,mouse=null,snapped=null,drag=null,job=null,forms=[],history=[],dirty=false,filename='LispCraft-연습',sourceName='로드된 리습 없음',meta=null;
let documentStyles=Object.freeze(blankDrawingStyles()),currentStyle={},overCanvas=false,grid=true,gridSnap=false,gridSpacing=10,windowStart=null,lineTypeScale=1,coordPrecision=3,showGrips=true,pickbox=10,aperture=16,tracking=true,trackingExplicit=false;
let referenceNotes=new Map();
const commandTranscript=[],commandInputs=[];
let gripPulse=null;
let inputHistoryAt=0,inputDraft='',redoHistory=[],viewHistory=[],pointerFrame=0,lastWheel=0,middleClick=null;
let ortho=false,snapModes=[...SNAP_DEFAULT],snapOverride=null,snapResult=null,lastCommand='';
const draftKey='draftops-drawing-03';
let commandHistoryHeight=32,propertiesOpen=!matchMedia('(max-width: 590px)').matches;
try{readProfileOptions(storedData(draftKey));}catch{}
const prefKey='draftops-rc-suite-preview-v1';let prefs={};try{prefs=JSON.parse(localStorage.getItem(prefKey)||'{}')??{}}catch{}
function refreshCommandHistory(){
 const recent=$('command-history'),expanded=$('history-content');
 const duplicate=commandTranscript.at(-1)===status.textContent||error.textContent&&commandTranscript.at(-1)==='오류: '+error.textContent;
 const lines=duplicate?commandTranscript.slice(0,-1):commandTranscript;
 for(const [area,output] of [[recent,lines.join('\n')],[expanded,commandTranscript.join('\n')]]){
  if(area.textContent===output)continue;
  area.replaceChildren(...output.split('\n').flatMap((line,i)=>{
   const node=document.createElement('span');
   if(line.startsWith('오류:'))node.className='history-error';
   node.textContent=line;return i?[document.createTextNode('\n'),node]:[node];
  }));
  area.scrollTop=area.scrollHeight;
 }
}
function recordCommandLine(value,repeat=false){
 if(value&&(repeat||commandTranscript.at(-1)!==value)){
  commandTranscript.push(value);
  if(commandTranscript.length>300)commandTranscript.shift();
 }
 refreshCommandHistory();
}
const msg=s=>{status.textContent=s;recordCommandLine(s);};
const err=s=>{error.textContent=s;if(s)recordCommandLine('오류: '+s);};
const w2s=p=>[p[0]*zoom+ox,oy-p[1]*zoom],s2w=(x,y)=>point((x-ox)/zoom,(oy-y)/zoom);
const pp=p=>p.slice(0,2).map(v=>v.toFixed(coordPrecision)).join(', ');
function beginChange(){
 const change={model,lastDim,lineTypeScale,documentStyles,currentStyle,referenceNotes,token:{}};
 redoHistory=[];history.push(change);if(history.length>40)history.shift();dirty=true;
 return change.token;
}
function restoreChange(change){model=change.model;lastDim=change.lastDim;lineTypeScale=change.lineTypeScale;documentStyles=change.documentStyles;currentStyle=change.currentStyle??{};referenceNotes=change.referenceNotes??new Map();dirty=true;}
function reset(data,n,envelope=null){
 drawingPointMode=0;drawingPointSize=0;lastCircleRadius=null;previousCommandSelection=[];
 drawingOrigin=null;referenceNotes=new Map();meta=envelope;documentStyles=Object.freeze(envelope?importedDrawingStyles(envelope):blankDrawingStyles());lineTypeScale=envelope?.lineTypeScale??1;lastDim=null;currentStyle={};
 $('quick-color').value='256';$('quick-type').value='BYLAYER';
 stop();clearDxt();model=data;selected.clear();history=[];redoHistory=[];viewHistory=[];filename=n;dirty=false;
 propsKey='';fit(false);
}
function undo(count=1){
 if(!Number.isSafeInteger(count))count=1;
 if(job){msg('실행 중인 리습을 먼저 종료하세요.');return;}
 if(session?.name==='LINE'&&session.data.steps?.length){submit('U');return;}
 if(session?.name==='COPY'&&session.transaction.changed)endCommand();
 if(session){msg('실행 중인 명령을 먼저 종료하세요.');return;}
 const steps=Math.min(count,history.length);
 if(steps){
  for(let i=0;i<steps;i++){redoHistory.push({model,lastDim,lineTypeScale,documentStyles,currentStyle,referenceNotes});restoreChange(history.pop());}
  selected.clear();msg(steps===1?'이전 상태로 되돌렸습니다.':steps+'개 작업을 되돌렸습니다.');
 }
 else msg('되돌릴 변경이 없습니다.');
 render();
}
function redo(count=1){
 if(!Number.isSafeInteger(count))count=1;
 if(job||session){msg('실행 중인 명령을 먼저 종료하세요.');return;}
 if(!redoHistory.length){msg('다시 실행할 변경이 없습니다.');return;}
 const steps=Math.min(count,redoHistory.length);
 for(let i=0;i<steps;i++){
  history.push({model,lastDim,lineTypeScale,documentStyles,currentStyle,referenceNotes,token:{}});
  restoreChange(redoHistory.pop());
 }
 selected.clear();msg(steps===1?'변경을 다시 실행했습니다.':steps+'개 작업을 다시 실행했습니다.');render();
}
function rememberView(){
 if(viewHistory.at(-1)?.every((v,i)=>v===[zoom,ox,oy][i]))return;
 viewHistory.push([zoom,ox,oy]);if(viewHistory.length>24)viewHistory.shift();
}
function previousView(){
 if(!viewHistory.length)throw Error('이전 화면이 없습니다.');
 [zoom,ox,oy]=viewHistory.pop();refreshSnap();render();
}
const displayCurves=new WeakMap();
function displayCurve(e){
 if(!displayCurves.has(e))displayCurves.set(e,curve(e));
 return displayCurves.get(e);
}
const sketchBoundsCache=new WeakMap();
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
const importedFitZoom=new WeakMap();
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
// Only known local font families: an untrusted DXF font name never becomes a URL or CSS.
const cadLocalFonts=new Map([
 ['arial',['Arial','sans-serif']],['arial.ttf',['Arial','sans-serif']],['arialbd.ttf',['Arial','sans-serif','bold']],
 ['times new roman',['Times New Roman','serif']],['times.ttf',['Times New Roman','serif']],['timesbd.ttf',['Times New Roman','serif','bold']],
 ['courier new',['Courier New','monospace']],['cour.ttf',['Courier New','monospace']],['courbd.ttf',['Courier New','monospace','bold']],
 ['tahoma',['Tahoma','sans-serif']],['tahoma.ttf',['Tahoma','sans-serif']],
 ['malgun gothic',['Malgun Gothic','sans-serif']],['malgun.ttf',['Malgun Gothic','sans-serif']],['malgunbd.ttf',['Malgun Gothic','sans-serif','bold']]
]);
function cadTextFont(e,px){
 const name=e.textStyle??'Standard';
 const font=documentStyles?.text?findDrawingStyle(documentStyles.text,name)?.font:
  meta?.lispSymbolTables?.STYLE?.find(row=>row.some(([c,v])=>c===2&&String(v).toUpperCase()===name.toUpperCase()))?.find(([c])=>c===3)?.[1];
 const base=String(font??'').split(/[\\/]/).at(-1).trim().toLowerCase();
 const local=cadLocalFonts.get(base);
 return local?(local[2]?local[2]+' ':'')+px+'px "'+local[0]+'", '+local[1]:px+'px sans-serif';
}
const dimensionFontSize=e=>Math.max(1,Math.min(512,e.h*zoom));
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
const importedPathBounds=new WeakMap();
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
function textBoxHits(e,corners,inside,cross){
 const [x,y]=w2s(e.a),c=Math.cos(e.angle),s=Math.sin(e.angle);
 const local=corners.map(p=>annotationPoint(e,p));
 const bounds=annotationBoxes(e);
 const hits=([l,t,r,b])=>{
  const outline=[[l,t],[r,t],[r,b],[l,b]].map(([u,v])=>[x+u*c+v*s,y-u*s+v*c]);
  if(!cross)return outline.every(inside);
  const overlaps=(box,lo,hi,axis)=>{
   const coords=box.map(p=>p[axis]);return Math.min(...coords)<=hi&&Math.max(...coords)>=lo;
  };
  const screen=corners.map(w2s);
  return overlaps(local,l,r,0)&&overlaps(local,t,b,1)&&
   overlaps(outline,screen[0][0],screen[2][0],0)&&overlaps(outline,screen[0][1],screen[2][1],1);
 };
 return bounds.length>0&&(cross?bounds.some(hits):bounds.every(hits));
}
function hit(p,pickable=model){
 let target,filled,best=Infinity;
 const margin=Math.max(.5,pickbox/2)/zoom;
 for(let i=pickable.length-1;i>=0;i--){
  const e=pickable[i];
  if(!sketchIntersects(e,p[0]-margin,p[1]-margin,p[0]+margin,p[1]+margin))continue;
  if(fillShape(e)){if(!filled&&insideFill(e,p))filled=e;continue;}
  if(e.type==='INSERT'){
   if(archivedInsertParts(e).some(part=>norm2(vv(p,onCurve(p,part)))<=Math.max(.5,pickbox/2)/zoom))return e;
   continue;
  }
  if(e.type==='TEXT'&&textHit(e,p))return e;
  if(e.type==='DIMENSION'){
   const parts=dimensionParts(e,documentStyles);
   if(parts.some(part=>part.type==='TEXT'?textHit(part,p,true):part.type==='SOLID'?insideFill(part,p):norm2(vv(p,onCurve(p,part)))<=Math.max(.5,pickbox/2)/zoom))return e;
   continue;
  }
  const [dx,dy]=vv(p,['TEXT','POINT'].includes(e.type)?e.a:onCurve(p,e));
  const d=norm2([dx,dy]);
  if(Math.max(Math.abs(dx),Math.abs(dy))<=Math.max(.5,pickbox/2)/zoom&&d<best){best=d;target=e;}
 }
 return target??filled;
}
function gripHit(p){
 let target,best=7/zoom;
 for(const e of model)if(selected.has(e.id))for(const grip of entityGrips(e)){
  const distance=norm2(vv(p,grip.p));
  if(distance<best){best=distance;target={e,grip};}
 }
 return target;
}
function selectionMethod(){
 const kind=job?job.need?.kind:stage()?.kind;
 if(kind==='selection'||!session&&!job)return 'SSGET';
 return kind==='entity'?'ENTSEL':null;
}
function selecting(){return selectionMethod()==='SSGET';}
function selectAll(){selected=new Set(lispAllIds());render();}
let trackAnchors=[],trackCandidate=null,trackTimer=0,trackingResult=null;
function clearTracking(){
 if(trackTimer)clearTimeout(trackTimer);
 trackTimer=0;trackCandidate=null;trackAnchors=[];trackingResult=null;
}
function getOsMode(){
 return snapModes.reduce((mask,key)=>mask|(SNAP_BITS[key]??0),snap?0:16384);
}
function setOsMode(value){
 if(!Number.isInteger(value)||value<0||value>32767)throw Error('OSMODE는 0~32767 사이 정수입니다.');
 snapModes=Object.keys(SNAP_BITS).filter(key=>value&SNAP_BITS[key]);
 snap=!(value&16384);
 for(const checkbox of document.querySelectorAll('[data-snap]'))checkbox.checked=snapModes.includes(checkbox.dataset.snap);
 clearTracking();settings();
 return done('OSMODE = '+getOsMode());
}
function acquireTrack(modes,result){
 let next=null;
 if(tracking&&result&&result.key!=='NEA')next={p:result.p};
 if(modes.includes('EXT')){
  const end=snapPick(mouse,nearbySnapEntities(mouse,model,['END']),['END'],aperture/zoom,stageBase());
  if(end?.source)next={p:end.p,source:end.source,type:'EXT'};
 }
 if(!next&&modes.includes('PAR')&&stageBase()){
  const e=hit(mouse);
  if(e?.type==='LINE'||e?.type==='XLINE'||e?.type==='RAY')next={p:mouse,source:e,type:'PAR'};
 }
 const same=(a,b)=>a&&b&&a.source===b.source&&a.type===b.type&&norm2(vv(a.p,b.p))<.5/zoom;
 if(same(next,trackCandidate))return;
 if(trackTimer)clearTimeout(trackTimer);
 trackTimer=0;trackCandidate=next;
 if(!next||trackAnchors.some(a=>same(a,next)))return;
 trackTimer=setTimeout(()=>{
  trackTimer=0;
  if(trackCandidate!==next||!isPickingPoint())return;
  trackAnchors=[...trackAnchors.slice(-1),next];
  refreshSnap();render();
 },110);
}
function findTracking(modes,base){
 if(snapOverride==='NON')return null;
 const axis=ortho&&stage()?.ortho&&base?orthoPoint(mouse,base):null;
 const tol=aperture/zoom*(axis?1.65:1);
 const h=tracking?trackAnchors.find(a=>a.type!=='PAR'&&Math.abs(a.p[1]-mouse[1])<=tol):null;
 const v=tracking?trackAnchors.find(a=>a.type!=='PAR'&&Math.abs(a.p[0]-mouse[0])<=tol):null;
 if(h&&v&&!axis)return {p:point(v.p[0],h.p[1]),guides:[[h.p,[1,0]],[v.p,[0,1]]]};
 if(axis){
  if(v&&axis[1]===base[1])return {p:point(v.p[0],base[1]),guides:[[v.p,[0,1]],[base,[1,0]]]};
  if(h&&axis[0]===base[0])return {p:point(base[0],h.p[1]),guides:[[h.p,[1,0]],[base,[0,1]]]};
 }else{
  if(v)return {p:point(v.p[0],mouse[1]),guides:[[v.p,[0,1]]]};
  if(h)return {p:point(mouse[0],h.p[1]),guides:[[h.p,[1,0]]]};
 }
 // With a fixed mirror axis, only axial tracking intersections computed above apply.
 if(axis&&session?.name==='MIRROR')return null;
 for(const a of trackAnchors){
  if(!a.source||!modes.includes(a.type))continue;
  const u=unit(vv(a.source.a,a.source.b)),origin=a.type==='PAR'?base:a.p;
  if(!origin)continue;
  const length=dot2(vv(origin,mouse),u),p=off(origin,u,length);
  if(a.type==='EXT'&&dot2(vv(a.source.a,p),u)>0&&dot2(vv(a.source.b,p),u)<0)continue;
  if(norm2(vv(p,mouse))<=tol)return {p,guides:[[origin,u]]};
 }
 return null;
}
function refreshSnap(){
 const modes=snapOverride?[snapOverride]:(snap?snapModes:[]);
 const picking=job?job.need?.kind==='point':stage()?.kind==='point'&&!stage()?.unSnapped;
 snapResult=mouse&&picking&&modes.length?snapPick(mouse,nearbySnapEntities(mouse,job?.qqEntities??model,modes),modes,aperture/zoom,stageBase()):null;
 if(mouse&&picking&&!snapOverride&&stage()?.preferCenter&&modes.includes('CEN')){
  snapResult=snapPick(mouse,model.filter(e=>['CIRCLE','ARC','ELLIPSE'].includes(e.type)),['CEN'],aperture/zoom,stageBase())??snapResult;
 }
 snapped=snapResult?.p??null;
 trackingResult=null;
 if(mouse&&picking&&modes.length){
  acquireTrack(modes,snapResult);
  const guide=findTracking(modes,stageBase());
  // Precise OSNAP beats an inferred tracking/orthogonal point.
  if(!snapped||!snapOverride&&snapResult?.key==='NEA'&&ortho&&stage()?.ortho&&guide?.guides.length===2){
   trackingResult=guide;
   if(trackingResult){snapResult=null;snapped=null;}
  }
 }
}
function cursorPoint(){
 if(snapped||trackingResult||!mouse)return snapped??trackingResult?.p??mouse;
 const p=gridSnap&&stage()?.kind==='point'&&!stage()?.unSnapped?mouse.map((v,i)=>i===2?0:Math.round(v/gridSpacing)*gridSpacing):mouse;
 return ortho&&stage()?.ortho?orthoPoint(p,stageBase()):p;
}
function settings(){persistProfile();
 $('track').setAttribute('aria-pressed',tracking);$('track').textContent=lcUi('F11 추적')+' '+(tracking?'ON':'OFF');$('track').classList.toggle('active',tracking);$('snap').classList.toggle('active',snap);$('ortho').classList.toggle('active',ortho);$('snap').textContent=lcUi('F3 객체 스냅')+' '+(snap?'ON':'OFF');$('ortho').textContent=lcUi('F8 직교')+' '+(ortho?'ON':'OFF');$('snap').setAttribute('aria-pressed',snap);$('ortho').setAttribute('aria-pressed',ortho);$('grid').setAttribute('aria-pressed',grid);$('grid').classList.toggle('active',grid);$('grid').textContent=lcUi('F7 격자')+' '+(grid?'ON':'OFF');$('grid-snap').setAttribute('aria-pressed',gridSnap);$('grid-snap').classList.toggle('active',gridSnap);refreshSnap();render();}
function stop(){
 if(textTranslateLive)textTranslateClose();
 window.LC_CLOSE_CLASSIC_MANAGER?.();
 if($('multiline-dialog').open)$('multiline-dialog').close();
 if($('lisp-dcl-dialog').open)$('lisp-dcl-dialog').close();
 
 if($('array-dialog').open)$('array-dialog').close();
 if(job?.refs)for(const e of job.refs)selected.delete(e.id);
 job=null;session=null;snapOverride=null;clearTracking();windowStart=null;mode='SEL';
 $('actions').replaceChildren();cmd.placeholder=lcUi('명령 입력');refreshSnap();
}
function cancel(){
 cancelCanvasGesture();
 if(session?.name==='ARRAYCLASSIC'&&session.stage.startsWith('measure')){
  arrayPanelOpen(session.data);enterStage('dialog');return;
 }
 if(!job&&!session&&!dxtPreview){
  stop();selected.clear();err('');msg('');recordCommandLine('명령:',true);cmd.focus({preventScroll:true});render();return;
 }
 if(dxtPreview)clearDxt();
 const committed=session?.committed;
 endCommand(committed?'명령을 종료했습니다. 확정한 객체는 유지됩니다.':'취소했습니다. 미확정 변경은 반영되지 않았습니다.');
}
let commandEcho=1,drawingHighlight=1,drawingPointMode=0,drawingPointSize=0;
function requireEditableUnits(){
 if(meta?.viewUnit)throw Error('이 도면 단위는 읽기 전용입니다.');
}
function afSelectable(){return model;}
function lispAllIds(){return model.map(e=>e.id);}
function readLispVariables(){
 return {CDATE:lispCalendarDate(),CMDECHO:commandEcho,OSMODE:getOsMode(),ORTHOMODE:Number(ortho),SNAPMODE:Number(gridSnap),GRIDMODE:Number(grid),
  LAYERDATA:Object.fromEntries(Object.values(meta?.layerNames??{}).map(({name})=>[name,meta.layers[name.toUpperCase()]])),
  LISPSYMBOLTABLES:meta?.lispSymbolTables,LISPBLOCKNAMES:meta?.blockNames,STYLELOCKED:Boolean(meta&&!documentStyles),STYLESTATE:documentStyles,TEXTSTYLE:meta?.textStyle??'Standard',DIMSTYLE:meta?.dimStyle??'Standard',
  PICKBOX:pickbox,APERTURE:aperture,CLAYER:currentStyle.layer??'0',CECOLOR:lispColorName(currentStyle),CELTYPE:styleType(currentStyle),LTYPEPATTERNS:meta?.ltPatterns,
  CELWEIGHT:currentStyle.lineWeight??-1,CELTSCALE:currentStyle.entityLineScale??1,HIGHLIGHT:drawingHighlight,PDMODE:drawingPointMode,PDSIZE:drawingPointSize,DWGNAME:/\.(dxf|dwg)$/i.test(filename)?filename:filename+'.dxf'};
}
function applyLispVariables(bridge){
 for(const key of bridge.changedVariables){
  const v=bridge.variable(key);
  if(key==='CMDECHO')commandEcho=v;
  if(key==='CLAYER')currentStyle={...currentStyle,layer:v};
  if(key==='CECOLOR'){
   const {aci,rgb,...other}=currentStyle;currentStyle={...other,...lispColor(v)};
  }
  if(key==='CELTYPE')currentStyle=withLineType(currentStyle,v);
  if(key==='CELTSCALE'){
   const {entityLineScale,...other}=currentStyle;currentStyle=v===1?other:{...other,entityLineScale:v};
  }
  if(key==='CELWEIGHT'){
   const {lineWeight,...other}=currentStyle;currentStyle=v===-1?other:{...other,lineWeight:v};
  }
  if(key==='HIGHLIGHT')drawingHighlight=v;
  if(key==='PDMODE')drawingPointMode=v;
  if(key==='PDSIZE')drawingPointSize=v;
  if(key==='OSMODE'){snap=!(v&16384);snapModes=Object.keys(SNAP_BITS).filter(mode=>v&SNAP_BITS[mode]);}
  if(key==='ORTHOMODE')ortho=Boolean(v);
  if(key==='SNAPMODE')gridSnap=Boolean(v);
  if(key==='GRIDMODE')grid=Boolean(v);
  if(key==='PICKBOX')pickbox=v;
  if(key==='APERTURE')aperture=v;
 }
 if(bridge.changedVariables.size){
  for(const checkbox of document.querySelectorAll('[data-snap]'))checkbox.checked=snapModes.includes(checkbox.dataset.snap);
  settings();
 }
}
function applyLispView(actions){
 const pending=actions.slice(job.viewCursor);if(!pending.length)return;
 rememberView();
 for(const {corners,scale} of pending){
  if(corners){fitPoints(corners);continue;}
  const center=s2w(width/2,height/2);
  zoom=Math.max(.00001,Math.min(10000,zoom*scale));
  ox=width/2-center[0]*zoom;oy=height/2+center[1]*zoom;
 }
 job.viewCursor=actions.length;refreshSnap();
}
function run(name){
 requireEditableUnits();
 if(meta?.workingUnit===1)throw Error('인치 도면에서는 개인 LISP를 실행하지 않습니다.');
 if(job||session||lspBusy)throw Error('진행 중인 명령이나 등록 작업을 먼저 종료하세요.');
 if(!lspCommands.has(name))throw Error('등록되지 않은 개인 LISP 명령: '+name);
 selectTool('SEL');job={name,refs:[],ini:loadLispIniStore(),team:{},data:structuredClone(model),variables:readLispVariables(),pickset:[...selected],args:[],ghost:[],viewCursor:0};advance();
}
function advance(){
 let restoreIni=null;
 try{
  const r=execute(forms,job.name,job.data,prefs,job.args,job.variables,lspDialogs,job.pickset,lspLibrary,job.ini,job.team);
  applyLispView(r.b.viewActions);
  log.textContent=r.b.logs.join('').trim();if(!r.need)recordCommandLine(log.textContent);$('actions').replaceChildren();
  if(r.need){
   if(r.b.picksetChanged&&r.need.kind==='selection')selected=new Set(r.b.pickset);
   job.need=r.need;job.ghost=r.b.ghost;job.lispPickset=r.b.picksetChanged?new Set(r.b.pickset):null;job.highlight=r.b.variable('HIGHLIGHT');
   msg(r.need.prompt.trim());cmd.placeholder=r.need.kind==='selection'?'Enter: 선택 완료':'값을 입력하거나 버튼 사용';
   if(r.need.kind==='alert'){const button=document.createElement('button');button.textContent='확인';button.onclick=()=>answer(null);$('actions').append(button);}
   if(r.need.kind==='raw-key'){const original=new Set(job.data.map(e=>e.id));job.previewEntities=r.b.data.filter(e=>!original.has(e.id)&&['LINE','ARC','DIMENSION'].includes(e.type)).slice(0,128);}
   else job.previewEntities=[];
   if(r.need.kind==='dialog'){openLispDialog(r.need);render();return;}
   if(r.need.kind==='keyword')for(const k of r.need.keys.split(/ +/).filter(Boolean)){const b=document.createElement('button');b.textContent=k;b.dataset.key=k;b.onclick=()=>answer(k);$('actions').append(b);}
   if(r.need.kind==='selection'){const b=document.createElement('button');b.textContent='전체 선택';b.onclick=()=>{selected=new Set(lispAllIds());render();};$('actions').append(b);}
   if(!document.activeElement?.matches('#cmd'))cmd.focus({preventScroll:true});
  }else{
   if(r.b.files.iniChanged)restoreIni=saveLispIniStore(r.b.files.ini);
   const idMap=new Map(),liveData=r.b.data,changed=JSON.stringify(liveData)!==JSON.stringify(model);
   if(changed){const before=new Map(model.map(e=>[e.id,e])),after=new Map(liveData.map(e=>[e.id,e])),add=liveData.filter(e=>!before.has(e.id));
    applyGeometry({remove:model.filter(e=>!after.has(e.id)).map(e=>e.id),replace:liveData.filter(e=>before.has(e.id)&&JSON.stringify(before.get(e.id))!==JSON.stringify(e)),add,styles:r.b.styleState});
    if(add.length)model.slice(-add.length).forEach((e,i)=>idMap.set(add[i].id,e.id));selected.clear();
   }
   if(r.b.picksetChanged){const live=new Set(model.map(e=>e.id));selected=new Set(r.b.pickset.map(id=>idMap.get(id)??id).filter(id=>live.has(id)));}
   if(r.b.styleDirty){if(!changed)beginChange();documentStyles=Object.freeze(r.b.styleState);}
   applyLispVariables(r.b);prefs=r.b.prefs;try{localStorage.setItem(prefKey,JSON.stringify(prefs));}catch{}
   stop();msg(r.b.logs.at(-1)?.trim()||'명령이 완료되었습니다.');
  }
 }catch(e){if(restoreIni)try{restoreIni();}catch{}stop();err(e.message+' · 명령이 중단됐습니다.');msg('명령이 중단됐습니다.');}
 render();
}

function answer(a){err('');if(job.args.length>=256){cancel();err('LISP 입력 한도를 초과했습니다.');return;}job.args.push(a);advance()}
const aliases={...EXTRA_ALIASES,OPTION:'OPTIONS',OP:'OPTIONS',DELETE:'ERASE',U:'UNDO',OS:'OSNAP','-OS':'OSNAP','-OSNAP':'OSNAP',DS:'OSNAP',DSETTINGS:'OSNAP',D:'DIST',CI:'CIRCLE',N:'QNEW',CMD:'COMMANDLINE',R:'REDRAW',RA:'REDRAWALL',RE:'REGENALL',PP:'PLOT',PRINT:'PLOT',PRE:'PREVIEW'};
function lispKeyword(options,key){
 if(!key)return null;
 const words=options.split(/\s+/).filter(Boolean);
 const exact=words.find(x=>x.toUpperCase()===key);
 if(exact)return exact;
 // A mixed-case menu can advertise an internal shortcut (linetYpe → Y).
 const hot=words.filter(x=>/[a-z]/.test(x)&&x.replace(/[^A-Z]/g,'')===key);
 if(hot.length===1)return hot[0];
 if(hot.length>1)return null;
 const guessed=words.filter(x=>x[0].toUpperCase()===key);
 return guessed.length===1?guessed[0]:null;
}
function submit(external){
 const s=typeof external==='string'?external:cmd.value.trim(),key=s.toUpperCase();cmd.value='';cmd.dispatchEvent(new Event('command-submit'));err('');
 if(s){
  recordCommandLine((job||session?'  > ':'명령: ')+s);
  if(commandInputs.at(-1)!==s){commandInputs.push(s);if(commandInputs.length>150)commandInputs.shift();}
 }
 inputHistoryAt=commandInputs.length;inputDraft='';
 windowStart=null;
 try{
 if(job){switch(job.need.kind){
 case 'selection': if(key==='ALL'){selected=new Set(lispAllIds());render();return}if(s)throw Error('마우스로 선택한 뒤 Enter를 누르세요.');answer([...selected]);return;
 case 'point':{
   if(key in SNAP_NAMES){snapOverride=key;refreshSnap();render();return;}
   if(job.need.corner){
    const keyword=lispKeyword(job.need.keys,key);
    if(keyword){answer(keyword);return;}
    if(!s&&(job.need.flags&1))throw Error('반대쪽 모서리를 지정하세요.');
   }
   const value=s?CADpoint(s,job.need.corner??null,mouse):null;
   if(s){snapOverride=null;clearTracking();}
   answer(value);return;
 }
 case 'entity':if(s)throw Error('도면에서 대상선을 클릭하세요.');answer(job.name==='C2C'&&job.need.prompt.includes('지름 직접 입력')?{typedEntityEnter:true}:null);return;
 case 'real':case 'integer':{
   if(!s){if(job.need.flags&1)throw Error('값을 입력하세요.');answer(null);return;}
   if(key==='AUTO'&&job.need.keys.includes('Auto')){answer('Auto');return;}
   const n=Number(s),flags=job.need.flags;
   if(!Number.isFinite(n)||job.need.kind==='integer'&&!Number.isInteger(n)||flags&2&&n===0||flags&4&&n<0)throw Error('허용되는 숫자를 입력하세요.');
   answer(n);return;
 }
 case 'string':answer(s);return;
 case 'raw-key':{
   if(s&&!(job.need.pointer?/^[ -~]{1,32}$/:/^[0-9]{1,8}$/).test(s))throw Error(job.need.pointer?'영문 명령 옵션 또는 숫자를 입력하세요.':'후보 번호만 입력하세요.');
   const current=job;
   for(const digit of s){if(job!==current||job.need.kind!=='raw-key')return;answer([2,digit.charCodeAt(0)]);}
   if(job===current&&job.need.kind==='raw-key')answer([2,13]);
   return;
 }
 case 'dialog':return;
 case 'alert':if(s)throw Error('Enter를 눌러 메시지를 확인하세요.');answer(null);return;
 case 'keyword':{const k=lispKeyword(job.need.keys,key);if(s&&!k)throw Error('표시된 선택지 중 하나를 고르세요.');answer(k||null);return;}
 }}
 if(session){submitCommand(s);return;}
 const historyCount=/^(?:(?:_\.|\._|[_.])?)(UNDO|U|MREDO|REDO)(?:\s+|:)(\d+|ALL)$/.exec(key);
 if(historyCount){
  const redoCommand=historyCount[1]==='REDO'||historyCount[1]==='MREDO';
  if(historyCount[2]==='ALL'&&!redoCommand)throw Error('되돌릴 작업 수를 입력하세요.');
  const count=historyCount[2]==='ALL'?redoHistory.length:Number(historyCount[2]);
  if(historyCount[2]!=='ALL'&&(!Number.isSafeInteger(count)||count<1))throw Error('작업 수는 양의 정수여야 합니다.');
  if(redoCommand)redo(count);else undo(count);return;
 }
 // AutoCAD-style global/standard names on the native command line.
 // An ordinary command keeps the user's alias and LISP precedence.
 const prefix=s?/^(?:[_.]|_\.|\._)(?=-?[A-Z][A-Z0-9_-]*$)/.exec(key)?.[0]:null;
 const request=s?(prefix?'CAD:'+key.slice(prefix.length):resolveUserCommand(key)):lastCommand;
 if(!request)return;
 if(['`TA','`CA','`TAP','`ROR'].includes(request)&&!lspCommands.has(request)){err('서버 기능은 제공하지 않습니다. 사용할 개인 LSP를 APPLOAD에서 먼저 등록하세요.');return;}
 const explicitLisp=request.startsWith('LISP:'),explicitCad=request.startsWith('CAD:');
 const exact=explicitLisp||explicitCad?request.slice(request.indexOf(':')+1):request;
 const command=commandNames.get(exact)??aliases[exact]??exact;
 if(explicitLisp){run(exact);lastCommand=request;return;}
 // DXT is product extraction when loaded; DXTAUDIT is the native geometry check.
 // CAD:DXT remains a backward-compatible route to the latter.
 if(exact==='DXT'&&!explicitCad&&lspCommands.has(exact)){run(exact);lastCommand='LISP:DXT';return;}
 if(command==='COMMUNITY'||command==='커뮤니티'){err('커뮤니티는 현재 개인 모드에서 제공하지 않습니다.');return;}
 if(command==='APPLOAD'||command==='LSPSTARTUP'){openAppload();return;}
 if(command==='UNLOADLSP'){
  void unloadAllLsp();return;
 }
 if(command==='PROFILE'||command==='OPTIONS'){openProfile();return;}
 if(command==='DIMREF'&&(explicitCad||!lspCommands.has(exact))){openDimReference();lastCommand='CAD:DIMREF';return;}
 if(command==='CUSTOMIZE'||command==='ALIASEDIT'){openCommandWorkspace();return;}
 if(!explicitCad&&lspCommands.has(exact)&&(exact!==command||!commands.has(command))&&
    !['UNDO','REDO','OSNAP','GRID','FIT','SEL','PLOT','PREVIEW','COMMANDLINE','PROPERTIES','PROPERTIESCLOSE','PROFILE','OPTIONS'].includes(command)){
  run(exact);lastCommand='LISP:'+exact;return;
 }
 if(command==='NEW'||command==='QNEW'){
  freshDrawingTab();
  return;
 }
 if(command==='OPEN'){$('open').click();return;}
 // Match desktop AutoCAD's typed SAVE (copy) vs QSAVE. The toolbar and
 // Ctrl+S retain their original-save behavior; SAVEAS is a browser copy.
 if(command==='QSAVE'){$('save').click();return;}
 if(command==='SAVE'||command==='SAVEAS'){$('save-as').click();return;}
 if(command==='UNDO'){undo();return}
 if(command==='REDO'||command==='MREDO'){redo();return}
 if(command==='FIT'){fit();return}
 if(['REDRAW','REDRAWALL','REGEN','REGENALL'].includes(command)){render();msg('화면을 다시 그렸습니다.');return;}
 if(command==='GRID'){toggleGrid();return;}
 if(command==='ORTHO'){$('ortho').click();msg('직교 모드 '+(ortho?'켜짐':'꺼짐'));return;}
 if(command==='COMMANDLINE'){showCommandHistory(true);return;}
 if(command==='PLOT'||command==='PREVIEW'){window.print();return;}
 if(command==='PROPERTIES'||command==='PROPERTIESCLOSE'){setProps(command==='PROPERTIES');return}
 if(command==='OSNAP'){$('snap-dialog').showModal();return}
 if(command==='SEL'){endCommand();return;}
 if(commands.has(command)&&!commands.get(command).internal){startCommand(command);return;}
 if(!explicitCad&&lspCommands.has(command)){run(command);lastCommand='LISP:'+command;return;}
 throw Error('알 수 없는 명령: '+exact);
 }catch(e){err(e.message)}
}
function toggle(e,shift){
 if(!e)return;
 if(shift)selected.delete(e.id);else selected.add(e.id);
}
function selectBox(a,b,shift){
 // New window/crossing selections add to the current set unless Shift removes.
 afSelectable().filter(o=>boxHits(o,a,b,b[0]<a[0])).forEach(o=>toggle(o,shift));
 windowStart=null;
 announceCanvasSelection();
}
function announceCanvasSelection(){
 const p=stage()?.prompt;
 if(session&&p){msg(typeof p==='function'?p(session.data):p);return;}
 if(!job)msg('객체 클릭 또는 박스 선택 · Ctrl+A로 전체 선택');
}
function pointPulse(p){
 if(typeof requestAnimationFrame!=='function')return;
 gripPulse={p,time:performance.now()};mouseRender();
}
function clicked(p,shift){
 if(selecting()){
  if(windowStart){selectBox(w2s(windowStart),w2s(p),shift);return;}
  const entity=hit(p,afSelectable()),grip=showGrips&&!job&&!session&&!shift&&gripHit(p);
  if(grip){pointPulse(grip.grip.p);startCommand('GRIP',grip);return;}
  if(entity){toggle(entity,shift);return;}
  windowStart=p;
  msg('반대쪽 모서리를 지정하세요.');
  return;
 }
 if(job){switch(job.need?.kind){
  case 'point':{const q=snapped??trackingResult?.p??p;snapOverride=null;clearTracking();answer(q);return;}
  case 'entity':{const e=hit(p,job.qqEntities??model);answer(e?[e.id,p]:false);return;}
  case 'raw-key':if(job.need.pointer)answer([3,p]);return;
  default:return;
 }}
 if(session){
  if(stage()?.kind==='point'&&snapped)pointPulse(snapped);
  clickCommand(p,shift);
 }
}
function boxHits(e,a,b,cross){
 const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),y0=Math.min(a[1],b[1]),y1=Math.max(a[1],b[1]);
 const inside=([x,y])=>x>=x0&&x<=x1&&y>=y0&&y<=y1;
 const corners=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(p=>s2w(...p));
 const edges=corners.map((a,i)=>({type:'LINE',a,b:corners[(i+1)%4]}));
 if(e.type==='DIMENSION')return cross?dimensionParts(e,documentStyles).some(part=>boxHits(part,a,b,cross)):dimensionParts(e,documentStyles).every(part=>boxHits(part,a,b,cross));
 if(constructionLine(e))return cross&&(e.type==='RAY'&&inside(w2s(e.a))||edges.some(b=>intersects(e,b).length));
 if(fillShape(e)){
  const outlines=fillOutlines(e);
  return cross?outlines.some(outline=>outline.some(p=>inside(w2s(p)))||edges.some(edge=>outline.slice(1).some((b,i)=>intersects(edge,{type:'LINE',a:outline[i],b}).length)))
   ||corners.some(p=>insideFill(e,p))
   :outlines.every(outline=>outline.every(p=>inside(w2s(p))));
 }
 if(e.type==='TEXT')return textBoxHits(e,corners,inside,cross);
 if(e.type==='POINT')return inside(w2s(e.a));
 if(e.type==='ELLIPSE'){
  const outline=curve(e);
  return cross?outline.some(p=>inside(w2s(p)))||edges.some(edge=>outline.slice(1).some((b,i)=>intersects(edge,{type:'LINE',a:outline[i],b}).length))
   :outline.every(p=>inside(w2s(p)));
 }
 if(e.type==='LWPOLYLINE'){
  const extrema=polySegments(e).flatMap(s=>s.type==='LINE'?[s.a,s.b]:
   [s.start,s.end,...[0,Math.PI/2,Math.PI,Math.PI*1.5].filter(t=>withinArc(s,t))].map(t=>at(s,t)));
  return cross?extrema.some(p=>inside(w2s(p)))||edges.some(b=>intersects(e,b).length)
   :extrema.every(p=>inside(w2s(p)));
 }
 let pts=e.type==='LINE'?[e.a,e.b]:e.type==='CIRCLE'?[0,Math.PI/2,Math.PI,Math.PI*1.5].map(t=>at(e,t)):[e.start,e.end,...[0,Math.PI/2,Math.PI,Math.PI*1.5].filter(t=>withinArc(e,t))].map(t=>at(e,t));
 return cross?pts.some(p=>inside(w2s(p)))||edges.some(b=>intersects(e,b).length):pts.every(p=>inside(w2s(p)));
}
// A browser clipboard event is user-initiated. Use a custom CAD type, never
// plain text or persistent storage, so application shortcuts don't copy private
// drawings into text inputs or receive a drawing from unrelated text apps.
const cadClipboardType='application/x-lispcraft-entities';
const cadClipboardMax=4*1024*1024;
function canUseCadClipboard(event){
 if(session||job||document.querySelector('dialog[open]')||!event.clipboardData)return false;
 const target=event.target;
 if(target===cmd)return !cmd.value;
 return !target.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])');
}
function writeCadClipboard(event,cut){
 if(!canUseCadClipboard(event)||!selected.size)return;
 event.preventDefault();
 try{
  const entities=model.filter(item=>selected.has(item.id));
  if(!entities.length)return;
  if(entities.some(e=>e.preservedText||e.unhandledXdata?.length||e.xdata?.length||
    e.blockAttributeTag||meta?.protectedIDs.has(e.id)||(cut&&meta?.opaque.includes('연관 치수')&&meta.originalIDs.has(e.id))))
   throw Error('외부 참조 또는 특수 데이터가 있는 원본 객체는 클립보드로 옮길 수 없습니다.');
  const payload=JSON.stringify({version:1,entities});
  if(payload.length>cadClipboardMax)throw Error('선택한 객체가 클립보드 용량을 넘었습니다. 나누어 선택하세요.');
  event.clipboardData.setData(cadClipboardType,payload);
  if(cut)applyGeometry({remove:entities.map(e=>e.id)});
  err('');msg(entities.length+'개 객체를 '+(cut?'잘라냈습니다.':'복사했습니다.')+' Ctrl+V로 배치하세요.');render();
 }catch(error){err(error.message);}
}
function pasteCadClipboard(event){
 if(!canUseCadClipboard(event)||!Array.from(event.clipboardData.types).includes(cadClipboardType))return;
 event.preventDefault();
 try{
  const data=event.clipboardData.getData(cadClipboardType);
  if(data.length>cadClipboardMax)throw Error('클립보드 용량을 넘었습니다.');
  const payload=JSON.parse(data);
  if(payload?.version!==1||!Array.isArray(payload.entities)||!payload.entities.length||payload.entities.length>importedEntityMax)
   throw Error('지원하지 않는 CAD 클립보드 데이터입니다.');
  const entities=payload.entities;
  for(const e of entities){
   validate(e);
   if(e.preservedText||e.unhandledXdata?.length||e.xdata?.length)
    throw Error('원본 참조나 특수 데이터가 있는 객체는 붙여넣을 수 없습니다.');
   if(e.layer!=='0'&&!Object.keys(documentStyles.layers??{}).some(name=>name.toUpperCase()===e.layer?.toUpperCase())&&
      !Object.hasOwn(meta?.layerNames??{},e.layer?.toUpperCase()))
    throw Error('붙여넣으려면 대상 도면에 '+e.layer+' 레이어가 있어야 합니다.');
   if(e.dimStyle&&!findDrawingStyle(documentStyles.dim,e.dimStyle))
    throw Error('대상 도면에 '+e.dimStyle+' 치수 스타일이 있어야 합니다.');
   if(e.textStyle&&!findDrawingStyle(documentStyles.text,e.textStyle))
    throw Error('대상 도면에 '+e.textStyle+' 문자 스타일이 있어야 합니다.');
  }
  const e=entities[0],base=e.a??e.vertices?.[0]??e.loops?.[0]?.vertices?.[0];
  if(!base)throw Error('붙여넣기의 기준점을 찾지 못했습니다.');
  err('');startCommand('PASTECLIP',{sources:entities,first:base});
 }catch(error){err(error.message);}
}
document.addEventListener('copy',event=>writeCadClipboard(event,false));
document.addEventListener('cut',event=>writeCadClipboard(event,true));
document.addEventListener('paste',pasteCadClipboard);
document.addEventListener('contextmenu',event=>{
 if(event.target.closest?.('#work')||$('snap-menu').open)event.preventDefault();
},true);
function loc(e){const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
cv.ondblclick=event=>{
 if(event.button!==0||job||session&&session.name!=='GRIP')return;
 const p=s2w(...loc(event)),e=model.slice().reverse().find(item=>item.type==='TEXT'&&textHit(item,p));
 if(!e)return;
 try{startCommand('DDEDIT',{openEditor:true});acceptCommand({e,p});}
 catch(error){stop();err(error.message);render();}
};
// Selection has its own slop in CSS pixels. An established pressed drag can
// use a narrow box; a release with no observed drag needs stronger evidence.
const selectionDragSlop=8,selectionReleaseSlop=14;
const selectionApproachWindow=90,selectionMovingPressDragHold=125;
let selectionHoverMotion=null;
function canvasSelectionCurrent(c){
 return c.session===session&&c.stage===stage()&&c.job===job&&c.need===job?.need&&selecting();
}
cv.onpointerdown=e=>{
 if(![0,1,2].includes(e.button)||meta?.viewUnit&&e.button===0)return;
 // A new press of the same pointer cannot belong to its previous gesture.
 if(drag?.id===e.pointerId)recoverCanvasRelease(e);
 if(drag)return;
 const q=loc(e);
 const world=s2w(...q),selectingBox=e.button===0&&selecting(),existing=windowStart;
 const h=selectionHoverMotion;
 const inMotion=e.pointerType==='mouse'&&h?.id===e.pointerId&&e.timeStamp-h.movedAt>=0
   &&e.timeStamp-h.movedAt<selectionApproachWindow;
 selectionHoverMotion=null;
 const pick=selectingBox&&!existing?{grip:showGrips&&!job&&!session&&!e.shiftKey?gripHit(world):null,entity:hit(world,afSelectable())}:null;
 const firstBlank=!!pick&&!pick.grip&&!pick.entity;
 const fence=e.button===0&&stage()?.dragFence?{session,stage:stage(),points:[q]}:null;
 drag={id:e.pointerId,start:q,end:q,pan:e.button!==0,box:selectingBox,firstBlank,fence,pick,
  selectionContext:selectingBox?{session,stage:stage(),job,need:job?.need}:null,
  existing,inMotion,pressedAt:e.timeStamp,commandBox:e.button===0&&stage()?.windowStart,button:e.button,old:[ox,oy],moved:false};
 // Capture before scheduling paint. A queued fast release can invalidate the
 // capture request; the bubbling pointerup fallback still owns that gesture.
 try{cv.setPointerCapture(e.pointerId);}
 catch(error){if(error.name!=='NotFoundError'&&error.name!=='InvalidStateError'){cancelCanvasGesture(e);throw error;}}
 if(firstBlank){
  windowStart=world;mouse=world;overCanvas=true;
  msg('반대쪽 모서리를 지정하세요.');
  mouseRender();
 }
};
cv.onpointerenter=()=>{overCanvas=true;mouseRender();};
cv.onpointerleave=()=>{overCanvas=false;selectionHoverMotion=null;mouseRender();};
cv.onpointermove=e=>{
 overCanvas=true;const q=loc(e);
 if(e.pointerType==='mouse'&&e.buttons===0){
  const prev=selectionHoverMotion;
  const changed=prev?.id===e.pointerId&&Math.hypot(q[0]-prev.q[0],q[1]-prev.q[1])>=1;
  selectionHoverMotion={id:e.pointerId,q,movedAt:changed?e.timeStamp:prev?.movedAt??-Infinity};
 }
 if(drag?.id===e.pointerId&&e.pointerType==='mouse'&&e.buttons===0)recoverCanvasRelease(e);
 if(drag?.id===e.pointerId){
  drag.end=q;const dx=q[0]-drag.start[0],dy=q[1]-drag.start[1];
  const travel=Math.hypot(dx,dy),moved=drag.box?travel>=selectionDragSlop:travel>3;
  if(drag.pan&&moved&&!drag.moved)rememberView();
  drag.moved||=moved;
  if(drag.fence&&drag.moved){
   const points=drag.fence.points,prev=points.at(-1);
   if(Math.hypot(q[0]-prev[0],q[1]-prev[1])>=3){
    points.push(q);
    if(points.length>768)drag.fence.points=points.filter((_,i)=>i%2===0);
   }
  }
  if(drag.pan&&drag.moved){ox=drag.old[0]+dx;oy=drag.old[1]+dy;}
 }
 mouse=s2w(...q);mouseRender();
 if(!drag&&job?.need?.pointer&&performance.now()-(job.lastPointerPreview??0)>100){
  job.lastPointerPreview=performance.now();
  if(job.args.at(-1)?.[0]===5){job.args[job.args.length-1]=[5,mouse];advance();}
  else answer([5,mouse]);
 }
};
function finishCanvasGesture(e){
 const a=drag;if(!a||a.id!==e.pointerId)return;
 drag=null;
 if(pointerFrame){cancelAnimationFrame(pointerFrame);pointerFrame=0;}
 const q=loc(e);mouse=s2w(...q);err('');
 try{
  if(a.box){
   const c=a.selectionContext;
   if(!canvasSelectionCurrent(c))return;
   const distance=Math.hypot(q[0]-a.start[0],q[1]-a.start[1]);
   // The release coordinate counts even if the browser supplied no move event.
   // Small jitter is a click; near an object, pick at the press, not the release.
   if(a.existing)selectBox(w2s(a.existing),q,e.shiftKey);
   else if(distance>=(a.moved?selectionDragSlop:selectionReleaseSlop)&&
    // A quick press while already travelling is the first corner, not a drag.
    (!a.inMotion||a.moved&&e.timeStamp-a.pressedAt>=selectionMovingPressDragHold))
    selectBox(a.start,q,e.shiftKey);
   else if(a.pick?.grip&&!e.shiftKey){
    pointPulse(a.pick.grip.grip.p);startCommand('GRIP',a.pick.grip);
   }else if(a.pick?.entity)toggle(a.pick.entity,e.shiftKey);
   else if(!a.firstBlank)clicked(s2w(...a.start),e.shiftKey);
  }else{
   refreshSnap();
   if(a.fence&&a.moved){
   if(session===a.fence.session&&stage()===a.fence.stage)
    advanceCommand(a.fence.stage.dragFence(session.data,[...a.fence.points,q].map(x=>s2w(...x))));
  }else if(a.commandBox&&a.moved){
   acceptCommand(s2w(...a.start));
   acceptCommand(mouse);
  }else if(!a.pan)clicked(mouse,e.shiftKey);
  else if(a.button===2&&!a.moved){
   if(e.shiftKey&&isPickingPoint()){openSnapMenu();return;}
   submit();
  }else if(a.button===1&&!a.moved){
   const now=performance.now(),at=middleClick;
   if(at&&now-at.time<450&&Math.hypot(q[0]-at.p[0],q[1]-at.p[1])<8){middleClick=null;fit();}
   else middleClick={time:now,p:q};
   }else middleClick=null;
  }
 }catch(error){err(error.message);}
 // A rapid burst of clicks queues at most one full canvas render per frame.
 if(a.box)mouseRender();else render();
 if(document.activeElement!==cmd&&!document.querySelector('dialog[open]'))cmd.focus({preventScroll:true});
}
cv.onpointerup=finishCanvasGesture;
window.addEventListener('pointerup',finishCanvasGesture);
function cancelCanvasGesture(e){
 if(!drag||e?.pointerId!=null&&drag.id!==e.pointerId)return;
 const {firstBlank,id}=drag;drag=null;
 if(firstBlank){windowStart=null;announceCanvasSelection();}
 if(cv.hasPointerCapture(id))cv.releasePointerCapture(id);
 mouseRender();
}
cv.onpointercancel=cancelCanvasGesture;
window.addEventListener('pointercancel',cancelCanvasGesture);
function recoverCanvasRelease(e){
 const a=drag;
 if(!a||a.id!==e.pointerId)return;
 if(!a.box){cancelCanvasGesture(e);return;}
 // Missing pointerup / ended capture is not Escape. Keep a known first
 // corner but never commit a box without a real release.
 if(a.firstBlank&&!canvasSelectionCurrent(a.selectionContext)){cancelCanvasGesture(e);return;}
 drag=null;
 if(cv.hasPointerCapture(a.id))cv.releasePointerCapture(a.id);
 mouseRender();
}
cv.onlostpointercapture=e=>{
 // Capture loss while still pressed does not cancel a canvas gesture:
 // window pointerup can still complete it, or buttons=0 will recover it.
 if(e.buttons===0)recoverCanvasRelease(e);
};
window.addEventListener('blur',cancelCanvasGesture);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelCanvasGesture();});
cv.addEventListener('wheel',e=>{
 e.preventDefault();const q=loc(e),p=s2w(...q),now=performance.now();
 if(now-lastWheel>180)rememberView();
 lastWheel=now;
 const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?height:1);
 zoom=Math.max(.00001,Math.min(10000,zoom*Math.exp(-Math.max(-240,Math.min(240,delta))*.0017)));
 ox=q[0]-p[0]*zoom;oy=q[1]+p[1]*zoom;mouse=p;mouseRender();
},{passive:false});
function isPickingPoint(){return job?job.need?.kind==='point':stage()?.kind==='point';}
function openSnapMenu(){$('snap-menu').showModal();}
$('snap-menu-close').onclick=()=>$('snap-menu').close();
$('snap-menu').onclose=()=>cmd.focus({preventScroll:true});
const snapMenuKeys={END:'E',MID:'M',CEN:'C',QUA:'Q',INT:'I',PER:'P',NEA:'N',TAN:'T',NOD:'O',INS:'S',GCEN:'G',APP:'A',EXT:'X',PAR:'R',NON:'F'};
$('snap-menu').addEventListener('keydown',event=>{
 if(event.isComposing||event.ctrlKey||event.metaKey||event.altKey)return;
 const key=Object.keys(snapMenuKeys).find(k=>snapMenuKeys[k]===event.key.toUpperCase());
 if(!key)return;
 event.preventDefault();event.stopPropagation();
 $('snap-menu-options').querySelector('[data-override="'+key+'"]').click();
});
for(const [key,label] of Object.entries(SNAP_NAMES)){
 const button=document.createElement('button');
 button.textContent=label+' '+key+' ('+snapMenuKeys[key]+')';button.dataset.override=key;
 button.setAttribute('aria-keyshortcuts',snapMenuKeys[key]);
 button.onclick=()=>{
  snapOverride=key;$('snap-menu').close();refreshSnap();
  msg(label+' · 다음 한 점에만 적용');render();
 };
 $('snap-menu-options').append(button);
}
const drawingTabs=new Map();
let activeDrawingTab='tab-1',nextDrawingTab=2,drawingTabSignature='',drawingRecoveryReady=false,drawingRecoveryScheduled=0;
let drawingRecoveryKey=null,drawingRecoveryDb=null,drawingRecoveryDisabled=false,drawingRecoveryProbe=null,drawingUnloadAttached=false;
const drawingTabLimit=8, drawingRecoveryTTL=24*60*60*1000;
const randomDrawingKey=()=>globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
try{
 drawingRecoveryKey=sessionStorage.getItem('lispcraft-tab-recovery-v1');
 if(!drawingRecoveryKey){drawingRecoveryKey=randomDrawingKey();sessionStorage.setItem('lispcraft-tab-recovery-v1',drawingRecoveryKey);}
}catch{}
function captureDrawingTab(){
 return {model,meta,origin:drawingOrigin,filename,dirty,history,redoHistory,viewHistory,documentStyles,currentStyle,referenceNotes,
  scale:lineTypeScale,lastDim,lastRectDims,lastCircleRadius,previousCommandSelection,
  drawingPointMode,drawingPointSize,zoom,ox,oy,width,height,color:$('quick-color').value,type:$('quick-type').value,
  selected:[...selected],transcript:commandTranscript.slice(),inputs:commandInputs.slice()};
}
function drawingTabName(s){return s?.origin?.name??(s?.meta?s.filename:s?.label??lcUi('새 도면'));}
function rememberDrawingTab(){
 const t=drawingTabs.get(activeDrawingTab);
 drawingTabs.set(activeDrawingTab,{...captureDrawingTab(),label:t?.label});
}
function restoreDrawingTab(s,stored=false){
 cmd.value='';stop();clearDxt();cancelCanvasGesture();
 model=s.model;meta=s.meta;drawingOrigin=s.origin;filename=s.filename;dirty=s.dirty;
 history=s.history;redoHistory=s.redoHistory;viewHistory=s.viewHistory;
 documentStyles=s.documentStyles;currentStyle=s.currentStyle;referenceNotes=s.referenceNotes;
 lineTypeScale=s.scale;lastDim=s.lastDim;lastRectDims=s.lastRectDims;lastCircleRadius=s.lastCircleRadius;
 previousCommandSelection=s.previousCommandSelection;drawingPointMode=s.drawingPointMode;drawingPointSize=s.drawingPointSize;
 [zoom,ox,oy]=[s.zoom,s.ox+(width-s.width)/2,s.oy+(height-s.height)/2];
 selected=new Set(s.selected);propsKey='';mouse=null;overCanvas=false;gripPulse=null;middleClick=null;
 cmd.dispatchEvent(new Event('command-submit'));
 syncQuickLayer();if([...$('quick-color').options].some(o=>o.value===s.color))$('quick-color').value=s.color;
 if([...$('quick-type').options].some(o=>o.value===s.type))$('quick-type').value=s.type;
 commandTranscript.splice(0,commandTranscript.length,...s.transcript);commandInputs.splice(0,commandInputs.length,...s.inputs);
 inputHistoryAt=commandInputs.length;inputDraft='';
 err('');msg(stored?'브라우저에 임시 저장된 도면을 복구했습니다. 원본 파일은 바뀌지 않았습니다.':'');
 refreshSnap();render();
}
function drawingTabCanChange(){if(originalSaveBusy||session||job||drag||document.querySelector('dialog[open]')){
 msg('실행 중인 명령이나 저장을 마친 뒤 도면 탭을 바꿀 수 있습니다.');return false;
 }return true;}
function changeDrawingTab(key){
 if(key===activeDrawingTab||!drawingTabs.has(key)||!drawingTabCanChange())return;
 rememberDrawingTab();cancelDrawingOpen();activeDrawingTab=key;restoreDrawingTab(drawingTabs.get(key));queueDrawingRecovery(true);
}
function allocateDrawingTab(){
 if(drawingTabs.size>=drawingTabLimit){msg('한 창에 도면을 최대 '+drawingTabLimit+'개 열 수 있습니다. 사용할 도면을 저장하고 닫아 주세요.');return null;}
 rememberDrawingTab();
 const nr=nextDrawingTab++,key='tab-'+nr;
 activeDrawingTab=key;drawingTabs.set(key,{label:lcUi('새 도면')+' '+nr});return key;
}
function freshDrawingTab(){
 if(!drawingTabCanChange()||!allocateDrawingTab())return;
 cancelDrawingOpen();
 commandTranscript.length=0;commandInputs.length=0;inputHistoryAt=0;cmd.value='';cmd.dispatchEvent(new Event('command-submit'));
 reset([],'LispCraft-새도면');selectTool('SEL');msg('같은 창에 새 도면을 열었습니다.');render();
 queueDrawingRecovery(true);
}
function closeDrawingTab(key){
 if(!drawingTabs.has(key)||!drawingTabCanChange())return;
 const current=key===activeDrawingTab,s=drawingTabs.get(key),unsaved=current?dirty:s.dirty;
 if(unsaved&&!confirm('저장하지 않은 이 도면을 닫을까요?'))return;
 if(!current){drawingTabs.delete(key);drawDrawingTabs();queueDrawingRecovery(true);return;}
 const keys=[...drawingTabs.keys()],i=keys.indexOf(key),next=keys[i+1]??keys[i-1];
 drawingTabs.delete(key);cancelDrawingOpen();
 if(next){activeDrawingTab=next;restoreDrawingTab(drawingTabs.get(next));}
 else{
  activeDrawingTab='tab-'+nextDrawingTab++;drawingTabs.set(activeDrawingTab,{label:lcUi('새 도면')});
  commandTranscript.length=0;commandInputs.length=0;inputHistoryAt=0;cmd.value='';reset([],'LispCraft-새도면');render();
 }
 queueDrawingRecovery(true);
}
function drawDrawingTabs(){
 if(!drawingTabs.has(activeDrawingTab))drawingTabs.set(activeDrawingTab,{label:lcUi('새 도면')});
 const pieces=[...drawingTabs].map(([key,s])=>[key,key===activeDrawingTab?
  drawingTabName({origin:drawingOrigin,meta,filename,label:s.label}):drawingTabName(s),key===activeDrawingTab?dirty:!!s.dirty]);
 const sig=JSON.stringify([activeDrawingTab,pieces]);
 if(sig!==drawingTabSignature){
  drawingTabSignature=sig;
  const list=$('drawing-tabs'),nodes=[];
  for(const [key,label,unsaved] of pieces){
   const item=document.createElement('span');item.className='drawing-tab-pair';
   const b=document.createElement('button');b.type='button';b.className='drawing-tab';
   b.textContent=label+(unsaved?' *':'');b.title=b.textContent;b.setAttribute('aria-pressed',key===activeDrawingTab);b.onclick=()=>changeDrawingTab(key);
   const x=document.createElement('button');x.type='button';x.className='drawing-tab-close';x.textContent='×';x.title=lcPair('도면 닫기 (Ctrl+Alt+W)','Close drawing (Ctrl+Alt+W)');x.setAttribute('aria-label',label+' 닫기');x.onclick=()=>closeDrawingTab(key);
   item.append(b,x);nodes.push(item);
  }
  list.replaceChildren(...nodes);
  list.querySelector('[aria-pressed="true"]')?.parentElement.scrollIntoView({block:'nearest',inline:'nearest'});
 }
 const hasDirty=dirty||[...drawingTabs].some(([key,s])=>key!==activeDrawingTab&&s.dirty);
 if(hasDirty!==drawingUnloadAttached){
  drawingUnloadAttached=hasDirty;
  if(hasDirty)window.addEventListener('beforeunload',drawingBeforeUnload);
  else window.removeEventListener('beforeunload',drawingBeforeUnload);
 }
}
function drawingBeforeUnload(event){event.preventDefault();event.returnValue=true;}
function drawingRecoverySignature(){
 return [activeDrawingTab,model,meta,drawingOrigin,filename,dirty,history.length,redoHistory.length,documentStyles,currentStyle,referenceNotes,lineTypeScale,
 ...[...drawingTabs.keys()]];
}
function queueDrawingRecovery(force=false){
 if(!drawingRecoveryReady||drawingRecoveryDisabled)return;
 const sig=drawingRecoverySignature();
 if(!force&&drawingRecoveryProbe?.length===sig.length&&sig.every((v,i)=>v===drawingRecoveryProbe[i]))return;
 drawingRecoveryProbe=sig;
 if(!drawingRecoveryScheduled)drawingRecoveryScheduled=setTimeout(writeDrawingRecovery,120);
}
function writeDrawingRecovery(){
 // Only flush pending edits. Starting another transaction on unload can mark
 // a previously committed recovery page as still being written.
 if(!drawingRecoveryScheduled)return;
 clearTimeout(drawingRecoveryScheduled);drawingRecoveryScheduled=0;
 if(!drawingRecoveryReady||!drawingRecoveryDb||drawingRecoveryDisabled)return;
 rememberDrawingTab();
 try{
  let tx;
  try{tx=drawingRecoveryDb.transaction('sessions','readwrite',{durability:'strict'});}
  catch(error){if(!(error instanceof TypeError))throw error;tx=drawingRecoveryDb.transaction('sessions','readwrite');}
  tx.onabort=tx.onerror=()=>{if(!drawingRecoveryDisabled)err('브라우저 임시 복구 저장에 실패했습니다. 도면을 파일로 저장하세요.');drawingRecoveryDisabled=true;};
  const docs=[...drawingTabs].map(([k,s])=>[k,{...s,
   origin:s.origin?{name:s.origin.name,version:s.origin.version,format:s.origin.format,handle:null,sourceHandle:null,fingerprint:null,displayPath:''}:null,
   history:s.history.slice(-4),redoHistory:s.redoHistory.slice(-4),viewHistory:s.viewHistory.slice(-8),transcript:s.transcript.slice(-60),inputs:s.inputs.slice(-40)}]);
  tx.objectStore('sessions').put({v:1,active:activeDrawingTab,next:nextDrawingTab,time:Date.now(),docs},drawingRecoveryKey);
 }catch{drawingRecoveryDisabled=true;err('브라우저 임시 복구 저장에 실패했습니다. 도면을 파일로 저장하세요.');}
}
function initializeDrawingRecovery(){
 if(!drawingRecoveryKey||!globalThis.indexedDB){drawingRecoveryDisabled=true;return;}
 const recoveryStart=drawingRecoverySignature();
 try{
  const r=indexedDB.open('LispCraftDrawingRecovery',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('sessions');
  r.onerror=()=>{drawingRecoveryDisabled=true;};
  r.onsuccess=()=>{
   drawingRecoveryDb=r.result;
   const tx=drawingRecoveryDb.transaction('sessions','readwrite'),store=tx.objectStore('sessions');
   const read=store.get(drawingRecoveryKey);
   read.onerror=()=>{drawingRecoveryDisabled=true;};
   read.onsuccess=()=>{
    const old=read.result;
    const sig=drawingRecoverySignature(),unchanged=sig.length===recoveryStart.length&&sig.every((v,i)=>v===recoveryStart[i])&&!job&&!session;
    if(old?.v===1&&Date.now()-old.time<drawingRecoveryTTL&&Array.isArray(old.docs)&&old.docs.length>0&&old.docs.length<=drawingTabLimit&&
      old.docs.every(([k,s])=>typeof k==='string'&&s&&Array.isArray(s.model)&&Array.isArray(s.history))&&old.docs.some(([k])=>k===old.active)){
     if(unchanged){drawingTabs.clear();for(const [k,s] of old.docs)drawingTabs.set(k,s);activeDrawingTab=old.active;nextDrawingTab=old.next;restoreDrawingTab(drawingTabs.get(activeDrawingTab),true);}
     else msg('임시 복구 도면이 있지만 현재 편집을 덮어쓰지 않았습니다.');
    }
    drawingRecoveryReady=true;drawingRecoveryProbe=sig;
   };
   const cursor=store.openCursor();cursor.onsuccess=()=>{const c=cursor.result;if(!c)return;if(Number(c.value?.time)<Date.now()-drawingRecoveryTTL)c.delete();c.continue();};
  };
 }catch{drawingRecoveryDisabled=true;}
}
window.addEventListener('keydown',e=>{
 // Ctrl+W is browser-reserved in Chrome/Edge and may never reach this page.
 // Ctrl+Alt+W is the in-app shortcut; also honor Ctrl/Cmd+W if delivered.
 const closeKey=(e.code==='KeyW'||e.key.toLowerCase()==='w')&&!e.shiftKey&&!e.getModifierState('AltGraph')&&
  ((e.ctrlKey&&!e.metaKey)||(e.metaKey&&!e.ctrlKey&&!e.altKey));
 if(closeKey&&!e.isComposing&&e.cancelable){
  e.preventDefault();e.stopImmediatePropagation();
  if(!e.repeat)closeDrawingTab(activeDrawingTab);
  return;
 }
 if(e.key==='F5'||(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='r'&&!e.altKey){
  e.preventDefault();e.stopImmediatePropagation();
  msg('작업 보호를 위해 새로고침 단축키를 막았습니다.');writeDrawingRecovery();
 }
},true);
window.addEventListener('pagehide',writeDrawingRecovery);
document.addEventListener('visibilitychange',()=>{if(document.hidden)writeDrawingRecovery();});

function renderDrawingLabel(){
 const name=(drawingOrigin?.name??(meta?filename:lcUi('새 도면')))+(dirty?' *':'');
 const title=name+' · LispCraft CAD';
 const heading=$('drawing-name'),sub=$('drawing-path');
 const path=drawingOrigin?.displayPath??'';
 if(heading.textContent!==name){heading.textContent=name;heading.title=name;}
 if(sub.textContent!==path){sub.textContent=path;sub.title=path;}
 if(document.title!==title)document.title=title;
 $('drawing-folder').hidden=!drawingOrigin?.sourceHandle||typeof window.showDirectoryPicker!=='function';
 drawDrawingTabs();queueDrawingRecovery();
}
$('drawing-new-tab').onclick=freshDrawingTab;
$('drawing-folder').onclick=async()=>{
 const origin=drawingOrigin;
 if(!origin?.sourceHandle)return;
 try{
  const folder=await window.showDirectoryPicker({id:'lispcraft-source-location',mode:'read',startIn:origin.sourceHandle});
  const route=await folder.resolve(origin.sourceHandle);
  if(origin!==drawingOrigin)return;
  if(!route?.length){msg('열어둔 도면이 있는 폴더 또는 상위 폴더를 선택하세요.');return;}
  origin.displayPath=[folder.name,...route].slice(0,-1).join(' / ');
  renderDrawingLabel();
 }catch(error){if(error.name!=='AbortError'&&origin===drawingOrigin)err('도면 폴더를 확인하지 못했습니다.');}
};
let openRequest=0,openDrawingAbort=null;
function cancelDrawingOpen(){openDrawingAbort?.abort();openDrawingAbort=null;return ++openRequest;}
$('new').onclick=freshDrawingTab;
$('open').onclick=async()=>{
 if(typeof window.showOpenFilePicker!=='function'){$('dxf').click();return;}
 const version=openRequest;
 try{
  const [handle]=await window.showOpenFilePicker({multiple:false,types:[{description:'도면 (DXF, DWG)',accept:{'application/dxf':['.dxf'],'image/vnd.dwg':['.dwg']}}]});
  if(handle&&version===openRequest){
   const file=await handle.getFile();
   if(version===openRequest)await openDrawing(file,handle);
  }
 }catch(error){
  if(version!==openRequest||error.name==='AbortError')return;
  if(error.name==='SecurityError'||error.name==='NotSupportedError')$('dxf').click();
  else err(error.message);
 }
};
$('dxf').onchange=event=>{
 const file=event.target.files[0];event.target.value='';
 if(file)void openDrawing(file);
};
function openDimReference(){
 if(job||session)throw Error('실행 중인 명령을 먼저 종료하세요.');
 if(!meta?.dimRefs?.size)throw Error('이 도면에서 안전하게 주석을 편집할 수 있는 선형 치수를 찾지 못했습니다.');
 const sel=$('dim-ref-choice'),check=$('dim-ref-toggle');
 const preview=()=>{
  const item=meta?.dimRefs?.get(sel.value);if(!item)return;
  check.checked=referenceNotes.get(item.handle)??item.hasNote;
 };
 sel.replaceChildren();
 for(const item of meta.dimRefs.values()){
  const o=document.createElement('option');o.value=item.handle;o.textContent=item.text+' · '+item.style+' · #'+item.handle;sel.append(o);
 }
 sel.onchange=preview;
 preview();$('dim-ref-dialog').showModal();
}
$('dim-ref-dialog').onclose=()=>cmd.focus({preventScroll:true});
$('dim-ref-apply').onclick=()=>{
 const item=meta?.dimRefs?.get($('dim-ref-choice').value),next=$('dim-ref-toggle').checked;
 if(item&&(referenceNotes.get(item.handle)??item.hasNote)!==next){
  beginChange();
  referenceNotes=new Map(referenceNotes);
  if(next===item.hasNote)referenceNotes.delete(item.handle);else referenceNotes.set(item.handle,next);
  msg(next?'치수에 REF 주석을 붙였습니다. 실제 치수값은 그대로입니다.':'치수의 REF 주석을 제거했습니다.');
 }
 $('dim-ref-dialog').close();render();
};
function chooseImportedInchUnit(evidence){
 const dialog=$('drawing-unit-dialog');
 if(dialog.open)return Promise.resolve('');
 const mm=$('drawing-unit-mm'),inch=$('drawing-unit-inch');
 $('drawing-unit-message').textContent=lcUi(evidence==='inch'?
  '치수와 좌표 대조 결과 인치일 가능성이 있습니다. 도면의 단위를 확인한 뒤 작업하세요.':
  '원본은 인치로 저장되어 있지만 치수만으로 실제 단위를 확정할 수 없습니다. 작업 단위를 확인하세요.');
 dialog.returnValue='';
 return new Promise(resolve=>{
  dialog.addEventListener('close',()=>resolve(dialog.returnValue),{once:true});
  dialog.showModal();
  (evidence==='inch'?inch:mm).focus();
 });
}
async function openDrawing(file,handle=null){
 const request=cancelDrawingOpen(),dwg=/\.dwg$/i.test(file.name);
 openDrawingAbort=new AbortController();const signal=openDrawingAbort.signal;
 err('');
 try{
  if(!dwg&&!/\.dxf$/i.test(file.name))throw Error('도면 파일(.dxf 또는 .dwg)을 선택하세요.');
  checkDrawingInputSize(file.size,dwg?'dwg':'dxf');
  if(dwg)msg('DWG 파일을 브라우저에서 읽는 중입니다.');
  const bytes=await file.arrayBuffer(),dwgVersion=dwg?Number(new TextDecoder().decode(bytes.slice(2,6))):null;
  const options={selectPreservedText:true,allowUnitPreview:true,allowInchEdit:true,signal};
  const drawing=dwg?await readDwg(bytes,options):readEnvelope(bytes,options);
  if(request!==openRequest)return;
  if(drawing.declaredUnit===1){
   const choice=drawing.inchEvidence==='mm'?'mm':await chooseImportedInchUnit(drawing.inchEvidence);
   if(request!==openRequest)return;
   if(!['mm','inch'].includes(choice)){msg('도면 열기를 취소했습니다.');return;}
   drawing.workingUnit=choice==='mm'?4:1;
  }
  const fingerprint=handle&&!dwg&&!drawing.viewUnit&&drawing.declaredUnit!==1?await drawingFingerprint(bytes):null;
  if(request!==openRequest)return;
  if(!drawingTabCanChange())return;
  if((dirty||model.length||meta||drawingOrigin)&&!allocateDrawingTab())return;
  commandTranscript.length=0;commandInputs.length=0;inputHistoryAt=0;cmd.value='';cmd.dispatchEvent(new Event('command-submit'));
  reset(drawing.data,file.name.slice(0,-4),drawing);selectTool('SEL');
  drawingOrigin={handle:dwg||!fingerprint?null:handle,format:dwg?'dwg':'dxf',version:dwg?dwgVersion:drawing.version,fingerprint,name:file.name,sourceHandle:handle,displayPath:file.webkitRelativePath?.split('/').slice(0,-1).join(' / ')||''};
  renderDrawingLabel();
  msg((dwg?'DWG':'DXF')+'를 열었습니다. '+(drawing.viewUnit?drawing.viewUnit+' 단위를 유지한 읽기 전용 보기입니다. ':drawingOrigin.handle?'저장 시 권한을 확인한 뒤 원본 DXF에 씁니다.':'원본은 보존하고 사본으로 저장합니다.')+ (drawing.workingUnit===4?'좌표를 변경하지 않고 mm로 작업합니다. ':drawing.workingUnit===1?'좌표를 변경하지 않고 인치로 작업합니다. ':'')+importedPreviewLabel(drawing));
 }catch(error){if(request===openRequest){if(dwg)msg('DWG 열기를 중단했습니다.');err(error.message);}}finally{if(request===openRequest)openDrawingAbort=null;}
}
const workArea=$('work'),drawingDrop=$('drawing-drop');
function dragHasFiles(e){return Array.from(e.dataTransfer?.types??[]).includes('Files');}
function showDrawingDrop(show){drawingDrop.hidden=!show;}
window.addEventListener('dragover',e=>{
 if(!dragHasFiles(e))return;
 e.preventDefault();
 const inside=workArea.contains(e.target),dialogOpen=!!document.querySelector('dialog[open]');
 e.dataTransfer.dropEffect=inside&&!dialogOpen?'copy':'none';
 showDrawingDrop(inside&&!dialogOpen);
});
window.addEventListener('dragleave',e=>{
 if(!e.relatedTarget||!workArea.contains(e.relatedTarget))showDrawingDrop(false);
});
window.addEventListener('drop',e=>{
 if(!dragHasFiles(e))return;
 e.preventDefault();showDrawingDrop(false);
 if(!workArea.contains(e.target)||document.querySelector('dialog[open]'))return;
 const files=e.dataTransfer.files;
 if(files.length!==1){err('DXF 또는 DWG 도면을 한 번에 하나씩 놓으세요.');return;}
 void openDrawing(files[0]);
});
$('prop-toggle').onclick=()=>setProps($('properties').hidden);$('prop-close').onclick=()=>setProps(false);$('enter').onclick=submit;$('cancel').onclick=cancel;$('fit').onclick=fit;$('undo').onclick=undo;
$('snap').onclick=()=>{snap=!snap;clearTracking();settings();};
$('ortho').onclick=()=>{ortho=!ortho;settings();};
$('site-info').onclick=()=>$('site-info-dialog').showModal();
$('snap-settings').onclick=()=>{$('snap-aperture').value=aperture;$('snap-dialog').showModal();};
$('profile-snaps').onclick=()=>{$('profile-dialog').close();$('snap-settings').click();};
$('snap-close').onclick=()=>$('snap-dialog').close();
$('snap-aperture').onchange=event=>{
 const n=Number(event.target.value);
 if(Number.isInteger(n)&&n>=1&&n<=50){aperture=n;settings();}
 else event.target.value=aperture;
};
for(const [key,label] of Object.entries(SNAP_NAMES)){if(key==='NON')continue;const w=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=snapModes.includes(key);c.dataset.snap=key;c.onchange=()=>{snapModes=[...document.querySelectorAll('[data-snap]:checked')].map(x=>x.dataset.snap);settings();};w.append(c,label+' '+key);$('snap-checks').append(w)}
document.querySelectorAll('.tool').forEach(b=>b.onclick=()=>{if(b.dataset.mode==='SEL')endCommand();else startCommand(b.dataset.mode);});
document.querySelectorAll('.exec').forEach(b=>b.onclick=()=>{try{run(b.dataset.command)}catch(e){err(e.message)}});
window.addEventListener('keydown',e=>{
 if($('visitor-calc-dialog-ror')?.open||$('visitor-calc-dialog')?.open||$('site-info-dialog').open||$('drawing-unit-dialog').open||$('dim-ref-dialog').open)return;
 if(e.isComposing)return;
 if(['text-translate-dialog','multiline-dialog','lisp-dcl-dialog','appload-dialog','save-dialog','profile-dialog','support-dialog','commands-dialog','ui-layout-dialog','ini-dialog','history-dialog','snap-dialog','snap-menu'].some(id=>$(id)?.open)){
  if(e.key==='F2'&&$('history-dialog').open){e.preventDefault();showCommandHistory(false);}
  return;
 }
 if(e.key==='F2'||e.key==='F7'||e.key==='F9'||e.key==='F11'){
  e.preventDefault();
  $(e.key==='F2'?'history-toggle':e.key==='F7'?'grid':e.key==='F9'?'grid-snap':'track').click();
  return;
 }
 if(e.target.closest?.('#array-dialog')||e.target===$('command-resize'))return;
 if((e.ctrlKey||e.metaKey)&&(e.code==='Digit1'||e.key==='1')){e.preventDefault();setProps($('properties').hidden);return}
 if(e.target.closest?.('#properties'))return;
 if(e.key==='F3'||e.key==='F8'){e.preventDefault();$(e.key==='F3'?'snap':'ortho').click();return}
 if(e.key==='Delete'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!(e.target.matches?.('input:not(#cmd),textarea,select,[contenteditable="true"]'))&&(e.target!==cmd||!cmd.value)){
  e.preventDefault();try{deleteSelection();}catch(x){err(x.message);}return;
 }
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();$('save').click();return}
 if(e.key==='Escape'){e.preventDefault();cmd.value='';if(job?.need?.kind==='raw-key')answer([2,27]);else cancel();return}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='a'&&(e.target!==cmd||!cmd.value)&&selecting()){e.preventDefault();selectAll();return}
 if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())&&(e.target!==cmd||!cmd.value)){
  e.preventDefault();
  if(e.key.toLowerCase()==='y'||e.shiftKey)redo();else undo();
  return;
 }
 if(e.target===cmd&&['ArrowUp','ArrowDown'].includes(e.key)&&commandInputs.length){
  e.preventDefault();
  if(inputHistoryAt===commandInputs.length)inputDraft=cmd.value;
  inputHistoryAt=Math.min(commandInputs.length,Math.max(0,inputHistoryAt+(e.key==='ArrowUp'?-1:1)));
  cmd.value=commandInputs[inputHistoryAt]??inputDraft;
  return;
 }
 const textEntry=stage()?.allowSpaces||job?.need?.kind==='string'&&(job.name!=='QQ'||e.shiftKey);
 const submitKey=e.key==='Enter'||e.key===' '&&!textEntry&&!e.ctrlKey&&!e.altKey&&!e.metaKey;
 if(submitKey&&(e.target===cmd||e.target===document.body||e.target===cv)){e.preventDefault();submit();return}
 if(!e.ctrlKey&&!e.altKey&&!e.metaKey&&e.target!==cmd&&e.key.length===1){cmd.focus({preventScroll:true});cmd.value+=e.key;cmd.dispatchEvent(new Event('input'));e.preventDefault();}
});
for(const b of document.querySelectorAll('.command'))b.onclick=()=>{try{startCommand(b.dataset.op);}catch(e){err(e.message);}};
function showCommandHistory(open=!$('history-dialog').open){
 const dialog=$('history-dialog');
 if(open&&!dialog.open){dialog.showModal();$('history-content').scrollTop=$('history-content').scrollHeight;}
 if(!open&&dialog.open){dialog.close();cmd.focus({preventScroll:true});}
}
function toggleGrid(){grid=!grid;settings();}
$('history-toggle').onclick=()=>showCommandHistory();
$('history-close').onclick=()=>showCommandHistory(false);
$('grid').onclick=toggleGrid;
$('track').onclick=()=>{tracking=!tracking;trackingExplicit=true;clearTracking();settings();};
$('grid-snap').onclick=()=>{gridSnap=!gridSnap;settings();};
const commandResize=$('command-resize'),commandHistory=$('command-history');
function setHistoryHeight(height){
 const max=Math.max(36,Math.floor(window.innerHeight*.45));
 const value=Math.min(max,Math.max(18,Math.round(height)));
 commandHistoryHeight=value;
 commandHistory.style.height=value+'px';
 commandResize.setAttribute('aria-valuenow',value);
 commandResize.setAttribute('aria-valuemax',max);
 persistProfile();
}
let heightDrag=null;
commandResize.onpointerdown=e=>{
 if(e.button!==0)return;
 heightDrag={y:e.clientY,height:commandHistory.clientHeight};
 commandResize.setPointerCapture(e.pointerId);
};
commandResize.onpointermove=e=>{if(heightDrag)setHistoryHeight(heightDrag.height+heightDrag.y-e.clientY);};
commandResize.onlostpointercapture=()=>{heightDrag=null;};
commandResize.onkeydown=e=>{
 if(!['ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();setHistoryHeight(commandHistory.clientHeight+(e.key==='ArrowUp'?18:-18));
};
cmd.oninput=()=>{const input=stage();if(input?.preview||input?.geometryPreview)mouseRender();};
arrayPanelSetup();setupMultiline();setupTextTranslate();setupQuickStyle();if(commandHistory.style)setHistoryHeight(commandHistoryHeight);settings();
setProps(propertiesOpen);new ResizeObserver(resize).observe(cv);resize();reset([],'LispCraft-새도면');endCommand();initProfileControls();initSaveDialog();initDxt();initCommandWorkspace();initLcLanguage();initializeDrawingRecovery();

"use strict";
(() => {
 const limit=8;
 const list=document.createElement('div');
 list.id='command-suggestions';
 list.role='listbox';
 list.setAttribute('aria-label',lcUi('추천 명령'));
 list.hidden=true;
 Object.assign(list.style,{
  position:'fixed',zIndex:'50',maxHeight:'min(236px,36vh)',overflowY:'auto',
  boxSizing:'border-box',padding:'4px',border:'1px solid #4e6177',borderRadius:'8px',
  background:'#202831',color:'#e9f4ff',boxShadow:'0 6px 18px #0008'
 });
 document.body.append(list);
 cmd.setAttribute('role','combobox');
 cmd.setAttribute('aria-autocomplete','list');
 cmd.setAttribute('aria-controls',list.id);
 cmd.setAttribute('aria-expanded','false');

 let rows=[],active=-1;
 const idle=()=>!session&&!job&&!document.querySelector('dialog[open]');
 const position=()=>{
  const rect=cmd.getBoundingClientRect();
  list.style.left=rect.left+'px';
  list.style.bottom=(window.innerHeight-rect.top+4)+'px';
  list.style.width=Math.max(1,Math.min(window.innerWidth-rect.left-4,Math.max(rect.width,180)))+'px';
 };
 function hide(){
  list.hidden=true;rows=[];active=-1;
  cmd.setAttribute('aria-expanded','false');
  cmd.removeAttribute('aria-activedescendant');
 }
 function nativeUsable(key){
  return directUiCommands.includes(key)||(commands.has(key)&&!commands.get(key).internal);
 }
 function matches(query){
  const scope=/^(CAD:|LISP:|_\.|\._|_|\.)/.exec(query)?.[0]??'';
  const needle=query.slice(scope.length);
  if(!needle||!/^[-_A-Z0-9가-힣]+$/u.test(needle))return [];
  const candidates=new Map();
  const add=(key,detail='')=>{
   if(!key.includes(needle)&&!detail.includes(needle))return;
   if(!/^[-_A-Z0-9가-힣]+$/u.test(key))return;
   candidates.set(key,{key:scope+key,detail,score:key===needle?0:key.startsWith(needle)?1:key.includes(needle)?2:3});
  };
  if(scope!=='LISP:'){
   for(const key of directUiCommands)add(key);
   for(const key of commands.keys())if(nativeUsable(key))add(key);
   for(const [key,target] of [...Object.entries(aliases),...commandNames])if(nativeUsable(target))add(key,target===key?'':target);
  }
  if(!scope||scope==='LISP:')for(const key of lspCommands.keys())add(key,'LISP');
  if(!scope)for(const [key,target] of Object.entries(commandWorkspace.aliases)){
   const [kind,name]=target.split(':');
   // Unavailable user aliases shadow inherited commands, but are not runnable.
   candidates.delete(key);
   if(kind==='LISP'?lspCommands.has(name):nativeUsable(name))add(key,target);
  }
  return [...candidates.values()].sort((a,b)=>a.score-b.score||a.key.length-b.key.length||a.key.localeCompare(b.key)).slice(0,limit);
 }
 function choose(index){
  const row=rows[index];
  if(!row||!idle()){hide();return false;}
  cmd.value=row.key;
  hide();
  return true;
 }
 function activate(index){
  active=(index+rows.length)%rows.length;
  [...list.children].forEach((child,i)=>{
   child.setAttribute('aria-selected',String(i===active));
   child.style.background=i===active?'#344d66':'';
  });
  const row=list.children[active];
  cmd.setAttribute('aria-activedescendant',row.id);
  row.scrollIntoView({block:'nearest'});
 }
 function refresh(){
  if(document.activeElement!==cmd||!idle()){hide();return;}
  rows=matches(cmd.value.trim().toUpperCase());
  active=-1;
  cmd.removeAttribute('aria-activedescendant');
  if(!rows.length){hide();return;}
  const options=rows.map(({key,detail},i)=>{
   const row=document.createElement('div');
   row.id=list.id+'-'+i;row.role='option';row.setAttribute('aria-selected','false');
   Object.assign(row.style,{padding:'5px 8px',borderRadius:'5px',cursor:'pointer',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'});
   row.textContent=key+(detail?' · '+detail:'');
   row.onpointerdown=e=>{if(e.button===0)e.preventDefault();};
   row.onclick=()=>{if(choose(i)){const key=cmd.value;cmd.focus({preventScroll:true});submit(key);}};
   return row;
  });
  list.replaceChildren(...options);
  position();list.hidden=false;cmd.setAttribute('aria-expanded','true');
 }
 cmd.addEventListener('input',e=>{if(!e.isComposing)refresh();});
 cmd.addEventListener('compositionend',refresh);
 cmd.addEventListener('blur',hide);
 cmd.addEventListener('command-submit',hide);
 window.addEventListener('resize',()=>{if(!list.hidden)position();});
 cmd.addEventListener('keydown',e=>{
  if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
  if(!idle()){hide();return;}
  if(list.hidden)return;
  let handled=true;
  if(e.key==='Escape'){hide();}
  else if(e.key==='ArrowDown'){activate(active+1);}
  else if(e.key==='ArrowUp'&&active>=0){activate(active-1);}
  else if(e.key==='Tab'&&!e.shiftKey){choose(Math.max(0,active));}
  else if((e.key==='Enter'||e.key===' ')&&active>=0){
   const key=rows[active]?.key;
   if(choose(active))submit(key);
  }else{
   if(e.key==='ArrowUp'||e.key==='Enter'||e.key===' ')hide();
   handled=false;
  }
  if(handled){e.preventDefault();e.stopPropagation();}
 });
})();


// Presentation only. Keep the existing drawing commands and layout nodes intact.
(() => {
 if(typeof document==='undefined')return;
 const band=document.querySelector('.drafting-band');
 if(!band)return;
 const commandById={new:'NEW',open:'OPEN',save:'QSAVE','save-as':'SAVEAS',undo:'UNDO',
  profile:'OPTIONS',load:'APPLOAD','prop-toggle':'PROPERTIES'};
 const selector='button[data-square-tool], button[data-layout-generated]';
 const demos=Object.freeze({
 'DXTAUDIT': ['외곽에서 끊긴 끝점이나 겹친 선을 표시합니다.', 'Mark open ends and duplicate lines on the outline.', '<path d="M60 23h66v31H60V43m0-12v-8" stroke="#dbe2e2"/><path d="M60 23h39" stroke="#ef9292" stroke-width="2.3"/><circle cx="60" cy="31" r="3" stroke="#e6c575"/><circle cx="60" cy="43" r="3" stroke="#e6c575"/>'],
 'TEXTTRANSLATE': ['TEXT·MTEXT를 선택하고 번역안을 확인한 뒤 적용합니다.', 'Select TEXT or MTEXT, then review and apply a translation.', '<rect x="13" y="25" width="67" height="27" stroke="#687574"/><rect x="104" y="25" width="67" height="27" stroke="#91b3af"/><path d="M86 38h12m-4-4 4 4-4 4" stroke="#a8c9c5"/><text x="46.5" y="42" fill="#e4e9e9" font-size="9" text-anchor="middle" stroke="none">THICKNESS</text><text x="137.5" y="42" fill="#e4e9e9" font-size="10" text-anchor="middle" stroke="none">{thickness}</text>'],
 'XCHECK': ['직선과 다른 선·원·호를 선택해 교차점 좌표를 읽습니다.', 'Pick a line and another line, circle or arc to read intersection coordinates.', '<circle cx="101" cy="35" r="22" stroke="#909a9d"/><path d="M41 44h102" stroke="#dbe2e2"/><circle cx="80.93" cy="44" r="3.1" fill="#a8cbc6" stroke="none"/><circle cx="121.07" cy="44" r="3.1" fill="#a8cbc6" stroke="none"/>'],
 'DMG': ['지원하는 도면을 골라 현재 도면 오른쪽에 나란히 배치합니다.', 'Place supported drawings to the right of the current drawing.', '<path d="M28 24h45v29H28zm8 8h22v12H36zM112 24h45v29h-45zm9 20 10-13 16 13z" stroke="#dbe2e2"/><path d="M80 38h23m-5-4 5 4-5 4" stroke="#a8c9c5"/>'],
 });
 const tip=document.createElement('div');
 tip.id='lc-tool-tooltip';tip.setAttribute('role','tooltip');tip.hidden=true;
 document.body.append(tip);
 let active=null;
 const command=b=>commandById[b.id]||b.dataset.op||b.dataset.mode||
  (b.hasAttribute('data-layout-generated')?b.title:'');
 const label=b=>[...b.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).map(n=>n.data).join('').trim();
 function refresh(){
  for(const b of Array.from(band.querySelectorAll(selector))){
   if(b.hasAttribute('data-layout-generated')&&!b.hasAttribute('data-square-tool')){
    b.dataset.squareTool='';
    const glyph=document.createElement('i');glyph.setAttribute('aria-hidden','true');glyph.textContent='›_'; b.prepend(glyph);
   }
   const name=label(b);
   if(name&&b.getAttribute('aria-label')!==name)b.setAttribute('aria-label',name);
  }
  if(active&&!active.getClientRects().length)hide();
 }
 function hide(){tip.hidden=true;active?.removeAttribute('aria-describedby');active=null;}
 function contents(b,caption,code){
  const key=(code??'').replace(/^CAD:/,'');
  const demo=Object.hasOwn(demos,key)?demos[key]:null;
  tip.toggleAttribute('data-demo',Boolean(demo));
  tip.textContent=caption;
  if(!demo){tip.style.width='';return;}
  tip.style.width='218px';
  const art=document.createElementNS('http://www.w3.org/2000/svg','svg');
  art.setAttribute('class','lc-tip-demo');art.setAttribute('viewBox','0 0 184 74');
  art.setAttribute('aria-hidden','true');art.setAttribute('focusable','false');
  const grid='<path d="M12 16h160M12 27h160M12 38h160M12 49h160M12 60h160M25 14v48m22-48v48m22-48v48m22-48v48m22-48v48m22-48v48m22-48v48" stroke="#2b3033" stroke-width=".6"/>';
  // Diagram markup comes only from fixed local literals, never a drawing, LISP, or user label.
  art.innerHTML=grid+'<g fill="none" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+
   demo[2].replace('{thickness}',lcPair('두께','Thickness'))+'</g>';
  const copy=document.createElement('p');
  copy.className='lc-tip-copy';copy.textContent=lcPair(demo[0],demo[1]);
  tip.append(art,copy);
 }
 function place(){
  if(!active||tip.hidden)return;
  const r=active.getBoundingClientRect(), gap=6, vw=document.documentElement.clientWidth,vh=document.documentElement.clientHeight;
  const zoom=tip.currentCSSZoom||1;
  tip.style.maxWidth=(vw-2*gap)/zoom+'px';
  const {width,height}=tip.getBoundingClientRect();
  const left=Math.max(gap,Math.min(r.left+(r.width-width)/2,vw-width-gap));
  const below=band.getBoundingClientRect().bottom+gap, above=r.top-height-gap;
  tip.style.left=left/zoom+'px';
  tip.style.top=Math.max(gap,below+height<=vh-gap?below:above)/zoom+'px';
 }
 function show(b){
  if(active!==b)hide();
  active=b;
  // Custom commands keep their native title as fallback; avoid a duplicate popup.
  if(b.hasAttribute('data-layout-generated')&&b.title){b.dataset.tipCommand=b.title;b.removeAttribute('title');}
  const name=label(b)||b.getAttribute('aria-label'), code=b.dataset.tipCommand||command(b);
  contents(b,code&&code!==name?name+' · '+code:name,code);
  tip.hidden=false;b.setAttribute('aria-describedby',tip.id);place();
 }
 const from=e=>e.target.closest?.(selector);
 band.addEventListener('pointerover',e=>{const b=from(e);if(e.pointerType!=='touch'&&b&&!b.contains(e.relatedTarget))show(b);});
 band.addEventListener('pointerout',e=>{const b=from(e);if(b===active&&!b.contains(e.relatedTarget))hide();});
 band.addEventListener('focusin',e=>{const b=from(e);if(b&&b.matches(':focus-visible'))show(b);});
 band.addEventListener('focusout',e=>{if(from(e)===active)hide();});
 band.addEventListener('pointerdown',hide);
 window.addEventListener('scroll',e=>{if(!active)return;if(e.target===document||e.target===window)place();else if(e.target.contains?.(active))hide();},true);
 window.addEventListener('resize',place);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide();},true);
 window.addEventListener('lispcraft-display-language-change',()=>{refresh();if(active)show(active);});
 new MutationObserver(refresh).observe(band,{subtree:true,childList:true,characterData:true});
 refresh();
})();


initPersonalAppload();
