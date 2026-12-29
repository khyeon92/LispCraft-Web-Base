# LispCraft Web 1.9.61 · 개인 리습판
[웹캐드 열기](https://khyeon92.github.io/LispCraft-Web-Base/)

별도 로그인과 서버 계산 없이 기본 도면 열기·저장·편집을 브라우저에서 합니다. 형식과 객체에 따라 지원 범위가 다릅니다.
- APPLOAD: 사용자가 직접 선택한 텍스트 LSP/DCL만 등록합니다. 브라우저 메모리가 기본이며 자동 로드 저장을 누르면 같은 브라우저에서 다음 접속 시 로컬 사본을 자동 등록합니다. 자동 로드만 해제하거나 전체 등록을 해제할 수 있습니다.
- 지원된 AutoLISP·DCL 함수만 실행합니다. FAS/VLX/DES, 일반 운영체제 접근, 모든 데스크톱 CAD의 완전 호환은 제공하지 않습니다.
- 서버 전용 CA·TA·TAP·ROR·자동전개와 카카오 로그인은 없습니다. 사용자의 개인 리습은 별도로 등록할 수 있습니다.
- 문자 번역은 로컬 기본 용어 및 직접 입력만 가능하며 외부 모델 다운로더는 사용하지 않습니다.
- [이용약관](TERMS.html) · [NOTICE](NOTICE) · [ATTRIBUTION](ATTRIBUTION.md). 제3자 라이선스는 그대로 존중합니다.

- 클래식 창: LAYER, COLOR, LINETYPE, STYLE, DIMSTYLE, BLOCK, INSERT, WBLOCK, ARRAY, UNITS, QSELECT, HATCH, BOUNDARY. 기존 하이픈 명령줄 경로 유지.
- 지원 범위: 블록은 단순 선·호·원 및 안전한 원본 객체, 복잡한 원본 블록은 보존. 문자·치수 스타일은 지원 DXF 테이블에 기록. 기존 블록/치수의 DWG 저장은 아직 검증되지 않아 DXF를 안내합니다.
- DCL: 기본 입력·버튼·목록에 슬라이더, 그룹 키가 있는 라디오 선택과 콜백, 기본 간격 타일 지원을 추가했습니다. 외부 DCL은 LSP와 함께 선택해야 합니다.

- DCL 이미지 미리보기: image, dimx_tile/dimy_tile, start_image/end_image, fill_image/vector_image 지원. 미지원 네이티브 API는 기존처럼 실행하지 않습니다. APPLOAD 아이콘을 표시하고 클래식 관리창은 명령 입력으로 실행합니다.
- 가져온 DXF의 다른 버전 저장은 원본 전체 기록의 보존 및 다시 열기 검사를 통과한 경우에만 허용합니다. 검사를 통과하지 못하면 원본 버전 또는 WBLOCK 선택 사본 저장을 안내합니다.


DWG 1.9.60: optional local ACadSharp 3.8.67 / .NET WASM fallback only after the existing preservation guard. Maximum fallback input 8 MiB, no server-side upload; same-origin static runtime downloads on demand. No fallback for unsafe conversion or DWG write. Licenses: acadsharp/licenses/.

- 1.9.61: 기능별 분리 자산, 순서 보존 병렬 로드. 기존 도면 처리와 개인 리습 기능은 그대로 유지합니다.
