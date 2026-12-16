/**
 * Quick Sketch & Markup Pro - Core Canvas, Memo, Calculator & I18N Engine
 * - Personal_Notepad.html v4.4 비즈니스 로직 및 .json 스키마 100% 상호 호환
 * - PointerEvent 단일 입력 파이프라인 (1핑거 드로잉/선택 + 2핑거 핀치줌/패닝 + 리사이저/계산기)
 * - getComputedStyle 기반 캔버스 폰트 해석, theme 복원, XSS 방어, 전체 높이 PNG 병합
 * - QSStorage (수동 저장 · 로컬 폴더) 및 QSMobileShell 연동
 */
(function (global) {
  'use strict';

  // --- 1. Darkroom 캔버스 폰트 및 기본 색상 헬퍼 ---
  function getCanvasFontFamilies() {
    const rootStyle = getComputedStyle(document.documentElement);
    const sans = (rootStyle.getPropertyValue('--font-sans') || '').trim() ||
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Hiragino Sans", "Malgun Gothic", sans-serif';
    const mono = (rootStyle.getPropertyValue('--font-mono') || '').trim() ||
      'Consolas, "Courier New", monospace';
    return { sans, mono };
  }

  function getDefaultStrokeColor() {
    return isDarkMode() ? '#f2f3f5' : '#18191d';
  }

  function getCanvasWorldFillColor() {
    return isDarkMode() ? '#18191d' : '#f6f7f9';
  }

  function getCanvasFrameBgColor() {
    return isDarkMode() ? '#121316' : '#eceef2';
  }

  // --- 2. 한/일 다국어(I18N) 사전 (장식 이모지 배제) ---
  let currentLang = localStorage.getItem('qs_lang') || 'ja';

  const I18N = {
    ko: {
      langBtnLabel: '日本語',
      btnSwitchToMobileUi: '모바일 UI',
      btnSwitchToMobileUiTitle: '모바일/폴드 UI로 전환',
      themeDark: '다크',
      themeLight: '라이트',
      btnOpenJson: 'JSON 열기',
      memoPadTitle: '메모 패드',
      btnMemoTypography: '서식 ▾',
      btnMemoTypographyTitle: '글자 서식 설정',
      btnMemoAlign: '정렬 ▾',
      btnOrientation: '좌우/상하',
      btnFitView: '화면 맞춤',
      btnCalculator: '계산기',
      calcTitle: '계산기',
      calcHistoryTitle: '계산 기록',
      calcHistoryClearAll: '전체삭제',
      calcHistoryEmpty: '아직 계산 기록이 없습니다.',
      calcCopiedToast: '계산기 값이 복사되었습니다: ',
      calcPastedToast: '계산기에 값을 붙여넣었습니다: ',
      btnCopyWork: '작업내용 복사',
      btnSaveWork: '저장',
      btnLoadWork: '불러오기',
      sidebarCollapsedLabel: '프로젝트 폴더',
      sidebarTitle: '프로젝트 폴더',
      btnCollapseSidebar: '접기',
      btnSelectFolder: '폴더 지정',
      btnRefreshFolder: '새로고침',
      btnNewWork: '+ 새 작업',
      lblConnectedFolder: '연결 대상:',
      folderUnset: '미지정',
      folderWaiting: '승인 대기',
      btnRestoreFolderPrefix: '폴더 재연결: ',
      searchPlaceholder: '파일 이름 검색...',
      sidebarFooterHtml: '<b>Ctrl + S</b> : 즉시 저장<br><b>F2</b> : 파일/레이어 이름 변경',
      emptyFolderGuideHtml: '폴더 지정 또는 JSON 열기를 통해<br>세이브 파일(.json)을 불러오고<br>작업을 이어서 관리할 수 있습니다.',
      emptyFolderNoJsonHtml: '저장된 <b>.json</b> 파일이 없습니다.<br><br>작업 후 저장을 눌러<br>첫 파일을 만들어 보세요.',
      emptySearchMsg: '검색어와 일치하는 파일이 없습니다.',
      btnScreenCapture: '화면 캡처',
      btnInsertImage: '이미지 삽입',
      lblCanvasSize: '캔버스 크기:',
      lblWidth: '가로(W)',
      lblHeight: '× 세로(H)',
      btnApply: '적용',
      lblShowGrid: '모눈 표시',
      lblGridSnap: '격자 스냅',
      tabDraw: '그리기',
      tabSelect: '선택/이동',
      btnSelSizeMenu: '이미지 크기 ▾',
      btnSelLineMenu: '선분상자 ▾',
      modeFree: '선분',
      lineStyleSolid: '실선',
      lineStyleDashed: '점선',
      lineStyleDashdot: '일점쇄선',
      lineStyleCustom: '사용자 지정',
      customLineModalTitle: '사용자 지정 선분',
      customDashHint: '마지막 칸에 숫자를 입력하면 새 칸이 자동 추가됩니다 (단위: px)',
      btnResetCustomDash: '초기화',
      btnApplyCustomDash: '적용',
      groupShape: '도형',
      groupAnnot: '주석',
      modeArrow: '화살표',
      modeDarrow: '양방향 화살표',
      modeDim: '치수선',
      modeRect: '사각형',
      modeCircle: '원형',
      modeCloud: '구름 마크',
      modeEraser: '지우개',
      btnClear: '전체삭제',
      modeNumber: '순번',
      modeTextbox: '텍스트상자 ▾',
      lblTbConfigTitle: '텍스트상자 설정',
      lblTbColor: '텍스트 색상:',
      lblTbFontSize: '글자 크기:',
      lblTbBorderShow: '테두리 박스 표시',
      lblTbBorderAuto: '글자 크기에 비례',
      lblTbBorderWidth: '테두리 굵기:',
      lblTbLeader: '지시선 (2단 화살표+텍스트 결합)',
      btnRedrawLeader: '위치 재지정',
      statusLeaderStep1: '지시선 1단계 (수평 어깨선): 텍스트상자 좌/우로 수평 길이를 정해 클릭하세요 (Esc: 생략)',
      statusLeaderStep2: '지시선 2단계 (사선 화살표): 가리킬 대상(화살표 끝점) 위치를 클릭하여 지시선을 완성하세요',
      chkSelectImage: '이미지만',
      chkSelectDraw: '그리기객체',
      btnLayerSelect: '레이어 선택 ▾',
      btnLayerEdit: '레이어 수정',
      lblObjWidth: '가로(W)',
      lblObjHeight: '× 세로(H)',
      lblObjScale: '비율',
      lblPenWidth: '굵기:',
      lblFill: '채우기:',
      btnUndo: '↶ 취소',
      dropZoneMsg: '여기에 이미지 파일(JPG, PNG)을 놓아 캔버스에 추가하세요',
      lblColorSelect: '색상 선택',
      lblRainbowColors: '기본 7색',
      lblCustomColors: '사용자 지정 색',
      btnAddCustomColor: '+ 현재색 저장',
      lblFont: '폰트:',
      fontDefault: '기본 고딕 (System Sans)',
      fontMalgun: '맑은 고딕 (Malgun Gothic)',
      fontYuGothic: '유고딕 / 메이리오 (Yu Gothic)',
      fontSerif: '명조 / 바탕 (Serif)',
      fontMono: '고정폭 (Monospace)',
      btnH1: '제목 1',
      btnH2: '제목 2',
      btnBody: '본문',
      lblBold: '굵게',
      btnAlignLeft: '왼쪽 정렬',
      btnAlignCenter: '가운데 정렬',
      btnAlignRight: '오른쪽 정렬',
      btnHighlight: '형광펜',
      lblTextColor: '글자색:',
      lblBadgeSelect: '순번 선택:',
      btnInsertBadge: '+ 순번 뱃지',
      memoPlaceholder: '아이디어 및 작업 메모를 입력하세요...',
      statusDrawMode: '그리기 모드 (선분 중 Shift=직선 / 우클릭·휠 드래그로 화면 이동)',
      statusEraserMode: '지우개 모드: 드래그하여 닿은 객체를 즉시 지웁니다',
      statusTextboxMode: '텍스트상자 모드: 캔버스를 클릭하거나 드래그하여 텍스트를 입력하세요 (Ctrl+Enter 완료)',
      statusSelectIdle: '선택/이동 모드: 클릭, Shift+클릭, 드래그로 다중 선택 (Ctrl+C 복사 / Ctrl+V 붙여넣기)',
      statusSelectedSingle: '선택됨 (Ctrl+C 복사 / Ctrl+V 붙여넣기)',
      statusSelectedMulti: '개 객체 다중 선택됨 : 이동·리사이즈·Ctrl+C/V 복제 가능',
      fileNewWork: '새 작업',
      dirtySaved: '저장됨',
      dirtyWaiting: '대기',
      dirtyUnsaved: '수정됨',
      layerTopSection: '그리기 객체 (상단 레이어)',
      layerBottomSection: '도면 이미지 (하단 레이어)',
      layerEmptyDraw: '그리기 객체가 없습니다.',
      layerEmptyImg: '삽입된 이미지가 없습니다.',
      modalLayerTitle: '레이어 수정 관리자 (Layer Manager)',
      modalLayerSub: '상단에 있을수록 화면 앞쪽에 표시됩니다. 항목을 선택해 이름을 변경하거나 순서를 조정하세요.',
      btnLayerRename: '레이어 리네임',
      btnLayerTop: '맨 앞으로 (Top)',
      btnLayerUp: '한 단계 앞으로 (Up)',
      btnLayerDown: '한 단계 뒤로 (Down)',
      btnLayerBottom: '맨 뒤로 (Bottom)',
      btnLayerDelete: '선택 레이어 삭제',
      btnClose: '닫기',
      modalSaveTitle: '작업내용 저장',
      lblFileName: '파일 이름',
      lblSelectFormat: '저장할 파일 형식 선택',
      optPngTitle: '통합 이미지 파일 (.png)',
      optPngDesc: '캔버스 스케치와 노트를 하나의 이미지로 병합하여 저장합니다.',
      optJsonTitle: '작업 데이터 파일 (.json)',
      optJsonDesc: '도형/이미지/텍스트상자, 레이어 이름, 모눈/스냅 설정, 노트를 원본 그대로 저장합니다.',
      btnCancel: '취소',
      btnSaveConfirm: '저장하기',
      modalQuickSaveTitle: '빠른 저장 (Ctrl+S)',
      lblQuickSaveFileName: '저장할 파일 이름 (.json)',
      btnQuickSaveConfirm: '즉시 저장',
      modalHelpTitle: '단축키 및 터치 조작 가이드',
      helpRows: [
        ['터치 제스처 (모바일/폴드)', '1핑거: 그리기·선택 / 2핑거: 핀치 줌 및 화면 이동 / 하단 도크: 좌우 드래그 스크롤'],
        ['선분 (곡선/직선 통합)', '기본 드래그 시 자유 곡선 / <span class="kbd-tag">Shift</span> 누른 채 드래그 시 <b>직선</b> 그리기'],
        ['텍스트상자 & 2단 지시선', '<b>텍스트상자</b>에서 색상·크기·테두리 및 <b>2단 화살표 지시선</b> 결합 설정 가능'],
        ['취소 / 지우개 / 전체삭제', '<b>취소</b> · <b>지우개</b>(문질러서 개별 삭제) · <b>전체삭제</b>(캔버스 초기화)'],
        ['선택 객체 복사/붙여넣기', '선택 모드에서 객체 선택 후 <span class="kbd-tag">Ctrl + C</span> / <span class="kbd-tag">Ctrl + V</span>'],
        ['화면 이동 (Panning)', '<span class="kbd-tag">우클릭 드래그</span> / <span class="kbd-tag">마우스 휠 드래그</span> / <span class="kbd-tag">Space</span> + 드래그'],
        ['다중 선택 & 리사이즈', '선택 모드에서 <span class="kbd-tag">Shift + 클릭</span> 또는 드래그 박스 / 모서리 핸들 드래그(<span class="kbd-tag">Ctrl</span>=정비율)'],
        ['빠른 저장 / 이름 변경', '빠른 저장: <span class="kbd-tag">Ctrl + S</span> / 파일·레이어 리네임: <span class="kbd-tag">F2</span>']
      ]
    },
    ja: {
      langBtnLabel: '한국어',
      btnSwitchToMobileUi: 'モバイルUI',
      btnSwitchToMobileUiTitle: 'モバイル/フォルドUIに切替',
      themeDark: 'ダーク',
      themeLight: 'ライト',
      btnOpenJson: 'JSONを開く',
      memoPadTitle: 'メモパッド',
      btnMemoTypography: '書式 ▾',
      btnMemoTypographyTitle: '文字書式設定',
      btnMemoAlign: '配置 ▾',
      btnOrientation: '左右/上下',
      btnFitView: '全体表示',
      btnCalculator: '電卓',
      calcTitle: '電卓',
      calcHistoryTitle: '計算履歴',
      calcHistoryClearAll: '全削除',
      calcHistoryEmpty: '計算履歴がありません。',
      calcCopiedToast: '電卓の値をコピーしました: ',
      calcPastedToast: '電卓に値を貼り付けました: ',
      btnCopyWork: '作業内容をコピー',
      btnSaveWork: '保存',
      btnLoadWork: '読込',
      sidebarCollapsedLabel: 'プロジェクトフォルダ',
      sidebarTitle: 'プロジェクトフォルダ',
      btnCollapseSidebar: '閉じる',
      btnSelectFolder: 'フォルダ指定',
      btnRefreshFolder: '更新',
      btnNewWork: '+ 新規作成',
      lblConnectedFolder: '接続先:',
      folderUnset: '未指定',
      folderWaiting: '承認待ち',
      btnRestoreFolderPrefix: '再接続: ',
      searchPlaceholder: 'ファイル名を検索...',
      sidebarFooterHtml: '<b>Ctrl + S</b> : 即座に保存<br><b>F2</b> : 名前変更',
      emptyFolderGuideHtml: 'フォルダ指定またはJSONを開くから<br>保存ファイル(.json)を読み込み<br>作業を継続できます。',
      emptyFolderNoJsonHtml: '<b>.json</b> ファイルがまだありません。<br><br>作業後に保存を押して<br>最初のファイルを作成しましょう。',
      emptySearchMsg: '一致するファイルがありません。',
      btnScreenCapture: '画面キャプチャ',
      btnInsertImage: '画像挿入',
      lblCanvasSize: 'キャンバスサイズ:',
      lblWidth: '幅(W)',
      lblHeight: '× 高さ(H)',
      btnApply: '適用',
      lblShowGrid: 'グリッド表示',
      lblGridSnap: 'スナップ',
      tabDraw: '描画',
      tabSelect: '選択/移動',
      btnSelSizeMenu: '画像サイズ ▾',
      btnSelLineMenu: '線分設定 ▾',
      modeFree: '線分',
      lineStyleSolid: '実線',
      lineStyleDashed: '点線',
      lineStyleDashdot: '一点鎖線',
      lineStyleCustom: 'カスタム',
      customLineModalTitle: 'カスタム線種',
      customDashHint: '最後の欄に数値を入力すると新しい欄が自動追加されます (単位: px)',
      btnResetCustomDash: 'リセット',
      btnApplyCustomDash: '適用',
      groupShape: '図形',
      groupAnnot: '注釈',
      modeArrow: '矢印',
      modeDarrow: '両方向矢印',
      modeDim: '寸法線',
      modeRect: '四角形',
      modeCircle: '円形',
      modeCloud: '雲マーク',
      modeEraser: '消しゴム',
      btnClear: '全削除',
      modeNumber: '番号',
      modeTextbox: 'テキストボックス ▾',
      lblTbConfigTitle: 'テキストボックス設定',
      lblTbColor: 'テキスト色:',
      lblTbFontSize: '文字サイズ:',
      lblTbBorderShow: '枠線を表示',
      lblTbBorderAuto: '文字サイズに比例',
      lblTbBorderWidth: '枠線の太さ:',
      lblTbLeader: '引出線（2段矢印＋テキスト結合）',
      btnRedrawLeader: '位置変更',
      statusLeaderStep1: '引出線 ステップ1（水平肩線）: テキストボックスの左右へ水平の長さを決めてクリック (Esc: スキップ)',
      statusLeaderStep2: '引出線 ステップ2（斜め矢印）: 指し示す対象（矢印の先端）をクリックして完成させます',
      chkSelectImage: '画像のみ',
      chkSelectDraw: '描画オブジェクト',
      btnLayerSelect: 'レイヤー選択 ▾',
      btnLayerEdit: 'レイヤー編集',
      lblObjWidth: '幅(W)',
      lblObjHeight: '× 高さ(H)',
      lblObjScale: '比率',
      lblPenWidth: '太さ:',
      lblFill: '塗り:',
      btnUndo: '↶ 戻す',
      dropZoneMsg: 'ここに画像ファイル(JPG, PNG)をドロップして追加',
      lblColorSelect: 'カラー選択',
      lblRainbowColors: '基本7色',
      lblCustomColors: 'ユーザー指定色',
      btnAddCustomColor: '+ 現在色を保存',
      lblFont: 'フォント:',
      fontDefault: '標準ゴシック (System Sans)',
      fontMalgun: 'Malgun Gothic (韓国語ゴシック)',
      fontYuGothic: '游ゴシック / メイリオ (Yu Gothic)',
      fontSerif: '明朝体 / セリフ (Serif)',
      fontMono: '等幅フォント (Monospace)',
      btnH1: '見出し 1',
      btnH2: '見出し 2',
      btnBody: '本文',
      lblBold: '太字',
      btnAlignLeft: '左揃え',
      btnAlignCenter: '中央揃え',
      btnAlignRight: '右揃え',
      btnHighlight: 'マーカー',
      lblTextColor: '文字色:',
      lblBadgeSelect: '番号選択:',
      btnInsertBadge: '+ 番号バッジ',
      memoPlaceholder: 'アイデアや作業メモを入力してください...',
      statusDrawMode: '描画モード（Shift=直線 / 右ドラッグ・ホイールドラッグで移動）',
      statusEraserMode: '消しゴムモード: ドラッグしてオブジェクトを消去します',
      statusTextboxMode: 'テキストボックスモード: キャンバスをクリック/ドラッグして入力 (Ctrl+Enterで確定)',
      statusSelectIdle: '選択/移動モード: クリック、Shift+クリック、ドラッグ囲み (Ctrl+C / Ctrl+V)',
      statusSelectedSingle: '選択中 (Ctrl+C コピー / Ctrl+V 貼り付け)',
      statusSelectedMulti: '個のオブジェクトを選択中 : 移動・リサイズ・複製が可能',
      fileNewWork: '新規作業',
      dirtySaved: '保存済',
      dirtyWaiting: '待機',
      dirtyUnsaved: '未保存',
      layerTopSection: '描画オブジェクト（上層）',
      layerBottomSection: '画像（下層）',
      layerEmptyDraw: '描画オブジェクトがありません。',
      layerEmptyImg: '挿入された画像がありません。',
      modalLayerTitle: 'レイヤー編集マネージャー (Layer Manager)',
      modalLayerSub: '上にあるほど前面に表示されます。項目を選択して名前変更や順序調整を行えます。',
      btnLayerRename: 'リネーム',
      btnLayerTop: '最前面へ (Top)',
      btnLayerUp: '1つ前面へ (Up)',
      btnLayerDown: '1つ背面へ (Down)',
      btnLayerBottom: '最背面へ (Bottom)',
      btnLayerDelete: '選択レイヤーを削除',
      btnClose: '閉じる',
      modalSaveTitle: '作業内容を保存',
      lblFileName: 'ファイル名',
      lblSelectFormat: '保存形式を選択',
      optPngTitle: '統合画像ファイル (.png)',
      optPngDesc: 'キャンバスのスケッチとノートを1枚の画像に結合して保存します。',
      optJsonTitle: '作業データファイル (.json)',
      optJsonDesc: '図形・画像・テキストボックス、レイヤー名、グリッド設定、ノートを保存します。',
      btnCancel: 'キャンセル',
      btnSaveConfirm: '保存する',
      modalQuickSaveTitle: 'クイック保存 (Ctrl+S)',
      lblQuickSaveFileName: '保存するファイル名 (.json)',
      btnQuickSaveConfirm: '即保存',
      modalHelpTitle: 'ショートカット ＆ タッチ操作ガイド',
      helpRows: [
        ['タッチジェスチャー', '1本指: 描画・選択 / 2本指: ピンチズーム＆移動 / 下部ドック: 左右ドラッグスクロール'],
        ['線分（曲線/直線）', '通常ドラッグで自由曲線 / <span class="kbd-tag">Shift</span> ドラッグで<b>直線</b>'],
        ['テキスト＆2段引出線', '<b>テキストボックス</b>から文字色・枠線・<b>2段矢印引出線</b>を設定可能'],
        ['戻す / 消しゴム / 全削除', '<b>戻す</b>・<b>消しゴム</b>・<b>全削除</b>'],
        ['コピー / 貼付', '選択後に <span class="kbd-tag">Ctrl + C</span> / <span class="kbd-tag">Ctrl + V</span>'],
        ['画面移動 (Panning)', '<span class="kbd-tag">右ドラッグ</span> / <span class="kbd-tag">ホイールドラッグ</span> / <span class="kbd-tag">Space</span> + ドラッグ'],
        ['複数選択 ＆ リサイズ', '<span class="kbd-tag">Shift + クリック</span> / 四隅ドラッグ(<span class="kbd-tag">Ctrl</span>=縦横比固定)'],
        ['保存 / 名前変更', '即保存: <span class="kbd-tag">Ctrl + S</span> / 名前変更: <span class="kbd-tag">F2</span>']
      ]
    }
  };

  function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.ko[key] || key;
  }

  function updateViewLayoutButtonLabel() {
    const btn = document.getElementById('btnViewLayoutMenu');
    if (!btn) return;
    const cRatio = Math.round((currentSplitRatio || 0.7) * 10);
    const mRatio = 10 - cRatio;
    btn.textContent = `${t('btnOrientation')} · ${cRatio}:${mRatio} ▾`;
  }

  function closeAllExtraDropdowns() {
    [
      'viewLayoutDropdownMenu',
      'memoTypographyDropdownMenu',
      'memoAlignDropdownMenu',
      'selSizeDropdownMenu',
      'selLineDropdownMenu'
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.remove('open');
    });
  }

  function toggleExtraDropdown(menuId, ev) {
    if (ev) ev.stopPropagation();
    const menu = document.getElementById(menuId);
    if (!menu) return;
    const wasOpen = menu.classList.contains('open');
    closeAllExtraDropdowns();
    closeDrawToolDropdowns();
    closeLayerDropdown();
    closeColorPopover();
    closeTextboxConfigPopover();
    if (!wasOpen) menu.classList.add('open');
  }

  function toggleViewLayoutDropdown(ev) {
    toggleExtraDropdown('viewLayoutDropdownMenu', ev);
  }

  function toggleMemoTypographyDropdown(ev) {
    toggleExtraDropdown('memoTypographyDropdownMenu', ev);
  }

  function toggleMemoAlignDropdown(ev) {
    toggleExtraDropdown('memoAlignDropdownMenu', ev);
  }

  function toggleSelSizeDropdown(ev) {
    toggleExtraDropdown('selSizeDropdownMenu', ev);
  }

  function toggleSelLineDropdown(ev) {
    toggleExtraDropdown('selLineDropdownMenu', ev);
  }

  function applyLanguageUI() {
    document.documentElement.lang = currentLang;
    if (global.QSMobileShell?.applyLanguage) global.QSMobileShell.applyLanguage(currentLang);
    const langBtn = document.getElementById('btnLangToggle');
    if (langBtn) langBtn.textContent = t('langBtnLabel');

    const themeBtn = document.getElementById('btnThemeToggle');
    if (themeBtn) themeBtn.textContent = isDarkMode() ? t('themeDark') : t('themeLight');

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = I18N[currentLang] && I18N[currentLang][key];
      if (!val) return;
      // SVG 아이콘 + 데스크톱 전용 텍스트 스팬이 공존하는 버튼 보호
      const innerDesktopSpan = el.querySelector('svg') ? el.querySelector('span.desktop-only-ctrl') : null;
      if (innerDesktopSpan) {
        innerDesktopSpan.textContent = val;
        el.title = val;
      } else if (!el.querySelector('svg')) {
        el.textContent = val;
      } else {
        el.title = val;
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      const val = I18N[currentLang] && I18N[currentLang][key];
      if (val) el.setAttribute('placeholder', val);
    });

    const searchInput = document.getElementById('sidebarSearchInput');
    if (searchInput) searchInput.placeholder = t('searchPlaceholder');

    const footerEl = document.getElementById('sidebarFooterText');
    if (footerEl) footerEl.innerHTML = t('sidebarFooterHtml');

    const memoEl = document.getElementById('memoText');
    if (memoEl) memoEl.setAttribute('placeholder', t('memoPlaceholder'));

    const status = global.QSStorage?.getStatus?.();
    const badge = document.getElementById('folderNameBadge');
    const hasBadgeFolder = Boolean(status && status.localFolderName);
    if (badge && !hasBadgeFolder) {
      badge.textContent = t('folderUnset');
    }

    const helpBody = document.getElementById('helpTableBody');
    if (helpBody) {
      helpBody.innerHTML = t('helpRows').map((row) => `<tr><th>${row[0]}</th><td>${row[1]}</td></tr>`).join('');
    }

    updateViewLayoutButtonLabel();
    updateDrawToolGroupButtons();
    updateCustomDashCellLabels(document.getElementById('customDashInputsWrap'));
    renderCalcHistory();
    updateStatusHint();
    updateFileStatusUI();
    renderFolderFileList();
    if (global.QSMobileShell?.syncState) global.QSMobileShell.syncState();
  }

  function toggleLanguage() {
    currentLang = (currentLang === 'ja') ? 'ko' : 'ja';
    try { localStorage.setItem('qs_lang', currentLang); } catch (_) {}
    applyLanguageUI();
    showToast(currentLang === 'ko' ? '한국어 모드로 전환되었습니다.' : '日本語モードに切り替えました。');
  }

  // --- 3. 전역 캔버스 & 상태 변수 ---
  let worldWidth = 3600;
  let worldHeight = 2400;
  let currentSplitRatio = 0.7;

  let gridSize = 36;
  let snapSize = 36;
  let isGridCustom = false;
  let isSnapCustom = false;

  const canvas = document.getElementById('viewportCanvas');
  const canvasPane = document.getElementById('canvasPane');
  const container = document.getElementById('canvasContainer');
  const ctx = canvas.getContext('2d');
  const canvasTextEditor = document.getElementById('canvasTextEditor');

  const penColorPicker = document.getElementById('penColorPicker');
  const penWidthSlider = document.getElementById('penWidthSlider');
  const fillColorPicker = document.getElementById('fillColorPicker');
  const fillOpacitySlider = document.getElementById('fillOpacitySlider');
  const canvasTextColorPicker = document.getElementById('canvasTextColorPicker');
  const workspace = document.getElementById('workspace');
  const resizer = document.getElementById('resizer');
  const statusHint = document.getElementById('statusHint');

  let scale = 1.0;
  let panX = 40;
  let panY = 40;
  let isDrawing = false;
  let isErasing = false;
  let eraserHistorySaved = false;
  let isPanning = false;
  let isSpacePressed = false;
  let isShiftPressed = false;
  let startWorldX = 0;
  let startWorldY = 0;
  let currentWorldX = 0;
  let currentWorldY = 0;
  let startPanX = 0;
  let startPanY = 0;

  let drawMode = 'free';
  let lastDrawSubMode = 'free';
  let lastShapeSubMode = 'rect';
  let lastAnnotSubMode = 'arrow';
  let currentLineStyle = 'solid';
  const CUSTOM_DASH_STORAGE_KEY = 'qs_custom_line_dash';
  const MAX_CUSTOM_DASH_SLOTS = 12;
  const LINE_STYLE_SHAPE_MODES = new Set(['line', 'rect', 'circle', 'cloud', 'arrow', 'darrow', 'dim']);

  function normalizeLineStyle(style) {
    return (style === 'dashed' || style === 'dashdot' || style === 'custom') ? style : 'solid';
  }

  function normalizeCustomDash(arr) {
    if (!Array.isArray(arr)) return null;
    const valid = [];
    for (const raw of arr) {
      const num = Number(raw);
      if (Number.isFinite(num) && num >= 0.5 && num <= 500) {
        valid.push(Math.round(num * 10) / 10);
        if (valid.length >= MAX_CUSTOM_DASH_SLOTS) break;
      }
    }
    return valid.length > 0 ? valid : null;
  }

  function loadSavedCustomDash() {
    try {
      const raw = localStorage.getItem(CUSTOM_DASH_STORAGE_KEY);
      if (raw) {
        const parsed = normalizeCustomDash(JSON.parse(raw));
        if (parsed) return parsed;
      }
    } catch (_) {}
    return [16, 10];
  }

  function hasStoredCustomDash() {
    try {
      const raw = localStorage.getItem(CUSTOM_DASH_STORAGE_KEY);
      if (!raw) return false;
      return Boolean(normalizeCustomDash(JSON.parse(raw)));
    } catch (_) {
      return false;
    }
  }

  let currentCustomDash = loadSavedCustomDash();

  function isLineStyleSupportedObject(obj) {
    return Boolean(obj && (obj.type === 'path' || (obj.type === 'shape' && LINE_STYLE_SHAPE_MODES.has(obj.shapeMode))));
  }

  function getLineDashPattern(style, lineWidth, customDash) {
    const norm = normalizeLineStyle(style);
    if (norm === 'custom') {
      return normalizeCustomDash(customDash) || normalizeCustomDash(currentCustomDash) || [];
    }
    const lw = Math.max(1, Number(lineWidth) || 3);
    if (norm === 'dashed') return [lw * 3.5, lw * 3];
    if (norm === 'dashdot') return [lw * 5, lw * 2.8, lw * 0.6, lw * 2.8];
    return [];
  }

  function getCurrentLineStyle() {
    return currentLineStyle;
  }
  let penWidth = 3;
  let penColor = '#f2f3f5';
  let fillColor = '#60a5fa';
  let fillOpacity = 0.3;

  let canvasTextColor = '#f2f3f5';
  let tbFontSize = 24;
  let tbShowBorder = false;
  let tbBorderProportional = true;
  let tbBorderManualWidth = 2;
  let tbUseLeader = false;

  let leaderPlacementState = null;
  let internalObjectClipboard = [];
  let pasteOffsetStep = 0;
  let activeTextboxState = null;

  // --- 4. 텍스트상자 테두리/지시선 헬퍼 ---
  function getTextboxEffectiveBorderWidth(fontSize, isProp, manualW) {
    if (isProp) {
      return Math.max(1.5, Math.round((fontSize / 12) * 10) / 10);
    }
    return Math.max(1, manualW || 2);
  }

  function getTextboxPadding(fontSize, showBorder) {
    if (!showBorder) return 4;
    return Math.max(8, Math.round(fontSize * 0.38));
  }

  function onTextboxToolButtonClick(btnEl, ev) {
    if (ev) ev.stopPropagation();
    const pop = document.getElementById('textboxConfigPopover');
    if (drawMode === 'select') {
      syncToolbarWithSelection();
      if (pop.classList.contains('open')) closeTextboxConfigPopover();
      else openTextboxConfigPopover(btnEl);
      return;
    }
    if (drawMode !== 'textbox') {
      setDrawMode('textbox');
      openTextboxConfigPopover(btnEl);
    } else {
      if (pop.classList.contains('open')) closeTextboxConfigPopover();
      else openTextboxConfigPopover(btnEl);
    }
  }

  function openTextboxConfigPopover(btnEl) {
    const pop = document.getElementById('textboxConfigPopover');
    if (!pop) return;
    syncTextboxPopoverControls();
    pop.classList.add('open');
    const rect = btnEl.getBoundingClientRect();
    let leftPos = rect.left;
    let topPos = rect.bottom + 6;
    if (leftPos + 265 > window.innerWidth) leftPos = window.innerWidth - 270;
    if (topPos + 220 > window.innerHeight) topPos = rect.top - 220;
    pop.style.left = `${Math.max(6, leftPos)}px`;
    pop.style.top = `${Math.max(6, topPos)}px`;
  }

  function closeTextboxConfigPopover() {
    const pop = document.getElementById('textboxConfigPopover');
    if (pop) pop.classList.remove('open');
  }

  function syncTextboxPopoverControls() {
    const fInput = document.getElementById('tbFontSizeInput');
    if (fInput) fInput.value = Math.round(tbFontSize);
    const chkBorder = document.getElementById('chkTbBorder');
    if (chkBorder) chkBorder.checked = !!tbShowBorder;
    const chkProp = document.getElementById('chkTbBorderProportional');
    if (chkProp) chkProp.checked = !!tbBorderProportional;
    const leaderChk = document.getElementById('chkTbLeader');
    if (leaderChk) leaderChk.checked = !!tbUseLeader;

    const redrawRow = document.getElementById('redrawLeaderRow');
    if (redrawRow) {
      const hasSelTextbox = selectedObjs.some((o) => o.shapeMode === 'textbox');
      redrawRow.style.display = (hasSelTextbox && tbUseLeader) ? 'block' : 'none';
    }

    const effW = getTextboxEffectiveBorderWidth(tbFontSize, tbBorderProportional, tbBorderManualWidth);
    const slider = document.getElementById('tbBorderWidthSlider');
    const valSpan = document.getElementById('tbBorderWidthVal');
    const detailGroup = document.getElementById('tbBorderDetailGroup');
    if (detailGroup) {
      detailGroup.style.opacity = tbShowBorder ? '1' : '0.45';
      detailGroup.style.pointerEvents = tbShowBorder ? 'auto' : 'none';
    }
    if (slider) {
      slider.disabled = (!tbShowBorder || tbBorderProportional);
      slider.value = Math.round(effW);
    }
    if (valSpan) valSpan.textContent = `${effW}px`;
    updateAllColorSwatchButtons();
  }

  function recalcTextboxBounds(obj) {
    if (!obj || obj.shapeMode !== 'textbox') return;
    const oldBox = getTextboxRawBoxBounds(obj);
    const lines = (obj.textVal || '').split('\n');
    const fontSize = Math.max(10, obj.fontSize || 24);
    const pad = getTextboxPadding(fontSize, obj.showBorder);
    const fonts = getCanvasFontFamilies();
    ctx.save();
    ctx.font = `bold ${Math.round(fontSize)}px ${fonts.sans}`;
    let maxLineW = 30;
    lines.forEach((line) => {
      const w = ctx.measureText(line).width;
      if (w > maxLineW) maxLineW = w;
    });
    ctx.restore();
    const textH = Math.max(fontSize * 1.3, lines.length * fontSize * 1.3);
    const totalW = maxLineW + pad * 2;
    const totalH = textH + pad * 2;
    obj.endX = obj.startX + totalW;
    obj.endY = obj.startY + totalH;

    if (obj.hasLeader && obj.leaderElbow) {
      const newMidY = obj.startY + totalH / 2;
      if (obj.leaderSide === 'right') {
        const shoulderLen = Math.max(10, obj.leaderElbow.x - (oldBox.bx + oldBox.bw));
        obj.leaderElbow.x = obj.endX + shoulderLen;
        obj.leaderElbow.y = newMidY;
      } else {
        obj.leaderElbow.y = newMidY;
      }
    }
  }

  function onTextboxConfigChange() {
    const fSize = parseInt(document.getElementById('tbFontSizeInput')?.value, 10);
    if (fSize && fSize >= 8) tbFontSize = Math.min(200, fSize);
    tbShowBorder = Boolean(document.getElementById('chkTbBorder')?.checked);
    tbBorderProportional = Boolean(document.getElementById('chkTbBorderProportional')?.checked);
    const leaderChk = document.getElementById('chkTbLeader');
    const prevUseLeader = tbUseLeader;
    if (leaderChk) tbUseLeader = leaderChk.checked;

    if (!tbBorderProportional) {
      tbBorderManualWidth = parseInt(document.getElementById('tbBorderWidthSlider')?.value, 10) || 2;
    }

    const effW = getTextboxEffectiveBorderWidth(tbFontSize, tbBorderProportional, tbBorderManualWidth);
    syncTextboxPopoverControls();

    if (activeTextboxState) {
      activeTextboxState.fontSizeWorld = tbFontSize;
      activeTextboxState.showBorder = tbShowBorder;
      activeTextboxState.borderProportional = tbBorderProportional;
      activeTextboxState.borderWidth = effW;
      activeTextboxState.useLeader = tbUseLeader;
      canvasTextEditor.style.fontSize = `${Math.max(12, Math.round(tbFontSize * scale))}px`;
      canvasTextEditor.style.borderStyle = tbShowBorder ? 'solid' : 'dashed';
      canvasTextEditor.style.borderColor = tbShowBorder ? canvasTextColor : 'var(--accent-color)';
      canvasTextEditor.style.borderWidth = tbShowBorder ? `${Math.max(1, effW * scale)}px` : '1.5px';
    }

    const selTextboxes = selectedObjs.filter((o) => o.shapeMode === 'textbox');
    if (selTextboxes.length > 0) {
      ensurePropertyHistory();
      let targetForInteractiveLeader = null;
      selTextboxes.forEach((obj) => {
        obj.fontSize = tbFontSize;
        obj.showBorder = tbShowBorder;
        obj.borderProportional = tbBorderProportional;
        obj.borderWidth = effW;
        recalcTextboxBounds(obj);
        if (prevUseLeader !== tbUseLeader) {
          obj.hasLeader = tbUseLeader;
          if (tbUseLeader && !obj.leaderTip) {
            targetForInteractiveLeader = obj;
          }
        }
      });
      if (targetForInteractiveLeader) {
        closeTextboxConfigPopover();
        startLeaderPlacementForTextbox(targetForInteractiveLeader);
      }
      updateSelectionDimensionUI();
      markDirty();
      requestRender();
    }
    if (global.QSMobileShell?.syncState) global.QSMobileShell.syncState();
  }

  function getTextboxRawBoxBounds(obj) {
    const mx = obj.moveX || 0;
    const my = obj.moveY || 0;
    const sx = obj.startX + mx;
    const sy = obj.startY + my;
    const ex = obj.endX + mx;
    const ey = obj.endY + my;
    const bx = Math.min(sx, ex);
    const by = Math.min(sy, ey);
    const bw = Math.max(4, Math.abs(ex - sx));
    const bh = Math.max(4, Math.abs(ey - sy));
    return { bx, by, bw, bh };
  }

  function startLeaderPlacementForTextbox(targetObj) {
    if (!targetObj) return;
    const b = getTextboxRawBoxBounds(targetObj);
    const midY = b.by + b.bh / 2;
    leaderPlacementState = {
      step: 1,
      targetObj,
      side: 'right',
      anchorX: b.bx + b.bw,
      anchorY: midY,
      elbowX: b.bx + b.bw + 40,
      elbowY: midY,
      tipX: b.bx + b.bw + 90,
      tipY: midY + 40
    };
    updateStatusHint();
    updateCursor();
    requestRender();
  }

  function cancelLeaderPlacement() {
    if (!leaderPlacementState) return;
    const obj = leaderPlacementState.targetObj;
    if (obj && !obj.leaderTip) obj.hasLeader = false;
    leaderPlacementState = null;
    updateStatusHint();
    updateCursor();
    requestRender();
  }

  function triggerRedrawLeaderForSelected() {
    const selTextboxes = selectedObjs.filter((o) => o.shapeMode === 'textbox');
    if (selTextboxes.length === 0) return;
    ensurePropertyHistory();
    const target = selTextboxes[selTextboxes.length - 1];
    target.hasLeader = true;
    closeTextboxConfigPopover();
    startLeaderPlacementForTextbox(target);
  }

  // --- 5. 확장 컬러 팝오버 ---
  const RAINBOW_COLORS = [
    { hex: '#ef4444', ko: 'Red / 빨강', ja: 'Red / 赤' },
    { hex: '#f97316', ko: 'Orange / 주황', ja: 'Orange / 橙' },
    { hex: '#eab308', ko: 'Yellow / 노랑', ja: 'Yellow / 黄' },
    { hex: '#22c55e', ko: 'Green / 초록', ja: 'Green / 緑' },
    { hex: '#3b82f6', ko: 'Blue / 파랑', ja: 'Blue / 青' },
    { hex: '#4f46e5', ko: 'Indigo / 남색', ja: 'Indigo / 藍' },
    { hex: '#a855f7', ko: 'Violet / 보라', ja: 'Violet / 紫' }
  ];
  let customSavedColors = [];
  try {
    const saved = JSON.parse(localStorage.getItem('qs_custom_colors') || '[]');
    if (Array.isArray(saved)) customSavedColors = saved.slice(0, 8);
  } catch (_) { customSavedColors = []; }
  while (customSavedColors.length < 8) customSavedColors.push(null);

  let activeColorInputId = null;

  function updateAllColorSwatchButtons() {
    const map = [
      ['penColorPicker', 'penColorSwatchBtn'],
      ['fillColorPicker', 'fillColorSwatchBtn'],
      ['canvasTextColorPicker', 'canvasTextColorSwatchBtn'],
      ['highlightColorPicker', 'highlightColorSwatchBtn'],
      ['textColorPicker', 'textColorSwatchBtn']
    ];
    map.forEach(([inputId, btnId]) => {
      const inp = document.getElementById(inputId);
      const btn = document.getElementById(btnId);
      if (inp && btn) btn.style.backgroundColor = inp.value;
    });
    const tbDot = document.getElementById('textboxBtnColorDot');
    if (tbDot && canvasTextColorPicker) {
      tbDot.style.backgroundColor = canvasTextColorPicker.value;
    }
    if (global.QSMobileShell?.syncState) global.QSMobileShell.syncState();
  }

  function renderColorPopoverPalettes() {
    const rainbowRow = document.getElementById('rainbowPaletteRow');
    if (rainbowRow) {
      rainbowRow.innerHTML = '';
      RAINBOW_COLORS.forEach((item) => {
        const chip = document.createElement('div');
        chip.className = 'palette-chip';
        chip.style.backgroundColor = item.hex;
        chip.title = currentLang === 'ja' ? item.ja : item.ko;
        chip.onclick = () => applyColorFromPopover(item.hex);
        rainbowRow.appendChild(chip);
      });
    }

    const customRow = document.getElementById('customPaletteRow');
    if (customRow) {
      customRow.innerHTML = '';
      customSavedColors.forEach((hex, idx) => {
        const chip = document.createElement('div');
        if (hex) {
          chip.className = 'palette-chip';
          chip.style.backgroundColor = hex;
          chip.title = `${hex}`;
          chip.onclick = () => applyColorFromPopover(hex);
        } else {
          chip.className = 'palette-chip empty-slot';
          chip.textContent = '+';
          chip.onclick = () => saveCurrentColorToSlot(idx);
        }
        chip.oncontextmenu = (ev) => {
          ev.preventDefault();
          saveCurrentColorToSlot(idx);
        };
        customRow.appendChild(chip);
      });
    }
  }

  function openColorPopover(inputId, btnEl, ev) {
    if (ev) ev.stopPropagation();
    const popover = document.getElementById('globalColorPopover');
    if (!popover) return;
    if (popover.classList.contains('open') && activeColorInputId === inputId) {
      closeColorPopover();
      return;
    }
    activeColorInputId = inputId;
    const targetInput = document.getElementById(inputId);
    const curHex = normalizeHex(targetInput ? targetInput.value : '#f06e35');

    const natInp = document.getElementById('popoverNativeColorInput');
    const hexInp = document.getElementById('popoverHexInput');
    if (natInp) natInp.value = curHex;
    if (hexInp) hexInp.value = curHex;
    renderColorPopoverPalettes();

    popover.classList.add('open');
    const rect = btnEl.getBoundingClientRect();
    let leftPos = rect.left;
    let topPos = rect.bottom + 6;
    if (leftPos + 230 > window.innerWidth) leftPos = window.innerWidth - 236;
    if (topPos + 210 > window.innerHeight) topPos = rect.top - 210;
    popover.style.left = `${Math.max(6, leftPos)}px`;
    popover.style.top = `${Math.max(6, topPos)}px`;
  }

  function closeColorPopover() {
    const popover = document.getElementById('globalColorPopover');
    if (popover) popover.classList.remove('open');
    activeColorInputId = null;
  }

  function onPopoverNativeColorInput(val) {
    const hex = normalizeHex(val);
    const hexInp = document.getElementById('popoverHexInput');
    if (hexInp) hexInp.value = hex;
    applyColorFromPopover(hex);
  }

  function onPopoverHexTextChange(val) {
    let clean = String(val || '').trim();
    if (!clean.startsWith('#')) clean = '#' + clean;
    if (/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(clean)) {
      const hex = normalizeHex(clean);
      const natInp = document.getElementById('popoverNativeColorInput');
      const hexInp = document.getElementById('popoverHexInput');
      if (natInp) natInp.value = hex;
      if (hexInp) hexInp.value = hex;
      applyColorFromPopover(hex);
    }
  }

  function applyColorFromPopover(hexColor) {
    if (!activeColorInputId) return;
    const hex = normalizeHex(hexColor);
    const targetInput = document.getElementById(activeColorInputId);
    if (!targetInput) return;

    targetInput.value = hex;
    const natInp = document.getElementById('popoverNativeColorInput');
    const hexInp = document.getElementById('popoverHexInput');
    if (natInp) natInp.value = hex;
    if (hexInp) hexInp.value = hex;
    updateAllColorSwatchButtons();

    if (activeColorInputId === 'penColorPicker') handlePenColorChange(hex);
    else if (activeColorInputId === 'fillColorPicker') handleFillColorChange(hex);
    else if (activeColorInputId === 'canvasTextColorPicker') handleCanvasTextColorChange(hex);
    else if (activeColorInputId === 'highlightColorPicker') applyCustomHighlightColor(hex);
    else if (activeColorInputId === 'textColorPicker') changeTextColor(hex);
  }

  function saveCurrentColorToSlot(slotIdx) {
    const curHex = normalizeHex(document.getElementById('popoverNativeColorInput')?.value || '#f06e35');
    customSavedColors[slotIdx] = curHex;
    try { localStorage.setItem('qs_custom_colors', JSON.stringify(customSavedColors)); } catch (_) {}
    renderColorPopoverPalettes();
    showToast(currentLang === 'ja' ? `カスタム色 [${curHex}] を保存しました。` : `사용자 지정 색상 [${curHex}]이 저장되었습니다.`);
  }

  function saveCurrentColorToNextCustomSlot() {
    let emptyIdx = customSavedColors.findIndex((c) => !c);
    if (emptyIdx === -1) {
      customSavedColors.shift();
      customSavedColors.push(null);
      emptyIdx = 7;
    }
    saveCurrentColorToSlot(emptyIdx);
  }

  // 모바일 스와치 그리드 등에서 native input 변경 시 동기화
  if (penColorPicker) {
    penColorPicker.addEventListener('change', (e) => {
      updateAllColorSwatchButtons();
      handlePenColorChange(normalizeHex(e.target.value));
    });
  }
  if (fillColorPicker) {
    fillColorPicker.addEventListener('change', (e) => {
      updateAllColorSwatchButtons();
      handleFillColorChange(normalizeHex(e.target.value));
    });
  }

  // --- 6. 객체 배열 및 모눈/스냅/상태 ---
  const ALL_NUMBERS = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩'];
  let numberColors = {};
  function initNumberColors(defaultHex) {
    ALL_NUMBERS.forEach((n) => { numberColors[n] = defaultHex; });
  }
  initNumberColors('#60a5fa');

  let objects = [];
  let currentPath = [];
  let history = [];
  const MAX_HISTORY = 50;
  let selectedObjs = [];
  let isDraggingSelection = false;
  let isResizingSelection = false;
  let isDraggingLeaderHandle = false;
  let activeLeaderHandleInfo = null;
  let isMarqueeSelecting = false;
  let marqueeStart = { x: 0, y: 0 };
  let marqueeCurrent = { x: 0, y: 0 };

  let resizeHandleDir = null;
  let initialGroupResizeState = null;
  let propertyHistorySaved = false;
  let layerIdCounter = 1;

  let dragStartX = 0;
  let dragStartY = 0;
  let renderRequested = false;

  function getDefaultHundredthSize(w, h) {
    return Math.max(1, Math.round(Math.max(w, h) / 100));
  }

  function syncGridAndSnapDefaultsWithCanvas(forceReset = false) {
    const defaultStep = getDefaultHundredthSize(worldWidth, worldHeight);
    if (forceReset || !isGridCustom) {
      gridSize = defaultStep;
      const gInp = document.getElementById('gridSizeInput');
      if (gInp) gInp.value = gridSize;
      if (forceReset) isGridCustom = false;
    }
    if (forceReset || !isSnapCustom) {
      snapSize = defaultStep;
      const sInp = document.getElementById('snapSizeInput');
      if (sInp) sInp.value = snapSize;
      if (forceReset) isSnapCustom = false;
    }
  }

  function onGridSizeManualInput() {
    const val = parseInt(document.getElementById('gridSizeInput')?.value, 10);
    if (val && val >= 1) {
      gridSize = val;
      isGridCustom = true;
      markDirty();
      requestRender();
    }
  }

  function onSnapSizeManualInput() {
    const val = parseInt(document.getElementById('snapSizeInput')?.value, 10);
    if (val && val >= 1) {
      snapSize = val;
      isSnapCustom = true;
      markDirty();
    }
  }

  function snapVal(val) {
    if (document.getElementById('chkGridSnap')?.checked) {
      const step = Math.max(1, snapSize || getDefaultHundredthSize(worldWidth, worldHeight));
      return Math.round(val / step) * step;
    }
    return val;
  }

  let isDirty = false;
  function markDirty() {
    isDirty = true;
    global.QSStorage?.setDirty?.(true);
    updateFileStatusUI();
  }

  function markClean() {
    isDirty = false;
    global.QSStorage?.setDirty?.(false);
    updateFileStatusUI();
  }

  function updateFileStatusUI() {
    const nameSpan = document.getElementById('activeFileNameText');
    if (nameSpan) {
      nameSpan.textContent = currentFileName ? currentFileName : t('fileNewWork');
    }
    const labelText = isDirty ? t('dirtyUnsaved') : (currentFileName ? t('dirtySaved') : t('dirtyWaiting'));
    const state = isDirty ? 'unsaved' : 'saved';

    if (global.QSMobileShell?.setDirtyIndicatorState) {
      global.QSMobileShell.setDirtyIndicatorState(state, labelText);
    } else {
      const ind = document.getElementById('dirtyIndicator');
      const dot = document.getElementById('dirtyEmberDot');
      const txt = document.getElementById('dirtyIndicatorText');
      if (ind) {
        ind.classList.remove('saved', 'unsaved', 'syncing', 'error');
        ind.classList.add(state);
      }
      if (dot) {
        dot.classList.remove('unsaved', 'syncing', 'error');
        if (state !== 'saved') dot.classList.add(state);
      }
      if (txt) txt.textContent = labelText;
    }
  }

  const memoTextEl = document.getElementById('memoText');
  if (memoTextEl) {
    memoTextEl.addEventListener('input', () => {
      markDirty();
    });
  }

  function getShapeTypeLabel(obj) {
    if (currentLang === 'ja') {
      if (obj.type === 'image') return '画像';
      if (obj.type === 'path') return '線分(曲線)';
      if (obj.shapeMode === 'line') return '線分(直線)';
      if (obj.shapeMode === 'arrow') return '矢印';
      if (obj.shapeMode === 'darrow') return '両矢印';
      if (obj.shapeMode === 'dim') return '寸法線';
      if (obj.shapeMode === 'rect') return '四角形';
      if (obj.shapeMode === 'circle') return '円形';
      if (obj.shapeMode === 'cloud') return '雲マーク';
      if (obj.shapeMode === 'number') return `番号 ${obj.numberVal || ''}`;
      if (obj.shapeMode === 'textbox') return 'テキスト';
      return '図形';
    }
    if (obj.type === 'image') return '이미지';
    if (obj.type === 'path') return '선분(곡선)';
    if (obj.shapeMode === 'line') return '선분(직선)';
    if (obj.shapeMode === 'arrow') return '화살표';
    if (obj.shapeMode === 'darrow') return '양방향 화살표';
    if (obj.shapeMode === 'dim') return '치수선';
    if (obj.shapeMode === 'rect') return '사각형';
    if (obj.shapeMode === 'circle') return '원형';
    if (obj.shapeMode === 'cloud') return '구름 마크';
    if (obj.shapeMode === 'number') return `순번 ${obj.numberVal || ''}`;
    if (obj.shapeMode === 'textbox') return '텍스트상자';
    return '도형';
  }

  function ensureObjectLayerMeta(obj) {
    if (!obj.id) {
      obj.id = 'layer_' + Date.now() + '_' + (layerIdCounter++);
    }
    if (!obj.customName) {
      const typeLabel = getShapeTypeLabel(obj);
      if (obj.type === 'image') {
        const imgCount = objects.filter((o) => o.type === 'image').length + 1;
        const prefix = currentLang === 'ja' ? '画像' : '도면 이미지';
        obj.customName = `${prefix} ${imgCount} (${Math.round(obj.imgW)}×${Math.round(obj.imgH)})`;
      } else if (obj.shapeMode === 'textbox') {
        const preview = (obj.textVal || '').split('\n')[0].slice(0, 12);
        obj.customName = `${typeLabel}: ${preview || 'Text'}`;
      } else {
        const drawCount = objects.filter((o) => o.type !== 'image').length + 1;
        obj.customName = `${typeLabel} ${drawCount}`;
      }
    }
    return obj;
  }

  function insertImageIntoBottomLayerGroup(imgObj) {
    ensureObjectLayerMeta(imgObj);
    let lastImgIdx = -1;
    for (let i = 0; i < objects.length; i++) {
      if (objects[i].type === 'image') lastImgIdx = i;
    }
    objects.splice(lastImgIdx + 1, 0, imgObj);
  }

  // --- 7. 화면 캡처 및 이미지 삽입 ---
  async function captureScreenToCanvas() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      showToast(currentLang === 'ja'
        ? 'このブラウザ環境では画面キャプチャがサポートされていません。'
        : '현재 브라우저 환경에서는 화면 캡처 기능을 지원하지 않습니다.');
      return;
    }

    let stream = null;
    try {
      stream = await navigator.mediaDevices.getDisplayMedia({
        video: { cursor: 'never' },
        audio: false
      });

      const video = document.createElement('video');
      video.srcObject = stream;
      video.muted = true;
      video.playsInline = true;

      await new Promise((resolve, reject) => {
        video.onloadedmetadata = () => video.play().then(resolve).catch(reject);
        video.onerror = reject;
      });
      await new Promise((resolve) => setTimeout(resolve, 150));

      const capW = video.videoWidth;
      const capH = video.videoHeight;
      if (!capW || !capH) throw new Error('Invalid capture dimensions');

      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = capW;
      tempCanvas.height = capH;
      tempCanvas.getContext('2d').drawImage(video, 0, 0, capW, capH);

      stream.getTracks().forEach((track) => track.stop());
      video.srcObject = null;

      const dataUrl = tempCanvas.toDataURL('image/png');
      const img = new Image();
      img.onload = function () {
        commitSelection();
        saveHistory();
        const wPos = {
          x: (container.clientWidth / 2 - panX) / scale,
          y: (container.clientHeight / 2 - panY) / scale
        };
        const imgX = snapVal(wPos.x - (img.width / 2));
        const imgY = snapVal(wPos.y - (img.height / 2));
        const prefix = currentLang === 'ja' ? 'キャプチャ' : '화면캡처';
        const customTitle = `${prefix}_${getFormattedTimestamp()} (${img.width}×${img.height})`;

        const newImgObj = {
          type: 'image',
          image: img,
          srcData: dataUrl,
          customName: customTitle,
          startX: imgX,
          startY: imgY,
          endX: imgX + img.width,
          endY: imgY + img.height,
          imgW: img.width,
          imgH: img.height,
          moveX: 0,
          moveY: 0
        };
        insertImageIntoBottomLayerGroup(newImgObj);
        markDirty();
        requestRender();
        showToast(currentLang === 'ja'
          ? `[${customTitle}] をキャンバスに追加しました。`
          : `[${customTitle}] 스크린샷이 캔버스에 추가되었습니다.`);
      };
      img.src = dataUrl;
    } catch (err) {
      if (stream) stream.getTracks().forEach((track) => track.stop());
      if (err && (err.name === 'NotAllowedError' || err.name === 'AbortError')) return;
      showToast(currentLang === 'ja' ? '画面キャプチャを実行できませんでした。' : '화면 캡처를 실행할 수 없습니다.');
    }
  }

  function triggerInsertImage() {
    const inp = document.getElementById('imageInsertInput');
    if (!inp) return;
    inp.value = '';
    inp.click();
  }

  function handleInsertImageFiles(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const centerW = {
      x: (container.clientWidth / 2 - panX) / scale,
      y: (container.clientHeight / 2 - panY) / scale
    };
    loadAndInsertImageFilesAt(files, centerW.x, centerW.y);
  }

  function loadAndInsertImageFilesAt(files, targetWorldX, targetWorldY) {
    const imageFiles = files.filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      showToast(currentLang === 'ja' ? '画像ファイル(JPG, PNG等)を選択してください。' : '이미지 파일(JPG, PNG 등)만 추가할 수 있습니다.');
      return;
    }
    commitSelection();
    saveHistory();

    let offsetStep = 0;
    imageFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = function (ev) {
        const img = new Image();
        img.onload = function () {
          const imgX = snapVal(targetWorldX - (img.width / 2) + offsetStep);
          const imgY = snapVal(targetWorldY - (img.height / 2) + offsetStep);
          offsetStep += 30;
          const baseTitle = file.name.replace(/\.[^/.]+$/, '');
          const newImgObj = {
            type: 'image',
            image: img,
            srcData: ev.target.result,
            customName: `${baseTitle} (${img.width}×${img.height})`,
            startX: imgX,
            startY: imgY,
            endX: imgX + img.width,
            endY: imgY + img.height,
            imgW: img.width,
            imgH: img.height,
            moveX: 0,
            moveY: 0
          };
          insertImageIntoBottomLayerGroup(newImgObj);
          markDirty();
          requestRender();
          showToast(currentLang === 'ja' ? `[${newImgObj.customName}] を追加しました。` : `[${newImgObj.customName}] 이미지가 추가되었습니다.`);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  if (container) {
    container.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.stopPropagation();
      container.classList.add('drag-over');
    });
    container.addEventListener('dragleave', (e) => {
      e.preventDefault();
      e.stopPropagation();
      container.classList.remove('drag-over');
    });
    container.addEventListener('drop', (e) => {
      e.preventDefault();
      e.stopPropagation();
      container.classList.remove('drag-over');
      const files = Array.from(e.dataTransfer.files || []);
      if (files.length > 0) {
        const rect = canvas.getBoundingClientRect();
        const dropWorldX = (e.clientX - rect.left - panX) / scale;
        const dropWorldY = (e.clientY - rect.top - panY) / scale;
        loadAndInsertImageFilesAt(files, dropWorldX, dropWorldY);
      }
    });
  }

  // --- 8. 캔버스 인라인 텍스트상자 입력 및 편집 ---
  function openCanvasTextEditor(worldX, worldY, boxW = 180, boxH = 44, existingObj = null) {
    commitCanvasTextEditor();
    const screenX = worldX * scale + panX;
    const screenY = worldY * scale + panY;

    const fontSizeWorld = existingObj ? (existingObj.fontSize || tbFontSize) : tbFontSize;
    const textColorHex = existingObj ? (existingObj.penColor || canvasTextColor) : canvasTextColor;
    const showBorder = existingObj ? !!existingObj.showBorder : tbShowBorder;
    const borderProp = existingObj ? (existingObj.borderProportional !== false) : tbBorderProportional;
    const borderW = existingObj
      ? (existingObj.borderWidth || getTextboxEffectiveBorderWidth(fontSizeWorld, borderProp, tbBorderManualWidth))
      : getTextboxEffectiveBorderWidth(fontSizeWorld, borderProp, tbBorderManualWidth);
    const useLeader = existingObj ? (existingObj.hasLeader !== undefined ? !!existingObj.hasLeader : tbUseLeader) : tbUseLeader;

    activeTextboxState = {
      worldX,
      worldY,
      fontSizeWorld,
      textColorHex,
      showBorder,
      borderProportional: borderProp,
      borderWidth: borderW,
      useLeader,
      editingObj: existingObj || null
    };

    canvasTextEditor.style.display = 'block';
    canvasTextEditor.style.left = `${Math.max(4, screenX)}px`;
    canvasTextEditor.style.top = `${Math.max(4, screenY)}px`;
    canvasTextEditor.style.width = `${Math.max(120, boxW * scale)}px`;
    canvasTextEditor.style.height = `${Math.max(44, boxH * scale)}px`;
    canvasTextEditor.style.fontSize = `${Math.max(14, Math.round(fontSizeWorld * scale))}px`;
    canvasTextEditor.style.color = textColorHex;
    canvasTextEditor.style.borderStyle = showBorder ? 'solid' : 'dashed';
    canvasTextEditor.style.borderColor = showBorder ? textColorHex : 'var(--accent-color)';
    canvasTextEditor.style.borderWidth = showBorder ? `${Math.max(1, borderW * scale)}px` : '1.5px';
    canvasTextEditor.value = existingObj ? (existingObj.textVal || '') : '';

    setTimeout(() => {
      canvasTextEditor.focus();
      if (existingObj) canvasTextEditor.select();
    }, 20);
  }

  function commitCanvasTextEditor() {
    if (!activeTextboxState) return;
    const st = activeTextboxState;
    activeTextboxState = null;

    const rawText = canvasTextEditor.value;
    canvasTextEditor.style.display = 'none';
    canvasTextEditor.value = '';

    if (!rawText || rawText.trim() === '') {
      requestRender();
      return;
    }

    saveHistory();
    const lines = rawText.split('\n');
    const fontSize = st.fontSizeWorld;
    const pad = getTextboxPadding(fontSize, st.showBorder);
    const fonts = getCanvasFontFamilies();

    ctx.save();
    ctx.font = `bold ${Math.round(fontSize)}px ${fonts.sans}`;
    let maxLineW = 30;
    lines.forEach((line) => {
      const m = ctx.measureText(line).width;
      if (m > maxLineW) maxLineW = m;
    });
    ctx.restore();

    const textH = Math.max(fontSize * 1.3, lines.length * fontSize * 1.3);
    const totalW = maxLineW + pad * 2;
    const totalH = textH + pad * 2;

    let createdOrEditedObj = null;
    let shouldStartLeaderSteps = false;

    if (st.editingObj) {
      const oldBox = getTextboxRawBoxBounds(st.editingObj);
      st.editingObj.textVal = rawText;
      st.editingObj.penColor = st.textColorHex;
      st.editingObj.fontSize = fontSize;
      st.editingObj.showBorder = st.showBorder;
      st.editingObj.borderProportional = st.borderProportional;
      st.editingObj.borderWidth = st.borderWidth;
      st.editingObj.endX = st.editingObj.startX + totalW;
      st.editingObj.endY = st.editingObj.startY + totalH;
      if (st.editingObj.hasLeader && st.editingObj.leaderSide === 'right' && st.editingObj.leaderElbow) {
        const newAnchorX = st.editingObj.endX;
        const newAnchorY = st.editingObj.startY + totalH / 2;
        const shoulderLen = Math.max(10, st.editingObj.leaderElbow.x - (oldBox.bx + oldBox.bw));
        st.editingObj.leaderElbow.x = newAnchorX + shoulderLen;
        st.editingObj.leaderElbow.y = newAnchorY;
      } else if (st.editingObj.hasLeader && st.editingObj.leaderSide === 'left' && st.editingObj.leaderElbow) {
        st.editingObj.leaderElbow.y = st.editingObj.startY + totalH / 2;
      }
      const preview = rawText.split('\n')[0].slice(0, 12);
      st.editingObj.customName = `${getShapeTypeLabel(st.editingObj)}: ${preview}`;
      createdOrEditedObj = st.editingObj;
    } else {
      const newObj = ensureObjectLayerMeta({
        type: 'shape',
        shapeMode: 'textbox',
        startX: st.worldX,
        startY: st.worldY,
        endX: st.worldX + totalW,
        endY: st.worldY + totalH,
        fontSize,
        textVal: rawText,
        penColor: st.textColorHex,
        showBorder: st.showBorder,
        borderProportional: st.borderProportional,
        borderWidth: st.borderWidth,
        hasLeader: !!st.useLeader,
        penWidth,
        moveX: 0,
        moveY: 0
      });
      objects.push(newObj);
      createdOrEditedObj = newObj;
      if (st.useLeader) shouldStartLeaderSteps = true;
    }

    markDirty();
    if (shouldStartLeaderSteps && createdOrEditedObj) {
      startLeaderPlacementForTextbox(createdOrEditedObj);
    } else {
      requestRender();
    }
  }

  if (canvasTextEditor) {
    canvasTextEditor.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        commitCanvasTextEditor();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        activeTextboxState = null;
        canvasTextEditor.style.display = 'none';
        canvasTextEditor.value = '';
        requestRender();
      }
    });
  }

  // --- 9. 그리기 / 선택 모드 전환 ---
  const SHAPE_MODES = ['rect', 'circle', 'cloud'];
  const ANNOT_MODES = ['arrow', 'darrow', 'dim'];

  function switchMainMode(targetMode) {
    if (leaderPlacementState) cancelLeaderPlacement();
    commitCanvasTextEditor();
    closeTextboxConfigPopover();

    const btnDraw = document.getElementById('btnTabDraw');
    const btnSelect = document.getElementById('btnTabSelect');
    const drawGroup = document.getElementById('drawToolsSubgroup');
    const selectGroup = document.getElementById('selectToolsSubgroup');

    if (targetMode === 'select') {
      commitSelection();
      drawMode = 'select';
      btnDraw?.classList.remove('active');
      btnSelect?.classList.add('active');
      if (drawGroup) drawGroup.style.display = 'none';
      if (selectGroup) selectGroup.style.display = 'inline-flex';
      document.getElementById('btnModeTextbox')?.classList.remove('active');
      document.getElementById('btnModeEraser')?.classList.remove('active');
    } else {
      commitSelection();
      drawMode = lastDrawSubMode || 'free';
      btnSelect?.classList.remove('active');
      btnDraw?.classList.add('active');
      if (selectGroup) selectGroup.style.display = 'none';
      if (drawGroup) drawGroup.style.display = 'inline-flex';
      setDrawMode(drawMode);
    }
    closeLayerDropdown();
    closeDrawToolDropdowns();
    closeAllExtraDropdowns();
    updateDrawToolGroupButtons();
    updateSelectionDimensionUI();
    updateStatusHint();
    updateCursor();
    if (global.QSMobileShell?.syncState) global.QSMobileShell.syncState();
    requestRender();
  }

  function closeDrawToolDropdowns() {
    document.getElementById('lineDropdownMenu')?.classList.remove('open');
    document.getElementById('shapeDropdownMenu')?.classList.remove('open');
    document.getElementById('annotDropdownMenu')?.classList.remove('open');
  }

  function updateDrawToolGroupButtons() {
    const lineLbl = document.getElementById('lblGroupLineText');
    const shapeBtn = document.getElementById('btnGroupShape');
    const shapeLbl = document.getElementById('lblGroupShapeText');
    const annotBtn = document.getElementById('btnGroupAnnot');
    const annotLbl = document.getElementById('lblGroupAnnotText');

    const lineStyleNameMap = {
      solid: t('lineStyleSolid'),
      dashed: t('lineStyleDashed'),
      dashdot: t('lineStyleDashdot'),
      custom: t('lineStyleCustom')
    };
    const shapeNameMap = {
      rect: t('modeRect'),
      circle: t('modeCircle'),
      cloud: t('modeCloud')
    };
    const annotNameMap = {
      arrow: t('modeArrow'),
      darrow: t('modeDarrow'),
      dim: t('modeDim')
    };

    if (lineLbl) lineLbl.textContent = `${t('modeFree')}: ${lineStyleNameMap[currentLineStyle] || lineStyleNameMap.solid}`;
    if (shapeLbl) shapeLbl.textContent = `${t('groupShape')}: ${shapeNameMap[lastShapeSubMode] || shapeNameMap.rect}`;
    if (annotLbl) annotLbl.textContent = `${t('groupAnnot')}: ${annotNameMap[lastAnnotSubMode] || annotNameMap.arrow}`;
    if (shapeBtn) shapeBtn.classList.toggle('active', drawMode !== 'select' && SHAPE_MODES.includes(drawMode));
    if (annotBtn) annotBtn.classList.toggle('active', drawMode !== 'select' && ANNOT_MODES.includes(drawMode));

    [
      ['solid', 'ddItemLineSolid', 'btnSelLineSolid'],
      ['dashed', 'ddItemLineDashed', 'btnSelLineDashed'],
      ['dashdot', 'ddItemLineDashdot', 'btnSelLineDashdot'],
      ['custom', 'ddItemLineCustom', 'btnSelLineCustom']
    ].forEach(([key, ddId, selId]) => {
      const isActive = currentLineStyle === key;
      document.getElementById(ddId)?.classList.toggle('active', isActive);
      document.getElementById(selId)?.classList.toggle('active', isActive);
    });

    document.getElementById('ddItemRect')?.classList.toggle('active', lastShapeSubMode === 'rect');
    document.getElementById('ddItemCircle')?.classList.toggle('active', lastShapeSubMode === 'circle');
    document.getElementById('ddItemCloud')?.classList.toggle('active', lastShapeSubMode === 'cloud');
    document.getElementById('ddItemArrow')?.classList.toggle('active', lastAnnotSubMode === 'arrow');
    document.getElementById('ddItemDarrow')?.classList.toggle('active', lastAnnotSubMode === 'darrow');
    document.getElementById('ddItemDim')?.classList.toggle('active', lastAnnotSubMode === 'dim');
  }

  function onLineGroupButtonClick(ev) {
    if (ev) ev.stopPropagation();
    const lMenu = document.getElementById('lineDropdownMenu');
    document.getElementById('shapeDropdownMenu')?.classList.remove('open');
    document.getElementById('annotDropdownMenu')?.classList.remove('open');
    closeAllExtraDropdowns();
    const wasOpen = lMenu?.classList.contains('open');
    if (drawMode !== 'free') {
      setDrawMode('free');
      lMenu?.classList.add('open');
    } else {
      lMenu?.classList.toggle('open', !wasOpen);
    }
  }

  function selectLineStyle(style, ev) {
    if (ev) ev.stopPropagation();
    currentLineStyle = normalizeLineStyle(style);
    const selectedLines = (drawMode === 'select') ? selectedObjs.filter(isLineStyleSupportedObject) : [];
    if (selectedLines.length > 0) {
      saveHistory();
      selectedLines.forEach((o) => {
        o.lineStyle = currentLineStyle;
        if (currentLineStyle === 'custom') {
          o.customDash = [...currentCustomDash];
        } else {
          delete o.customDash;
        }
      });
      markDirty();
      requestRender();
    } else if (!LINE_STYLE_SHAPE_MODES.has(drawMode)) {
      setDrawMode('free');
    }
    updateDrawToolGroupButtons();
    updateStatusHint();
    if (global.QSMobileShell?.syncState) global.QSMobileShell.syncState();
    closeDrawToolDropdowns();
    closeAllExtraDropdowns();
  }

  // --- 사용자 지정 선분 플로팅 팝업 (#customLineStyleWin) ---
  function getCustomDashSlotLabel(idx) {
    const n = Math.floor(idx / 2) + 1;
    if (idx % 2 === 0) return currentLang === 'ja' ? `線 ${n}` : `선 ${n}`;
    return currentLang === 'ja' ? `間隔 ${n}` : `여백 ${n}`;
  }

  function getCustomDashInputValues() {
    const wrap = document.getElementById('customDashInputsWrap');
    if (!wrap) return null;
    const rawValues = Array.from(wrap.querySelectorAll('input.custom-dash-input')).map((inp) => inp.value.trim());
    return normalizeCustomDash(rawValues.filter((v) => v !== ''));
  }

  function updateCustomLinePreview() {
    const pathEl = document.getElementById('customLinePreviewPath');
    if (!pathEl) return;
    const vals = getCustomDashInputValues();
    const sw = Math.max(1, Math.min(12, Number(penWidth) || 3));
    pathEl.setAttribute('stroke-width', String(sw));
    if (vals && vals.length > 0) {
      pathEl.setAttribute('stroke-dasharray', vals.join(' '));
    } else {
      pathEl.removeAttribute('stroke-dasharray');
    }
  }

  function updateCustomDashCellLabels(wrap) {
    if (!wrap) return;
    Array.from(wrap.children).forEach((cell, idx) => {
      const lbl = cell.querySelector('.custom-dash-cell-label');
      if (lbl) lbl.textContent = getCustomDashSlotLabel(idx);
      const inp = cell.querySelector('input.custom-dash-input');
      if (inp) {
        inp.placeholder = idx === 0 ? '16' : (idx === 1 ? '10' : '');
      }
    });
  }

  function reconcileCustomDashInputs() {
    const wrap = document.getElementById('customDashInputsWrap');
    if (!wrap) return;
    const inputs = Array.from(wrap.querySelectorAll('input.custom-dash-input'));
    if (inputs.length < MAX_CUSTOM_DASH_SLOTS && inputs.length > 0) {
      const lastInp = inputs[inputs.length - 1];
      const lastRaw = lastInp.value.trim();
      const lastNum = Number(lastRaw);
      if (lastRaw !== '' && Number.isFinite(lastNum) && lastNum > 0) {
        wrap.appendChild(createCustomDashCell(inputs.length, ''));
      }
    }
    while (wrap.children.length > 2) {
      const lastCell = wrap.children[wrap.children.length - 1];
      const prevCell = wrap.children[wrap.children.length - 2];
      const lastInp = lastCell.querySelector('input.custom-dash-input');
      const prevInp = prevCell.querySelector('input.custom-dash-input');
      if (lastInp && prevInp && lastInp.value.trim() === '' && prevInp.value.trim() === '' && document.activeElement !== lastInp) {
        wrap.removeChild(lastCell);
      } else {
        break;
      }
    }
    updateCustomDashCellLabels(wrap);
    updateCustomLinePreview();
  }

  function createCustomDashCell(idx, initialValue) {
    const cell = document.createElement('div');
    cell.className = 'custom-dash-cell';

    const lbl = document.createElement('span');
    lbl.className = 'custom-dash-cell-label';
    lbl.textContent = getCustomDashSlotLabel(idx);

    const inp = document.createElement('input');
    inp.type = 'number';
    inp.className = 'custom-dash-input tabular';
    inp.min = '0.5';
    inp.max = '500';
    inp.step = '0.5';
    inp.inputMode = 'decimal';
    inp.placeholder = idx === 0 ? '16' : (idx === 1 ? '10' : '');
    if (initialValue !== undefined && initialValue !== null && initialValue !== '') {
      inp.value = String(initialValue);
    }
    inp.addEventListener('input', reconcileCustomDashInputs);
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyCustomLineDash();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeCustomLineStyleWindow();
      }
    });

    cell.appendChild(lbl);
    cell.appendChild(inp);
    return cell;
  }

  function populateCustomDashInputs(values) {
    const wrap = document.getElementById('customDashInputsWrap');
    if (!wrap) return;
    wrap.innerHTML = '';
    const list = Array.isArray(values) ? values.slice(0, MAX_CUSTOM_DASH_SLOTS) : [];
    const slots = list.length > 0
      ? (list.length < MAX_CUSTOM_DASH_SLOTS ? [...list, ''] : list)
      : ['', ''];
    while (slots.length < 2) slots.push('');
    slots.forEach((val, idx) => {
      wrap.appendChild(createCustomDashCell(idx, val));
    });
    updateCustomDashCellLabels(wrap);
    updateCustomLinePreview();
  }

  function openCustomLineStyleWindow(ev) {
    if (ev) ev.stopPropagation();
    closeDrawToolDropdowns();
    closeAllExtraDropdowns();
    const win = document.getElementById('customLineStyleWin');
    if (!win) return;
    const shouldShowStored = currentLineStyle === 'custom' || hasStoredCustomDash();
    populateCustomDashInputs(shouldShowStored ? currentCustomDash : []);
    win.classList.add('open');
    const firstInput = win.querySelector('input.custom-dash-input');
    if (firstInput) setTimeout(() => firstInput.focus(), 40);
  }

  function closeCustomLineStyleWindow() {
    document.getElementById('customLineStyleWin')?.classList.remove('open');
  }

  function resetCustomLineDash() {
    populateCustomDashInputs([]);
    const firstInput = document.querySelector('#customDashInputsWrap input.custom-dash-input');
    if (firstInput) firstInput.focus();
  }

  function applyCustomLineDash() {
    const vals = getCustomDashInputValues();
    if (!vals) {
      showToast(currentLang === 'ja'
        ? '線と間隔の長さ（0.5〜500px）を1つ以上入力してください。'
        : '선 또는 여백 길이(0.5~500px)를 1개 이상 입력해 주세요.');
      return;
    }
    currentCustomDash = vals;
    try { localStorage.setItem(CUSTOM_DASH_STORAGE_KEY, JSON.stringify(currentCustomDash)); } catch (_) {}
    selectLineStyle('custom');
    closeCustomLineStyleWindow();
  }

  function onShapeGroupButtonClick(ev) {
    if (ev) ev.stopPropagation();
    const sMenu = document.getElementById('shapeDropdownMenu');
    document.getElementById('lineDropdownMenu')?.classList.remove('open');
    document.getElementById('annotDropdownMenu')?.classList.remove('open');
    closeAllExtraDropdowns();
    const wasOpen = sMenu?.classList.contains('open');
    if (!SHAPE_MODES.includes(drawMode)) {
      setDrawMode(lastShapeSubMode || 'rect');
      sMenu?.classList.add('open');
    } else {
      sMenu?.classList.toggle('open', !wasOpen);
    }
  }

  function selectShapeTool(mode, ev) {
    if (ev) ev.stopPropagation();
    lastShapeSubMode = mode;
    setDrawMode(mode);
    closeDrawToolDropdowns();
  }

  function onAnnotGroupButtonClick(ev) {
    if (ev) ev.stopPropagation();
    const aMenu = document.getElementById('annotDropdownMenu');
    document.getElementById('lineDropdownMenu')?.classList.remove('open');
    document.getElementById('shapeDropdownMenu')?.classList.remove('open');
    closeAllExtraDropdowns();
    const wasOpen = aMenu?.classList.contains('open');
    if (!ANNOT_MODES.includes(drawMode)) {
      setDrawMode(lastAnnotSubMode || 'arrow');
      aMenu?.classList.add('open');
    } else {
      aMenu?.classList.toggle('open', !wasOpen);
    }
  }

  function selectAnnotTool(mode, ev) {
    if (ev) ev.stopPropagation();
    lastAnnotSubMode = mode;
    setDrawMode(mode);
    closeDrawToolDropdowns();
  }

  function setDrawMode(mode) {
    if (leaderPlacementState) cancelLeaderPlacement();
    commitCanvasTextEditor();
    commitSelection();
    if (mode !== 'textbox') closeTextboxConfigPopover();
    if (mode === 'select') {
      switchMainMode('select');
      return;
    }
    if (drawMode === 'select') {
      document.getElementById('btnTabSelect')?.classList.remove('active');
      document.getElementById('btnTabDraw')?.classList.add('active');
      const selectGroup = document.getElementById('selectToolsSubgroup');
      const drawGroup = document.getElementById('drawToolsSubgroup');
      if (selectGroup) selectGroup.style.display = 'none';
      if (drawGroup) drawGroup.style.display = 'inline-flex';
    }

    if (SHAPE_MODES.includes(mode)) lastShapeSubMode = mode;
    if (ANNOT_MODES.includes(mode)) lastAnnotSubMode = mode;

    lastDrawSubMode = mode;
    drawMode = mode;

    ['btnModeFree', 'btnModeEraser', 'btnModeNumber'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('active', mode === id.replace('btnMode', '').toLowerCase());
    });
    document.getElementById('btnModeTextbox')?.classList.toggle('active', mode === 'textbox');

    updateDrawToolGroupButtons();

    if (mode === 'number') {
      const curNum = document.getElementById('numberSelect')?.value || '①';
      if (numberColors[curNum]) {
        penColor = numberColors[curNum];
        if (penColorPicker) penColorPicker.value = normalizeHex(penColor);
        updateAllColorSwatchButtons();
      }
    }
    updateStatusHint();
    updateCursor();
    if (global.QSMobileShell?.syncState) global.QSMobileShell.syncState();
  }

  function isObjectSelectableByFilter(obj) {
    const allowImg = document.getElementById('chkSelectImage')?.checked ?? true;
    const allowDraw = document.getElementById('chkSelectDraw')?.checked ?? true;
    return obj.type === 'image' ? allowImg : allowDraw;
  }

  function onSelectionFilterChange() {
    selectedObjs = selectedObjs.filter((o) => isObjectSelectableByFilter(o));
    updateSelectionDimensionUI();
    updateStatusHint();
    requestRender();
    if (global.QSMobileShell?.syncState) global.QSMobileShell.syncState();
  }

  // --- 10. 선택 객체 복사/붙여넣기 & 다중 리사이즈 ---
  function copySelectedObjectsToClipboard() {
    if (selectedObjs.length === 0) return false;
    selectedObjs.forEach((o) => normalizeObjectCoords(o));
    internalObjectClipboard = selectedObjs.map((obj) => {
      const cloned = { ...obj };
      if (obj.points) cloned.points = obj.points.map((p) => ({ ...p }));
      if (obj.leaderElbow) cloned.leaderElbow = { ...obj.leaderElbow };
      if (obj.leaderTip) cloned.leaderTip = { ...obj.leaderTip };
      return cloned;
    });
    pasteOffsetStep = 0;
    showToast(currentLang === 'ja'
      ? `${internalObjectClipboard.length}個のオブジェクトをコピーしました (Ctrl+Vで貼り付け)`
      : `${internalObjectClipboard.length}개의 객체를 복사했습니다 (Ctrl+V로 붙여넣기)`);
    return true;
  }

  function pasteObjectsFromInternalClipboard() {
    if (!internalObjectClipboard || internalObjectClipboard.length === 0) return false;
    commitSelection();
    saveHistory();

    pasteOffsetStep += 24;
    const dx = snapVal(pasteOffsetStep);
    const dy = snapVal(pasteOffsetStep);

    const newlyPasted = [];
    internalObjectClipboard.forEach((src) => {
      const newObj = { ...src };
      delete newObj.id;
      const baseName = (src.customName || getShapeTypeLabel(src)).replace(/\s*\(Copy\)$/i, '');
      newObj.customName = `${baseName} (Copy)`;
      newObj.moveX = 0;
      newObj.moveY = 0;

      if (newObj.type === 'image') {
        newObj.startX += dx;
        newObj.startY += dy;
        newObj.endX = newObj.startX + newObj.imgW;
        newObj.endY = newObj.startY + newObj.imgH;
        insertImageIntoBottomLayerGroup(newObj);
      } else if (newObj.type === 'path') {
        newObj.points = src.points.map((p) => ({ x: p.x + dx, y: p.y + dy }));
        ensureObjectLayerMeta(newObj);
        objects.push(newObj);
      } else {
        newObj.startX += dx;
        newObj.startY += dy;
        newObj.endX += dx;
        newObj.endY += dy;
        if (src.leaderElbow) newObj.leaderElbow = { x: src.leaderElbow.x + dx, y: src.leaderElbow.y + dy };
        if (src.leaderTip) newObj.leaderTip = { x: src.leaderTip.x + dx, y: src.leaderTip.y + dy };
        ensureObjectLayerMeta(newObj);
        objects.push(newObj);
      }
      newlyPasted.push(newObj);
    });

    if (drawMode !== 'select') switchMainMode('select');
    selectedObjs = newlyPasted;
    propertyHistorySaved = false;
    syncToolbarWithSelection();
    updateSelectionDimensionUI();
    markDirty();
    requestRender();
    showToast(currentLang === 'ja'
      ? `${newlyPasted.length}個のオブジェクトを貼り付けました。`
      : `${newlyPasted.length}개의 객체를 붙여넣었습니다.`);
    return true;
  }

  function getGroupBounds(objList) {
    if (!objList || objList.length === 0) return null;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const obj of objList) {
      const b = getObjectBounds(obj);
      if (b.bx < minX) minX = b.bx;
      if (b.by < minY) minY = b.by;
      if (b.bx + b.bw > maxX) maxX = b.bx + b.bw;
      if (b.by + b.bh > maxY) maxY = b.by + b.bh;
    }
    return {
      bx: minX,
      by: minY,
      bw: Math.max(4, maxX - minX),
      bh: Math.max(4, maxY - minY)
    };
  }

  function updateSelectionDimensionUI() {
    const wIn = document.getElementById('selWidthInput');
    const hIn = document.getElementById('selHeightInput');
    const sIn = document.getElementById('selScaleInput');
    if (!wIn || !hIn || !sIn) return;

    if (selectedObjs.length === 0) {
      wIn.value = '';
      hIn.value = '';
      sIn.value = 100;
      wIn.disabled = true;
      hIn.disabled = true;
      sIn.disabled = true;
    } else {
      const gb = getGroupBounds(selectedObjs);
      wIn.disabled = false;
      hIn.disabled = false;
      sIn.disabled = false;
      wIn.value = Math.round(gb.bw);
      hIn.value = Math.round(gb.bh);
      sIn.value = 100;
    }
    if (global.QSMobileShell?.syncState) global.QSMobileShell.syncState();
  }

  function scaleObjectListToNewBounds(objList, origGroupBounds, newBx, newBy, newW, newH, isUniformRatio = false) {
    const scaleX = newW / Math.max(1, origGroupBounds.bw);
    const scaleY = newH / Math.max(1, origGroupBounds.bh);

    objList.forEach((item) => {
      const obj = item.obj;
      const st = item.init;

      if (obj.type === 'image') {
        const ox = newBx + (st.startX - origGroupBounds.bx) * scaleX;
        const oy = newBy + (st.startY - origGroupBounds.by) * scaleY;
        const ow = Math.max(4, st.imgW * scaleX);
        const oh = Math.max(4, st.imgH * scaleY);
        obj.startX = ox; obj.startY = oy;
        obj.imgW = ow; obj.imgH = oh;
        obj.endX = ox + ow; obj.endY = oy + oh;
      } else if (obj.type === 'path') {
        obj.points = st.points.map((p) => ({
          x: newBx + (p.x - origGroupBounds.bx) * scaleX,
          y: newBy + (p.y - origGroupBounds.by) * scaleY
        }));
      } else if (obj.shapeMode === 'circle') {
        const ob = st.objBounds;
        const nx = newBx + (ob.bx - origGroupBounds.bx) * scaleX;
        const ny = newBy + (ob.by - origGroupBounds.by) * scaleY;
        const nw = Math.max(4, ob.bw * scaleX);
        const nh = Math.max(4, ob.bh * scaleY);
        if (isUniformRatio && !st.isEllipse) {
          obj.isEllipse = false;
          const r = Math.max(4, Math.min(nw, nh) / 2);
          const cx = nx + r;
          const cy = ny + r;
          obj.startX = cx; obj.startY = cy;
          obj.endX = cx + r; obj.endY = cy;
        } else {
          obj.isEllipse = true;
          obj.startX = nx; obj.startY = ny;
          obj.endX = nx + nw; obj.endY = ny + nh;
        }
      } else if (obj.shapeMode === 'number' || obj.shapeMode === 'textbox') {
        const ob = st.objBounds;
        const nx = newBx + (ob.bx - origGroupBounds.bx) * scaleX;
        const ny = newBy + (ob.by - origGroupBounds.by) * scaleY;
        const nw = Math.max(12, ob.bw * scaleX);
        const nh = Math.max(12, ob.bh * scaleY);
        obj.startX = nx; obj.startY = ny;
        obj.endX = nx + nw; obj.endY = ny + nh;
        if (obj.shapeMode === 'textbox') {
          if (st.fontSize) {
            obj.fontSize = Math.max(10, Math.round(st.fontSize * scaleY));
            if (obj.borderProportional !== false) {
              obj.borderWidth = getTextboxEffectiveBorderWidth(obj.fontSize, true, obj.borderWidth);
            }
          }
          if (st.leaderElbow) {
            obj.leaderElbow = {
              x: newBx + (st.leaderElbow.x - origGroupBounds.bx) * scaleX,
              y: ny + nh / 2
            };
          }
          if (st.leaderTip) {
            obj.leaderTip = {
              x: newBx + (st.leaderTip.x - origGroupBounds.bx) * scaleX,
              y: newBy + (st.leaderTip.y - origGroupBounds.by) * scaleY
            };
          }
        }
      } else {
        obj.startX = newBx + (st.startX - origGroupBounds.bx) * scaleX;
        obj.startY = newBy + (st.startY - origGroupBounds.by) * scaleY;
        obj.endX = newBx + (st.endX - origGroupBounds.bx) * scaleX;
        obj.endY = newBy + (st.endY - origGroupBounds.by) * scaleY;
      }
    });
  }

  function captureCurrentSelectionSnapshot() {
    selectedObjs.forEach((o) => normalizeObjectCoords(o));
    const gb = getGroupBounds(selectedObjs);
    const items = selectedObjs.map((obj) => ({
      obj,
      init: {
        startX: obj.startX,
        startY: obj.startY,
        endX: obj.endX,
        endY: obj.endY,
        imgW: obj.imgW,
        imgH: obj.imgH,
        fontSize: obj.fontSize,
        isEllipse: !!obj.isEllipse,
        objBounds: { ...getObjectBounds(obj) },
        points: obj.points ? obj.points.map((p) => ({ ...p })) : null,
        leaderElbow: obj.leaderElbow ? { ...obj.leaderElbow } : null,
        leaderTip: obj.leaderTip ? { ...obj.leaderTip } : null
      }
    }));
    return { origGroupBounds: gb, items };
  }

  function applyDirectSizeInput(axis) {
    if (selectedObjs.length === 0) return;
    const wVal = parseFloat(document.getElementById('selWidthInput')?.value);
    const hVal = parseFloat(document.getElementById('selHeightInput')?.value);
    const snap = captureCurrentSelectionSnapshot();
    const gb = snap.origGroupBounds;
    const targetW = (axis === 'w' && wVal >= 4) ? wVal : gb.bw;
    const targetH = (axis === 'h' && hVal >= 4) ? hVal : gb.bh;

    saveHistory();
    scaleObjectListToNewBounds(snap.items, gb, gb.bx, gb.by, targetW, targetH, false);
    markDirty();
    updateSelectionDimensionUI();
    requestRender();
  }

  function applyDirectScalePercent() {
    if (selectedObjs.length === 0) return;
    const pct = parseFloat(document.getElementById('selScaleInput')?.value);
    if (!pct || pct <= 0) return;
    const factor = pct / 100;
    const snap = captureCurrentSelectionSnapshot();
    const gb = snap.origGroupBounds;
    const newW = Math.max(4, gb.bw * factor);
    const newH = Math.max(4, gb.bh * factor);

    saveHistory();
    scaleObjectListToNewBounds(snap.items, gb, gb.bx, gb.by, newW, newH, true);
    markDirty();
    updateSelectionDimensionUI();
    requestRender();
  }

  // --- 11. 레이어 드롭다운 및 레이어 매니저 (XSS 방지 DOM 조립) ---
  function toggleLayerDropdown(e) {
    if (e) e.stopPropagation();
    closeAllExtraDropdowns();
    const menu = document.getElementById('layerDropdownMenu');
    if (!menu) return;
    if (menu.classList.contains('open')) {
      closeLayerDropdown();
    } else {
      populateLayerDropdown();
      menu.classList.add('open');
    }
  }

  function closeLayerDropdown() {
    document.getElementById('layerDropdownMenu')?.classList.remove('open');
  }

  window.addEventListener('click', (e) => {
    const checks = [
      ['layerDropdownWrap', closeLayerDropdown],
      ['shapeDropdownWrap', () => document.getElementById('shapeDropdownMenu')?.classList.remove('open')],
      ['annotDropdownWrap', () => document.getElementById('annotDropdownMenu')?.classList.remove('open')],
      ['viewLayoutDropdownWrap', () => document.getElementById('viewLayoutDropdownMenu')?.classList.remove('open')],
      ['memoTypographyDropdownWrap', () => document.getElementById('memoTypographyDropdownMenu')?.classList.remove('open')],
      ['memoAlignDropdownWrap', () => document.getElementById('memoAlignDropdownMenu')?.classList.remove('open')]
    ];
    checks.forEach(([wrapId, closer]) => {
      const wrap = document.getElementById(wrapId);
      if (wrap && !wrap.contains(e.target)) closer();
    });

    const pop = document.getElementById('globalColorPopover');
    if (pop && pop.classList.contains('open') && !pop.contains(e.target)) {
      closeColorPopover();
    }
    const tbPop = document.getElementById('textboxConfigPopover');
    const tbBtn = document.getElementById('btnModeTextbox');
    if (tbPop && tbPop.classList.contains('open') && !tbPop.contains(e.target) && (!tbBtn || !tbBtn.contains(e.target)) && (!pop || !pop.contains(e.target))) {
      closeTextboxConfigPopover();
    }
  });

  function populateLayerDropdown() {
    const menu = document.getElementById('layerDropdownMenu');
    if (!menu) return;
    menu.innerHTML = '';

    const drawObjs = [];
    const imgObjs = [];
    for (let i = objects.length - 1; i >= 0; i--) {
      ensureObjectLayerMeta(objects[i]);
      if (objects[i].type === 'image') imgObjs.push({ obj: objects[i], idx: i });
      else drawObjs.push({ obj: objects[i], idx: i });
    }

    const buildHeader = (labelText, count) => {
      const header = document.createElement('div');
      header.className = 'layer-section-header';
      const s1 = document.createElement('span');
      s1.textContent = labelText;
      const s2 = document.createElement('span');
      s2.textContent = String(count);
      header.appendChild(s1);
      header.appendChild(s2);
      return header;
    };

    menu.appendChild(buildHeader(t('layerTopSection'), drawObjs.length));
    if (drawObjs.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'layer-empty-item';
      empty.textContent = t('layerEmptyDraw');
      menu.appendChild(empty);
    } else {
      drawObjs.forEach(({ obj }) => {
        const item = document.createElement('div');
        item.className = 'layer-dd-item' + (selectedObjs.includes(obj) ? ' active' : '');
        const wrap = document.createElement('span');
        wrap.style.cssText = 'display:flex; align-items:center; gap:6px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;';
        const dot = document.createElement('span');
        dot.className = 'layer-color-dot';
        dot.style.background = obj.penColor || '#f06e35';
        const label = document.createElement('span');
        label.textContent = `[${getShapeTypeLabel(obj)}] ${obj.customName}`;
        wrap.appendChild(dot);
        wrap.appendChild(label);
        item.appendChild(wrap);
        item.onclick = (ev) => {
          selectLayerObject(obj, ev.shiftKey);
          if (!ev.shiftKey) closeLayerDropdown();
          else populateLayerDropdown();
        };
        menu.appendChild(item);
      });
    }

    const div = document.createElement('div');
    div.className = 'layer-section-divider';
    menu.appendChild(div);

    menu.appendChild(buildHeader(t('layerBottomSection'), imgObjs.length));
    if (imgObjs.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'layer-empty-item';
      empty.textContent = t('layerEmptyImg');
      menu.appendChild(empty);
    } else {
      imgObjs.forEach(({ obj }) => {
        const item = document.createElement('div');
        item.className = 'layer-dd-item' + (selectedObjs.includes(obj) ? ' active' : '');
        const label = document.createElement('span');
        label.style.cssText = 'overflow:hidden; text-overflow:ellipsis; white-space:nowrap;';
        label.textContent = `[IMG] ${obj.customName}`;
        item.appendChild(label);
        item.onclick = (ev) => {
          selectLayerObject(obj, ev.shiftKey);
          if (!ev.shiftKey) closeLayerDropdown();
          else populateLayerDropdown();
        };
        menu.appendChild(item);
      });
    }
  }

  function selectLayerObject(obj, addToSelection = false) {
    if (!obj) return;
    if (drawMode !== 'select') switchMainMode('select');
    selectedObjs.forEach((o) => normalizeObjectCoords(o));
    if (addToSelection) {
      if (selectedObjs.includes(obj)) selectedObjs = selectedObjs.filter((o) => o !== obj);
      else selectedObjs.push(obj);
    } else {
      selectedObjs = [obj];
    }
    propertyHistorySaved = false;
    syncToolbarWithSelection();
    updateSelectionDimensionUI();
    requestRender();
  }

  function openLayerManagerModal() {
    if (drawMode !== 'select') switchMainMode('select');
    renderLayerManagerList();
    document.getElementById('layerManagerModal')?.classList.add('open');
  }

  function closeLayerManagerModal() {
    document.getElementById('layerManagerModal')?.classList.remove('open');
  }

  function renderLayerManagerList() {
    const listEl = document.getElementById('layerManagerList');
    if (!listEl) return;
    listEl.innerHTML = '';

    if (objects.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-folder-msg';
      empty.textContent = t('layerEmptyDraw');
      listEl.appendChild(empty);
      return;
    }

    for (let i = objects.length - 1; i >= 0; i--) {
      const obj = objects[i];
      ensureObjectLayerMeta(obj);
      const item = document.createElement('div');
      item.className = 'layer-mgr-item' + (selectedObjs.includes(obj) ? ' active' : '');

      const leftSpan = document.createElement('span');
      leftSpan.style.cssText = 'display:flex; align-items:center; gap:7px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;';

      const dot = document.createElement('span');
      dot.className = 'layer-color-dot';
      dot.style.background = obj.type === 'image' ? '#f6c453' : (obj.penColor || '#f06e35');

      const nameWrap = document.createElement('span');
      const boldTag = document.createElement('b');
      boldTag.textContent = `[${getShapeTypeLabel(obj)}]`;
      nameWrap.appendChild(boldTag);
      nameWrap.appendChild(document.createTextNode(` ${obj.customName}`));

      leftSpan.appendChild(dot);
      leftSpan.appendChild(nameWrap);

      const idxSpan = document.createElement('span');
      idxSpan.className = 'tabular';
      idxSpan.style.cssText = 'font-size:10px; color:var(--text-muted); flex-shrink:0;';
      idxSpan.textContent = `#${i + 1}`;

      item.appendChild(leftSpan);
      item.appendChild(idxSpan);

      item.onclick = (ev) => {
        if (ev.shiftKey) {
          if (selectedObjs.includes(obj)) selectedObjs = selectedObjs.filter((o) => o !== obj);
          else selectedObjs.push(obj);
        } else {
          selectedObjs = [obj];
        }
        propertyHistorySaved = false;
        syncToolbarWithSelection();
        updateSelectionDimensionUI();
        renderLayerManagerList();
        requestRender();
      };
      item.ondblclick = () => {
        selectedObjs = [obj];
        renameSelectedLayer();
      };
      listEl.appendChild(item);
    }
  }

  function renameSelectedLayer() {
    if (selectedObjs.length === 0) {
      showToast(currentLang === 'ja' ? '名前を変更するレイヤーを選択してください。' : '먼저 목록에서 이름을 변경할 레이어를 선택해 주세요.');
      return;
    }
    const target = selectedObjs[0];
    ensureObjectLayerMeta(target);
    const promptMsg = currentLang === 'ja' ? 'レイヤーの新しい名前を入力してください:' : '레이어의 새 이름을 입력하세요:';
    const newName = prompt(promptMsg, target.customName);
    if (newName !== null && newName.trim() !== '') {
      saveHistory();
      target.customName = newName.trim();
      markDirty();
      renderLayerManagerList();
      updateStatusHint();
      requestRender();
    }
  }

  function moveSelectedLayerOrder(direction) {
    if (selectedObjs.length === 0) return;
    const target = selectedObjs[0];
    const idx = objects.indexOf(target);
    if (idx === -1) return;

    if (direction === 'top' && idx < objects.length - 1) {
      saveHistory();
      objects.splice(idx, 1);
      objects.push(target);
    } else if (direction === 'bottom' && idx > 0) {
      saveHistory();
      objects.splice(idx, 1);
      objects.unshift(target);
    } else if (direction === 'up' && idx < objects.length - 1) {
      saveHistory();
      objects[idx] = objects[idx + 1];
      objects[idx + 1] = target;
    } else if (direction === 'down' && idx > 0) {
      saveHistory();
      objects[idx] = objects[idx - 1];
      objects[idx - 1] = target;
    } else {
      return;
    }
    markDirty();
    renderLayerManagerList();
    requestRender();
  }

  function deleteSelectedLayer() {
    if (selectedObjs.length === 0) return;
    saveHistory();
    objects = objects.filter((o) => !selectedObjs.includes(o));
    selectedObjs = [];
    markDirty();
    renderLayerManagerList();
    updateSelectionDimensionUI();
    updateStatusHint();
    requestRender();
    showToast(currentLang === 'ja' ? '選択したオブジェクトを削除しました。' : '선택한 객체가 삭제되었습니다.');
  }

  // --- 12. 프로젝트 폴더 수동 관리 (QSStorage 브리지) ---
  let currentFileHandle = null;
  let currentFileName = null;
  let cachedFolderFiles = [];

  function toggleSidebar(expand) {
    if (global.QSMobileShell?.isMobileViewport?.()) {
      global.QSMobileShell.toggleProjectDrawer(expand);
      return;
    }
    const sb = document.getElementById('projectSidebar');
    if (!sb) return;
    if (expand === undefined) sb.classList.toggle('collapsed');
    else if (expand) sb.classList.remove('collapsed');
    else sb.classList.add('collapsed');
    setTimeout(() => { setSplitRatio(currentSplitRatio, { commit: false }); }, 220);
  }

  async function selectProjectFolder() {
    if (!global.QSStorage?.isLocalFolderSupported?.()) {
      showToast(currentLang === 'ja'
        ? 'このブラウザではローカルフォルダ選択に対応していません。JSONを開く・ダウンロードをご利用ください。'
        : '이 브라우저에서는 로컬 폴더 선택을 지원하지 않습니다. JSON 열기/다운로드를 이용하세요.');
      return;
    }
    const res = await global.QSStorage.selectLocalFolder();
    if (!res?.ok) {
      if (!res?.aborted && res?.message) showToast(res.message);
      return;
    }
    const badge = document.getElementById('folderNameBadge');
    if (badge) badge.textContent = res.name;
    const btnRestore = document.getElementById('btnRestoreFolder');
    if (btnRestore) btnRestore.style.display = 'none';
    cachedFolderFiles = res.files || [];
    renderFolderFileList();
  }

  async function restoreSavedFolderPermission() {
    if (!global.QSStorage) return;
    const res = await global.QSStorage.restoreLocalFolderPermission();
    if (res?.ok) {
      const badge = document.getElementById('folderNameBadge');
      if (badge) badge.textContent = res.name;
      const btnRestore = document.getElementById('btnRestoreFolder');
      if (btnRestore) btnRestore.style.display = 'none';
      cachedFolderFiles = res.files || [];
      renderFolderFileList();
    } else if (res?.message) {
      showToast(res.message);
    }
  }

  async function checkSavedProjectFolder() {
    if (!global.QSStorage) return;
    const badge = document.getElementById('folderNameBadge');
    const btnRestore = document.getElementById('btnRestoreFolder');

    // 모바일/PC 공통 로컬 FolderHandles 복원 (미지원 브라우저는 수동 파일 다운로드 모드)
    const res = await global.QSStorage.checkSavedLocalFolder();
    if (res?.supported && res.hasHandle) {
      if (res.permission === 'granted') {
        global.QSStorage.setActiveSource('local_folder');
        if (badge) badge.textContent = res.name;
        if (btnRestore) btnRestore.style.display = 'none';
      } else {
        if (badge) badge.textContent = `${res.name} (${t('folderWaiting')})`;
        if (btnRestore) {
          btnRestore.style.display = 'inline-flex';
          btnRestore.textContent = `${t('btnRestoreFolderPrefix')}${res.name}`;
        }
      }
    } else {
      global.QSStorage.setActiveSource('local_draft');
      if (badge) badge.textContent = t('folderUnset');
      if (btnRestore) btnRestore.style.display = 'none';
    }
    await refreshFolderFiles();
  }

  async function refreshFolderFiles() {
    if (!global.QSStorage) {
      renderFolderFileList();
      return;
    }
    const st = global.QSStorage.getStatus();
    if (st.activeSource === 'local_folder' && st.localFolderSupported && st.localFolderName) {
      const files = await global.QSStorage.listLocalFolderFiles();
      cachedFolderFiles = files || [];
      renderFolderFileList();
      return;
    }
    // 미연결 또는 미지원 브라우저 시 빈 목록 표시 (안내 문구 노출)
    cachedFolderFiles = [];
    renderFolderFileList();
  }

  function renderFolderFileList() {
    const listEl = document.getElementById('fileListContainer');
    if (!listEl) return;

    const st = global.QSStorage?.getStatus?.();
    const keyword = (document.getElementById('sidebarSearchInput')?.value || '').trim().toLowerCase();
    const filtered = cachedFolderFiles.filter((f) => (f.name || '').toLowerCase().includes(keyword));

    listEl.innerHTML = '';
    const hasActiveFolder = Boolean(st && st.localFolderName);
    if (cachedFolderFiles.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-folder-msg';
      if (!hasActiveFolder) {
        empty.innerHTML = t('emptyFolderGuideHtml');
      } else {
        empty.innerHTML = t('emptyFolderNoJsonHtml');
      }
      listEl.appendChild(empty);
      return;
    }
    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-folder-msg';
      empty.textContent = t('emptySearchMsg');
      listEl.appendChild(empty);
      return;
    }

    const pad = (n) => String(n).padStart(2, '0');
    filtered.forEach((f) => {
      const item = document.createElement('div');
      const isCurrent = Boolean(currentFileName && currentFileName === f.name);
      item.className = 'file-item' + (isCurrent ? ' active' : '');

      const ts = f.modifiedTime ? Date.parse(f.modifiedTime) : (f.lastModified || Date.now());
      const d = new Date(Number.isNaN(ts) ? Date.now() : ts);
      const dateStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
      const displayTitle = (f.name || '').replace(/\.json$/i, '');

      const infoDiv = document.createElement('div');
      infoDiv.className = 'file-item-info';

      const nameDiv = document.createElement('div');
      nameDiv.className = 'file-item-name';
      nameDiv.title = f.name || '';
      nameDiv.textContent = displayTitle || f.name;

      const metaDiv = document.createElement('div');
      metaDiv.className = 'file-item-meta tabular';
      metaDiv.textContent = `${dateStr} · Local`;

      infoDiv.appendChild(nameDiv);
      infoDiv.appendChild(metaDiv);
      infoDiv.onclick = () => openProjectEntry(f);

      const actDiv = document.createElement('div');
      actDiv.className = 'file-item-actions';

      const btnRen = document.createElement('button');
      btnRen.type = 'button';
      btnRen.className = 'icon-mini-btn';
      btnRen.textContent = currentLang === 'ja' ? '名前' : '이름';
      btnRen.onclick = (ev) => {
        ev.stopPropagation();
        renameProjectEntry(f);
      };

      const btnDel = document.createElement('button');
      btnDel.type = 'button';
      btnDel.className = 'icon-mini-btn danger';
      btnDel.textContent = currentLang === 'ja' ? '削除' : '삭제';
      btnDel.onclick = (ev) => {
        ev.stopPropagation();
        deleteProjectEntry(f);
      };

      actDiv.appendChild(btnRen);
      actDiv.appendChild(btnDel);

      item.appendChild(infoDiv);
      item.appendChild(actDiv);
      listEl.appendChild(item);
    });
  }

  async function openProjectEntry(entry) {
    if (isDirty && !confirm(currentLang === 'ja' ? '未保存の変更があります。別のファイルを読み込みますか？' : '저장하지 않은 변경사항이 있습니다. 다른 파일을 불러오시겠습니까?')) {
      return;
    }
    if (entry.sourceType === 'local_folder' && entry.handle) {
      await loadFileFromProjectFolder(entry.handle, entry.name);
      if (global.QSMobileShell?.isMobileViewport?.()) global.QSMobileShell.toggleProjectDrawer(false);
    }
  }

  async function renameProjectEntry(entry) {
    const baseOld = (entry.name || '').replace(/\.json$/i, '');
    const inputName = prompt(currentLang === 'ja' ? '新しいファイル名を入力してください:' : '새 파일 이름을 입력하세요:', baseOld);
    if (!inputName || inputName.trim() === '' || inputName.trim() === baseOld) return;

    if (entry.sourceType === 'local_folder' && entry.handle) {
      await renameProjectFile(entry.handle, entry.name);
    }
  }

  async function deleteProjectEntry(entry) {
    const msg = currentLang === 'ja' ? `[${entry.name}] を削除しますか？` : `[${entry.name}] 파일을 삭제하시겠습니까?`;
    if (!confirm(msg)) return;

    if (entry.sourceType === 'local_folder') {
      await deleteProjectFile(entry.name);
    }
  }

  async function renameProjectFile(fileHandle, oldName) {
    const res = await global.QSStorage.renameLocalFolderFile(fileHandle, oldName, prompt(currentLang === 'ja' ? '新しいファイル名を入力してください:' : '새 파일 이름을 입력하세요:', oldName.replace(/\.json$/i, '')) || '');
    if (res?.ok) {
      if (currentFileName === oldName) {
        currentFileHandle = res.handle;
        currentFileName = res.newName;
        updateFileStatusUI();
      }
      await refreshFolderFiles();
    }
  }

  async function deleteProjectFile(targetName) {
    const msg = currentLang === 'ja' ? `本当に [${targetName}] を削除しますか？` : `정말로 [${targetName}] 파일을 삭제하시겠습니까?`;
    if (!confirm(msg)) return;
    const res = await global.QSStorage.deleteLocalFolderFile(targetName);
    if (res?.ok) {
      if (currentFileName === targetName) {
        currentFileHandle = null;
        currentFileName = null;
        markDirty();
      }
      await refreshFolderFiles();
    }
  }

  async function loadFileFromProjectFolder(fileHandle, fileName) {
    const res = await global.QSStorage.loadLocalFolderFile(fileHandle);
    if (!res?.ok) {
      showToast(res?.message || (currentLang === 'ja' ? 'ファイルを読み込めませんでした。' : '파일을 불러오지 못했습니다.'));
      return;
    }
    await applyLoadedProjectData(res.text);
    currentFileHandle = fileHandle;
    currentFileName = fileName;
    markClean();
    await refreshFolderFiles();
  }

  function startNewWork() {
    commitCanvasTextEditor();
    commitSelection();
    if (isDirty && !confirm(currentLang === 'ja' ? '未保存の変更があります。新規作成しますか？' : '저장하지 않은 변경사항이 있습니다. 새 작업을 시작하시겠습니까?')) {
      return;
    }
    saveHistory();
    objects = [];
    selectedObjs = [];
    if (memoTextEl) memoTextEl.innerHTML = '';
    currentFileHandle = null;
    currentFileName = null;
    global.QSStorage?.setCurrentFileMeta?.({
      fileName: null,
      localFileHandle: null,
      isDirty: false
    });
    syncGridAndSnapDefaultsWithCanvas(true);
    markClean();
    refreshFolderFiles();
    if (global.QSMobileShell?.isMobileViewport?.()) global.QSMobileShell.toggleProjectDrawer(false);
    requestRender();
  }

  // --- 13. v4.4 JSON 직렬화 (Personal_Notepad.html 100% 호환) ---
  function buildProjectJsonString(options = {}) {
    const { commit = true } = options;
    if (commit) {
      commitCanvasTextEditor();
      commitSelection();
    }
    const serializedObjects = objects.map((obj) => {
      const entry = commit ? obj : { ...obj };
      ensureObjectLayerMeta(entry);
      if (entry.type === 'image') {
        let srcData = entry.srcData;
        if (!srcData && entry.image) {
          const tempC = document.createElement('canvas');
          tempC.width = entry.image.width;
          tempC.height = entry.image.height;
          tempC.getContext('2d').drawImage(entry.image, 0, 0);
          srcData = tempC.toDataURL('image/png');
        }
        const { image, ...rest } = entry;
        return { ...rest, srcData };
      }
      return entry;
    });

    const projectData = {
      version: '4.4',
      timestamp: new Date().toISOString(),
      worldWidth,
      worldHeight,
      gridConfig: {
        showGrid: Boolean(document.getElementById('chkShowGrid')?.checked),
        gridSize,
        isGridCustom,
        enableSnap: Boolean(document.getElementById('chkGridSnap')?.checked),
        snapSize,
        isSnapCustom
      },
      theme: isDarkMode() ? 'dark' : 'light',
      numberColors,
      textStyleConfig: getTextStyleConfig(),
      memoHtml: memoTextEl ? memoTextEl.innerHTML : '',
      objects: serializedObjects
    };

    return JSON.stringify(projectData, null, 2);
  }

  async function saveJsonToActiveTarget(baseName) {
    const jsonStr = buildProjectJsonString();
    const st = global.QSStorage?.getStatus?.();
    const cleanBase = baseName.replace(/\.json$/i, '');
    const finalName = `${cleanBase}.json`;

    // 1) 로컬 폴더 연결 모드 (모바일/PC 공통)
    if (st && st.activeSource === 'local_folder' && st.localFolderName) {
      const res = await global.QSStorage.saveLocalFolderFile(finalName, jsonStr);
      if (res?.ok) {
        currentFileHandle = res.handle;
        currentFileName = res.fileName;
        markClean();
        await refreshFolderFiles();
        showToast(currentLang === 'ja'
          ? `[${res.fileName}] ローカルフォルダ保存完了`
          : `[${res.fileName}] 로컬 폴더 저장 완료`);
        return true;
      }
      if (res?.message) showToast(res.message);
    }

    // 2) 기본 수동 .json 파일 다운로드
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = finalName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    currentFileName = finalName;
    markClean();
    await refreshFolderFiles();
    showToast(currentLang === 'ja' ? `[${finalName}] 保存完了` : `[${finalName}] 저장 완료`);
    return true;
  }

  async function onUiModeChanged() {
    if (global.QSStorage) {
      const st = global.QSStorage.getStatus();
      global.QSStorage.setActiveSource(st.localFolderName ? 'local_folder' : 'local_draft');
      await checkSavedProjectFolder();
    }
    setSplitRatio(currentSplitRatio, { commit: false });
  }

  async function handleQuickSaveShortcut() {
    commitCanvasTextEditor();
    commitSelection();
    const st = global.QSStorage?.getStatus?.();

    if (st && st.activeSource === 'local_folder' && st.localFolderName) {
      if (currentFileName) {
        await saveJsonToActiveTarget(currentFileName);
        return;
      }
      const input = document.getElementById('quickSaveNameInput');
      if (input) {
        input.value = `Workspace_${getFormattedTimestamp()}`;
        document.getElementById('quickSaveModal')?.classList.add('open');
        setTimeout(() => input.select(), 50);
      }
      return;
    }
    openSaveModal();
  }

  function closeQuickSaveModal() {
    document.getElementById('quickSaveModal')?.classList.remove('open');
  }

  async function confirmQuickSaveNewFile() {
    const rawName = (document.getElementById('quickSaveNameInput')?.value || '').trim() || `Workspace_${getFormattedTimestamp()}`;
    closeQuickSaveModal();
    await saveJsonToActiveTarget(rawName, true);
  }

  document.getElementById('quickSaveNameInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      confirmQuickSaveNewFile();
    }
  });

  function openHelpModal() { document.getElementById('helpModal')?.classList.add('open'); }
  function closeHelpModal() { document.getElementById('helpModal')?.classList.remove('open'); }

  function showToast(msg) {
    const tEl = document.getElementById('toastMsg');
    if (!tEl) return;
    tEl.textContent = msg;
    tEl.classList.add('show');
    clearTimeout(tEl._timer);
    tEl._timer = setTimeout(() => tEl.classList.remove('show'), 2600);
  }

  // --- 14. 색상 및 메모 서식 ---
  function hexToRgbA(hex, alpha) {
    let c;
    if (/^#([A-Fa-f0-9]{3}){1,2}$/.test(hex)) {
      c = hex.substring(1).split('');
      if (c.length === 3) c = [c[0], c[0], c[1], c[1], c[2], c[2]];
      c = '0x' + c.join('');
      return `rgba(${[(c >> 16) & 255, (c >> 8) & 255, c & 255].join(',')},${alpha})`;
    }
    return `rgba(96, 165, 250, ${alpha})`;
  }

  function normalizeHex(colorStr) {
    if (!colorStr) return '#60a5fa';
    if (colorStr.startsWith('#') && colorStr.length === 7) return colorStr.toLowerCase();
    const ctxTemp = document.createElement('canvas').getContext('2d');
    ctxTemp.fillStyle = colorStr;
    return ctxTemp.fillStyle;
  }

  function syncNumberColorEverywhere(numVal, newColor) {
    const hex = normalizeHex(newColor);
    numberColors[numVal] = hex;
    objects.forEach((obj) => {
      if (obj.type === 'shape' && obj.shapeMode === 'number' && obj.numberVal === numVal) {
        obj.penColor = hex;
      }
    });
    if (memoTextEl) {
      memoTextEl.querySelectorAll(`[data-badge="${numVal}"]`).forEach((el) => {
        el.style.color = hex;
      });
      memoTextEl.querySelectorAll('b, span, font').forEach((el) => {
        if (el.textContent.trim() === `[${numVal}]`) {
          el.style.color = hex;
          el.setAttribute('data-badge', numVal);
        }
      });
    }
    markDirty();
    requestRender();
  }

  function onCanvasNumberSelectChange(numVal) {
    const memoBadgeSel = document.getElementById('memoBadgeSelect');
    if (memoBadgeSel) memoBadgeSel.value = numVal;
    if (numberColors[numVal]) {
      penColor = numberColors[numVal];
      if (penColorPicker) penColorPicker.value = normalizeHex(penColor);
      updateAllColorSwatchButtons();
    }
  }

  function getTextStyleConfig() {
    const fontFamily = document.getElementById('memoFontSelect')?.value ||
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", "Meiryo", "Malgun Gothic", sans-serif';
    const h1Size = Math.max(8, parseInt(document.getElementById('h1SizeInput')?.value, 10) || 30);
    const h1Bold = document.getElementById('h1BoldChk')?.checked ? 'bold' : 'normal';
    const h2Size = Math.max(8, parseInt(document.getElementById('h2SizeInput')?.value, 10) || 24);
    const h2Bold = document.getElementById('h2BoldChk')?.checked ? 'bold' : 'normal';
    const bodySize = Math.max(8, parseInt(document.getElementById('bodySizeInput')?.value, 10) || 18);
    const bodyBold = document.getElementById('bodyBoldChk')?.checked ? 'bold' : 'normal';
    return { fontFamily, h1Size, h1Bold, h2Size, h2Bold, bodySize, bodyBold };
  }

  function updateTextStyles() {
    const cfg = getTextStyleConfig();
    const styleEl = document.getElementById('dynamicTextStyle');
    if (!styleEl) return;
    const safeFont = cfg.fontFamily.replace(/[<>]/g, '');
    styleEl.textContent = `
      #memoText { font-family: ${safeFont}; font-size: ${cfg.bodySize}px; font-weight: ${cfg.bodyBold}; line-height: 1.6; }
      #memoText h1 { font-family: ${safeFont}; font-size: ${cfg.h1Size}px; font-weight: ${cfg.h1Bold}; margin-bottom: 8px; }
      #memoText h2 { font-family: ${safeFont}; font-size: ${cfg.h2Size}px; font-weight: ${cfg.h2Bold}; margin-bottom: 6px; }
      #memoText p, #memoText div { font-family: ${safeFont}; font-size: ${cfg.bodySize}px; font-weight: ${cfg.bodyBold}; margin: 0 0 6px 0; line-height: 1.6; }
    `;
  }

  function applyCanvasSize() {
    const wInput = parseInt(document.getElementById('canvasWidthInput')?.value, 10);
    const hInput = parseInt(document.getElementById('canvasHeightInput')?.value, 10);
    if (wInput >= 100 && hInput >= 100) {
      commitSelection();
      worldWidth = wInput;
      worldHeight = hInput;
      syncGridAndSnapDefaultsWithCanvas(false);
      markDirty();
      fitToView();
      const step = getDefaultHundredthSize(wInput, hInput);
      showToast(currentLang === 'ja'
        ? `キャンバスサイズ ${wInput}×${hInput}px 適用（基準: ${step}px）`
        : `캔버스 크기 ${wInput}×${hInput}px 적용 (기준: ${step}px)`);
    } else {
      showToast(currentLang === 'ja' ? '100px以上で入力してください。' : '최소 100px 이상 입력해 주세요.');
    }
  }

  function setSplitRatio(ratio, options = {}) {
    const { commit = true } = options;
    if (commit) commitSelection();
    currentSplitRatio = ratio;
    updateViewLayoutButtonLabel();
    if (!global.QSMobileShell?.isMobileViewport?.()) {
      const isHoriz = workspace.classList.contains('horizontal');
      if (isHoriz) {
        canvasPane.style.width = `${Math.round(workspace.clientWidth * ratio)}px`;
        canvasPane.style.height = '100%';
      } else {
        canvasPane.style.height = `${Math.round(workspace.clientHeight * ratio)}px`;
        canvasPane.style.width = '100%';
      }
    } else if (canvasPane) {
      canvasPane.style.width = '';
      canvasPane.style.height = '';
    }
    setTimeout(fitToView, 20);
  }

  function isDarkMode() {
    return !document.body.classList.contains('light-theme');
  }

  function applyThemeVisuals(persist = false) {
    const isDark = isDarkMode();
    if (persist) {
      try { localStorage.setItem('qs_theme', isDark ? 'dark' : 'light'); } catch (_) {}
    }
    const themeBtn = document.getElementById('btnThemeToggle');
    if (themeBtn) themeBtn.textContent = isDark ? t('themeDark') : t('themeLight');

    if (selectedObjs.length === 0) {
      penColor = getDefaultStrokeColor();
      if (penColorPicker) penColorPicker.value = penColor;
      canvasTextColor = getDefaultStrokeColor();
      if (canvasTextColorPicker) canvasTextColorPicker.value = canvasTextColor;
    }
    const textColInp = document.getElementById('textColorPicker');
    if (textColInp) textColInp.value = getDefaultStrokeColor();
    updateAllColorSwatchButtons();
    requestRender();
  }

  function toggleTheme() {
    document.body.classList.toggle('light-theme');
    applyThemeVisuals(true);
  }

  // 리치 텍스트 서식 제어
  let lastMemoSelection = null;
  document.addEventListener('selectionchange', () => {
    const sel = window.getSelection();
    if (sel.rangeCount > 0 && document.activeElement === memoTextEl) {
      lastMemoSelection = sel.getRangeAt(0).cloneRange();
    }
  });

  function formatText(command, value = null) {
    if (!memoTextEl) return;
    memoTextEl.focus();
    if (lastMemoSelection) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(lastMemoSelection);
    }
    document.execCommand(command, false, value);
    markDirty();
    memoTextEl.focus();
  }

  function highlightText() {
    if (!memoTextEl) return;
    memoTextEl.focus();
    if (lastMemoSelection) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(lastMemoSelection);
    }
    const sel = window.getSelection();
    if (!sel.rangeCount) return;

    const currentBg = document.queryCommandValue('backColor');
    let node = sel.anchorNode;
    let hasCustomBg = false;
    while (node && node !== memoTextEl) {
      if (node.nodeType === 1 && node.style && node.style.backgroundColor) {
        const bg = node.style.backgroundColor.replace(/\s+/g, '');
        if (bg !== 'transparent' && bg !== 'rgba(0,0,0,0)' && bg !== '') {
          hasCustomBg = true;
          break;
        }
      }
      node = node.parentNode;
    }
    const normBg = currentBg ? currentBg.replace(/\s+/g, '') : '';
    const isHighlighted = hasCustomBg || (normBg && normBg !== 'rgba(0,0,0,0)' && normBg !== 'transparent' && normBg !== 'rgb(24,25,29)' && normBg !== 'rgb(246,247,249)');

    if (isHighlighted) {
      document.execCommand('backColor', false, 'transparent');
    } else {
      const hlColor = document.getElementById('highlightColorPicker')?.value || '#fef08a';
      document.execCommand('backColor', false, hlColor);
    }
    markDirty();
    memoTextEl.focus();
  }

  function applyCustomHighlightColor(color) {
    if (!memoTextEl) return;
    memoTextEl.focus();
    if (lastMemoSelection) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(lastMemoSelection);
    }
    const sel = window.getSelection();
    if (sel.rangeCount > 0 && !sel.isCollapsed) {
      document.execCommand('backColor', false, color);
      markDirty();
    }
  }

  function changeTextColor(color) {
    if (!memoTextEl) return;
    memoTextEl.focus();
    if (lastMemoSelection) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(lastMemoSelection);
    }
    document.execCommand('foreColor', false, color);
    markDirty();
  }

  function insertBadge() {
    if (!memoTextEl) return;
    memoTextEl.focus();
    if (lastMemoSelection) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(lastMemoSelection);
    }
    const val = document.getElementById('memoBadgeSelect')?.value || '①';
    const color = numberColors[val] || normalizeHex(penColorPicker?.value || '#f06e35');
    numberColors[val] = color;
    const html = `<b class="sync-badge" data-badge="${val}" style="color:${color}; font-weight:bold;">[${val}]</b>&nbsp;`;
    document.execCommand('insertHTML', false, html);
    markDirty();
    memoTextEl.focus();
    if (global.QSMobileShell?.updateMemoLineCount) global.QSMobileShell.updateMemoLineCount();
  }

  // --- 15. 코어 렌더링 & 객체 기하학 엔진 ---
  function cloneObjList(list) {
    return list.map((obj) => {
      const newObj = { ...obj };
      if (obj.points) newObj.points = obj.points.map((p) => ({ ...p }));
      if (obj.leaderElbow) newObj.leaderElbow = { ...obj.leaderElbow };
      if (obj.leaderTip) newObj.leaderTip = { ...obj.leaderTip };
      return newObj;
    });
  }

  function saveHistory() {
    selectedObjs.forEach((o) => normalizeObjectCoords(o));
    history.push(cloneObjList(objects));
    if (history.length > MAX_HISTORY) history.shift();
  }

  function undo() {
    commitCanvasTextEditor();
    if (history.length > 0) {
      objects = history.pop();
      selectedObjs = [];
      markDirty();
      updateSelectionDimensionUI();
      requestRender();
      updateStatusHint();
    }
  }

  function requestRender() {
    if (!renderRequested) {
      renderRequested = true;
      requestAnimationFrame(() => renderLoop(false));
    }
  }

  function normalizeObjectCoords(obj) {
    const mx = obj.moveX || 0;
    const my = obj.moveY || 0;
    if (mx === 0 && my === 0) return;
    if (obj.type === 'image') {
      obj.startX += mx; obj.startY += my;
      obj.endX = obj.startX + obj.imgW; obj.endY = obj.startY + obj.imgH;
    } else if (obj.type === 'path') {
      for (const p of obj.points) { p.x += mx; p.y += my; }
    } else {
      obj.startX += mx; obj.startY += my;
      obj.endX += mx; obj.endY += my;
      if (obj.leaderElbow) { obj.leaderElbow.x += mx; obj.leaderElbow.y += my; }
      if (obj.leaderTip) { obj.leaderTip.x += mx; obj.leaderTip.y += my; }
    }
    obj.moveX = 0; obj.moveY = 0;
  }

  function getObjectBounds(obj) {
    const mx = obj.moveX || 0;
    const my = obj.moveY || 0;
    if (obj.type === 'image') {
      return { bx: obj.startX + mx, by: obj.startY + my, bw: obj.imgW, bh: obj.imgH };
    }
    if (obj.type === 'path') {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const p of obj.points) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
      return { bx: minX + mx, by: minY + my, bw: Math.max(4, maxX - minX), bh: Math.max(4, maxY - minY) };
    }
    const sx = obj.startX + mx;
    const sy = obj.startY + my;
    const ex = obj.endX + mx;
    const ey = obj.endY + my;
    if (obj.shapeMode === 'circle' && !obj.isEllipse) {
      const r = Math.max(4, Math.hypot(ex - sx, ey - sy));
      return { bx: sx - r, by: sy - r, bw: r * 2, bh: r * 2 };
    }
    if (obj.shapeMode === 'number') {
      const h = Math.max(16, Math.abs(ey - sy));
      const w = Math.max(16, Math.abs(ex - sx) || h);
      const cx = (sx + ex) / 2;
      const cy = (sy + ey) / 2;
      return { bx: cx - w / 2, by: cy - h / 2, bw: w, bh: h };
    }
    return {
      bx: Math.min(sx, ex),
      by: Math.min(sy, ey),
      bw: Math.max(4, Math.abs(ex - sx)),
      bh: Math.max(4, Math.abs(ey - sy))
    };
  }

  function distToSegment(px, py, x1, y1, x2, y2) {
    const l2 = (x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1);
    if (l2 === 0) return Math.hypot(px - x1, py - y1);
    let ratio = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
    ratio = Math.max(0, Math.min(1, ratio));
    return Math.hypot(px - (x1 + ratio * (x2 - x1)), py - (y1 + ratio * (y2 - y1)));
  }

  function hitTest(obj, x, y) {
    const b = getObjectBounds(obj);
    const pad = Math.max(10 / scale, (obj.penWidth || 3) / 2 + 5 / scale);
    const mx = obj.moveX || 0;
    const my = obj.moveY || 0;
    if (obj.type === 'shape' && obj.shapeMode === 'textbox' && obj.hasLeader && obj.leaderElbow && obj.leaderTip) {
      const anchorX = (obj.leaderSide === 'left') ? b.bx : (b.bx + b.bw);
      const anchorY = b.by + b.bh / 2;
      const elbowX = obj.leaderElbow.x + mx;
      const tipX = obj.leaderTip.x + mx;
      const tipY = obj.leaderTip.y + my;
      if (distToSegment(x, y, anchorX, anchorY, elbowX, anchorY) <= pad + 5 / scale ||
          distToSegment(x, y, elbowX, anchorY, tipX, tipY) <= pad + 5 / scale) {
        return true;
      }
    }
    if (!(x >= b.bx - pad && x <= b.bx + b.bw + pad && y >= b.by - pad && y <= b.by + b.bh + pad)) {
      return false;
    }
    if (obj.type === 'path' && obj.points && obj.points.length > 1) {
      for (let i = 0; i < obj.points.length - 1; i++) {
        const p1 = obj.points[i];
        const p2 = obj.points[i + 1];
        if (distToSegment(x, y, p1.x + mx, p1.y + my, p2.x + mx, p2.y + my) <= pad + 4 / scale) {
          return true;
        }
      }
      return false;
    }
    if (obj.type === 'shape' && ['line', 'arrow', 'darrow', 'dim'].includes(obj.shapeMode)) {
      return distToSegment(x, y, obj.startX + mx, obj.startY + my, obj.endX + mx, obj.endY + my) <= pad + 4 / scale;
    }
    return true;
  }

  function eraseObjectsAtPoint(wX, wY) {
    let removedAny = false;
    for (let i = objects.length - 1; i >= 0; i--) {
      if (hitTest(objects[i], wX, wY)) {
        if (!eraserHistorySaved) {
          saveHistory();
          eraserHistorySaved = true;
        }
        objects.splice(i, 1);
        removedAny = true;
      }
    }
    if (removedAny) {
      markDirty();
      requestRender();
    }
  }

  function boxesIntersect(b1, b2) {
    return !(b2.bx > b1.bx + b1.bw || b2.bx + b2.bw < b1.bx || b2.by > b1.by + b1.bh || b2.by + b2.bh < b1.by);
  }

  function getGroupResizeHandles(groupBounds) {
    return {
      nw: { x: groupBounds.bx, y: groupBounds.by },
      ne: { x: groupBounds.bx + groupBounds.bw, y: groupBounds.by },
      sw: { x: groupBounds.bx, y: groupBounds.by + groupBounds.bh },
      se: { x: groupBounds.bx + groupBounds.bw, y: groupBounds.by + groupBounds.bh }
    };
  }

  function hitTestSelectionResizeHandle(wX, wY) {
    if (selectedObjs.length === 0) return null;
    const gb = getGroupBounds(selectedObjs);
    const handles = getGroupResizeHandles(gb);
    const tol = 14 / scale;
    for (const dir of ['nw', 'ne', 'sw', 'se']) {
      const h = handles[dir];
      if (Math.abs(wX - h.x) <= tol && Math.abs(wY - h.y) <= tol) return dir;
    }
    return null;
  }

  function hitTestSelectedLeaderHandle(wX, wY) {
    if (selectedObjs.length === 0) return null;
    const tol = 14 / scale;
    for (let i = selectedObjs.length - 1; i >= 0; i--) {
      const obj = selectedObjs[i];
      if (obj.type === 'shape' && obj.shapeMode === 'textbox' && obj.hasLeader && obj.leaderElbow && obj.leaderTip) {
        const mx = obj.moveX || 0;
        const my = obj.moveY || 0;
        const b = getObjectBounds(obj);
        const anchorY = b.by + b.bh / 2;
        const elbowX = obj.leaderElbow.x + mx;
        const tipX = obj.leaderTip.x + mx;
        const tipY = obj.leaderTip.y + my;

        if (Math.hypot(wX - tipX, wY - tipY) <= tol) return { obj, handleType: 'tip' };
        if (Math.hypot(wX - elbowX, wY - anchorY) <= tol) return { obj, handleType: 'elbow' };
      }
    }
    return null;
  }

  function drawRevitLeaderGeometry(targetCtx, anchorX, anchorY, elbowX, elbowY, tipX, tipY, color, lineWidth, isPreview = false, previewStep = 2) {
    targetCtx.save();
    const w = Math.max(1.5, lineWidth || 2);
    targetCtx.strokeStyle = color;
    targetCtx.fillStyle = color;
    targetCtx.lineWidth = w;
    targetCtx.lineJoin = 'round';
    targetCtx.lineCap = 'butt';

    if (isPreview) targetCtx.setLineDash([5 / scale, 4 / scale]);

    if (previewStep === 1) {
      targetCtx.beginPath();
      targetCtx.moveTo(anchorX, anchorY);
      targetCtx.lineTo(elbowX, elbowY);
      targetCtx.stroke();

      targetCtx.setLineDash([]);
      targetCtx.beginPath();
      targetCtx.arc(anchorX, anchorY, Math.max(3 / scale, w * 0.8), 0, Math.PI * 2);
      targetCtx.fill();

      targetCtx.beginPath();
      targetCtx.arc(elbowX, elbowY, Math.max(4 / scale, w * 1.1), 0, Math.PI * 2);
      targetCtx.fillStyle = '#f06e35';
      targetCtx.fill();
      targetCtx.strokeStyle = '#f2f3f5';
      targetCtx.lineWidth = 1.5 / scale;
      targetCtx.stroke();
      targetCtx.restore();
      return;
    }

    const dx = tipX - elbowX;
    const dy = tipY - elbowY;
    const dist = Math.hypot(dx, dy);
    const baseHeadLen = w * 3.2 + 8;
    const headAngle = Math.PI / 6;
    const cosA = Math.cos(headAngle);

    if (dist > 0.5) {
      const angle = Math.atan2(dy, dx);
      const headlen = Math.min(baseHeadLen, dist * 0.95);
      const headHeight = headlen * cosA;
      const setback = headHeight * 0.7;

      targetCtx.beginPath();
      targetCtx.moveTo(anchorX, anchorY);
      if (dist > setback) {
        targetCtx.lineTo(elbowX, elbowY);
        targetCtx.lineTo(tipX - setback * Math.cos(angle), tipY - setback * Math.sin(angle));
      } else {
        targetCtx.lineTo(elbowX, elbowY);
      }
      targetCtx.stroke();

      targetCtx.setLineDash([]);
      targetCtx.beginPath();
      targetCtx.arc(anchorX, anchorY, w / 2, 0, Math.PI * 2);
      targetCtx.fill();

      const wing1X = tipX - headlen * Math.cos(angle - headAngle);
      const wing1Y = tipY - headlen * Math.sin(angle - headAngle);
      const wing2X = tipX - headlen * Math.cos(angle + headAngle);
      const wing2Y = tipY - headlen * Math.sin(angle + headAngle);
      const notchDepth = headHeight * 0.85;
      const notchX = tipX - notchDepth * Math.cos(angle);
      const notchY = tipY - notchDepth * Math.sin(angle);

      targetCtx.beginPath();
      targetCtx.moveTo(tipX, tipY);
      targetCtx.lineTo(wing1X, wing1Y);
      targetCtx.lineTo(notchX, notchY);
      targetCtx.lineTo(wing2X, wing2Y);
      targetCtx.closePath();
      targetCtx.fill();
    } else {
      targetCtx.beginPath();
      targetCtx.moveTo(anchorX, anchorY);
      targetCtx.lineTo(elbowX, elbowY);
      targetCtx.stroke();
    }
    targetCtx.restore();
  }

  function drawObject(targetCtx, obj) {
    targetCtx.save();
    try {
      const mx = obj.moveX || 0;
      const my = obj.moveY || 0;
      const fonts = getCanvasFontFamilies();

      if (obj.type === 'image') {
        if (obj.image) {
          targetCtx.drawImage(obj.image, obj.startX + mx, obj.startY + my, obj.imgW, obj.imgH);
        }
      } else if (obj.type === 'path') {
        targetCtx.strokeStyle = obj.penColor;
        targetCtx.lineWidth = obj.penWidth;
        targetCtx.lineCap = 'round';
        targetCtx.lineJoin = 'round';
        targetCtx.setLineDash(getLineDashPattern(obj.lineStyle || 'solid', obj.penWidth, obj.customDash));
        targetCtx.beginPath();
        for (let i = 0; i < obj.points.length; i++) {
          const pt = obj.points[i];
          if (i === 0) targetCtx.moveTo(pt.x + mx, pt.y + my);
          else targetCtx.lineTo(pt.x + mx, pt.y + my);
        }
        targetCtx.stroke();
      } else {
        const sx = obj.startX + mx;
        const sy = obj.startY + my;
        const ex = obj.endX + mx;
        const ey = obj.endY + my;
        targetCtx.strokeStyle = obj.penColor;
        targetCtx.lineWidth = obj.penWidth;
        targetCtx.lineCap = 'round';
        targetCtx.lineJoin = 'round';

        const fColor = obj.fillColor !== undefined ? obj.fillColor : fillColor;
        const fOpacity = obj.fillOpacity !== undefined ? obj.fillOpacity : fillOpacity;
        targetCtx.fillStyle = hexToRgbA(fColor, fOpacity);

        targetCtx.beginPath();
        if (obj.shapeMode === 'line') {
          targetCtx.setLineDash(getLineDashPattern(obj.lineStyle || 'solid', obj.penWidth, obj.customDash));
          targetCtx.moveTo(sx, sy);
          targetCtx.lineTo(ex, ey);
          targetCtx.stroke();
        } else if (obj.shapeMode === 'arrow') {
        const dx = ex - sx;
        const dy = ey - sy;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.5) {
          const angle = Math.atan2(dy, dx);
          const w = obj.penWidth || 3;
          const headAngle = Math.PI / 6;
          const headlen = Math.min(w * 3.2 + 8, dist * 0.95);
          const headHeight = headlen * Math.cos(headAngle);
          const setback = headHeight * 0.7;

          targetCtx.fillStyle = obj.penColor;
          targetCtx.strokeStyle = obj.penColor;
          if (dist > setback) {
            targetCtx.lineCap = 'butt';
            targetCtx.lineWidth = w;
            targetCtx.setLineDash(getLineDashPattern(obj.lineStyle || 'solid', w, obj.customDash));
            targetCtx.beginPath();
            targetCtx.moveTo(sx, sy);
            targetCtx.lineTo(ex - setback * Math.cos(angle), ey - setback * Math.sin(angle));
            targetCtx.stroke();
            targetCtx.setLineDash([]);
            targetCtx.beginPath();
            targetCtx.arc(sx, sy, w / 2, 0, Math.PI * 2);
            targetCtx.fill();
          }
          targetCtx.setLineDash([]);
          const notchDepth = headHeight * 0.85;
          targetCtx.beginPath();
          targetCtx.moveTo(ex, ey);
          targetCtx.lineTo(ex - headlen * Math.cos(angle - headAngle), ey - headlen * Math.sin(angle - headAngle));
          targetCtx.lineTo(ex - notchDepth * Math.cos(angle), ey - notchDepth * Math.sin(angle));
          targetCtx.lineTo(ex - headlen * Math.cos(angle + headAngle), ey - headlen * Math.sin(angle + headAngle));
          targetCtx.closePath();
          targetCtx.fill();
        }
      } else if (obj.shapeMode === 'darrow' || obj.shapeMode === 'dim') {
        const dx = ex - sx;
        const dy = ey - sy;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.5) {
          const angle = Math.atan2(dy, dx);
          const revAngle = angle + Math.PI;
          const w = obj.penWidth || 3;
          const headAngle = Math.PI / 6;
          const headlen = Math.min(w * 3.2 + 8, dist * 0.46);
          const headHeight = headlen * Math.cos(headAngle);
          const setback = headHeight * 0.7;

          targetCtx.fillStyle = obj.penColor;
          targetCtx.strokeStyle = obj.penColor;

          if (obj.shapeMode === 'dim') {
            const extHalfLen = Math.max(10, w * 3.6 + 8);
            const perpX = -Math.sin(angle) * extHalfLen;
            const perpY = Math.cos(angle) * extHalfLen;
            targetCtx.save();
            targetCtx.setLineDash([]);
            targetCtx.lineCap = 'round';
            targetCtx.lineWidth = Math.max(1.5, w * 0.85);
            targetCtx.beginPath();
            targetCtx.moveTo(sx - perpX, sy - perpY);
            targetCtx.lineTo(sx + perpX, sy + perpY);
            targetCtx.moveTo(ex - perpX, ey - perpY);
            targetCtx.lineTo(ex + perpX, ey + perpY);
            targetCtx.stroke();
            targetCtx.restore();
          }

          if (dist > setback * 2) {
            targetCtx.lineCap = 'butt';
            targetCtx.lineWidth = w;
            targetCtx.setLineDash(getLineDashPattern(obj.lineStyle || 'solid', w, obj.customDash));
            targetCtx.beginPath();
            targetCtx.moveTo(sx + setback * Math.cos(angle), sy + setback * Math.sin(angle));
            targetCtx.lineTo(ex - setback * Math.cos(angle), ey - setback * Math.sin(angle));
            targetCtx.stroke();
            targetCtx.setLineDash([]);
          }

          targetCtx.setLineDash([]);
          const notchDepth = headHeight * 0.85;
          targetCtx.beginPath();
          targetCtx.moveTo(ex, ey);
          targetCtx.lineTo(ex - headlen * Math.cos(angle - headAngle), ey - headlen * Math.sin(angle - headAngle));
          targetCtx.lineTo(ex - notchDepth * Math.cos(angle), ey - notchDepth * Math.sin(angle));
          targetCtx.lineTo(ex - headlen * Math.cos(angle + headAngle), ey - headlen * Math.sin(angle + headAngle));
          targetCtx.closePath();
          targetCtx.fill();

          targetCtx.beginPath();
          targetCtx.moveTo(sx, sy);
          targetCtx.lineTo(sx - headlen * Math.cos(revAngle - headAngle), sy - headlen * Math.sin(revAngle - headAngle));
          targetCtx.lineTo(sx - notchDepth * Math.cos(revAngle), sy - notchDepth * Math.sin(revAngle));
          targetCtx.lineTo(sx - headlen * Math.cos(revAngle + headAngle), sy - headlen * Math.sin(revAngle + headAngle));
          targetCtx.closePath();
          targetCtx.fill();
        }
      } else if (obj.shapeMode === 'rect') {
        targetCtx.rect(sx, sy, ex - sx, ey - sy);
        if (fOpacity > 0) targetCtx.fill();
        targetCtx.setLineDash(getLineDashPattern(obj.lineStyle || 'solid', obj.penWidth, obj.customDash));
        targetCtx.stroke();
      } else if (obj.shapeMode === 'cloud') {
        const x1 = Math.min(sx, ex);
        const y1 = Math.min(sy, ey);
        const w = Math.abs(ex - sx);
        const h = Math.abs(ey - sy);
        if (w > 4 || h > 4) {
          const strokeW = obj.penWidth || 3;
          const targetArcLen = Math.max(22, Math.min(48, Math.min(Math.max(w, 24), Math.max(h, 24)) * 0.28 + strokeW * 2));
          const nx = Math.max(2, Math.round(w / targetArcLen));
          const ny = Math.max(2, Math.round(h / targetArcLen));
          const stepX = w / nx;
          const stepY = h / ny;

          const pts = [];
          for (let i = 0; i < nx; i++) pts.push({ x: x1 + i * stepX, y: y1 });
          for (let i = 0; i < ny; i++) pts.push({ x: x1 + w, y: y1 + i * stepY });
          for (let i = 0; i < nx; i++) pts.push({ x: x1 + w - i * stepX, y: y1 + h });
          for (let i = 0; i < ny; i++) pts.push({ x: x1, y: y1 + h - i * stepY });

          targetCtx.beginPath();
          pts.forEach((p, idx) => {
            const nextP = pts[(idx + 1) % pts.length];
            if (idx === 0) targetCtx.moveTo(p.x, p.y);
            const dx = nextP.x - p.x;
            const dy = nextP.y - p.y;
            const len = Math.hypot(dx, dy);
            if (len > 0.5) {
              const bulge = len * 0.55;
              targetCtx.quadraticCurveTo((p.x + nextP.x) / 2 + (dy / len) * bulge, (p.y + nextP.y) / 2 + (-dx / len) * bulge, nextP.x, nextP.y);
            } else {
              targetCtx.lineTo(nextP.x, nextP.y);
            }
          });
          targetCtx.closePath();
          if (fOpacity > 0) targetCtx.fill();
          targetCtx.setLineDash(getLineDashPattern(obj.lineStyle || 'solid', strokeW, obj.customDash));
          targetCtx.stroke();
        }
      } else if (obj.shapeMode === 'circle') {
        if (obj.isEllipse) {
          targetCtx.ellipse((sx + ex) / 2, (sy + ey) / 2, Math.max(1, Math.abs(ex - sx) / 2), Math.max(1, Math.abs(ey - sy) / 2), 0, 0, Math.PI * 2);
        } else {
          targetCtx.arc(sx, sy, Math.hypot(ex - sx, ey - sy), 0, Math.PI * 2);
        }
        if (fOpacity > 0) targetCtx.fill();
        targetCtx.setLineDash(getLineDashPattern(obj.lineStyle || 'solid', obj.penWidth, obj.customDash));
        targetCtx.stroke();
      } else if (obj.shapeMode === 'number') {
        const b = getObjectBounds(obj);
        const fontSize = Math.max(14, b.bh);
        const scaleX = b.bw / b.bh;
        targetCtx.save();
        targetCtx.translate(b.bx + b.bw / 2, b.by + b.bh / 2);
        if (Math.abs(scaleX - 1) > 0.02) targetCtx.scale(scaleX, 1);
        targetCtx.font = `bold ${Math.round(fontSize)}px ${fonts.sans}`;
        targetCtx.textAlign = 'center';
        targetCtx.textBaseline = 'middle';
        targetCtx.fillStyle = obj.penColor;
        targetCtx.fillText(obj.numberVal, 0, 0);
        targetCtx.restore();
      } else if (obj.shapeMode === 'textbox') {
        const b = getObjectBounds(obj);
        const lines = (obj.textVal || '').split('\n');
        const fontSize = Math.max(10, obj.fontSize || 24);
        const pad = getTextboxPadding(fontSize, obj.showBorder);
        const color = obj.penColor || '#f2f3f5';

        targetCtx.save();
        if (obj.showBorder) {
          const bw = obj.borderProportional !== false
            ? getTextboxEffectiveBorderWidth(fontSize, true, obj.borderWidth)
            : (obj.borderWidth || 2);
          targetCtx.strokeStyle = color;
          targetCtx.lineWidth = bw;
          targetCtx.strokeRect(b.bx, b.by, b.bw, b.bh);
        }
        targetCtx.font = `bold ${Math.round(fontSize)}px ${fonts.sans}`;
        targetCtx.textAlign = 'left';
        targetCtx.textBaseline = 'top';
        targetCtx.fillStyle = color;
        const lineHeight = fontSize * 1.3;
        lines.forEach((line, idx) => {
          targetCtx.fillText(line, b.bx + pad, b.by + pad + idx * lineHeight);
        });

        if (obj.hasLeader && obj.leaderElbow && obj.leaderTip) {
          const lw = obj.borderProportional !== false
            ? getTextboxEffectiveBorderWidth(fontSize, true, obj.borderWidth)
            : (obj.borderWidth || obj.penWidth || 2);
          const anchorX = (obj.leaderSide === 'left') ? b.bx : (b.bx + b.bw);
          const anchorY = b.by + b.bh / 2;
          drawRevitLeaderGeometry(targetCtx, anchorX, anchorY, obj.leaderElbow.x + mx, anchorY, obj.leaderTip.x + mx, obj.leaderTip.y + my, color, lw);
        }
        targetCtx.restore();
      }
    }
    } finally {
      targetCtx.setLineDash([]);
      targetCtx.restore();
    }
  }

  function syncToolbarWithSelection() {
    if (selectedObjs.length === 0) {
      updateStatusHint();
      return;
    }
    const primary = selectedObjs[selectedObjs.length - 1];
    if (primary.penColor) {
      if (primary.shapeMode === 'textbox') {
        canvasTextColor = primary.penColor;
        if (canvasTextColorPicker) canvasTextColorPicker.value = normalizeHex(primary.penColor);
        if (primary.fontSize) tbFontSize = primary.fontSize;
        tbShowBorder = !!primary.showBorder;
        tbBorderProportional = (primary.borderProportional !== false);
        if (primary.borderWidth) tbBorderManualWidth = primary.borderWidth;
        tbUseLeader = !!primary.hasLeader;
        syncTextboxPopoverControls();
      } else {
        penColor = primary.penColor;
        if (penColorPicker) penColorPicker.value = normalizeHex(primary.penColor);
      }
    }
    if (primary.penWidth !== undefined) {
      penWidth = primary.penWidth;
      if (penWidthSlider) penWidthSlider.value = penWidth;
      const pwVal = document.getElementById('penWidthVal');
      if (pwVal) pwVal.textContent = `${penWidth}px`;
    }
    if (primary.fillColor !== undefined) {
      fillColor = primary.fillColor;
      if (fillColorPicker) fillColorPicker.value = normalizeHex(primary.fillColor);
    }
    if (primary.fillOpacity !== undefined) {
      fillOpacity = primary.fillOpacity;
      const opVal = Math.round(fillOpacity * 100);
      if (fillOpacitySlider) fillOpacitySlider.value = opVal;
      const foVal = document.getElementById('fillOpacityVal');
      if (foVal) foVal.textContent = `${opVal}%`;
    }
    if (primary.type === 'shape' && primary.shapeMode === 'number' && primary.numberVal) {
      const nSel = document.getElementById('numberSelect');
      const mSel = document.getElementById('memoBadgeSelect');
      if (nSel) nSel.value = primary.numberVal;
      if (mSel) mSel.value = primary.numberVal;
    }
    if (isLineStyleSupportedObject(primary)) {
      currentLineStyle = normalizeLineStyle(primary.lineStyle);
      if (currentLineStyle === 'custom') {
        const loadedDash = normalizeCustomDash(primary.customDash);
        if (loadedDash) currentCustomDash = loadedDash;
      }
      updateDrawToolGroupButtons();
    }
    updateAllColorSwatchButtons();
    updateStatusHint();
    if (global.QSMobileShell?.syncState) global.QSMobileShell.syncState();
  }

  function commitSelection() {
    if (selectedObjs.length > 0) {
      selectedObjs.forEach((o) => normalizeObjectCoords(o));
      selectedObjs = [];
      propertyHistorySaved = false;
      updateSelectionDimensionUI();
      updateStatusHint();
      requestRender();
    }
  }

  function updateStatusHint() {
    if (!statusHint) return;
    if (leaderPlacementState) {
      statusHint.textContent = leaderPlacementState.step === 1 ? t('statusLeaderStep1') : t('statusLeaderStep2');
      return;
    }
    if (drawMode === 'select') {
      if (selectedObjs.length === 1) {
        ensureObjectLayerMeta(selectedObjs[0]);
        statusHint.textContent = `${t('statusSelectedSingle')} [${selectedObjs[0].customName}]`;
      } else if (selectedObjs.length > 1) {
        statusHint.textContent = `${selectedObjs.length}${t('statusSelectedMulti')}`;
      } else {
        statusHint.textContent = t('statusSelectIdle');
      }
    } else if (drawMode === 'eraser') {
      statusHint.textContent = t('statusEraserMode');
    } else if (drawMode === 'textbox') {
      statusHint.textContent = t('statusTextboxMode');
    } else if (drawMode === 'free' || LINE_STYLE_SHAPE_MODES.has(drawMode)) {
      const lineStyleKey = currentLineStyle === 'dashed'
        ? 'lineStyleDashed'
        : (currentLineStyle === 'dashdot'
          ? 'lineStyleDashdot'
          : (currentLineStyle === 'custom' ? 'lineStyleCustom' : 'lineStyleSolid'));
      const modeNameMap = {
        free: t('modeFree'),
        rect: t('modeRect'),
        circle: t('modeCircle'),
        cloud: t('modeCloud'),
        arrow: t('modeArrow'),
        darrow: t('modeDarrow'),
        dim: t('modeDim')
      };
      statusHint.textContent = `${t('statusDrawMode')} · ${modeNameMap[drawMode] || t('modeFree')}(${t(lineStyleKey)})`;
    } else {
      statusHint.textContent = t('statusDrawMode');
    }
  }

  function drawCanvasGrid(targetCtx, isDark) {
    let minorStep = Math.max(1, gridSize || getDefaultHundredthSize(worldWidth, worldHeight));
    while (minorStep * scale < 6) minorStep *= 5;

    targetCtx.save();
    targetCtx.lineWidth = 1 / scale;

    let idxX = 1;
    for (let x = minorStep; x < worldWidth; x += minorStep, idxX++) {
      const isMajor = (idxX % 5 === 0);
      targetCtx.strokeStyle = isMajor
        ? (isDark ? 'rgba(255,255,255,0.12)' : 'rgba(18,19,22,0.16)')
        : (isDark ? 'rgba(255,255,255,0.05)' : 'rgba(18,19,22,0.06)');
      targetCtx.beginPath();
      targetCtx.moveTo(x, 0);
      targetCtx.lineTo(x, worldHeight);
      targetCtx.stroke();
    }

    let idxY = 1;
    for (let y = minorStep; y < worldHeight; y += minorStep, idxY++) {
      const isMajor = (idxY % 5 === 0);
      targetCtx.strokeStyle = isMajor
        ? (isDark ? 'rgba(255,255,255,0.12)' : 'rgba(18,19,22,0.16)')
        : (isDark ? 'rgba(255,255,255,0.05)' : 'rgba(18,19,22,0.06)');
      targetCtx.beginPath();
      targetCtx.moveTo(0, y);
      targetCtx.lineTo(worldWidth, y);
      targetCtx.stroke();
    }
    targetCtx.restore();
  }

  function renderLoop(excludeGridAndPreview = false) {
    renderRequested = false;
    if (!canvas || !container) return;
    if (container.clientWidth > 0 && container.clientHeight > 0 &&
        (canvas.width !== container.clientWidth || canvas.height !== container.clientHeight)) {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    }
    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.translate(panX, panY);
    ctx.scale(scale, scale);

    const isDark = isDarkMode();
    ctx.fillStyle = getCanvasWorldFillColor();
    ctx.fillRect(0, 0, worldWidth, worldHeight);

    if (!excludeGridAndPreview && document.getElementById('chkShowGrid')?.checked) {
      drawCanvasGrid(ctx, isDark);
    }

    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(18,19,22,0.18)';
    ctx.lineWidth = 1 / scale;
    ctx.strokeRect(0, 0, worldWidth, worldHeight);

    for (const obj of objects) {
      if (activeTextboxState && activeTextboxState.editingObj === obj) continue;
      drawObject(ctx, obj);
    }

    if (isDrawing) {
      if (drawMode === 'free' && !isShiftPressed) {
        ctx.save();
        try {
          ctx.strokeStyle = penColor;
          ctx.lineWidth = penWidth;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.setLineDash(getLineDashPattern(currentLineStyle, penWidth, currentCustomDash));
          ctx.beginPath();
          for (let i = 0; i < currentPath.length; i++) {
            if (i === 0) ctx.moveTo(currentPath[i].x, currentPath[i].y);
            else ctx.lineTo(currentPath[i].x, currentPath[i].y);
          }
          ctx.stroke();
        } finally {
          ctx.setLineDash([]);
          ctx.restore();
        }
      } else if (drawMode === 'textbox') {
        ctx.save();
        ctx.strokeStyle = canvasTextColor;
        ctx.lineWidth = 1.5 / scale;
        ctx.setLineDash([5 / scale, 5 / scale]);
        ctx.strokeRect(
          Math.min(startWorldX, currentWorldX),
          Math.min(startWorldY, currentWorldY),
          Math.abs(currentWorldX - startWorldX),
          Math.abs(currentWorldY - startWorldY)
        );
        ctx.restore();
      } else if (drawMode !== 'select' && drawMode !== 'eraser') {
        const cMode = (drawMode === 'free' && isShiftPressed) ? 'line' : drawMode;
        const numVal = document.getElementById('numberSelect')?.value || '①';
        const drawCol = (cMode === 'number') ? (numberColors[numVal] || penColor) : penColor;
        drawObject(ctx, {
          type: 'shape',
          shapeMode: cMode,
          ...(LINE_STYLE_SHAPE_MODES.has(cMode) ? {
            lineStyle: currentLineStyle,
            ...(currentLineStyle === 'custom' ? { customDash: [...currentCustomDash] } : {})
          } : {}),
          startX: startWorldX,
          startY: startWorldY,
          endX: currentWorldX,
          endY: currentWorldY,
          penColor: drawCol,
          penWidth,
          fillColor,
          fillOpacity,
          numberVal: numVal
        });
      }
    }

    if (!excludeGridAndPreview && selectedObjs.length > 0 && !isDrawing) {
      ctx.save();
      if (selectedObjs.length > 1) {
        ctx.strokeStyle = 'rgba(246, 196, 83, 0.55)';
        ctx.lineWidth = 1 / scale;
        selectedObjs.forEach((o) => {
          const ob = getObjectBounds(o);
          ctx.strokeRect(ob.bx, ob.by, ob.bw, ob.bh);
        });
      }
      const gb = getGroupBounds(selectedObjs);
      ctx.strokeStyle = '#f06e35';
      ctx.lineWidth = 1.5 / scale;
      ctx.setLineDash([6 / scale, 6 / scale]);
      ctx.strokeRect(gb.bx, gb.by, gb.bw, gb.bh);
      ctx.setLineDash([]);

      const hSize = 10 / scale;
      const handles = getGroupResizeHandles(gb);
      for (const dir of ['nw', 'ne', 'sw', 'se']) {
        const h = handles[dir];
        ctx.fillStyle = '#f2f3f5';
        ctx.fillRect(h.x - hSize / 2, h.y - hSize / 2, hSize, hSize);
        ctx.strokeStyle = '#f06e35';
        ctx.lineWidth = 1.5 / scale;
        ctx.strokeRect(h.x - hSize / 2, h.y - hSize / 2, hSize, hSize);
      }

      selectedObjs.forEach((obj) => {
        if (obj.type === 'shape' && obj.shapeMode === 'textbox' && obj.hasLeader && obj.leaderElbow && obj.leaderTip) {
          const mx = obj.moveX || 0;
          const my = obj.moveY || 0;
          const b = getObjectBounds(obj);
          const anchorX = (obj.leaderSide === 'left') ? b.bx : (b.bx + b.bw);
          const anchorY = b.by + b.bh / 2;
          const elbowX = obj.leaderElbow.x + mx;
          const tipX = obj.leaderTip.x + mx;
          const tipY = obj.leaderTip.y + my;

          ctx.save();
          ctx.strokeStyle = 'rgba(240, 110, 53, 0.5)';
          ctx.lineWidth = 1.2 / scale;
          ctx.setLineDash([3 / scale, 3 / scale]);
          ctx.beginPath();
          ctx.moveTo(anchorX, anchorY);
          ctx.lineTo(elbowX, anchorY);
          ctx.lineTo(tipX, tipY);
          ctx.stroke();
          ctx.restore();

          const dRadius = 6.5 / scale;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(elbowX, anchorY - dRadius);
          ctx.lineTo(elbowX + dRadius, anchorY);
          ctx.lineTo(elbowX, anchorY + dRadius);
          ctx.lineTo(elbowX - dRadius, anchorY);
          ctx.closePath();
          ctx.fillStyle = '#f6c453';
          ctx.fill();
          ctx.strokeStyle = '#121316';
          ctx.lineWidth = 1.5 / scale;
          ctx.stroke();
          ctx.restore();

          const cRadius = 6 / scale;
          ctx.save();
          ctx.beginPath();
          ctx.arc(tipX, tipY, cRadius, 0, Math.PI * 2);
          ctx.fillStyle = '#f06e35';
          ctx.fill();
          ctx.strokeStyle = '#f2f3f5';
          ctx.lineWidth = 1.5 / scale;
          ctx.stroke();
          ctx.restore();
        }
      });
      ctx.restore();
    }

    if (!excludeGridAndPreview && leaderPlacementState && leaderPlacementState.targetObj) {
      const st = leaderPlacementState;
      const obj = st.targetObj;
      const fontSize = Math.max(10, obj.fontSize || 24);
      const lw = obj.borderProportional !== false
        ? getTextboxEffectiveBorderWidth(fontSize, true, obj.borderWidth)
        : (obj.borderWidth || obj.penWidth || 2);
      const color = obj.penColor || canvasTextColor || '#f2f3f5';
      drawRevitLeaderGeometry(ctx, st.anchorX, st.anchorY, st.elbowX, st.elbowY, st.tipX, st.tipY, color, lw, true, st.step);
    }

    if (!excludeGridAndPreview && isMarqueeSelecting) {
      const mx = Math.min(marqueeStart.x, marqueeCurrent.x);
      const my = Math.min(marqueeStart.y, marqueeCurrent.y);
      const mw = Math.abs(marqueeCurrent.x - marqueeStart.x);
      const mh = Math.abs(marqueeCurrent.y - marqueeStart.y);
      ctx.save();
      ctx.fillStyle = 'rgba(240, 110, 53, 0.14)';
      ctx.strokeStyle = '#f06e35';
      ctx.lineWidth = 1.2 / scale;
      ctx.setLineDash([4 / scale, 4 / scale]);
      ctx.fillRect(mx, my, mw, mh);
      ctx.strokeRect(mx, my, mw, mh);
      ctx.restore();
    }

    ctx.restore();
  }

  function prepareGroupResizeState(handleDir) {
    const snap = captureCurrentSelectionSnapshot();
    const gb = snap.origGroupBounds;
    return {
      handleDir,
      origGroupBounds: gb,
      anchorX: (handleDir === 'nw' || handleDir === 'sw') ? gb.bx + gb.bw : gb.bx,
      anchorY: (handleDir === 'nw' || handleDir === 'ne') ? gb.by + gb.bh : gb.by,
      aspect: gb.bw / Math.max(1, gb.bh),
      items: snap.items
    };
  }

  function applyMouseResizeToSelection(wX, wY, isCtrlPressed) {
    if (selectedObjs.length === 0 || !initialGroupResizeState) return;
    const st = initialGroupResizeState;
    const dir = st.handleDir;
    const targetX = snapVal(wX);
    const targetY = snapVal(wY);

    const rawW = (dir === 'ne' || dir === 'se') ? (targetX - st.anchorX) : (st.anchorX - targetX);
    const rawH = (dir === 'sw' || dir === 'se') ? (targetY - st.anchorY) : (st.anchorY - targetY);
    let newW = Math.max(8, Math.abs(rawW));
    let newH = Math.max(8, Math.abs(rawH));

    if (isCtrlPressed) {
      if (newW / st.aspect > newH) newH = newW / st.aspect;
      else newW = newH * st.aspect;
    }

    const signX = rawW >= 0 ? 1 : -1;
    const signY = rawH >= 0 ? 1 : -1;
    const newBx = (dir === 'ne' || dir === 'se')
      ? (signX >= 0 ? st.anchorX : st.anchorX - newW)
      : (signX >= 0 ? st.anchorX - newW : st.anchorX);
    const newBy = (dir === 'sw' || dir === 'se')
      ? (signY >= 0 ? st.anchorY : st.anchorY - newH)
      : (signY >= 0 ? st.anchorY - newH : st.anchorY);

    scaleObjectListToNewBounds(st.items, st.origGroupBounds, newBx, newBy, newW, newH, isCtrlPressed);
    updateSelectionDimensionUI();
    markDirty();
  }

  // --- 16. 단축키 & PointerEvent 단일 입력 파이프라인 ---
  window.addEventListener('keydown', (e) => {
    const activeEl = document.activeElement;
    const isInputFocused = Boolean(
      activeEl && (
        activeEl === memoTextEl ||
        activeEl === canvasTextEditor ||
        activeEl.tagName === 'INPUT' ||
        activeEl.tagName === 'SELECT' ||
        activeEl.tagName === 'TEXTAREA'
      )
    );

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      handleQuickSaveShortcut();
      return;
    }

    if (isCalcOpen && isCalcFocused && !isInputFocused) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed) {
          e.preventDefault();
          copyCalcValueToClipboard();
          return;
        }
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
        if (navigator.clipboard && navigator.clipboard.readText) {
          e.preventDefault();
          navigator.clipboard.readText().then((txt) => applyPastedTextToCalc(txt)).catch(() => {});
          return;
        }
      }
      if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        if (/^[0-9]$/.test(e.key)) { e.preventDefault(); calcInputDigit(e.key); return; }
        if (e.key === '.') { e.preventDefault(); calcInputDecimal(); return; }
        if (['+', '-', '*', '/'].includes(e.key)) { e.preventDefault(); calcInputOp(e.key); return; }
        if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); calcExecuteEquals(); return; }
        if (e.key === 'Backspace') { e.preventDefault(); calcInputAction('BS'); return; }
        if (e.key === 'Delete') { e.preventDefault(); calcInputAction('CE'); return; }
        if (e.key === 'Escape') { e.preventDefault(); closeCalcWindow(); return; }
      }
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c' && !isInputFocused) {
      if (selectedObjs.length > 0) {
        e.preventDefault();
        copySelectedObjectsToClipboard();
        return;
      }
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v' && !isInputFocused) {
      if (internalObjectClipboard && internalObjectClipboard.length > 0) {
        e.preventDefault();
        pasteObjectsFromInternalClipboard();
        return;
      }
    }

    if (e.key === 'F2' && !isInputFocused) {
      e.preventDefault();
      if (selectedObjs.length > 0) renameSelectedLayer();
      else if (currentFileHandle && currentFileName) renameProjectFile(currentFileHandle, currentFileName);
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      if (!isInputFocused) { e.preventDefault(); undo(); }
      return;
    }
    if (e.code === 'Space' && !isInputFocused) {
      isSpacePressed = true;
      canvas.style.cursor = 'grab';
    }
    if (e.key === 'Shift') {
      isShiftPressed = true;
      if (isDrawing) requestRender();
    }
    if (e.key === 'Escape') {
      closeColorPopover();
      closeTextboxConfigPopover();
      closeDrawToolDropdowns();
      closeAllExtraDropdowns();
      if (leaderPlacementState) {
        cancelLeaderPlacement();
        return;
      }
      if (document.getElementById('layerManagerModal')?.classList.contains('open')) closeLayerManagerModal();
      else if (document.getElementById('saveModal')?.classList.contains('open')) closeSaveModal();
      else if (document.getElementById('quickSaveModal')?.classList.contains('open')) closeQuickSaveModal();
      else if (document.getElementById('helpModal')?.classList.contains('open')) closeHelpModal();
      else if (!isInputFocused) commitSelection();
    }
    if ((e.key === 'Delete' || e.key === 'Backspace') && selectedObjs.length > 0 && !isInputFocused) {
      e.preventDefault();
      deleteSelectedLayer();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') { isSpacePressed = false; updateCursor(); }
    if (e.key === 'Shift') { isShiftPressed = false; requestRender(); }
  });

  function updateCursor(wX, wY) {
    if (!canvas) return;
    if (isSpacePressed) { canvas.style.cursor = 'grab'; return; }
    if (leaderPlacementState) { canvas.style.cursor = 'crosshair'; return; }
    if (drawMode === 'eraser') { canvas.style.cursor = 'cell'; return; }
    if (drawMode === 'textbox') { canvas.style.cursor = 'text'; return; }
    if (drawMode === 'select') {
      if (selectedObjs.length > 0 && wX !== undefined && wY !== undefined) {
        const lHandle = hitTestSelectedLeaderHandle(wX, wY);
        if (lHandle) {
          canvas.style.cursor = (lHandle.handleType === 'elbow') ? 'ew-resize' : 'crosshair';
          return;
        }
        const hDir = hitTestSelectionResizeHandle(wX, wY);
        if (hDir === 'nw' || hDir === 'se') { canvas.style.cursor = 'nwse-resize'; return; }
        if (hDir === 'ne' || hDir === 'sw') { canvas.style.cursor = 'nesw-resize'; return; }
        const gb = getGroupBounds(selectedObjs);
        if (wX >= gb.bx && wX <= gb.bx + gb.bw && wY >= gb.by && wY <= gb.by + gb.bh) {
          canvas.style.cursor = 'move';
          return;
        }
      }
      let isHoveringObj = false;
      if (wX !== undefined && wY !== undefined) {
        for (let i = objects.length - 1; i >= 0; i--) {
          if (isObjectSelectableByFilter(objects[i]) && hitTest(objects[i], wX, wY)) {
            isHoveringObj = true;
            break;
          }
        }
      }
      canvas.style.cursor = isHoveringObj ? 'pointer' : 'default';
      return;
    }
    canvas.style.cursor = 'crosshair';
  }

  function getCanvasWorldPos(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - panX) / scale,
      y: (clientY - rect.top - panY) / scale
    };
  }

  function cancelInProgressPrimaryAction() {
    isDrawing = false;
    isErasing = false;
    eraserHistorySaved = false;
    isPanning = false;
    isDraggingSelection = false;
    isResizingSelection = false;
    isDraggingLeaderHandle = false;
    activeLeaderHandleInfo = null;
    isMarqueeSelecting = false;
    currentPath = [];
  }

  const activePointers = new Map();
  let lastPinchDist = 0;
  let lastPinchCenter = { x: 0, y: 0 };
  let isMultiTouching = false;
  let lastTapInfo = { time: 0, x: 0, y: 0 };

  if (canvas) {
    canvas.style.touchAction = 'none';
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    canvas.addEventListener('dblclick', (e) => {
      const rawW = getCanvasWorldPos(e.clientX, e.clientY);
      for (let i = objects.length - 1; i >= 0; i--) {
        const obj = objects[i];
        if (obj.type === 'shape' && obj.shapeMode === 'textbox' && hitTest(obj, rawW.x, rawW.y)) {
          normalizeObjectCoords(obj);
          selectedObjs = [];
          const b = getObjectBounds(obj);
          openCanvasTextEditor(b.bx, b.by, b.bw + 24, b.bh + 12, obj);
          requestRender();
          return;
        }
      }
    });

    canvas.addEventListener('pointerdown', (e) => {
      closeLayerDropdown();
      closeDrawToolDropdowns();
      closeAllExtraDropdowns();
      closeColorPopover();
      closeTextboxConfigPopover();
      if (activeTextboxState) commitCanvasTextEditor();

      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      activePointers.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY, pointerType: e.pointerType });

      if (activePointers.size >= 2) {
        isMultiTouching = true;
        cancelInProgressPrimaryAction();
        const pts = Array.from(activePointers.values());
        lastPinchDist = Math.hypot(pts[1].clientX - pts[0].clientX, pts[1].clientY - pts[0].clientY);
        lastPinchCenter = {
          x: (pts[0].clientX + pts[1].clientX) / 2,
          y: (pts[0].clientY + pts[1].clientY) / 2
        };
        requestRender();
        return;
      }

      if (isMultiTouching) return;

      if (e.pointerType === 'mouse' && (e.button === 1 || e.button === 2 || (e.button === 0 && isSpacePressed))) {
        e.preventDefault();
        isPanning = true;
        startPanX = e.clientX - panX;
        startPanY = e.clientY - panY;
        canvas.style.cursor = 'grabbing';
        return;
      }

      if (e.pointerType !== 'mouse' || e.button === 0) {
        const rawW = getCanvasWorldPos(e.clientX, e.clientY);

        if (leaderPlacementState && leaderPlacementState.targetObj) {
          const st = leaderPlacementState;
          const obj = st.targetObj;
          const b = getTextboxRawBoxBounds(obj);
          const midY = b.by + b.bh / 2;
          const centerX = b.bx + b.bw / 2;
          const clickX = snapVal(rawW.x);
          const clickY = snapVal(rawW.y);

          if (st.step === 1) {
            if (clickX < centerX) {
              st.side = 'left';
              st.anchorX = b.bx;
              st.anchorY = midY;
              st.elbowX = Math.min(b.bx - 8, clickX);
              st.elbowY = midY;
            } else {
              st.side = 'right';
              st.anchorX = b.bx + b.bw;
              st.anchorY = midY;
              st.elbowX = Math.max(b.bx + b.bw + 8, clickX);
              st.elbowY = midY;
            }
            st.tipX = st.elbowX;
            st.tipY = st.elbowY;
            st.step = 2;
            updateStatusHint();
            requestRender();
            return;
          }
          if (st.step === 2) {
            obj.hasLeader = true;
            obj.leaderSide = st.side;
            obj.leaderElbow = { x: st.elbowX, y: st.elbowY };
            obj.leaderTip = { x: clickX, y: clickY };
            leaderPlacementState = null;
            markDirty();
            updateStatusHint();
            updateCursor(rawW.x, rawW.y);
            requestRender();
            return;
          }
        }

        if (drawMode === 'eraser') {
          commitSelection();
          isErasing = true;
          eraserHistorySaved = false;
          eraseObjectsAtPoint(rawW.x, rawW.y);
          return;
        }

        if (drawMode === 'select') {
          if (selectedObjs.length > 0) {
            const lHandle = hitTestSelectedLeaderHandle(rawW.x, rawW.y);
            if (lHandle) {
              selectedObjs.forEach((o) => normalizeObjectCoords(o));
              saveHistory();
              isDraggingLeaderHandle = true;
              activeLeaderHandleInfo = lHandle;
              canvas.style.cursor = (lHandle.handleType === 'elbow') ? 'ew-resize' : 'crosshair';
              return;
            }
            const hDir = hitTestSelectionResizeHandle(rawW.x, rawW.y);
            if (hDir) {
              saveHistory();
              isResizingSelection = true;
              resizeHandleDir = hDir;
              initialGroupResizeState = prepareGroupResizeState(hDir);
              return;
            }
          }

          let hitObj = null;
          for (let i = objects.length - 1; i >= 0; i--) {
            if (isObjectSelectableByFilter(objects[i]) && hitTest(objects[i], rawW.x, rawW.y)) {
              hitObj = objects[i];
              break;
            }
          }

          if (e.shiftKey) {
            if (hitObj) {
              selectedObjs.forEach((o) => normalizeObjectCoords(o));
              if (selectedObjs.includes(hitObj)) selectedObjs = selectedObjs.filter((o) => o !== hitObj);
              else selectedObjs.push(hitObj);
              propertyHistorySaved = false;
              syncToolbarWithSelection();
              updateSelectionDimensionUI();
              requestRender();
              return;
            }
          }

          if (selectedObjs.length > 0) {
            const gb = getGroupBounds(selectedObjs);
            const insideGroup = (rawW.x >= gb.bx && rawW.x <= gb.bx + gb.bw && rawW.y >= gb.by && rawW.y <= gb.by + gb.bh);
            if ((hitObj && selectedObjs.includes(hitObj)) || (selectedObjs.length > 1 && insideGroup)) {
              selectedObjs.forEach((o) => normalizeObjectCoords(o));
              saveHistory();
              isDraggingSelection = true;
              dragStartX = snapVal(rawW.x);
              dragStartY = snapVal(rawW.y);
              canvas.style.cursor = 'move';
              return;
            }
          }

          if (hitObj) {
            selectedObjs.forEach((o) => normalizeObjectCoords(o));
            selectedObjs = [hitObj];
            propertyHistorySaved = false;
            syncToolbarWithSelection();
            updateSelectionDimensionUI();
            saveHistory();
            isDraggingSelection = true;
            dragStartX = snapVal(rawW.x);
            dragStartY = snapVal(rawW.y);
            canvas.style.cursor = 'move';
            requestRender();
            return;
          }

          if (!e.shiftKey) commitSelection();
          isMarqueeSelecting = true;
          marqueeStart = { x: rawW.x, y: rawW.y };
          marqueeCurrent = { x: rawW.x, y: rawW.y };
          requestRender();
        } else {
          commitSelection();
          isDrawing = true;
          isShiftPressed = e.shiftKey;
          startWorldX = snapVal(rawW.x);
          startWorldY = snapVal(rawW.y);
          currentWorldX = startWorldX;
          currentWorldY = startWorldY;
          if (drawMode === 'free') currentPath = [{ x: rawW.x, y: rawW.y }];
        }
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY, pointerType: e.pointerType });
      }

      if (isMultiTouching && activePointers.size >= 2) {
        const pts = Array.from(activePointers.values());
        const currentDist = Math.hypot(pts[1].clientX - pts[0].clientX, pts[1].clientY - pts[0].clientY);
        const currentCenter = {
          x: (pts[0].clientX + pts[1].clientX) / 2,
          y: (pts[0].clientY + pts[1].clientY) / 2
        };
        if (lastPinchDist > 0) {
          const factor = currentDist / lastPinchDist;
          const newScale = Math.min(Math.max(scale * factor, 0.1), 6.0);
          const rect = canvas.getBoundingClientRect();
          const sx = currentCenter.x - rect.left;
          const sy = currentCenter.y - rect.top;

          panX = sx - (sx - panX) * (newScale / scale);
          panY = sy - (sy - panY) * (newScale / scale);
          scale = newScale;
          panX += (currentCenter.x - lastPinchCenter.x);
          panY += (currentCenter.y - lastPinchCenter.y);
          requestRender();
        }
        lastPinchDist = currentDist;
        lastPinchCenter = currentCenter;
        return;
      }

      if (isMultiTouching) return;

      const rawW = getCanvasWorldPos(e.clientX, e.clientY);
      isShiftPressed = e.shiftKey;
      if (!isDrawing && !isErasing && !isPanning && !isDraggingSelection && !isResizingSelection && !isDraggingLeaderHandle && !isMarqueeSelecting) {
        updateCursor(rawW.x, rawW.y);
      }
      if (isPanning) {
        panX = e.clientX - startPanX;
        panY = e.clientY - startPanY;
        requestRender();
        return;
      }
      if (leaderPlacementState && leaderPlacementState.targetObj) {
        const st = leaderPlacementState;
        const b = getTextboxRawBoxBounds(st.targetObj);
        const midY = b.by + b.bh / 2;
        const centerX = b.bx + b.bw / 2;
        const curX = snapVal(rawW.x);
        const curY = snapVal(rawW.y);
        if (st.step === 1) {
          if (curX < centerX) {
            st.side = 'left'; st.anchorX = b.bx; st.anchorY = midY;
            st.elbowX = Math.min(b.bx - 8, curX); st.elbowY = midY;
          } else {
            st.side = 'right'; st.anchorX = b.bx + b.bw; st.anchorY = midY;
            st.elbowX = Math.max(b.bx + b.bw + 8, curX); st.elbowY = midY;
          }
        } else if (st.step === 2) {
          st.anchorX = (st.side === 'left') ? b.bx : (b.bx + b.bw);
          st.anchorY = midY;
          st.elbowY = midY;
          st.tipX = curX;
          st.tipY = curY;
        }
        requestRender();
        return;
      }
      if (isErasing) {
        eraseObjectsAtPoint(rawW.x, rawW.y);
        return;
      }
      if (isDraggingLeaderHandle && activeLeaderHandleInfo) {
        const { obj, handleType } = activeLeaderHandleInfo;
        const b = getTextboxRawBoxBounds(obj);
        const midY = b.by + b.bh / 2;
        const centerX = b.bx + b.bw / 2;
        const curX = snapVal(rawW.x);
        const curY = snapVal(rawW.y);
        if (handleType === 'elbow') {
          if (curX < centerX) {
            obj.leaderSide = 'left';
            obj.leaderElbow = { x: Math.min(b.bx - 8, curX), y: midY };
          } else {
            obj.leaderSide = 'right';
            obj.leaderElbow = { x: Math.max(b.bx + b.bw + 8, curX), y: midY };
          }
        } else if (handleType === 'tip') {
          obj.leaderTip = { x: curX, y: curY };
          if (obj.leaderElbow) obj.leaderElbow.y = midY;
        }
        markDirty();
        requestRender();
        return;
      }
      if (isResizingSelection && selectedObjs.length > 0) {
        applyMouseResizeToSelection(rawW.x, rawW.y, e.ctrlKey || e.metaKey);
        requestRender();
        return;
      }
      if (isDraggingSelection && selectedObjs.length > 0) {
        const dx = snapVal(rawW.x) - dragStartX;
        const dy = snapVal(rawW.y) - dragStartY;
        selectedObjs.forEach((o) => { o.moveX = dx; o.moveY = dy; });
        markDirty();
        requestRender();
        return;
      }
      if (isMarqueeSelecting) {
        marqueeCurrent = { x: rawW.x, y: rawW.y };
        requestRender();
        return;
      }
      if (!isDrawing) return;
      if (drawMode === 'free') {
        if (isShiftPressed) {
          currentWorldX = snapVal(rawW.x);
          currentWorldY = snapVal(rawW.y);
        } else {
          currentWorldX = rawW.x;
          currentWorldY = rawW.y;
          currentPath.push({ x: rawW.x, y: rawW.y });
        }
      } else {
        currentWorldX = snapVal(rawW.x);
        currentWorldY = snapVal(rawW.y);
      }
      requestRender();
    });

    const handlePointerEnd = (e) => {
      activePointers.delete(e.pointerId);
      try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}

      if (isMultiTouching) {
        if (activePointers.size < 2) lastPinchDist = 0;
        if (activePointers.size === 0) isMultiTouching = false;
        return;
      }

      // 터치/펜 더블탭 텍스트상자 편집 지원
      if (e.type === 'pointerup' && e.pointerType !== 'mouse' && drawMode === 'select') {
        const now = Date.now();
        if (now - lastTapInfo.time < 320 && Math.hypot(e.clientX - lastTapInfo.x, e.clientY - lastTapInfo.y) < 24) {
          const rawW = getCanvasWorldPos(e.clientX, e.clientY);
          for (let i = objects.length - 1; i >= 0; i--) {
            const obj = objects[i];
            if (obj.type === 'shape' && obj.shapeMode === 'textbox' && hitTest(obj, rawW.x, rawW.y)) {
              cancelInProgressPrimaryAction();
              normalizeObjectCoords(obj);
              selectedObjs = [];
              const b = getObjectBounds(obj);
              openCanvasTextEditor(b.bx, b.by, b.bw + 24, b.bh + 12, obj);
              requestRender();
              lastTapInfo = { time: 0, x: 0, y: 0 };
              return;
            }
          }
        }
        lastTapInfo = { time: now, x: e.clientX, y: e.clientY };
      }

      if (isPanning) { isPanning = false; updateCursor(); }
      if (isErasing) {
        isErasing = false;
        eraserHistorySaved = false;
        updateCursor();
        return;
      }
      if (isDraggingLeaderHandle) {
        isDraggingLeaderHandle = false;
        activeLeaderHandleInfo = null;
        requestRender();
        updateCursor();
        return;
      }
      if (isResizingSelection) {
        isResizingSelection = false;
        resizeHandleDir = null;
        initialGroupResizeState = null;
        updateSelectionDimensionUI();
        requestRender();
        updateCursor();
        return;
      }
      if (isDraggingSelection) {
        isDraggingSelection = false;
        selectedObjs.forEach((o) => normalizeObjectCoords(o));
        updateSelectionDimensionUI();
        requestRender();
        updateCursor();
        return;
      }
      if (isMarqueeSelecting) {
        isMarqueeSelecting = false;
        const mx = Math.min(marqueeStart.x, marqueeCurrent.x);
        const my = Math.min(marqueeStart.y, marqueeCurrent.y);
        const mw = Math.abs(marqueeCurrent.x - marqueeStart.x);
        const mh = Math.abs(marqueeCurrent.y - marqueeStart.y);
        if (mw > 4 || mh > 4) {
          const mBox = { bx: mx, by: my, bw: mw, bh: mh };
          const newlySelected = objects.filter((o) => isObjectSelectableByFilter(o) && boxesIntersect(mBox, getObjectBounds(o)));
          if (e.shiftKey) {
            newlySelected.forEach((o) => { if (!selectedObjs.includes(o)) selectedObjs.push(o); });
          } else {
            selectedObjs = newlySelected;
          }
          propertyHistorySaved = false;
          syncToolbarWithSelection();
          updateSelectionDimensionUI();
        }
        updateStatusHint();
        requestRender();
        return;
      }
      if (isDrawing) {
        isDrawing = false;
        if (drawMode === 'textbox') {
          const bx = Math.min(startWorldX, currentWorldX);
          const by = Math.min(startWorldY, currentWorldY);
          const bw = Math.max(160, Math.abs(currentWorldX - startWorldX));
          const bh = Math.max(44, Math.abs(currentWorldY - startWorldY));
          openCanvasTextEditor(bx, by, bw, bh, null);
          requestRender();
          return;
        }
        saveHistory();
        if (drawMode === 'free' && !isShiftPressed) {
          objects.push(ensureObjectLayerMeta({
            type: 'path',
            points: currentPath,
            penColor,
            penWidth,
            lineStyle: currentLineStyle,
            ...(currentLineStyle === 'custom' ? { customDash: [...currentCustomDash] } : {}),
            moveX: 0,
            moveY: 0
          }));
          currentPath = [];
        } else {
          const cMode = (drawMode === 'free' && isShiftPressed) ? 'line' : drawMode;
          const numVal = document.getElementById('numberSelect')?.value || '①';
          const drawCol = (cMode === 'number') ? (numberColors[numVal] || penColor) : penColor;
          let ex = currentWorldX;
          let ey = currentWorldY;
          if (cMode === 'number' && Math.hypot(ex - startWorldX, ey - startWorldY) < 8) {
            ex = startWorldX + 36;
            ey = startWorldY + 36;
          }
          objects.push(ensureObjectLayerMeta({
            type: 'shape',
            shapeMode: cMode,
            ...(LINE_STYLE_SHAPE_MODES.has(cMode) ? {
              lineStyle: currentLineStyle,
              ...(currentLineStyle === 'custom' ? { customDash: [...currentCustomDash] } : {})
            } : {}),
            startX: startWorldX,
            startY: startWorldY,
            endX: ex,
            endY: ey,
            penColor: drawCol,
            penWidth,
            fillColor,
            fillOpacity,
            numberVal: numVal,
            moveX: 0,
            moveY: 0
          }));
          currentPath = [];
        }
        selectedObjs = [];
        markDirty();
        requestRender();
      }
    };

    canvas.addEventListener('pointerup', handlePointerEnd);
    canvas.addEventListener('pointercancel', handlePointerEnd);

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (activeTextboxState) commitCanvasTextEditor();
      const factor = e.deltaY < 0 ? 1.12 : 0.88;
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const newScale = Math.min(Math.max(scale * factor, 0.1), 6.0);
      panX = sx - (sx - panX) * (newScale / scale);
      panY = sy - (sy - panY) * (newScale / scale);
      scale = newScale;
      requestRender();
    }, { passive: false });
  }

  // 클립보드 이미지 붙여넣기
  window.addEventListener('paste', (e) => {
    const activeEl = document.activeElement;
    if (activeEl && (activeEl === memoTextEl || activeEl === canvasTextEditor || activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) {
      return;
    }
    if (isCalcOpen && isCalcFocused) {
      const pastedStr = (e.clipboardData || window.clipboardData).getData('text');
      if (applyPastedTextToCalc(pastedStr)) {
        e.preventDefault();
        return;
      }
    }
    const items = (e.clipboardData || e.originalEvent?.clipboardData)?.items || [];
    let imgItem = null;
    for (const item of items) {
      if (item.type.indexOf('image') !== -1) { imgItem = item; break; }
    }
    if (!imgItem) return;

    const reader = new FileReader();
    reader.onload = function (event) {
      const img = new Image();
      img.onload = function () {
        commitSelection();
        saveHistory();
        const wPos = { x: (container.clientWidth / 2 - panX) / scale, y: (container.clientHeight / 2 - panY) / scale };
        const imgX = snapVal(wPos.x - (img.width / 2));
        const imgY = snapVal(wPos.y - (img.height / 2));
        insertImageIntoBottomLayerGroup({
          type: 'image',
          image: img,
          srcData: event.target.result,
          startX: imgX,
          startY: imgY,
          endX: imgX + img.width,
          endY: imgY + img.height,
          imgW: img.width,
          imgH: img.height,
          moveX: 0,
          moveY: 0
        });
        markDirty();
        requestRender();
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(imgItem.getAsFile());
  });

  function fitToView() {
    if (!container || container.clientWidth <= 0 || container.clientHeight <= 0) return;
    scale = Math.min((container.clientWidth - 40) / worldWidth, (container.clientHeight - 40) / worldHeight);
    panX = (container.clientWidth - worldWidth * scale) / 2;
    panY = (container.clientHeight - worldHeight * scale) / 2;
    requestRender();
  }

  function ensurePropertyHistory() {
    if (selectedObjs.length > 0 && !propertyHistorySaved) {
      saveHistory();
      propertyHistorySaved = true;
    }
  }

  function handlePenColorChange(newColor) {
    penColor = newColor;
    if (selectedObjs.length > 0) {
      ensurePropertyHistory();
      selectedObjs.forEach((obj) => {
        obj.penColor = penColor;
        if (obj.type === 'shape' && obj.shapeMode === 'number') {
          syncNumberColorEverywhere(obj.numberVal, penColor);
        }
      });
      markDirty();
      requestRender();
    } else if (drawMode === 'number') {
      const curNum = document.getElementById('numberSelect')?.value || '①';
      syncNumberColorEverywhere(curNum, penColor);
    }
    if (global.QSMobileShell?.syncState) global.QSMobileShell.syncState();
  }

  function handleFillColorChange(newColor) {
    fillColor = newColor;
    if (selectedObjs.length > 0) {
      ensurePropertyHistory();
      selectedObjs.forEach((obj) => { obj.fillColor = fillColor; });
      markDirty();
      requestRender();
    }
    if (global.QSMobileShell?.syncState) global.QSMobileShell.syncState();
  }

  function handleCanvasTextColorChange(newColor) {
    canvasTextColor = newColor;
    if (activeTextboxState) {
      activeTextboxState.textColorHex = newColor;
      canvasTextEditor.style.color = newColor;
      if (activeTextboxState.showBorder) canvasTextEditor.style.borderColor = newColor;
    }
    if (selectedObjs.length > 0) {
      ensurePropertyHistory();
      selectedObjs.forEach((obj) => {
        if (obj.shapeMode === 'textbox') obj.penColor = canvasTextColor;
      });
      markDirty();
      requestRender();
    }
  }

  if (penWidthSlider) {
    penWidthSlider.addEventListener('input', (e) => {
      penWidth = parseInt(e.target.value, 10);
      const valEl = document.getElementById('penWidthVal');
      if (valEl) valEl.textContent = `${penWidth}px`;
      if (selectedObjs.length > 0) {
        ensurePropertyHistory();
        selectedObjs.forEach((obj) => { obj.penWidth = penWidth; });
        markDirty();
        requestRender();
      }
      if (global.QSMobileShell?.syncState) global.QSMobileShell.syncState();
    });
  }

  if (fillOpacitySlider) {
    fillOpacitySlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      fillOpacity = val / 100;
      const valEl = document.getElementById('fillOpacityVal');
      if (valEl) valEl.textContent = `${val}%`;
      if (selectedObjs.length > 0) {
        ensurePropertyHistory();
        selectedObjs.forEach((obj) => { obj.fillOpacity = fillOpacity; });
        markDirty();
        requestRender();
      }
      if (global.QSMobileShell?.syncState) global.QSMobileShell.syncState();
    });
  }

  function clearCanvas() {
    commitCanvasTextEditor();
    const sheetOpen = document.getElementById('mobileCanvasGridSheet')?.classList.contains('open');
    if (!sheetOpen) {
      const msg = currentLang === 'ja' ? 'キャンバス上のすべてのオブジェクトを全削除しますか？' : '캔버스의 모든 객체를 전체삭제하시겠습니까?';
      if (objects.length > 0 && !confirm(msg)) return;
    }
    commitSelection();
    saveHistory();
    objects = [];
    selectedObjs = [];
    markDirty();
    requestRender();
  }

  function toggleOrientation() {
    commitCanvasTextEditor();
    commitSelection();
    const isHoriz = workspace.classList.contains('horizontal');
    workspace.className = `workspace ${isHoriz ? 'vertical' : 'horizontal'}`;
    setSplitRatio(currentSplitRatio);
  }

  // --- 17. XSS 방어 memoHtml 살균 & 전체 높이 PNG 병합 ---
  function sanitizeMemoHtml(rawHtml) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(String(rawHtml || ''), 'text/html');
    const ALLOWED_TAGS = new Set([
      'DIV', 'P', 'BR', 'H1', 'H2', 'H3', 'B', 'STRONG',
      'I', 'EM', 'U', 'S', 'STRIKE', 'SPAN', 'FONT', 'UL', 'OL', 'LI'
    ]);
    const ALLOWED_STYLE_PROPS = new Set([
      'color', 'background-color', 'text-align', 'font-size', 'font-weight', 'font-family'
    ]);
    const ALLOWED_CLASSES = new Set(['sync-badge', 'memo-badge']);

    function sanitizeNode(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        return document.createTextNode(node.nodeValue || '');
      }
      if (node.nodeType !== Node.ELEMENT_NODE) {
        return null;
      }
      const tag = node.tagName.toUpperCase();
      if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'LINK', 'META'].includes(tag)) {
        return null;
      }
      if (!ALLOWED_TAGS.has(tag)) {
        const frag = document.createDocumentFragment();
        Array.from(node.childNodes).forEach((child) => {
          const cleanChild = sanitizeNode(child);
          if (cleanChild) frag.appendChild(cleanChild);
        });
        return frag;
      }

      const cleanEl = document.createElement(tag.toLowerCase());
      if (node.hasAttribute('data-badge')) {
        const badgeVal = node.getAttribute('data-badge') || '';
        if (ALL_NUMBERS.includes(badgeVal)) {
          cleanEl.setAttribute('data-badge', badgeVal);
        }
      }
      if (node.hasAttribute('class')) {
        const validCls = Array.from(node.classList).filter((c) => ALLOWED_CLASSES.has(c));
        if (validCls.length > 0) cleanEl.className = validCls.join(' ');
      }
      if (tag === 'FONT' && node.hasAttribute('color')) {
        const cVal = (node.getAttribute('color') || '').trim();
        if (/^#[0-9a-fA-F]{3,6}$/.test(cVal) || /^rgba?\(\s*\d+/i.test(cVal)) {
          cleanEl.setAttribute('color', cVal);
        }
      }
      if (node.hasAttribute('style')) {
        const safeDecls = [];
        for (let i = 0; i < node.style.length; i++) {
          const prop = node.style[i];
          if (!ALLOWED_STYLE_PROPS.has(prop)) continue;
          const val = node.style.getPropertyValue(prop);
          if (!val || /url\s*\(|expression\s*\(|javascript:/i.test(val)) continue;
          safeDecls.push(`${prop}:${val}`);
        }
        if (safeDecls.length > 0) cleanEl.setAttribute('style', safeDecls.join(';'));
      }
      Array.from(node.childNodes).forEach((child) => {
        const cleanChild = sanitizeNode(child);
        if (cleanChild) cleanEl.appendChild(cleanChild);
      });
      return cleanEl;
    }

    const out = document.createElement('div');
    Array.from(doc.body.childNodes).forEach((child) => {
      const cleanChild = sanitizeNode(child);
      if (cleanChild) out.appendChild(cleanChild);
    });
    return out.innerHTML;
  }

  function measureFullMemoDimensions(memoEl, cfg, textColor) {
    const memoRect = memoEl.getBoundingClientRect();
    if (memoRect.width > 0 && memoRect.height > 0) {
      return {
        width: Math.round(memoRect.width),
        height: Math.max(Math.round(memoRect.height), memoEl.scrollHeight + 28)
      };
    }

    // 모바일에서 Cover 바텀시트 Collapsed / Fold 드로어 닫힘 상태일 때 오프스크린 복제 계측
    const virtualW = 380;
    const probe = document.createElement('div');
    probe.style.cssText = `
      position: fixed;
      left: -9999px;
      top: 0;
      width: ${virtualW}px;
      padding: 14px;
      box-sizing: border-box;
      visibility: hidden;
      pointer-events: none;
      white-space: pre-wrap;
      word-break: break-word;
      line-height: 1.6;
      font-family: ${cfg.fontFamily};
      font-size: ${cfg.bodySize}px;
      font-weight: ${cfg.bodyBold};
      color: ${textColor};
    `;
    probe.innerHTML = sanitizeMemoHtml(memoEl.innerHTML);
    document.body.appendChild(probe);
    const measuredH = Math.max(240, probe.scrollHeight + 28);
    document.body.removeChild(probe);
    return { width: virtualW, height: measuredH };
  }

  async function generateMergedCanvas() {
    commitCanvasTextEditor();
    commitSelection();
    renderLoop(true);

    const canvasRect = container.getBoundingClientRect();
    const cW = Math.max(1, Math.round(canvasRect.width || canvas.width || 800));
    const cH = Math.max(1, Math.round(canvasRect.height || canvas.height || 600));

    const isDark = isDarkMode();
    const bgFrame = getCanvasFrameBgColor();
    const bgMemo = getCanvasWorldFillColor();
    const textColor = isDark ? '#f2f3f5' : '#18191d';
    const cfg = getTextStyleConfig();
    const memoDims = measureFullMemoDimensions(memoTextEl, cfg, textColor);
    const memoW = memoDims.width;
    const fullMemoH = memoDims.height;

    const isVertical = workspace.classList.contains('vertical') || global.QSMobileShell?.getTier?.() === 'cover';
    const wsW = isVertical ? Math.max(cW, memoW) : (cW + memoW);
    const wsH = isVertical ? (cH + fullMemoH) : Math.max(cH, fullMemoH);

    const tCanvas = document.createElement('canvas');
    tCanvas.width = wsW;
    tCanvas.height = wsH;
    const tCtx = tCanvas.getContext('2d');

    tCtx.fillStyle = bgFrame;
    tCtx.fillRect(0, 0, wsW, wsH);
    tCtx.drawImage(canvas, 0, 0, cW, cH);
    requestRender();

    const memoX = isVertical ? 0 : cW;
    const memoY = isVertical ? cH : 0;
    tCtx.fillStyle = bgMemo;
    tCtx.fillRect(memoX, memoY, memoW, fullMemoH);

    const cloneMemo = memoTextEl.cloneNode(true);
    cloneMemo.removeAttribute('id');
    cloneMemo.removeAttribute('contenteditable');
    cloneMemo.style.height = 'auto';
    cloneMemo.style.overflow = 'visible';

    const serializer = new XMLSerializer();
    const serializedHtml = serializer.serializeToString(cloneMemo);
    const safeFontFamily = cfg.fontFamily.replace(/"/g, "'");

    const svgData = `<svg xmlns="http://www.w3.org/2000/svg" width="${memoW}" height="${fullMemoH}">
      <foreignObject width="100%" height="100%">
        <div xmlns="http://www.w3.org/1999/xhtml" style="font-family: ${safeFontFamily}; font-size: ${cfg.bodySize}px; font-weight: ${cfg.bodyBold}; color: ${textColor}; width: 100%; height: 100%; padding: 14px; box-sizing: border-box; line-height: 1.6; white-space: pre-wrap; word-break: break-word;">
          <style>
            h1 { font-family: ${safeFontFamily}; font-size: ${cfg.h1Size}px; font-weight: ${cfg.h1Bold}; margin: 0 0 8px 0; }
            h2 { font-family: ${safeFontFamily}; font-size: ${cfg.h2Size}px; font-weight: ${cfg.h2Bold}; margin: 0 0 6px 0; }
            p, div { font-family: ${safeFontFamily}; font-size: ${cfg.bodySize}px; font-weight: ${cfg.bodyBold}; margin: 0 0 6px 0; line-height: 1.6; }
          </style>
          ${serializedHtml}
        </div>
      </foreignObject>
    </svg>`;

    const svgDataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgData);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((resolve) => {
      img.onload = resolve;
      img.onerror = resolve;
      img.src = svgDataUrl;
    });
    tCtx.drawImage(img, memoX, memoY);
    return tCanvas;
  }

  async function copyMergedImage() {
    try {
      if (navigator.clipboard && window.ClipboardItem) {
        const blobPromise = generateMergedCanvas().then((c) => new Promise((res) => c.toBlob(res, 'image/png')));
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blobPromise })]);
        showToast(currentLang === 'ja' ? '作業内容をクリップボードにコピーしました。' : '작업내용이 클립보드에 복사되었습니다.');
      } else {
        throw new Error(currentLang === 'ja'
          ? 'このブラウザは画像のクリップボードコピーに対応していません。'
          : '이 브라우저에서는 이미지 클립보드 복사를 지원하지 않습니다.');
      }
    } catch (err) {
      showToast(err.message);
    }
  }

  function getFormattedTimestamp() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`;
  }

  function updateSaveTargetHint() {
    const hintEl = document.getElementById('saveTargetHint');
    if (!hintEl) return;
    const format = document.querySelector('input[name="saveFormat"]:checked')?.value || 'json';
    if (format === 'png') {
      hintEl.textContent = currentLang === 'ja'
        ? '保存先: 端末へダウンロード (.png 統合画像)'
        : '저장 대상: 기기 다운로드 (.png 통합 이미지)';
      return;
    }

    const st = global.QSStorage?.getStatus?.();
    if (st && st.activeSource === 'local_folder' && st.localFolderName) {
      hintEl.textContent = currentLang === 'ja'
        ? `保存先: ローカルフォルダ · ${st.localFolderName}`
        : `저장 대상: 로컬 폴더 · ${st.localFolderName}`;
    } else {
      hintEl.textContent = currentLang === 'ja'
        ? '保存先: ファイルダウンロード (.json)'
        : '저장 대상: 파일 다운로드 (.json)';
    }
  }

  function openSaveModal() {
    commitCanvasTextEditor();
    commitSelection();
    const st = global.QSStorage?.getStatus?.();
    const hasLocalFolderTarget = Boolean(st && st.activeSource === 'local_folder' && st.localFolderName);
    const targetFmt = (hasLocalFolderTarget || Boolean(currentFileName)) ? 'json' : 'png';

    document.querySelectorAll('input[name="saveFormat"]').forEach((radio) => {
      radio.checked = (radio.value === targetFmt);
      if (!radio.dataset.hintBound) {
        radio.dataset.hintBound = '1';
        radio.addEventListener('change', updateSaveTargetHint);
      }
    });
    updateSaveTargetHint();

    const input = document.getElementById('saveFileNameInput');
    if (input) {
      input.value = currentFileName ? currentFileName.replace(/\.json$/i, '') : `Workspace_${getFormattedTimestamp()}`;
      document.getElementById('saveModal')?.classList.add('open');
      setTimeout(() => input.select(), 50);
    }
  }

  function closeSaveModal() {
    document.getElementById('saveModal')?.classList.remove('open');
  }

  async function executeSave() {
    let baseName = (document.getElementById('saveFileNameInput')?.value || '').trim() || `Workspace_${getFormattedTimestamp()}`;
    baseName = baseName.replace(/\.(png|json)$/i, '');
    const format = document.querySelector('input[name="saveFormat"]:checked')?.value || 'json';
    closeSaveModal();

    if (format === 'png') {
      const mergedCanvas = await generateMergedCanvas();
      mergedCanvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${baseName}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast(currentLang === 'ja' ? `${baseName}.png 保存完了` : `${baseName}.png 저장 완료`);
      }, 'image/png');
    } else if (format === 'json') {
      await saveJsonToActiveTarget(baseName, true);
    }
  }

  async function applyLoadedProjectData(jsonOrObj) {
    const data = typeof jsonOrObj === 'string' ? JSON.parse(jsonOrObj) : jsonOrObj;
    if (!data || typeof data !== 'object') return;

    commitCanvasTextEditor();
    commitSelection();
    saveHistory();

    // theme 복원 보완 (Personal_Notepad.html 누락 결함 수정)
    if (data.theme === 'light') {
      document.body.classList.add('light-theme');
    } else if (data.theme === 'dark') {
      document.body.classList.remove('light-theme');
    }
    applyThemeVisuals(false);

    if (data.worldWidth && data.worldHeight) {
      worldWidth = data.worldWidth;
      worldHeight = data.worldHeight;
      const wIn = document.getElementById('canvasWidthInput');
      const hIn = document.getElementById('canvasHeightInput');
      if (wIn) wIn.value = worldWidth;
      if (hIn) hIn.value = worldHeight;
    }

    if (data.gridConfig) {
      const gc = data.gridConfig;
      const chkGrid = document.getElementById('chkShowGrid');
      const chkSnap = document.getElementById('chkGridSnap');
      if (chkGrid) chkGrid.checked = !!gc.showGrid;
      if (chkSnap) chkSnap.checked = !!gc.enableSnap;
      isGridCustom = !!gc.isGridCustom;
      isSnapCustom = !!gc.isSnapCustom;
      gridSize = gc.gridSize || getDefaultHundredthSize(worldWidth, worldHeight);
      snapSize = gc.snapSize || getDefaultHundredthSize(worldWidth, worldHeight);
      const gIn = document.getElementById('gridSizeInput');
      const sIn = document.getElementById('snapSizeInput');
      if (gIn) gIn.value = gridSize;
      if (sIn) sIn.value = snapSize;
    } else {
      syncGridAndSnapDefaultsWithCanvas(true);
    }

    if (data.numberColors) {
      numberColors = { ...numberColors, ...data.numberColors };
    }

    if (data.textStyleConfig) {
      const cfg = data.textStyleConfig;
      const fontSel = document.getElementById('memoFontSelect');
      if (fontSel && cfg.fontFamily) {
        const hasOption = Array.from(fontSel.options).some((opt) => opt.value === cfg.fontFamily);
        if (hasOption) fontSel.value = cfg.fontFamily;
      }
      const h1S = document.getElementById('h1SizeInput');
      const h1B = document.getElementById('h1BoldChk');
      const h2S = document.getElementById('h2SizeInput');
      const h2B = document.getElementById('h2BoldChk');
      const bS = document.getElementById('bodySizeInput');
      const bB = document.getElementById('bodyBoldChk');
      if (h1S) h1S.value = cfg.h1Size || 30;
      if (h1B) h1B.checked = (cfg.h1Bold === 'bold');
      if (h2S) h2S.value = cfg.h2Size || 24;
      if (h2B) h2B.checked = (cfg.h2Bold === 'bold');
      if (bS) bS.value = cfg.bodySize || 18;
      if (bB) bB.checked = (cfg.bodyBold === 'bold');
      updateTextStyles();
    }

    if (data.memoHtml !== undefined && memoTextEl) {
      memoTextEl.innerHTML = sanitizeMemoHtml(data.memoHtml);
    }

    const loadedObjs = [];
    for (const item of (data.objects || [])) {
      if (item.type === 'image' && item.srcData) {
        const img = new Image();
        await new Promise((res) => { img.onload = res; img.onerror = res; img.src = item.srcData; });
        loadedObjs.push(ensureObjectLayerMeta({ ...item, image: img }));
      } else if (isLineStyleSupportedObject(item)) {
        const normStyle = normalizeLineStyle(item.lineStyle);
        const normDash = normStyle === 'custom' ? normalizeCustomDash(item.customDash) : null;
        loadedObjs.push(ensureObjectLayerMeta({
          ...item,
          lineStyle: normStyle,
          ...(normDash ? { customDash: normDash } : {})
        }));
      } else {
        loadedObjs.push(ensureObjectLayerMeta({ ...item }));
      }
    }
    objects = loadedObjs;
    selectedObjs = [];
    updateSelectionDimensionUI();
    fitToView();
    if (global.QSMobileShell?.updateMemoLineCount) global.QSMobileShell.updateMemoLineCount();
    if (global.QSMobileShell?.syncState) global.QSMobileShell.syncState();
  }

  function triggerLoadProject() {
    const inp = document.getElementById('projectFileInput');
    if (!inp) return;
    inp.value = '';
    inp.click();
  }

  function loadProjectFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async function (ev) {
      try {
        await applyLoadedProjectData(ev.target.result);
        currentFileHandle = null;
        currentFileName = file.name;
        global.QSStorage?.setCurrentFileMeta?.({
          fileName: file.name,
          localFileHandle: null,
          isDirty: false
        });
        markClean();
      } catch (err) {
        showToast(err.message);
      }
    };
    reader.readAsText(file);
  }

  // --- 18. 분할 리사이저 PointerEvent 드래그 ---
  let isResizingPane = false;
  let resizerPointerId = null;
  if (resizer) {
    resizer.style.touchAction = 'none';
    resizer.addEventListener('pointerdown', (e) => {
      if (global.QSMobileShell?.isMobileViewport?.()) return;
      isResizingPane = true;
      resizerPointerId = e.pointerId;
      resizer.classList.add('dragging');
      document.body.style.cursor = workspace.classList.contains('horizontal') ? 'col-resize' : 'row-resize';
      document.body.style.userSelect = 'none';
      try { resizer.setPointerCapture(e.pointerId); } catch (_) {}
    });
    window.addEventListener('pointermove', (e) => {
      if (!isResizingPane || (resizerPointerId !== null && e.pointerId !== resizerPointerId)) return;
      const rect = workspace.getBoundingClientRect();
      if (workspace.classList.contains('horizontal')) {
        const pX = e.clientX - rect.left;
        if (pX >= 220 && pX <= rect.width - 220) {
          canvasPane.style.width = `${pX}px`;
          currentSplitRatio = pX / rect.width;
          updateViewLayoutButtonLabel();
          requestRender();
        }
      } else {
        const pY = e.clientY - rect.top;
        if (pY >= 180 && pY <= rect.height - 180) {
          canvasPane.style.height = `${pY}px`;
          currentSplitRatio = pY / rect.height;
          updateViewLayoutButtonLabel();
          requestRender();
        }
      }
    });
    const endResize = (e) => {
      if (!isResizingPane || (resizerPointerId !== null && e.pointerId !== resizerPointerId)) return;
      isResizingPane = false;
      resizerPointerId = null;
      resizer.classList.remove('dragging');
      document.body.style.cursor = 'default';
      document.body.style.userSelect = '';
      requestRender();
    };
    window.addEventListener('pointerup', endResize);
    window.addEventListener('pointercancel', endResize);
  }

  window.addEventListener('resize', () => {
    setSplitRatio(currentSplitRatio, { commit: false });
  });

  // --- 19. 드래그 이동형 플로팅 계산기 엔진 ---
  let isCalcOpen = false;
  let isCalcFocused = false;
  let calcCurrentInput = '0';
  let calcPreviousVal = null;
  let calcPendingOp = null;
  let calcShouldResetInput = false;
  let calcExpressionText = '';
  let calcHistory = [];

  try {
    const savedHist = JSON.parse(localStorage.getItem('qs_calc_history') || '[]');
    if (Array.isArray(savedHist)) calcHistory = savedHist;
  } catch (_) { calcHistory = []; }

  function saveCalcHistoryToStorage() {
    try { localStorage.setItem('qs_calc_history', JSON.stringify(calcHistory.slice(0, 100))); } catch (_) {}
  }

  function formatCalcNumberStr(rawStr) {
    if (rawStr === 'Error' || rawStr === 'Infinity' || rawStr === '-Infinity' || rawStr === 'NaN') return 'Error';
    const str = String(rawStr);
    if (str === '' || str === '-') return str || '0';
    const isNeg = str.startsWith('-');
    const clean = isNeg ? str.slice(1) : str;
    const parts = clean.split('.');
    const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const formatted = parts.length > 1 ? `${intPart}.${parts[1]}` : intPart;
    return isNeg ? `-${formatted}` : formatted;
  }

  function cleanPrecision(num) {
    if (!isFinite(num)) return 'Error';
    return String(Math.round((num + Number.EPSILON) * 1e10) / 1e10);
  }

  function opSymbolDisplay(op) {
    if (op === '/') return '÷';
    if (op === '*') return '×';
    if (op === '-') return '−';
    return op || '';
  }

  function updateCalcDisplayUI() {
    const exprEl = document.getElementById('calcExprLine');
    const valEl = document.getElementById('calcValLine');
    if (!exprEl || !valEl) return;
    exprEl.textContent = calcExpressionText;
    valEl.textContent = formatCalcNumberStr(calcCurrentInput);
  }

  function renderCalcHistory() {
    const listEl = document.getElementById('calcHistoryList');
    if (!listEl) return;
    listEl.innerHTML = '';

    if (calcHistory.length === 0) {
      const emptyDiv = document.createElement('div');
      emptyDiv.className = 'calc-history-empty';
      emptyDiv.textContent = t('calcHistoryEmpty');
      listEl.appendChild(emptyDiv);
      return;
    }

    calcHistory.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'calc-hist-item';

      const contentDiv = document.createElement('div');
      contentDiv.className = 'calc-hist-content';
      const exprDiv = document.createElement('div');
      exprDiv.className = 'calc-hist-expr';
      exprDiv.textContent = `${item.expr} =`;
      const resDiv = document.createElement('div');
      resDiv.className = 'calc-hist-res tabular';
      resDiv.textContent = formatCalcNumberStr(item.result);
      contentDiv.appendChild(exprDiv);
      contentDiv.appendChild(resDiv);
      contentDiv.onclick = () => {
        calcCurrentInput = String(item.result);
        calcShouldResetInput = true;
        updateCalcDisplayUI();
        if (global.QSMobileShell?.getTier?.() === 'cover') {
          document.getElementById('calcFloatingWin')?.classList.remove('mobile-show-history');
          const tabBtn = document.getElementById('btnCalcMobileTab');
          if (tabBtn) tabBtn.textContent = currentLang === 'ja' ? '履歴' : '이력';
        }
      };

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'calc-hist-del-btn';
      delBtn.textContent = '✕';
      delBtn.onclick = (ev) => {
        ev.stopPropagation();
        deleteCalcHistoryItem(item.id);
      };

      row.appendChild(contentDiv);
      row.appendChild(delBtn);
      listEl.appendChild(row);
    });
  }

  function deleteCalcHistoryItem(id) {
    calcHistory = calcHistory.filter((item) => item.id !== id);
    saveCalcHistoryToStorage();
    renderCalcHistory();
  }

  function clearAllCalcHistory() {
    if (calcHistory.length === 0) return;
    calcHistory = [];
    saveCalcHistoryToStorage();
    renderCalcHistory();
  }

  function calcInputDigit(digit) {
    if (calcCurrentInput === 'Error' || calcShouldResetInput) {
      calcCurrentInput = String(digit);
      calcShouldResetInput = false;
    } else if (calcCurrentInput === '0') {
      calcCurrentInput = String(digit);
    } else if (calcCurrentInput === '-0') {
      calcCurrentInput = '-' + String(digit);
    } else if (calcCurrentInput.replace(/[-.]/g, '').length < 15) {
      calcCurrentInput += String(digit);
    }
    updateCalcDisplayUI();
  }

  function calcInputDecimal() {
    if (calcCurrentInput === 'Error' || calcShouldResetInput) {
      calcCurrentInput = '0.';
      calcShouldResetInput = false;
    } else if (!calcCurrentInput.includes('.')) {
      calcCurrentInput += '.';
    }
    updateCalcDisplayUI();
  }

  function computeBinaryOp(a, b, op) {
    if (op === '+') return a + b;
    if (op === '-') return a - b;
    if (op === '*') return a * b;
    if (op === '/') return b === 0 ? Infinity : a / b;
    return b;
  }

  function calcInputOp(nextOp) {
    if (calcCurrentInput === 'Error') calcInputAction('C');
    const inputVal = parseFloat(calcCurrentInput);
    if (calcPendingOp && !calcShouldResetInput && calcPreviousVal !== null) {
      const resStr = cleanPrecision(computeBinaryOp(calcPreviousVal, inputVal, calcPendingOp));
      if (resStr === 'Error') {
        calcCurrentInput = 'Error';
        calcPreviousVal = null;
        calcPendingOp = null;
        calcExpressionText = '';
        calcShouldResetInput = true;
        updateCalcDisplayUI();
        return;
      }
      calcHistory.unshift({
        id: 'ch_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        expr: `${formatCalcNumberStr(calcPreviousVal)} ${opSymbolDisplay(calcPendingOp)} ${formatCalcNumberStr(inputVal)}`,
        result: resStr
      });
      saveCalcHistoryToStorage();
      renderCalcHistory();
      calcCurrentInput = resStr;
      calcPreviousVal = parseFloat(resStr);
    } else {
      calcPreviousVal = isNaN(inputVal) ? 0 : inputVal;
    }
    calcPendingOp = nextOp;
    calcExpressionText = `${formatCalcNumberStr(calcPreviousVal)} ${opSymbolDisplay(nextOp)}`;
    calcShouldResetInput = true;
    updateCalcDisplayUI();
  }

  function calcExecuteEquals() {
    if (calcCurrentInput === 'Error') { calcInputAction('C'); return; }
    if (!calcPendingOp || calcPreviousVal === null) return;
    const inputVal = parseFloat(calcCurrentInput);
    const resStr = cleanPrecision(computeBinaryOp(calcPreviousVal, inputVal, calcPendingOp));
    const exprRecord = `${formatCalcNumberStr(calcPreviousVal)} ${opSymbolDisplay(calcPendingOp)} ${formatCalcNumberStr(inputVal)}`;
    if (resStr !== 'Error') {
      calcHistory.unshift({
        id: 'ch_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        expr: exprRecord,
        result: resStr
      });
      saveCalcHistoryToStorage();
      renderCalcHistory();
    }
    calcExpressionText = `${exprRecord} =`;
    calcCurrentInput = resStr;
    calcPreviousVal = null;
    calcPendingOp = null;
    calcShouldResetInput = true;
    updateCalcDisplayUI();
  }

  function calcInputAction(action) {
    if (action === 'CE') {
      calcCurrentInput = '0';
      calcShouldResetInput = false;
    } else if (action === 'C') {
      calcCurrentInput = '0';
      calcPreviousVal = null;
      calcPendingOp = null;
      calcExpressionText = '';
      calcShouldResetInput = false;
    } else if (action === 'BS') {
      if (calcShouldResetInput || calcCurrentInput === 'Error') {
        calcCurrentInput = '0';
        calcShouldResetInput = false;
      } else if (calcCurrentInput.length > 1) {
        calcCurrentInput = calcCurrentInput.slice(0, -1);
        if (calcCurrentInput === '-' || calcCurrentInput === '') calcCurrentInput = '0';
      } else {
        calcCurrentInput = '0';
      }
    } else if (action === 'SIGN') {
      if (calcCurrentInput !== '0' && calcCurrentInput !== 'Error') {
        calcCurrentInput = calcCurrentInput.startsWith('-') ? calcCurrentInput.slice(1) : '-' + calcCurrentInput;
      }
    }
    updateCalcDisplayUI();
  }

  function activateCalcFocus() {
    if (!isCalcOpen) return;
    isCalcFocused = true;
    document.getElementById('calcFloatingWin')?.classList.add('active-focus');
  }

  function deactivateCalcFocus() {
    isCalcFocused = false;
    document.getElementById('calcFloatingWin')?.classList.remove('active-focus');
  }

  function toggleCalcWindow() {
    const win = document.getElementById('calcFloatingWin');
    const btn = document.getElementById('btnToggleCalc');
    if (!win) return;
    if (win.classList.contains('open')) {
      closeCalcWindow();
    } else {
      win.classList.add('open');
      btn?.classList.add('active');
      isCalcOpen = true;
      activateCalcFocus();
      updateCalcDisplayUI();
      renderCalcHistory();
    }
  }

  function closeCalcWindow() {
    document.getElementById('calcFloatingWin')?.classList.remove('open');
    document.getElementById('btnToggleCalc')?.classList.remove('active');
    isCalcOpen = false;
    deactivateCalcFocus();
  }

  async function copyCalcValueToClipboard() {
    if (calcCurrentInput === 'Error') return;
    const rawVal = String(calcCurrentInput);
    try {
      await navigator.clipboard.writeText(rawVal);
      showToast(`${t('calcCopiedToast')}${formatCalcNumberStr(rawVal)}`);
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = rawVal;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(`${t('calcCopiedToast')}${formatCalcNumberStr(rawVal)}`);
    }
  }

  function applyPastedTextToCalc(rawText) {
    if (!rawText) return false;
    const cleaned = rawText.replace(/,/g, '').trim();
    const match = cleaned.match(/^-?\d+(\.\d+)?/);
    if (match) {
      calcCurrentInput = String(parseFloat(match[0]));
      calcShouldResetInput = false;
      updateCalcDisplayUI();
      showToast(`${t('calcPastedToast')}${formatCalcNumberStr(calcCurrentInput)}`);
      return true;
    }
    return false;
  }

  // 플로팅 팝업 공통 PointerEvent 드래그 (Fold / Desktop)
  function bindFloatingWindowDrag(titlebarEl, winEl, onDragStart) {
    if (!titlebarEl || !winEl) return;
    let isDragging = false;
    let dragPid = null;
    let dragOffsetX = 0;
    let dragOffsetY = 0;

    titlebarEl.style.touchAction = 'none';
    titlebarEl.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      if (global.QSMobileShell?.getTier?.() === 'cover') return;
      isDragging = true;
      dragPid = e.pointerId;
      if (typeof onDragStart === 'function') onDragStart();
      const rect = winEl.getBoundingClientRect();
      dragOffsetX = e.clientX - rect.left;
      dragOffsetY = e.clientY - rect.top;
      try { titlebarEl.setPointerCapture(e.pointerId); } catch (_) {}
      e.preventDefault();
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDragging || (dragPid !== null && e.pointerId !== dragPid)) return;
      let nextLeft = e.clientX - dragOffsetX;
      let nextTop = e.clientY - dragOffsetY;
      nextLeft = Math.max(8, Math.min(window.innerWidth - 80, nextLeft));
      nextTop = Math.max(52, Math.min(window.innerHeight - 50, nextTop));
      winEl.style.left = `${nextLeft}px`;
      winEl.style.top = `${nextTop}px`;
    });

    const endDrag = (e) => {
      if (!isDragging || (dragPid !== null && e.pointerId !== dragPid)) return;
      isDragging = false;
      dragPid = null;
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
  }

  const calcTitlebarEl = document.getElementById('calcTitlebar');
  const calcWinEl = document.getElementById('calcFloatingWin');
  bindFloatingWindowDrag(calcTitlebarEl, calcWinEl, activateCalcFocus);
  bindFloatingWindowDrag(
    document.getElementById('customLineStyleTitlebar'),
    document.getElementById('customLineStyleWin')
  );

  window.addEventListener('pointerdown', (e) => {
    if (!isCalcOpen) return;
    const btn = document.getElementById('btnToggleCalc');
    if (calcWinEl && !calcWinEl.contains(e.target) && (!btn || !btn.contains(e.target))) {
      deactivateCalcFocus();
    }
  });

  // --- 20. 초기 구동 & Service Worker 등록 ---
  async function initializeApp() {
    let savedTheme = null;
    try { savedTheme = localStorage.getItem('qs_theme'); } catch (_) {}
    if (savedTheme === 'light') {
      document.body.classList.add('light-theme');
    }

    penColor = getDefaultStrokeColor();
    if (penColorPicker) penColorPicker.value = penColor;
    canvasTextColor = getDefaultStrokeColor();
    if (canvasTextColorPicker) canvasTextColorPicker.value = canvasTextColor;
    const textColInp = document.getElementById('textColorPicker');
    if (textColInp) textColInp.value = getDefaultStrokeColor();

    if (global.QSStorage?.init) {
      global.QSStorage.init({
        getCurrentMeta: () => ({
          fileName: currentFileName,
          isDirty
        })
      });
    }

    updateAllColorSwatchButtons();
    syncTextboxPopoverControls();
    syncGridAndSnapDefaultsWithCanvas(true);
    updateTextStyles();
    applyLanguageUI();

    await checkSavedProjectFolder();

    setTimeout(() => {
      if (global.QSMobileShell?.isMobileViewport?.()) {
        fitToView();
      } else {
        setSplitRatio(0.7);
      }
      if (global.QSMobileShell?.syncState) global.QSMobileShell.syncState();
    }, 60);
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => { initializeApp().catch(console.error); });
  } else {
    initializeApp().catch(console.error);
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // --- 21. 전역 HTML 인라인 핸들러 / QSMobileShell 호환 노출 ---
  Object.assign(global, {
    toggleLanguage,
    toggleTheme,
    openHelpModal,
    closeHelpModal,
    openSaveModal,
    closeSaveModal,
    executeSave,
    triggerLoadProject,
    loadProjectFile,
    copyMergedImage,
    toggleCalcWindow,
    closeCalcWindow,
    clearAllCalcHistory,
    calcInputAction,
    calcInputOp,
    calcInputDigit,
    calcInputDecimal,
    calcExecuteEquals,
    activateCalcFocus,
    fitToView,
    toggleViewLayoutDropdown,
    toggleOrientation,
    closeAllExtraDropdowns,
    toggleSelSizeDropdown,
    toggleSelLineDropdown,
    setSplitRatio,
    toggleSidebar,
    selectProjectFolder,
    refreshFolderFiles,
    startNewWork,
    restoreSavedFolderPermission,
    renderFolderFileList,
    captureScreenToCanvas,
    triggerInsertImage,
    handleInsertImageFiles,
    applyCanvasSize,
    requestRender,
    onGridSizeManualInput,
    onSnapSizeManualInput,
    markDirty,
    markClean,
    switchMainMode,
    setDrawMode,
    onLineGroupButtonClick,
    selectLineStyle,
    getCurrentLineStyle,
    openCustomLineStyleWindow,
    closeCustomLineStyleWindow,
    applyCustomLineDash,
    resetCustomLineDash,
    onShapeGroupButtonClick,
    selectShapeTool,
    onAnnotGroupButtonClick,
    selectAnnotTool,
    onCanvasNumberSelectChange,
    onSelectionFilterChange,
    toggleLayerDropdown,
    openLayerManagerModal,
    closeLayerManagerModal,
    renameSelectedLayer,
    moveSelectedLayerOrder,
    deleteSelectedLayer,
    applyDirectSizeInput,
    applyDirectScalePercent,
    openColorPopover,
    closeColorPopover,
    onPopoverNativeColorInput,
    onPopoverHexTextChange,
    saveCurrentColorToNextCustomSlot,
    onTextboxToolButtonClick,
    closeTextboxConfigPopover,
    onTextboxConfigChange,
    triggerRedrawLeaderForSelected,
    undo,
    clearCanvas,
    updateTextStyles,
    formatText,
    toggleMemoTypographyDropdown,
    toggleMemoAlignDropdown,
    highlightText,
    insertBadge,
    closeQuickSaveModal,
    confirmQuickSaveNewFile,
    applyLoadedProjectData,
    buildProjectJsonString,
    generateMergedCanvas,
    onUiModeChanged,
    showToast
  });
})(window);
