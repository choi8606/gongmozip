/* =========================================================
   공모집 (GongmoZip) — app.js
   Vanilla JS · KO/EN · light/dark · data/contests.json
   ========================================================= */
(function () {
  'use strict';

  /* ---------------- constants ---------------- */
  var DATA_URL = 'data/contests.json';
  var SPOT_URL = 'data/spotlight.json';
  var KEY = 'gongmoZip:v1:';
  var AI_GATE = 85;
  var PAGE_SIZE = 24;        // 처음 보여주는 카드 수 (더 보기로 24장씩 추가)
  var SPOT_COUNT = 4;        // 이번 주 추천 스포트라이트 카드 수
  var SPOTLIGHT = null;      // 주간 큐레이션(data/spotlight.json) — 없거나 만료면 자동 추천

  var CATEGORIES = [
    '전체', '기획·아이디어', 'IT·AI·개발', '영상·숏폼', '미술·디자인',
    '캐릭터·웹툰', '음악·작곡', '문학·글쓰기', '네이밍·슬로건', '건축·공간', '사진'
  ];

  var CATEGORY_EN = {
    '기획·아이디어': 'Planning & Ideas',
    'IT·AI·개발': 'IT · AI · Dev',
    '영상·숏폼': 'Video & Short-form',
    '미술·디자인': 'Art & Design',
    '캐릭터·웹툰': 'Characters & Webtoon',
    '음악·작곡': 'Music & Composition',
    '문학·글쓰기': 'Writing & Literature',
    '네이밍·슬로건': 'Naming & Slogans',
    '건축·공간': 'Architecture & Space',
    '사진': 'Photography'
  };

  /* 분야 토큰 — 카드에 data-tint 로 실어 두는 식별자 (색이 아니라 포스터 라벨·아이콘의 키) */
  var CAT_TINT = {
    '기획·아이디어': 'plan',
    'IT·AI·개발': 'tech',
    '영상·숏폼': 'video',
    '미술·디자인': 'art',
    '캐릭터·웹툰': 'char',
    '음악·작곡': 'music',
    '문학·글쓰기': 'lit',
    '네이밍·슬로건': 'name',
    '건축·공간': 'arch',
    '사진': 'photo'
  };

  var EFFORTS = [
    { id: 'all', ko: '전체', en: 'All', i18n: 'chip.all' },
    { id: 'instant', icon: 'flash', i18n: 'chip.instant', ko: '5분~1일컷', en: '5 min–1 day' },
    { id: 'short', icon: 'clock', i18n: 'chip.short', ko: '단기(2~5일)', en: 'Short (2–5 days)' },
    { id: 'long', icon: 'calendar', i18n: 'chip.long', ko: '장기(1주+)', en: 'Long (1 week+)' }
  ];

  var PRIZES = [
    { id: 'all', ko: '전체', en: 'All', i18n: 'chip.all' },
    { id: 'coupon', icon: 'gift', i18n: 'chip.coupon', ko: '소액·쿠폰', en: 'Small & coupons' },
    { id: 'mid', icon: 'bill', i18n: 'chip.mid', ko: '100만~500만', en: '₩1M–5M' },
    { id: 'high', icon: 'gem', i18n: 'chip.high', ko: '1,000만+', en: '₩10M+' }
  ];

  var ELIGS = [
    { id: 'all', ko: '전체', en: 'All', i18n: 'chip.all' },
    { id: 'public', ko: '누구나', en: 'Anyone' },
    { id: 'student', ko: '대학생·청소년', en: 'Students' },
    { id: 'restricted', ko: '자격 제한', en: 'Restricted' }
  ];

  var ELIG_LABEL = {
    public: { ko: '누구나', en: 'Anyone' },
    student: { ko: '대학생·청소년', en: 'Students' },
    restricted: { ko: '자격 제한', en: 'Restricted' }
  };

  var SORTS = [
    { id: 'recommended', i18n: 'sort.recommended', ko: '추천순', en: 'Recommended' },
    { id: 'popular', i18n: 'sort.popular', ko: '인기순', en: 'Popular' },
    { id: 'newest', i18n: 'sort.newest', ko: '최신순', en: 'Newest' },
    { id: 'deadline', i18n: 'sort.deadline', ko: '마감 임박순', en: 'Deadline' },
    { id: 'prize', i18n: 'sort.prize', ko: '상금 높은순', en: 'Highest prize' },
    { id: 'ai', i18n: 'sort.ai', ko: 'AI 효율순', en: 'AI efficiency' }
  ];

  /* 필터 칩 아이콘 — 분야 아이콘과 같은 결의 가는 선 SVG 13×13 (currentColor) */
  var CHIP_ICONS = {
    flash: '<path d="M9.1 2.1 4 8.9h3.2L6.9 13.9 12 7.1H8.8L9.1 2.1z"/>',
    clock: '<circle cx="8" cy="8" r="5.9"/><path d="M8 4.7V8l2.3 1.5"/>',
    calendar: '<rect x="2.6" y="3.5" width="10.8" height="10" rx="2.2"/>' +
      '<path d="M2.6 6.4h10.8M5.4 2.3v2.5M10.6 2.3v2.5M5.6 9.3h4.8"/>',
    gift: '<rect x="2.7" y="6.3" width="10.6" height="7.2" rx="1.3"/>' +
      '<path d="M1.9 3.7h12.2v2.6H1.9zM8 3.7v9.8"/>',
    bill: '<rect x="1.9" y="4.2" width="12.2" height="7.6" rx="1.8"/><circle cx="8" cy="8" r="1.6"/>',
    gem: '<path d="M8 2.4 13.6 8 8 13.6 2.4 8z"/>'
  };
  var CHIP_ICON_ATTRS = 'viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" fill="none" ' +
    'stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"';
  function chipIcon(kind) {
    if (!kind || !CHIP_ICONS[kind]) return '';
    return '<svg class="ico ico-chip" ' + CHIP_ICON_ATTRS + '>' + CHIP_ICONS[kind] + '</svg>';
  }

  /* 분야 아이콘 — 가는 선 하나로 그린 단색 SVG (Apple 스타일) */
  var ICON_ATTRS = 'viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" ' +
    'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  var CAT_ICONS = {
    '전체': '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
    '기획·아이디어': '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.5.4.8 1 .8 1.6V16h5.4v-.5c0-.6.3-1.2.8-1.6A6 6 0 0 0 12 3z"/>',
    'IT·AI·개발': '<rect x="7" y="7" width="10" height="10" rx="2.5"/><path d="M10 3v3M14 3v3M10 18v3M14 18v3M3 10h3M3 14h3M18 10h3M18 14h3"/>',
    '영상·숏폼': '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.5 9.3l4.7 2.7-4.7 2.7z"/>',
    '미술·디자인': '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.9-.9 1.9-1.9 0-.5-.2-1-.5-1.4-.3-.4-.5-.9-.5-1.4 0-1 .8-1.9 1.9-1.9H17a4 4 0 0 0 4-4c0-4.4-4-7.4-9-7.4z"/><circle cx="7.6" cy="10.4" r=".9" fill="currentColor" stroke="none"/><circle cx="11.2" cy="7.6" r=".9" fill="currentColor" stroke="none"/><circle cx="8" cy="14.8" r=".9" fill="currentColor" stroke="none"/>',
    '캐릭터·웹툰': '<circle cx="12" cy="12" r="8.5"/><path d="M9 10.2h.01M15 10.2h.01"/><path d="M8.6 14.6c.9 1.2 2 1.8 3.4 1.8s2.5-.6 3.4-1.8"/>',
    '음악·작곡': '<path d="M9 18V6.5l10-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    '문학·글쓰기': '<path d="M5 4.5h9l5 5V19a.5.5 0 0 1-.5.5h-13A.5.5 0 0 1 5 19z"/><path d="M14 4.5V10h5M8.5 14h5M8.5 16.8h3"/>',
    '네이밍·슬로건': '<path d="M20 12.5c0 3.6-3.6 6.5-8 6.5-1 0-2-.2-2.9-.5L4.5 20l1.2-3.1C4.6 15.7 4 14.2 4 12.5 4 8.9 7.6 6 12 6s8 2.9 8 6.5z"/><path d="M9.4 12.6l1.7 1.7 3.5-3.9"/>',
    '건축·공간': '<path d="M4 20V9l8-5 8 5v11"/><path d="M4 20h16M9.5 20v-5.5h5V20"/>',
    '사진': '<rect x="3" y="6.5" width="18" height="13" rx="3"/><circle cx="12" cy="13" r="3.6"/><path d="M8.6 6.5l1.1-2h4.6l1.1 2"/>'
  };
  function catIcon(cat) {
    return '<svg ' + ICON_ATTRS + '>' + (CAT_ICONS[cat] || CAT_ICONS['전체']) + '</svg>';
  }
  /* 카드 액션 아이콘 — SF Symbols 결의 가는 선 SVG 14×14 (누르면 CSS로 채워짐) */
  var ICON_ATTRS_14 = 'viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" ' +
    'stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
  var ICON_BOOKMARK = '<svg class="ico-bookmark" ' + ICON_ATTRS_14 + '>' +
    '<path d="M4.2 2.6h7.6a.9.9 0 0 1 .9.9v9.9L8 10.4l-4.7 3V3.5a.9.9 0 0 1 .9-.9z"/></svg>';
  var ICON_CHECK = '<svg class="ico-check" ' + ICON_ATTRS_14 + '>' +
    '<circle cx="8" cy="8" r="5.7"/><path d="M5.4 8.2l1.9 1.9 3.4-3.7"/></svg>';
  /* D-1 알림 — SF Symbols 결의 종(bell) 아이콘 */
  var ICON_BELL = '<svg class="ico-bell" ' + ICON_ATTRS_14 + '>' +
    '<path d="M8 2.1a3.7 3.7 0 0 0-3.7 3.7c0 3.1-1.3 4.1-1.3 4.1h10s-1.3-1-1.3-4.1A3.7 3.7 0 0 0 8 2.1z"/>' +
    '<path d="M6.6 12.1a1.5 1.5 0 0 0 2.8 0"/></svg>';
  /* 공유 — SF Symbols square.and.arrow.up 결 */
  var ICON_SHARE = '<svg class="ico-share" ' + ICON_ATTRS_14 + '>' +
    '<path d="M8 1.9v8.2M5.2 4.7L8 1.9l2.8 2.8"/>' +
    '<path d="M4 7.4H2.9a.9.9 0 0 0-.9.9v4.5a.9.9 0 0 0 .9.9h10.2a.9.9 0 0 0 .9-.9V8.3a.9.9 0 0 0-.9-.9H12"/></svg>';

  /* 문장·토스트 속 인라인 아이콘 — 카드·어젠다와 같은 리본·체크 SVG를 글자 흐름에 맞춰 */
  var INLINE_ICONS = { bookmark: ICON_BOOKMARK, check: ICON_CHECK };
  function inlineIcon(name) {
    var svg = INLINE_ICONS[name];
    if (!svg) return '';
    return '<span class="ico-inline" aria-hidden="true">' + svg + '</span>';
  }

  var WEEK_KO = ['일', '월', '화', '수', '목', '금', '토'];
  var WEEK_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var WEEK_EN_S = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  var MONTH_EN = ['January', 'February', 'March', 'April', 'May', 'June',
                  'July', 'August', 'September', 'October', 'November', 'December'];
  var MONTH_EN_S = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  /* ---------------- i18n ---------------- */
  var I18N = {
    ko: {
      'doc.title': '공모집 (GongmoZip) — AI 공모전·일반인 공모전·5분컷 상금 모음',
      'brand.name': '공모집',
      'a11y.skip': '본문으로 건너뛰기',
      'install.aria': '앱 설치',
      'theme.toDark': '다크 모드로 전환',
      'theme.toLight': '라이트 모드로 전환',
      'tip.short': '서버비',
      'tip.aria': '개발자 서버비 내주기',

      'hero.line1': '공모집.',
      'hero.line2': '지금 도전할 <b>{n}</b>개의 기회.',
      'hero.day.sun': '지금 도전할 <b>{n}</b>개의 기회.',
      'hero.day.tue': 'AI로 바로 도전할 <b>{ai}</b>개의 기회.',
      'hero.day.wed': '상금 1,000만+만 모아도 <b>{high}</b>개.',
      'hero.day.thu': '5분 컴부터 큰 상금까지, <b>{n}</b>개.',
      'hero.day.fri': '이번 주 마감 임박 <b>{u}</b>개.',
      'hero.day.sat': '주말에 도전할 <b>{n}</b>개의 기회.',
      'hero.hint': '찜하고 캘린더로 마감을 놓치지 마세요',
      'hero.meta': '<b>{n}</b>건 접수 중 · 10일 안에 <b>{u}</b>건 마감 · 찜 <b>{t}</b> · 완료 <b>{d}</b>',
      'hero.perchHop': '톡 — 아기 공이 통통 튀었어요',

      'nav.all': '전체',
      'nav.target': '내 찜',
      'nav.done': '지원완료',
      'nav.calendar': '캘린더',
      'bar.ai': 'AI 최적',
      'bar.filter': '필터',
      'bar.sort': '정렬',

      'toolbar.aria': '검색과 필터',
      'search.placeholder': '공모전명 · 주최 · 제출물 검색',
      'search.aria': '공모전 검색',
      'search.clear': '검색어 지우기',
      'chips.category': '분야',
      'tabs.status': '상태',
      'tab.all': '전체',
      'tab.ai': 'AI 제작 최적',
      'tab.target': '내 찜 목록',
      'tab.done': '지원 완료',
      'filter.effort': '소요시간',
      'filter.prize': '상금',
      'filter.elig': '응모 자격',
      'filter.sort': '정렬',
      'filter.aiNote': 'AI 라벨은 공고문 기준 판단이며, 최종 허용 여부는 주최 공고에서 확인하세요.',
      'chip.all': '전체',
      'chip.instant': '5분~1일컷',
      'chip.short': '단기(2~5일)',
      'chip.long': '장기(1주+)',
      'chip.coupon': '소액·쿠폰',
      'chip.mid': '100만~500만',
      'chip.high': '1,000만+',
      'sort.recommended': '추천순',
      'sort.popular': '인기순',
      'sort.newest': '최신순',
      'sort.deadline': '마감 임박순',
      'sort.prize': '상금 높은순',
      'sort.ai': 'AI 효율순',
      'view.aria': '보기 방식',
      'view.cards': '카드 목록',
      'view.calendar': '📅 마감 캘린더',
      'filters.reset': '필터 초기화',
      'cards.aria': '공모전 목록',
      'calendar.aria': '마감 캘린더',
      'cal.prev': '이전 달',
      'cal.next': '다음 달',
      'cal.today': '오늘',

      'empty.title': '조건에 맞는 공모전이 없어요',
      'empty.body': '필터를 하나 풀거나 검색어를 지워보세요.',

      'foot.line': '누구나 참여 가능한 공모전부터 대학생·청소년 대상까지, 주최 측 공고로 확인한 접수 중 공모전을 담았습니다.',
      'foot.asof': '공모전 정보 기준일',
      'foot.sources': '주최사 공고·공식 페이지에서 직접 확인',
      'foot.storage': '찜·지원 완료·메모는 이 브라우저에만 저장되고, 리뷰는 모든 방문자에게 공개돼요.',

      'modal.close': '닫기',
      'modal.title': '개발자 서버비 내주기',
      'modal.body': '공모집이 도움이 됐다면 <b>서버비를 보태 주세요!</b> 보내주신 마음은 <b>공모전 자동 수집</b>과 앱 운영에 쓸게요.',
      'modal.account': '입금 계좌 · KB국민은행',
      'modal.placeholder': '계좌 등록 예정 (관리자 설정)',
      'modal.copy': '복사',
      'modal.copied': '복사됨',
      'modal.foot': '작은 금액도 큰 힘이 됩니다. 공모전 정보는 계속 무료로 열어둘게요.',
      'modal.later': '공모전 계속 보기',

      'toast.copyPlaceholder': '계좌가 아직 등록되지 않았어요 (관리자 설정 대기)',
      'toast.copied': '계좌번호를 복사했어요',
      'toast.copyFail': '복사가 안 됐어요. 길게 눌러 복사해 주세요.',
      'toast.bookmarkOn': '찜했어요 · 내 찜 목록에서 모아 볼 수 있어요',
      'toast.bookmarkOff': '찜 목록에서 뺐어요',
      'toast.doneOn': '지원 완료로 표시했어요',
      'toast.doneOff': '지원 완료를 취소했어요',
      'toast.themeDark': '다크 모드',
      'toast.themeLight': '라이트 모드',
      'toast.reset': '필터를 초기화했어요',
      'toast.installHint': '브라우저 메뉴에서 "홈 화면에 추가"를 선택해 주세요',
      'toast.installed': '공모집을 설치했어요',
      'toast.langKo': '한국어로 표시합니다',
      'toast.langEn': 'Showing in English',
      'toast.ics': '캘린더 파일을 저장했어요 — 파일을 열어서 캘린더에 추가하면 마감 전날 오전 9시에 알림이 와요',
      'toast.icsFail': '캘린더 파일을 만들지 못했어요',

      'tier.coupon': '🎁 소액·쿠폰',
      'tier.mid': '💵 100만~500만',
      'tier.high': '💎 1,000만+',
      'card.prize': '상금',
      'card.deadline': '마감',
      'card.details': '자격·제출물·메모 보기',
      'card.eligibility': '참가 자격',
      'card.submission': '제출물 · 접수 방법',
      'card.ai': 'AI 활용 포인트',
      'card.notes': '참고',
      'card.source': '확인',
      'card.memo': '내 메모',
      'card.memoPlaceholder': '아이디어, 준비물, 제출 계획을 적어두세요',
      'card.memoHint': '이 브라우저에만 저장됩니다.',
      'card.official': '주최 측 공고 ↗',
      'card.noLink': '공식링크 미공개',
      'card.noLinkHint': '주최 측 공식 링크가 아직 확인되지 않았어요. 공고 원문은 주최사 공식 채널에서 확인해 주세요.',
      'toast.noLink': '공식 링크가 아직 확인되지 않았어요',
      'card.bookmark': '찜',
      'card.bookmarked': '찜함',
      'card.markDone': '지원 완료로 표시',
      'card.done': '완료',
      'card.open': '공고 ↗',
      'card.doneShort': '완료',
      'card.prizeCheck': '상금은 공고 확인',
      'card.expand': '상세',
      'card.collapse': '접기',
      'card.ics': 'D-1 알림',
      'card.icsAria': '마감 하루 전 알림을 내 폰 캘린더(.ics)로 저장',
      'card.share': '공유',
      'card.shareAria': '{title} 공유하기',
      'share.site': '공모집 공유',
      'share.siteAria': '공모집 링크 공유하기',
      'share.contestText': '공모집에서 찾은 공모전 · {title} (상금 {prize} · 마감 {deadline} · {ai})',
      'share.siteText': '공모집 — 마감 놓치기 쉬운 공모전만 모아 보는 공모전 트래커',
      'toast.shared': '링크를 복사했어요',
      'review.fab': '리뷰',
      'review.fabAria': '이용자 리뷰 보기·남기기',
      'totop.aria': '맨 위로 이동',
      'dday.bannerAria': '오늘·내일 마감하는 찜한 공모전 보기',
      'dday.dismiss': '알림 숨기기',
      'card.prizeDetail': '상금·혜택',
      'card.koreanOriginal': '원문 한국어',
      'card.kst': '모든 시각은 한국시간(KST) 기준입니다.',

      /* 내 현황판 · 수상 기록 */
      'nav.board': '내 현황',
      'board.openAria': '내 현황판 열기',
      'board.title': '내 현황판',
      'board.sub': '찜 · 지원완료 · 수상까지, 내 공모전 기록',
      'board.back': '전체 목록',
      'board.tabsAria': '현황판 보기',
      'board.tab.target': '찜',
      'board.tab.done': '지원완료',
      'board.tab.award': '수상·성과',
      'board.stat.target': '찜',
      'board.stat.done': '지원완료',
      'board.stat.urgent': '7일 내 마감',
      'board.stat.award': '🏆 수상',
      'board.stat.urgentSub': 'D-7 이내',
      'board.stat.awardSub': '누적 {prize}',
      'board.stat.awardNone': '아직 없음',
      'board.empty.target': '아직 찜한 공모전이 없어요',
      'board.empty.targetHint': '카드에서 찜을 누르면 여기에 모여요.',
      'board.empty.done': '지원완료로 표시한 공모전이 없어요',
      'board.empty.doneHint': '카드에서 완료를 누르면 여기에 모여요.',
      'board.empty.award': '아직 수상 기록이 없어요',
      'board.empty.awardHint': '위의 「＋ 수상 기록하기」나 카드 상세에서 남길 수 있어요.',
      'board.awardCta': '수상 기록하기',
      'board.awardCtaHint': '지원완료한 공모전에 수상 기록을 남겨보세요.',
      'board.needDone': '지원완료한 공모전이 없어도 검색하거나 직접 입력해 기록할 수 있어요',
      'board.pickTitle': '어떤 공모전의 수상을 기록할까요?',
      'board.pickSub': '지원완료한 공모전을 먼저 보여드려요 · 검색하면 전체에서 찾아요',
      'pick.searchLabel': '공모전 이름 검색',
      'pick.searchPlaceholder': '공모전 이름 검색...',
      'pick.hintDone': '지원완료 {n}건 · 검색하면 공모집 전체에서 찾아요',
      'pick.hintNone': '지원완료한 공모전이 아직 없어요 · 검색하거나 직접 입력해 보세요',
      'pick.hintSearch': '전체 {total}건 중 {n}건',
      'pick.noResult': '검색 결과가 없어요',
      'pick.noResultHint': '목록에 없는 공모전이면 아래에서 직접 입력해 기록할 수 있어요.',
      'pick.custom': '목록에 없는 공모전 직접 입력',
      'pick.listAria': '공모전 목록',
      'board.summary': '수상 {n}건 · 누적 상금 {prize}',
      'board.summaryNone': '수상 {n}건',
      'board.rowAria': '{title} 상세 열기',
      'board.rowEdit': '수상 수정',
      'board.rowAward': '수상 기록',
      'board.rowRemove': '빼기',
      'board.rowRemoveAria': '{title} 찜·지원완료에서 빼기',
      'board.note': '이 기록은 현재 브라우저에만 저장돼요',
      'award.kicker': '수상 기록',
      'award.editKicker': '수상 기록 수정',
      'award.rank': '상명',
      'award.rankPlaceholder': '직접 입력 (예: 금상)',
      'award.chipsAria': '상명 빠른 선택',
      'award.prize': '상금',
      'award.prizePlaceholder': '0',
      'award.won': '원',
      'award.prizeHint': '모르거나 상금이 없으면 비워 두세요',
      'award.memo': '한 줄 메모',
      'award.optional': '(선택)',
      'award.memoPlaceholder': '예: 시상식 12/20 · 상금 입금 완료',
      'award.save': '저장',
      'award.delete': '기록 삭제',
      'award.needRank': '상명을 선택하거나 직접 입력해 주세요',
      'award.sub': '마감 {deadline} · {cat}',
      'award.customHeading': '목록에 없는 공모전',
      'award.customSub': '우리 목록에 없어도 수상 기록을 남길 수 있어요',
      'award.customTitle': '공모전 제목',
      'award.customTitlePlaceholder': '예: 전국 대학생 아이디어 공모전',
      'award.customHost': '주최 / 분야',
      'award.customHostPlaceholder': '예: 한국콘텐츠진흥원 · 기획·아이디어',
      'award.needTitle': '공모전 제목을 입력해 주세요',
      'award.customTag': '직접 입력',
      'card.awardAdd': '수상 기록',
      'card.awardEdit': '수상 수정',
      'card.awardShort': '수상',
      'card.awardBadgeAria': '수상 기록 · {rank}',
      'toast.awardSaved': '🏆 {rank} 수상 기록을 저장했어요',
      'toast.awardDeleted': '수상 기록을 지웠어요',

      'spot.aria': '이번 주 추천',
      'spot.title': '이번 주 추천',
      'spot.sub': 'AI로 만들기 좋고 상금도 괜찮은 공모전',
      'spot.top': 'TOP PICK',
      'spot.pick': 'PICK',
      'spot.cta': '자세히',
      'grid.more': '더 보기',
      'grid.moreAria': '공모전 더 보기',

      'ai.optimal': 'AI 제작 최적',
      'ai.assist': 'AI 보조 추천',
      'ai.partial': '일부 활용',
      'ai.none': 'AI 부적합',
      'dday.closed': '마감',
      'dday.today': 'D-DAY',

      'cal.summary': '<b>{month}</b>에 마감하는 공모전 <b>{n}건</b> · 날짜를 누르면 아래 목록으로 이동해요',
      'cal.summaryNone': '<b>{month}</b>에 마감하는 공모전이 없어요',
      'cal.empty': '이 달에 마감하는 공모전이 없어요. 다른 달을 살펴보세요.',
      'cal.prevAria': '이전 달',
      'cal.nextAria': '다음 달',
      'cal.scopeAria': '캘린더 일정 범위',
      'cal.scopeAll': '전체',
      'cal.scopeMine': '내 일정만',
      'cal.summaryMine': '<b>{month}</b>에 내 일정 마감 <b>{n}건</b> · 날짜를 누르면 아래 목록으로 이동해요',
      'cal.mineEmpty': '이 달에 내 찜·지원한 공모전 마감이 없어요. 카드에서 {ico:bookmark}&nbsp;찜하거나 {ico:check}&nbsp;완료로 표시하면 여기에 모여요.',
      'cal.ariaMine': ', 내 일정 {n}건 포함',

      'result.count': '전체 <b>{n}</b>건',
      'result.countQ': '“{q}” <b>{n}</b>건',

      'reviews.title': '이용자 솔직 리뷰',
      'reviews.summary': '리뷰 {n}개 · 평균 {avg}',
      'reviews.summaryOne': '리뷰 1개 · 평균 {avg}',
      'reviews.empty': '첫 리뷰를 기다리고 있어요',
      'reviews.formAria': '리뷰 작성',
      'reviews.starsAria': '별점',
      'reviews.starAria': '별점 {n}점',
      'reviews.ratingAria': '별점 5점 만점에 {n}점',
      'reviews.nickAria': '닉네임',
      'reviews.nickPlaceholder': '닉네임 (비우면 익명)',
      'reviews.textAria': '리뷰 내용',
      'reviews.textPlaceholder': '공모집 써보시니 어떠셨나요? 솔직한 후기를 남겨주세요.',
      'reviews.submit': '리뷰 남기기',
      'reviews.helper': '리뷰는 모든 방문자에게 공개돼요 · 이 브라우저에도 저장됩니다',
      'reviews.anonymous': '익명',
      'reviews.delete': '삭제',
      'reviews.deleteAria': '내 리뷰 삭제',
      'toast.reviewEmpty': '리뷰 내용을 적어 주세요',
      'toast.reviewPosted': '리뷰를 남겼어요 · 고마워요!',
      'toast.reviewDeleted': '리뷰를 삭제했어요',

      'load.title': '공모전 데이터를 불러오지 못했어요',
      'load.body': 'data/contests.json 파일을 읽을 수 없습니다. 로컬에서 열었다면 간단한 웹 서버로 실행해 주세요.',
      'load.retry': '다시 시도',

      /* 모바일(≤640px) 앱형 UI */
      'm.tabs.aria': '주요 화면',
      'm.tab.home': '홈',
      'm.tab.search': '검색',
      'm.tab.saved': '내 찜',
      'm.tab.cal': '달력',
      'm.tab.board': '내 현황',
      'm.searchPlaceholder': '공모전, 주최사, 키워드 검색',
      'm.popular': '인기 검색어',
      'm.cancel': '취소',
      'm.back': '뒤로',
      'm.chip.all': '전체',
      'm.chip.d7': 'D-7',
      'm.chip.ai': 'AI 가능',
      'm.chip.high': '고액상금',
      'm.count': '접수 중 <b>{n}</b>개 · 오늘 마감 <b>{today}</b>',
      'm.countSaved': '찜한 공모전 <b>{n}</b>개',
      'm.resultQ': '‘{q}’ 검색 결과 <b>{n}</b>개',
      'm.filter': '필터',
      'm.filterReset': '초기화',
      'm.filterAriaBtn': '필터 열기',
      'm.sortAria': '정렬·필터 열기',
      'm.apply': '<span><b>{n}</b>개 결과 보기</span>',
      'm.f.cat': '분야',
      'm.f.effort': '소요시간',
      'm.f.prize': '상금',
      'm.f.ai': 'AI 활용',
      'm.f.elig': '참가 대상',
      'm.f.sort': '정렬',
      'm.ai.all': '전체',
      'm.ai.opt': 'AI 최적',
      'm.ai.assist': 'AI 보조 추천',
      'm.ai.partial': '일부 활용',
      'm.aiScore': '{label} · {n}점',
      'm.lbl.prize': '상금·혜택',
      'm.lbl.elig': '참가 자격',
      'm.lbl.deadline': '마감',
      'm.lbl.submit': '제출 방법',
      'm.lbl.ai': 'AI 포인트',
      'm.lbl.note': '참고',
      'm.lbl.source': '확인',
      'm.prizeEyebrow': '총 상금',
      'm.goOfficial': '공식 사이트 가기',
      'm.heartAria': '{title} 찜하기',
      'm.doneOff': '지원완료',
      'm.doneOn': '✓ 지원완료',
      'm.seg.aria': '내 찜 · 지원완료 보기',
      'm.reviewEntry': '리뷰 보기·남기기',
      'm.host': '주최',
      'm.sheetAria': '{title} 상세'
    },

    en: {
      'doc.title': 'GongmoZip — AI & Open Contest Tracker',
      'brand.name': 'GongmoZip',
      'a11y.skip': 'Skip to content',
      'install.aria': 'Install app',
      'theme.toDark': 'Switch to dark mode',
      'theme.toLight': 'Switch to light mode',
      'tip.short': 'Tip',
      'tip.aria': 'Buy the developer a coffee',

      'hero.line1': 'GongmoZip.',
      'hero.line2': '<b>{n}</b> open contests, right now.',
      'hero.day.sun': '<b>{n}</b> open contests, right now.',
      'hero.day.tue': '<b>{ai}</b> AI-ready contests right now.',
      'hero.day.wed': '<b>{high}</b> contests with ₩10M+ prizes.',
      'hero.day.thu': 'From quick wins to major prizes — <b>{n}</b> open.',
      'hero.day.fri': '<b>{u}</b> deadlines closing soon.',
      'hero.day.sat': '<b>{n}</b> open contests for the weekend.',
      'hero.hint': 'Save the ones you like and track deadlines on the calendar',
      'hero.meta': '<b>{n}</b> open · <b>{u}</b> due within 10 days · saved <b>{t}</b> · done <b>{d}</b>',
      'hero.perchHop': 'Boing — the baby balls hopped',

      'nav.all': 'All',
      'nav.target': 'Saved',
      'nav.done': 'Done',
      'nav.calendar': 'Calendar',
      'bar.ai': 'AI-ready',
      'bar.filter': 'Filters',
      'bar.sort': 'Sort',

      'toolbar.aria': 'Search and filters',
      'search.placeholder': 'Search title, organizer, deliverables',
      'search.aria': 'Search contests',
      'search.clear': 'Clear search',
      'chips.category': 'Category',
      'tabs.status': 'Status',
      'tab.all': 'All',
      'tab.ai': 'AI-ready',
      'tab.target': 'Bookmarked',
      'tab.done': 'Submitted',
      'filter.effort': 'Time',
      'filter.prize': 'Prize',
      'filter.elig': 'Who can enter',
      'filter.sort': 'Sort',
      'filter.aiNote': 'AI labels reflect our reading of the notice; check the official notice for final rules.',
      'chip.all': 'All',
      'chip.instant': '5 min–1 day',
      'chip.short': 'Short (2–5 days)',
      'chip.long': 'Long (1 week+)',
      'chip.coupon': 'Small & coupons',
      'chip.mid': '₩1M–5M',
      'chip.high': '₩10M+',
      'sort.recommended': 'Recommended',
      'sort.popular': 'Popular',
      'sort.newest': 'Newest',
      'sort.deadline': 'Deadline',
      'sort.prize': 'Highest prize',
      'sort.ai': 'AI efficiency',
      'view.aria': 'View mode',
      'view.cards': 'Cards',
      'view.calendar': '📅 Deadline calendar',
      'filters.reset': 'Reset filters',
      'cards.aria': 'Contest list',
      'calendar.aria': 'Deadline calendar',
      'cal.prev': 'Previous month',
      'cal.next': 'Next month',
      'cal.today': 'Today',

      'empty.title': 'No contests match your filters',
      'empty.body': 'Try clearing a filter or the search.',

      'foot.line': 'open contests from anyone-can-enter to student and youth categories, each checked on the organizer’s notice.',
      'foot.asof': 'Contest data as of',
      'foot.sources': 'each checked on the organizer’s notice or official page',
      'foot.storage': 'Bookmarks, submitted marks and notes stay in this browser; reviews are shown to everyone.',

      'modal.close': 'Close',
      'modal.title': 'Buy the developer a coffee',
      'modal.body': 'If GongmoZip helped you, <b>chip in for the server bill!</b> Your support goes to <b>automatic contest collection</b> and keeping the app running.',
      'modal.account': 'Bank account · KB Kookmin Bank',
      'modal.placeholder': 'Account coming soon (set by admin)',
      'modal.copy': 'Copy',
      'modal.copied': 'Copied',
      'modal.foot': 'Every little bit helps. Contest info stays free.',
      'modal.later': 'Back to contests',

      'toast.copyPlaceholder': 'No bank account registered yet (waiting for admin)',
      'toast.copied': 'Account number copied',
      'toast.copyFail': 'Copy failed. Press and hold to copy.',
      'toast.bookmarkOn': 'Bookmarked — find it under Bookmarked',
      'toast.bookmarkOff': 'Removed from bookmarks',
      'toast.doneOn': 'Marked as submitted',
      'toast.doneOff': 'Submission mark removed',
      'toast.themeDark': 'Dark mode',
      'toast.themeLight': 'Light mode',
      'toast.reset': 'Filters reset',
      'toast.installHint': 'Choose “Add to Home Screen” from your browser menu',
      'toast.installed': 'GongmoZip installed',
      'toast.langKo': '한국어로 표시합니다',
      'toast.langEn': 'Showing in English',
      'toast.ics': 'Calendar file saved — open it to add to your calendar for a 9:00 AM D-1 reminder',
      'toast.icsFail': 'Could not create the calendar file',

      'tier.coupon': '🎁 Small',
      'tier.mid': '💵 ₩1–5M',
      'tier.high': '💎 ₩10M+',
      'card.prize': 'Prize',
      'card.deadline': 'Deadline',
      'card.details': 'Eligibility, deliverables & note',
      'card.eligibility': 'Eligibility',
      'card.submission': 'Deliverables & how to enter',
      'card.ai': 'AI angle',
      'card.notes': 'Notes',
      'card.source': 'Checked',
      'card.memo': 'My note',
      'card.memoPlaceholder': 'Ideas, materials, submission plan…',
      'card.memoHint': 'Saved only in this browser.',
      'card.official': "Organizer's notice ↗",
      'card.noLink': 'No official link',
      'card.noLinkHint': 'The organizer’s official link has not been confirmed yet — check the organizer’s own channel for the notice.',
      'toast.noLink': 'No official link confirmed yet',
      'card.bookmark': 'Save',
      'card.bookmarked': 'Saved',
      'card.markDone': 'Mark as submitted',
      'card.done': 'Done',
      'card.open': 'Notice ↗',
      'card.doneShort': 'Done',
      'card.prizeCheck': 'Prize on notice',
      'card.expand': 'Details',
      'card.collapse': 'Close',
      'card.ics': 'D-1 reminder',
      'card.icsAria': 'Save a one-day-before reminder to your phone calendar (.ics)',
      'card.share': 'Share',
      'card.shareAria': 'Share {title}',
      'share.site': 'Share GongmoZip',
      'share.siteAria': 'Share the GongmoZip link',
      'share.contestText': 'Found on GongmoZip · {title} (prize {prize} · deadline {deadline} · {ai})',
      'share.siteText': 'GongmoZip — a tracker for contests worth entering before the deadline',
      'toast.shared': 'Link copied',
      'review.fab': 'Reviews',
      'review.fabAria': 'Read or write a review',
      'totop.aria': 'Back to top',
      'dday.bannerAria': 'Show saved contests closing today or tomorrow',
      'dday.dismiss': 'Dismiss reminder',
      'card.prizeDetail': 'Prize & benefits',
      'card.koreanOriginal': 'Korean original',
      'card.kst': 'All times are Korea Standard Time (KST).',

      /* personal board · awards */
      'nav.board': 'My board',
      'board.openAria': 'Open my board',
      'board.title': 'My board',
      'board.sub': 'Saved, entered and won — all in one place',
      'board.back': 'All contests',
      'board.tabsAria': 'Board views',
      'board.tab.target': 'Saved',
      'board.tab.done': 'Entered',
      'board.tab.award': 'Awards',
      'board.stat.target': 'Saved',
      'board.stat.done': 'Entered',
      'board.stat.urgent': 'Due in 7 days',
      'board.stat.award': '🏆 Awards',
      'board.stat.urgentSub': 'D-7 or less',
      'board.stat.awardSub': 'Total {prize}',
      'board.stat.awardNone': 'None yet',
      'board.empty.target': 'Nothing saved yet',
      'board.empty.targetHint': 'Tap Save on a card and it shows up here.',
      'board.empty.done': 'Nothing marked as entered yet',
      'board.empty.doneHint': 'Tap Done on a card and it shows up here.',
      'board.empty.award': 'No awards recorded yet',
      'board.empty.awardHint': 'Use “＋ Record an award” above, or a contest card.',
      'board.awardCta': 'Record an award',
      'board.awardCtaHint': 'Add an award to a contest you entered.',
      'board.needDone': 'No entered contest needed — search or add your own.',
      'board.pickTitle': 'Which contest won?',
      'board.pickSub': 'Contests you entered show first · search finds any contest',
      'pick.searchLabel': 'Search contests',
      'pick.searchPlaceholder': 'Search contest name...',
      'pick.hintDone': '{n} entered · search all of GongmoZip',
      'pick.hintNone': 'Nothing entered yet · search or add your own',
      'pick.hintSearch': '{n} of {total}',
      'pick.noResult': 'No contests found',
      'pick.noResultHint': 'If it is not in the list, add it yourself below.',
      'pick.custom': 'Add a contest not listed',
      'pick.listAria': 'Contest list',
      'board.summary': '{n} awards · {prize} total',
      'board.summaryNone': '{n} awards',
      'board.rowAria': 'Open {title}',
      'board.rowEdit': 'Edit award',
      'board.rowAward': 'Record award',
      'board.rowRemove': 'Remove',
      'board.rowRemoveAria': 'Remove {title} from saved and done',
      'board.note': 'This is stored in this browser only',
      'award.kicker': 'Award',
      'award.editKicker': 'Edit award',
      'award.rank': 'Award name',
      'award.rankPlaceholder': 'Type your own (e.g. Gold)',
      'award.chipsAria': 'Quick award names',
      'award.prize': 'Prize money',
      'award.prizePlaceholder': '0',
      'award.won': 'KRW',
      'award.prizeHint': 'Leave empty if unknown or no cash prize',
      'award.memo': 'One-line note',
      'award.optional': '(optional)',
      'award.memoPlaceholder': 'e.g. Ceremony 12/20 · prize paid',
      'award.save': 'Save',
      'award.delete': 'Delete record',
      'award.needRank': 'Pick an award name or type one',
      'award.sub': 'Deadline {deadline} · {cat}',
      'award.customHeading': 'Contest not listed',
      'award.customSub': 'Record an award for a contest we do not list',
      'award.customTitle': 'Contest title',
      'award.customTitlePlaceholder': 'e.g. National student idea contest',
      'award.customHost': 'Host / field',
      'award.customHostPlaceholder': 'e.g. KOCCA · Ideas',
      'award.needTitle': 'Enter the contest title',
      'award.customTag': 'Custom',
      'card.awardAdd': 'Add award',
      'card.awardEdit': 'Edit award',
      'card.awardShort': 'Award',
      'card.awardBadgeAria': 'Award · {rank}',
      'toast.awardSaved': '🏆 Saved your {rank} award',
      'toast.awardDeleted': 'Award record deleted',

      'spot.aria': "This week's picks",
      'spot.title': "This week's picks",
      'spot.sub': 'Good to make with AI, with a prize worth it',
      'spot.top': 'TOP PICK',
      'spot.pick': 'PICK',
      'spot.cta': 'Details',
      'grid.more': 'Show more',
      'grid.moreAria': 'Show more contests',

      'ai.optimal': 'AI-ready',
      'ai.assist': 'AI-assisted',
      'ai.partial': 'Partly AI',
      'ai.none': 'Not AI-friendly',
      'dday.closed': 'Closed',
      'dday.today': 'D-DAY',

      'cal.summary': '<b>{month}</b> · <b>{n}</b> deadlines — tap a date to jump to the list',
      'cal.summaryNone': 'No deadlines in <b>{month}</b>',
      'cal.empty': 'No deadlines this month. Try another month.',
      'cal.prevAria': 'Previous month',
      'cal.nextAria': 'Next month',
      'cal.scopeAria': 'Calendar scope',
      'cal.scopeAll': 'All',
      'cal.scopeMine': 'My schedule',
      'cal.summaryMine': '<b>{month}</b> · <b>{n}</b> of my deadlines — tap a date to jump to the list',
      'cal.mineEmpty': 'None of your saved or submitted contests close this month. Tap {ico:bookmark}&nbsp;Save or {ico:check}&nbsp;Done on a card and they will show up here.',
      'cal.ariaMine': ', {n} saved',

      'result.count': '<b>{n}</b> results',
      'result.countQ': '“{q}” · <b>{n}</b> results',

      'reviews.title': 'User Reviews',
      'reviews.summary': '{n} reviews · {avg} avg',
      'reviews.summaryOne': '1 review · {avg} avg',
      'reviews.empty': 'Be the first to review',
      'reviews.formAria': 'Write a review',
      'reviews.starsAria': 'Rating',
      'reviews.starAria': '{n} out of 5 stars',
      'reviews.ratingAria': 'Rated {n} out of 5',
      'reviews.nickAria': 'Nickname',
      'reviews.nickPlaceholder': 'Nickname (optional)',
      'reviews.textAria': 'Review',
      'reviews.textPlaceholder': 'How has GongmoZip been? Leave an honest review.',
      'reviews.submit': 'Post review',
      'reviews.helper': 'Reviews are shown to everyone · also saved in this browser',
      'reviews.anonymous': 'Anonymous',
      'reviews.delete': 'Delete',
      'reviews.deleteAria': 'Delete my review',
      'toast.reviewEmpty': 'Please write your review first',
      'toast.reviewPosted': 'Review posted — thank you!',
      'toast.reviewDeleted': 'Review deleted',

      'load.title': 'Could not load contest data',
      'load.body': 'data/contests.json could not be read. If you opened the file locally, run a simple web server.',
      'load.retry': 'Try again',

      /* Mobile (≤640px) app-like UI */
      'm.tabs.aria': 'Main screens',
      'm.tab.home': 'Home',
      'm.tab.search': 'Search',
      'm.tab.saved': 'Saved',
      'm.tab.cal': 'Calendar',
      'm.tab.board': 'Stats',
      'm.searchPlaceholder': 'Search contests, hosts, keywords',
      'm.popular': 'Popular searches',
      'm.cancel': 'Cancel',
      'm.back': 'Back',
      'm.chip.all': 'All',
      'm.chip.d7': 'D-7',
      'm.chip.ai': 'AI-ready',
      'm.chip.high': 'Big prize',
      'm.count': '<b>{n}</b> open · <b>{today}</b> closing today',
      'm.countSaved': '<b>{n}</b> saved contests',
      'm.resultQ': '“{q}” · <b>{n}</b> results',
      'm.filter': 'Filter',
      'm.filterReset': 'Reset',
      'm.filterAriaBtn': 'Open filters',
      'm.sortAria': 'Sort and filter',
      'm.apply': '<span>Show <b>{n}</b> results</span>',
      'm.f.cat': 'Category',
      'm.f.effort': 'Time needed',
      'm.f.prize': 'Prize',
      'm.f.ai': 'AI fit',
      'm.f.elig': 'Who can enter',
      'm.f.sort': 'Sort',
      'm.ai.all': 'All',
      'm.ai.opt': 'AI-ready',
      'm.ai.assist': 'AI-assisted',
      'm.ai.partial': 'Partly AI',
      'm.aiScore': '{label} · {n}/100',
      'm.lbl.prize': 'Prize',
      'm.lbl.elig': 'Eligibility',
      'm.lbl.deadline': 'Deadline',
      'm.lbl.submit': 'Submission',
      'm.lbl.ai': 'AI tips',
      'm.lbl.note': 'Notes',
      'm.lbl.source': 'Checked',
      'm.prizeEyebrow': 'Total prize',
      'm.goOfficial': 'Official site',
      'm.heartAria': 'Save {title}',
      'm.doneOff': 'Submitted',
      'm.doneOn': '✓ Submitted',
      'm.seg.aria': 'Saved and submitted',
      'm.reviewEntry': 'Reviews',
      'm.host': 'Host',
      'm.sheetAria': '{title} details'
    }
  };

  function t(key, vars) {
    var lang = state && state.lang === 'en' ? 'en' : 'ko';
    var str;
    // 주간 큐레이션 문구가 들어오면 기본 문구 대신 사용
    if (SPOTLIGHT && SPOTLIGHT.copy && SPOTLIGHT.copy[key]) {
      var alt = SPOTLIGHT.copy[key];
      str = (lang === 'en' ? alt.en : alt.ko) || alt.ko || alt.en;
    }
    if (str === undefined) {
      var dict = I18N[lang] || I18N.ko;
      str = Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : I18N.ko[key];
    }
    if (str === undefined) return key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        str = str.split('{' + k + '}').join(String(vars[k]));
      });
    }
    return str;
  }

  /* 사전 문구 안의 {ico:bookmark} · {ico:check} → 카드와 같은 인라인 SVG (HTML 반환) */
  function i18nInline(key, vars) {
    return t(key, vars).replace(/\{ico:(bookmark|check)\}/g, function (m, name) {
      return inlineIcon(name);
    });
  }

  /* ---------------- state ---------------- */
  var today = startOfDay(new Date());

  var state = {
    lang: 'ko',
    cat: '전체',
    status: 'all',
    ai: false,               // AI 최적 게이트 — 지금 보는 상태(내 찜·지원완료·캘린더) 위에 겸쳐 건다
    aiClass: 'all',          // 모바일 필터: 전체 / AI 보조 추천 / 일부 활용 (AI 최적은 ai 불리언)
    within: 'all',           // 모바일 필터: 전체 / D-7 이내 마감
    effort: 'all',
    prize: 'all',
    elig: 'all',
    sort: 'deadline',
    q: '',
    shown: PAGE_SIZE,
    view: 'cards',
    month: new Date(today.getFullYear(), today.getMonth(), 1),
    selectedDay: null,
    calScope: 'all'          // 캘린더 안쪽 [전체 / 내 일정만] — 상단 내비와는 별개
  };

  var CONTESTS = [];
  var lastIcsName = '';        // 마지막으로 만든 .ics 파일 이름 (점검용)
  var bannerDismissedOn = '';   // D-1 배너를 숨긴 날짜 (YYYY-MM-DD)
  var openCards = Object.create(null);
  var noteTimers = Object.create(null);
  var toastTimer = null;
  var pagingSig = '';   // 필터·검색·정렬이 바뀌면 페이지를 처음부터 다시 보여줌
  var mSearchOpen = false;   // 모바일 검색 모드(≤640px 전용)
  var resetAllFn = null;     // bind() 안의 resetAll — 모바일 필터 시트 초기화에서 부른다

  /* ---------------- storage ---------------- */
  function readStore(name, fallback) {
    try {
      var raw = localStorage.getItem(KEY + name);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }
  function writeStore(name, value) {
    try {
      localStorage.setItem(KEY + name, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  var targets = new Set((readStore('target', []) || []).map(String));
  var dones = new Set((readStore('done', []) || []).map(String));
  var notes = readStore('notes', {}) || {};

  /* ---------------- 찜·지원완료 스냅샷 (snapshots) ----------------
     찜하거나 지원완료로 표시한 공모전의 가벼운 사본을 이 브라우저에 남겨 둔다.
     공모전이 data/contests.json 에서 빠지거나 마감이 지나도 내 현황판(찜·지원완료 탭)에서
     [마감] 배지와 함께 남아 수상 기록·빼기를 할 수 있게 하기 위해서다.
       localStorage 'gongmoZip:v1:snapshots' = { [id]: { id, title, title_en, organizer,
         organizer_en, deadline, prize, prize_en, official_url, category } } */
  function snapshotOf(c) {
    return {
      id: String(c.id === undefined || c.id === null ? '' : c.id),
      title: String(c.title || ''),
      title_en: String(c.title_en || ''),
      organizer: String(c.organizer || ''),
      organizer_en: String(c.organizer_en || ''),
      deadline: String(c.deadline || ''),
      prize: String(c.prize || ''),
      prize_en: String(c.prize_en || ''),
      official_url: String(c.official_url || ''),
      category: String(c.category || '')
    };
  }

  function normalizeSnapshots(raw) {
    var out = {};
    if (!raw || typeof raw !== 'object' || Object.prototype.toString.call(raw) === '[object Array]') return out;
    Object.keys(raw).forEach(function (k) {
      var s = raw[k];
      if (!s || typeof s !== 'object') return;
      var id = String(s.id || k);
      if (!id) return;
      out[id] = snapshotOf({ id: id, title: s.title, title_en: s.title_en, organizer: s.organizer,
        organizer_en: s.organizer_en, deadline: s.deadline, prize: s.prize, prize_en: s.prize_en,
        official_url: s.official_url, category: s.category });
    });
    return out;
  }

  var snapshots = normalizeSnapshots(readStore('snapshots', {}));

  function saveSnapshots() { return writeStore('snapshots', snapshots); }

  /* 스냅샷으로 공모전 모양의 객체 — 목록에서 사라진 공모전을 현황판·수상에서 다룰 때 쓴다 */
  function snapshotContest(s) {
    var c = snapshotOf(s);
    c._snapshot = true;
    return c;
  }

  /* 목록(CONTESTS) 또는 스냅샷에서 찾는다 — 목록이 우선 */
  function contestAny(id) {
    var key = String(id === undefined || id === null ? '' : id);
    var c = contestById(key);
    if (c) return c;
    return snapshots[key] ? snapshotContest(snapshots[key]) : null;
  }

  function rememberSnapshot(id) {
    var key = String(id);
    var c = contestById(key);
    if (!c) return false;               // 목록에 없는 id 는 저장할 스냅샷이 없다
    snapshots[key] = snapshotOf(c);
    saveSnapshots();
    return true;
  }

  /* 찜·지원완료·수상 어디에도 걸리지 않은 스냅샷을 정리한다 */
  function pruneSnapshots() {
    var changed = false;
    Object.keys(snapshots).forEach(function (id) {
      if (!targets.has(id) && !dones.has(id) && !awards[id]) { delete snapshots[id]; changed = true; }
    });
    if (changed) saveSnapshots();
    return changed;
  }

  /* 로드 직후(그리고 시드 적용 뒤) 한 번:
     · 찜·지원완료 중 현재 목록에 있는 공모전의 스냅샷을 채워 둔다(곧 마감·삭제돼도 남게)
     · 목록에도 스냅샷에도 없는 고아 id 는 찜·지원완료에서 지운다
     · 필요 없는 스냅샷은 정리한다 */
  function syncSnapshotsWithData() {
    if (!CONTESTS.length) return false;
    var changedT = false, changedD = false, changedS = false;
    function syncSet(set) {
      var dirty = false;
      Array.from(set).forEach(function (rawId) {
        var id = String(rawId);
        var c = contestById(id);
        if (c) {
          var snap = snapshotOf(c);
          if (!snapshots[id] || JSON.stringify(snapshots[id]) !== JSON.stringify(snap)) {
            snapshots[id] = snap;
            changedS = true;
          }
        } else if (!snapshots[id]) {
          set.delete(id);
          dirty = true;
        }
      });
      return dirty;
    }
    if (syncSet(targets)) changedT = true;
    if (syncSet(dones)) changedD = true;
    Object.keys(snapshots).forEach(function (id) {
      if (!targets.has(id) && !dones.has(id) && !awards[id]) { delete snapshots[id]; changedS = true; }
    });
    if (changedT) saveTargets();
    if (changedD) saveDones();
    if (changedS) saveSnapshots();
    return changedT || changedD || changedS;
  }

  function saveTargets() { writeStore('target', Array.from(targets)); }
  function saveDones() { writeStore('done', Array.from(dones)); }
  function saveNotes() { writeStore('notes', notes); }

  /* ---------------- 수상 기록 (awards) ----------------
     localStorage 'gongmoZip:v1:awards' =
       { [contestId]: { rank, prizeWon, memo, recordedAt } }
     목록에 없는 공모전(외부·과거 공모전)은 같은 저장소에 custom: true 항목으로 들어간다:
       { ['custom_' + timestamp]: { custom: true, title, host, rank, prizeWon, memo, recordedAt } }
     찜·완료·메모와 똑같이 이 브라우저에만 남는다. 서버로 나가는 값이 없다. */
  var CUSTOM_PREFIX = 'custom_';
  function squeeze(v) { return String(v === undefined || v === null ? '' : v).replace(/\s+/g, ' ').trim(); }

  function normalizeAwards(raw) {
    var out = {};
    if (!raw || typeof raw !== 'object' || Object.prototype.toString.call(raw) === '[object Array]') return out;
    Object.keys(raw).forEach(function (k) {
      var v = raw[k];
      if (!v || typeof v !== 'object') return;
      var rank = squeeze(v.rank).slice(0, 24);
      if (!rank) return;
      var prize = Math.round(Number(v.prizeWon) || 0);
      var entry = {
        rank: rank,
        prizeWon: prize > 0 ? prize : 0,
        memo: squeeze(v.memo).slice(0, 60),
        recordedAt: String(v.recordedAt || '')
      };
      if (v.custom === true || String(k).indexOf(CUSTOM_PREFIX) === 0) {
        var title = squeeze(v.title).slice(0, 80);
        if (!title) return;                 // 제목 없는 직접 입력 기록은 버린다
        entry.custom = true;
        entry.title = title;
        entry.host = squeeze(v.host).slice(0, 40);
      }
      out[String(k)] = entry;
    });
    return out;
  }

  var awards = normalizeAwards(readStore('awards', {}));

  function saveAwards() { return writeStore('awards', awards); }
  function awardOf(id) { return awards[String(id)] || null; }
  function isCustomAward(id) { var a = awards[String(id)]; return !!(a && a.custom); }

  /* 직접 입력한 수상 기록을 목록·카드와 같은 모양으로 다루기 위한 가짜 공모전 객체 */
  function customContest(id, aw) {
    return {
      id: String(id), custom: true,
      title: aw.title, title_en: aw.title,
      organizer: aw.host || '', organizer_en: aw.host || '',
      deadline: '', category: ''
    };
  }

  /* 수상 기록이 있는 id (데이터에서 사라진 공모전은 제외하고 목록을 만든다)
     직접 입력한 기록은 마감일이 없으니 기록한 날짜로 자리를 잡는다. */
  function awardEntries() {
    var out = [];
    Object.keys(awards).forEach(function (id) {
      var aw = awards[id];
      if (aw.custom) { out.push({ contest: customContest(id, aw), award: aw, custom: true }); return; }
      /* 목록에 없어진 공모전도 찜·지원완료 스냅샷이 있으면 수상 기록을 그대로 보여 준다 */
      var c = contestAny(id);
      if (c) out.push({ contest: c, award: aw, custom: false });
    });
    out.sort(function (a, b) {
      var da = a.custom ? Math.round(Date.parse(a.award.recordedAt) || 0) : parseDate(a.contest.deadline).getTime();
      var db = b.custom ? Math.round(Date.parse(b.award.recordedAt) || 0) : parseDate(b.contest.deadline).getTime();
      if (!isFinite(da)) da = 0;
      if (!isFinite(db)) db = 0;
      if (da !== db) return db - da;                       // 최근 마감·최근 기록이 위로
      return (b.award.prizeWon || 0) - (a.award.prizeWon || 0);
    });
    return out;
  }

  function awardTotals() {
    var entries = awardEntries();
    var prize = 0;
    entries.forEach(function (e) { prize += Number(e.award.prizeWon) || 0; });
    return { count: entries.length, prize: prize };
  }

  /* 7일 안에 마감하는 찜 (오늘 포함 D-7) */
  function targetsDueSoon() {
    return CONTESTS.filter(function (c) {
      if (!targets.has(c.id)) return false;
      var d = ddayOf(c.deadline);
      return d >= 0 && d <= 7;
    }).sort(function (a, b) { return parseDate(a.deadline) - parseDate(b.deadline); });
  }

  function comma(n) {
    var v = Math.max(0, Math.round(Number(n) || 0));
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function won(n) { return '₩' + comma(n); }

  /* 현황판 4칸 요약 — 찜·지원완료 수는 각 탭에 실제로 그려지는 행 수(활성 + 마감 스냅샷)와 같다 */
  function boardStats() {
    var aw = awardTotals();
    return {
      target: boardCounts('target'),
      done: boardCounts('done'),
      urgent: targetsDueSoon().length,
      awards: aw.count,
      prize: aw.prize
    };
  }

  /* 목록에서 지금 열려 있는(카드로 보이는) 찜·지원완료 수 — 히어로 한 줄 숫자 */
  function openSavedCounts() {
    var t = 0, d = 0;
    var list = openContests();
    for (var i = 0; i < list.length; i++) {
      if (targets.has(list[i].id)) t++;
      if (dones.has(list[i].id)) d++;
    }
    return { target: t, done: d };
  }

  /* ---------------- reviews (이용자 솔직 리뷰) ----------------
     이 브라우저(localStorage 'gongmoZip:v1:reviews')에 항상 저장하고,
     같은 내용을 Supabase 공유 저장소(gongmozip_reviews)에도 보내고 불러옵니다:
       GET  /rest/v1/gongmozip_reviews?select=…&order=created_at.desc  (최신순)
       POST /rest/v1/gongmozip_reviews  Prefer: return=representation
     공유 저장소가 막힌 화면(미니앱 미리보기 등)에서는 요청만 조용히 실패하고
     로컬 저장본만으로 그대로 동작합니다.
     window.GONGMOZIP_REVIEW_ENDPOINT 를 직접 지정하면 그 주소를 대신 씁니다. */
  var REVIEW_MAX_TEXT = 200;
  var REVIEW_MAX_NICK = 24;
  var REVIEW_ENDPOINT = '';
  if (typeof window !== 'undefined' && typeof window.GONGMOZIP_REVIEW_ENDPOINT === 'string') {
    REVIEW_ENDPOINT = window.GONGMOZIP_REVIEW_ENDPOINT.replace(/\s+/g, '');
  }

  /* ---------------- Supabase (리뷰 저장·조회 + 익명 통계) ----------------
     프로젝트: gongmozip — https://ivihcewzvcqurvmqwgqv.supabase.co
       · gongmozip_reviews : public SELECT · INSERT  (id, created_at, rating, nickname, body)
       · gongmozip_events  : public INSERT           (id, created_at, event_type, target)
     publishable key 는 브라우저에 실려도 되는 공개 키이고(권한은 RLS 가 정한다),
     개인정보(IP·이름·이메일·기기 정보 원본)는 어디에도 보내지 않는다.
     이벤트에는 이 브라우저에만 저장되는 익명 랜덤 방문자 ID(8자)와 모바일/PC 구분만
     target 문자열에 덧붙인다 (아래 encodeEventTarget 참고).
     미리보기 미니앱처럼 네트워크가 막힌 화면에서는 모든 요청이 조용히 실패하고
     localStorage 만으로 그대로 동작한다. */
  var SUPABASE_URL = 'https://ivihcewzvcqurvmqwgqv.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_mdPCf9QjjvbQzy54puNE9A_ovkRvqUV';
  var SB_REVIEWS = SUPABASE_URL + '/rest/v1/gongmozip_reviews';
  var SB_EVENTS = SUPABASE_URL + '/rest/v1/gongmozip_events';

  function sbHeaders() {
    return { 'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY };
  }

  /* ---------------- 익명 방문자 ID · 기기 구분 · 유입/환경 · 행동 이벤트 ----------------
     gongmozip_events 테이블에는 id·created_at·event_type·target 두 칸(스키마 변경 없음)만 있고,
     앱에 스키마를 바꿀 권한이 없으므로 target 문자열에 key=value 를 규칙적으로 이어 붙인다.

     [표기 규칙]
       · page_view      → "<경로>?v=<8>&d=<m|p>&ref=<유입>&env=<os-br>&lang=<2자>&new=<1|0>&land=<경로>"
                          예) /?contest=171&v=abcd2345&d=m&ref=instagram&env=ios-insta&lang=ko&new=1&land=/?contest=171
       · 그 밖의 이벤트 → "<원래target>|v=<8자>|d=<m|p>"  (target이 비면 "v=..|d=..")
         · search        → "<검색어(소문자, 2~40자)>|v=..|d=.."            인기 검색어
         · filter        → "k=<kind>|val=<값>|v=..|d=.."                  카테고리·필터·정렬·상태·보기 전환
         · dwell         → "sec=<정수>|v=..|d=.."                          누적 체류 초(화면을 떠날 때)
         · scroll_depth  → "p=<25|50|75|100>|v=..|d=.."                  페이지 방문당 단계별 1회
         · bookmark_add / bookmark_remove / done_add / done_remove → "<공모전id>|v=..|d=.."
         · detail_open / official_click / ics_click / share_click     → "<공모전id(또는 kind:id)>|v=..|d=.."
         · donate_open / donate_copy / review_open / contact_click   → "<아주 짧은 위치 라벨>|v=..|d=.."
         · setting       → "k=<theme|lang>|val=<값>|v=..|d=.."
         · load_more     → "n=<지금까지 보인 카드 수>|v=..|d=.."
         · pwa_install   → "prompt|installed|v=..|d=.."
       d=m 모바일(뷰포트 ≤ 768px 또는 모바일 UA), d=p PC·기타.
       v 는 localStorage 'gongmoZip:v1:visitorId' 에 최초 1회 만든 익명 랜덤 8자(소문자·숫자).
     [개인정보] IP·이름·이메일·정확한 위치·기기 지문·쿠키는 보내지 않는다. UA 는 OS·브라우저
     이름(os-br)으로만 줄여 보내고 원문 UA 는 저장하지 않는다. 검색어는 사용자가 검색창에
     직접 입력한 말만 보낸다.
     [제외] file://, localhost·127.0.0.1·사설망, ?notrack=1, navigator.webdriver(자동화),
     검색 크롤러 UA 는 어떤 이벤트도 보내지 않는다(테스트·봇 오염 방지). */
  var VISITOR_KEY = 'gongmoZip:v1:visitorId';
  var VISITOR_ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789';
  var VISITOR_RE = /^[a-z0-9]{8,12}$/;
  var CRAWLER_RE = /Googlebot|bingbot|Yeti|NaverBot|Daumoa|Slurp|DuckDuckBot|Baiduspider|YandexBot|Applebot|AhrefsBot|SemrushBot|MJ12bot|DotBot|PetalBot|facebookexternalhit|Twitterbot|Discordbot|Slackbot|TelegramBot|Embedly|Iframely|AdsBot-Google|Mediapartners-Google|Google-InspectionTool/i;
  var NOT_HEADLESS_RE = /HeadlessChrome|PhantomJS|puppeteer|playwright|Selenium|webdriver/i;
  var visitorIdCache = '';
  var visitorWasNew = false;
  var firstPageSeen = false;        // 이 페이지 실행에서 첫 page_view 에만 new=1 을 싣는다
  var recentEvents = [];            // 점검용 최근 이벤트 메모(최대 80개, 밖으로 나가지 않음)

  function randomVisitorId() {
    var out = '', i;
    try {
      if (typeof crypto !== 'undefined' && crypto && crypto.getRandomValues && typeof Uint8Array !== 'undefined') {
        var buf = new Uint8Array(8);
        crypto.getRandomValues(buf);
        for (i = 0; i < 8; i++) out += VISITOR_ALPHABET.charAt(buf[i] % VISITOR_ALPHABET.length);
        return out;
      }
    } catch (e) { out = ''; }
    for (i = 0; i < 8; i++) out += VISITOR_ALPHABET.charAt(Math.floor(Math.random() * VISITOR_ALPHABET.length));
    return out;
  }

  function visitorId() {
    if (visitorIdCache) return visitorIdCache;
    var stored = '';
    var existed = false;
    try {
      stored = String(localStorage.getItem(VISITOR_KEY) || '');
      existed = VISITOR_RE.test(stored);
    } catch (e) { stored = ''; existed = false; }
    if (!existed) {
      stored = randomVisitorId();
      try { localStorage.setItem(VISITOR_KEY, stored); } catch (e) { /* 저장소가 막힌 화면: 이번 실행 동안만 유지 */ }
    }
    visitorWasNew = !existed;          // 이 브라우저에서 처음 만든 방문자 ID → page_view 의 new=1
    visitorIdCache = stored;
    return stored;
  }

  function userAgentString() {
    try {
      return (typeof navigator !== 'undefined' && navigator && navigator.userAgent) ? String(navigator.userAgent) : '';
    } catch (e) { return ''; }
  }

  function isCrawler() {
    var ua = userAgentString();
    return !!ua && (CRAWLER_RE.test(ua) || NOT_HEADLESS_RE.test(ua));
  }

  function urlLocation() {
    try { return (typeof location !== 'undefined' && location) ? location : null; } catch (e) { return null; }
  }

  function urlSearch() {
    var loc = urlLocation();
    try { return String((loc && loc.search) || ''); } catch (e) { return ''; }
  }

  function queryParam(name) {
    var s = urlSearch();
    var m = new RegExp('[?&]' + name + '=([^&#]*)').exec(s);
    if (!m) return '';
    try { return decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { return m[1]; }
  }

  function isPrivateHost(host) {
    var h = String(host || '').toLowerCase();
    if (!h) return true;                               // 호스트를 모르는 화면(file:// 등)도 제외
    if (h === 'localhost' || h === '127.0.0.1' || h === '0.0.0.0' || h === '::1' || h === '[::1]' || h === '::') return true;
    if (/^127\./.test(h) || /^10\./.test(h) || /^192\.168\./.test(h)) return true;
    if (/^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(h)) return true;
    if (/\.local$/.test(h) || /\.test$/.test(h) || /\.localhost$/.test(h)) return true;
    return false;
  }

  /* 테스트·봇·로컬 미리보기에서는 Supabase 로 아무것도 보내지 않는다 */
  function trackingDisabled() {
    try {
      if (isCrawler()) return true;
      var loc = urlLocation();
      if (!loc) return true;
      if (String(loc.protocol || '') === 'file:') return true;
      if (isPrivateHost(loc.hostname)) return true;
      var nt = queryParam('notrack');
      if (nt === '1' || nt === 'true' || nt === 'yes') return true;
      if (typeof navigator !== 'undefined' && navigator && navigator.webdriver === true) return true;
    } catch (e) { return true; }
    return false;
  }

  function deviceKind() {
    var ua = userAgentString();
    try {
      if (/Mobi|Android|iPhone|iPad|iPod|Windows Phone|IEMobile|Opera Mini/i.test(ua)) return 'm';
      if (/Macintosh/i.test(ua) && typeof navigator !== 'undefined' && Number(navigator.maxTouchPoints) > 1) return 'm';  // iPad(데스크톱 모드)
      var w = (typeof window !== 'undefined' && window) ? Number(window.innerWidth) : 0;
      if (w > 0 && w <= 768) return 'm';
    } catch (e) { /* 기본값 */ }
    return 'p';
  }

  /* OS · 브라우저(인앱 포함) 짧은 라벨 — 예: ios-safari, ios-insta, and-chrome, and-kakao, win-chrome, mac-safari */
  function envLabel() {
    var ua = userAgentString();
    if (!ua) return 'other';
    var touch = 0;
    try { touch = (typeof navigator !== 'undefined' && navigator) ? Number(navigator.maxTouchPoints) || 0 : 0; } catch (e) { touch = 0; }
    var os = 'other';
    if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && touch > 1)) os = 'ios';
    else if (/Android/i.test(ua)) os = 'and';
    else if (/Windows/i.test(ua)) os = 'win';
    else if (/Macintosh|Mac OS X/i.test(ua)) os = 'mac';
    else if (/CrOS/i.test(ua)) os = 'chromeos';
    else if (/Linux/i.test(ua)) os = 'linux';
    var br = 'other';
    if (/KAKAOTALK/i.test(ua)) br = 'kakao';
    else if (/Instagram/i.test(ua)) br = 'insta';
    else if (/NAVER\(/i.test(ua) || /NaverApp/i.test(ua)) br = 'naver';
    else if (/FBAN|FBAV|FB_IAB|FBIOS/i.test(ua)) br = 'facebook';
    else if (/\bLine\//i.test(ua)) br = 'line';
    else if (/DaumApps|\bDaum\b/i.test(ua)) br = 'daum';
    else if (/Threads/i.test(ua)) br = 'threads';
    else if (/Twitter/i.test(ua)) br = 'twitter';
    else if (/MicroMessenger/i.test(ua)) br = 'wechat';
    else if (/Edg(?:A|iOS)?\//i.test(ua)) br = 'edge';
    else if (/OPR\/|Opera/i.test(ua)) br = 'opera';
    else if (/SamsungBrowser/i.test(ua)) br = 'samsung';
    else if (/FxiOS|Firefox\//i.test(ua)) br = 'firefox';
    else if (/CriOS|Chrome\/|Chromium\//i.test(ua)) br = 'chrome';
    else if (/Safari\//i.test(ua)) br = 'safari';
    return os + '-' + br;
  }

  function langLabel() {
    var l = '';
    try { l = String((typeof navigator !== 'undefined' && navigator && navigator.language) || '').toLowerCase(); } catch (e) { l = ''; }
    var m = /^([a-z]{2,3})/.exec(l);
    return m ? m[1] : 'unknown';
  }

  function hostOf(url) {
    var s = String(url || '').trim();
    if (!s) return '';
    try { return String(new URL(s).hostname || '').toLowerCase().replace(/^www\./, ''); } catch (e) { /* URL 미지원 환경 */ }
    var m = /^[a-z][a-z0-9+.-]*:\/\/([^\/?#:]+)/i.exec(s);
    if (m) return m[1].toLowerCase().replace(/^www\./, '');
    return s.toLowerCase().replace(/[^a-z0-9.-]/g, '').replace(/^www\./, '');
  }

  /* 유입 라벨 정규화: utm_source 또는 document.referrer 호스트 → 짧은 라벨 */
  function normalizeRef(source) {
    var raw = String(source || '').trim().toLowerCase();
    if (!raw) return 'direct';
    var host = hostOf(raw);
    var key = (host || raw).replace(/^(m|l|lm)\./, '');
    var rules = [
      [/^(ig|insta|instagram|instagram\.com)$/, 'instagram'],
      [/^(th|threads|threads\.net|threads\.com|threadsapp)$/, 'threads'],
      [/^(kakao|kakaotalk|kakao\.com|k\.kakao\.com|story\.kakao\.com|pf\.kakao\.com)$/, 'kakao'],
      [/^(naver|naver\.com|search\.naver\.com|naver\.me|blog\.naver\.com|cafe\.naver\.com|inflow\.naver\.com)$/, 'naver'],
      [/^(google|google\.[a-z.]+)$/, 'google'],
      [/^(daum|daum\.net|search\.daum\.net|v\.daum\.net|blog\.daum\.net)$/, 'daum'],
      [/^(twitter|t\.co|twitter\.com|x\.com|mobile\.twitter\.com)$/, 'twitter'],
      [/^(youtube|youtu\.be|youtube\.com|m\.youtube\.com)$/, 'youtube'],
      [/^(facebook|fb|fb\.com|facebook\.com|l\.facebook\.com)$/, 'facebook'],
      [/^(gongmozip|gongmozip-kr\.vercel\.app|choi8606\.github\.io)$/, 'gongmozip'],
      [/^(discord|discord\.com|discord\.gg)$/, 'discord'],
      [/^(linktr\.ee)$/, 'linktr.ee']
    ];
    for (var i = 0; i < rules.length; i++) {
      if (rules[i][0].test(key)) return rules[i][1];
    }
    var out = String(host || raw).replace(/[^a-z0-9.-]/g, '').slice(0, 40);
    return out || 'other';
  }

  function refLabel() {
    var utm = queryParam('utm_source').trim().toLowerCase();
    if (utm) return normalizeRef(utm);
    var ref = '';
    try { ref = String((typeof document !== 'undefined' && document && document.referrer) || ''); } catch (e) { ref = ''; }
    if (!ref) return 'direct';
    var host = hostOf(ref);
    if (!host) return 'direct';
    var loc = urlLocation();
    try {
      if (loc && host === String(loc.hostname || '').toLowerCase().replace(/^www\./, '')) return 'gongmozip';
    } catch (e) { /* noop */ }
    return normalizeRef(host);
  }

  /* 첫 착지 경로 — 예: / 또는 /?contest=171 */
  function landingLabel() {
    var path = pagePath();
    var id = '';
    try { id = contestIdFromUrl(); } catch (e) { id = ''; }
    var land = path + (id ? '?contest=' + id : '');
    land = String(land).replace(/[&\s|#]/g, '').slice(0, 80);
    return land || '/';
  }

  function encodeEventTarget(type, target) {
    var base = (target == null) ? '' : String(target);
    var v = visitorId();
    var d = deviceKind();
    if (type === 'page_view') {
      var isNew = visitorWasNew && !firstPageSeen;
      firstPageSeen = true;
      return base + (base.indexOf('?') === -1 ? '?' : '&') + 'v=' + v + '&d=' + d +
        '&ref=' + refLabel() + '&env=' + envLabel() + '&lang=' + langLabel() +
        '&new=' + (isNew ? '1' : '0') + '&land=' + landingLabel();
    }
    return (base ? base + '|' : '') + 'v=' + v + '|d=' + d;
  }

  /* 이벤트 기록 — fire-and-forget. 실패해도 화면·동작에는 아무 영향이 없다.
     keepalive:true 라서 pagehide·visibilitychange 시점에도 요청이 끊기지 않는다. */
  function trackEvent(type, target) {
    if (!type) return false;
    if (trackingDisabled()) return false;
    try {
      var finalTarget = encodeEventTarget(type, target);
      var head = sbHeaders();
      head['Content-Type'] = 'application/json';
      head['Prefer'] = 'return=minimal';
      fetch(SB_EVENTS, {
        method: 'POST',
        headers: head,
        body: JSON.stringify({ event_type: String(type), target: finalTarget == null ? '' : String(finalTarget) }),
        keepalive: true
      }).catch(function () { /* 조용히 무시 */ });
      recentEvents.push({ event_type: String(type), target: String(finalTarget) });
      if (recentEvents.length > 80) recentEvents.shift();
      return true;
    } catch (e) { return false; /* 네트워크가 막힌 화면 */ }
  }

  /* 필터·설정 같은 key=value 이벤트의 target 만들기 — 값 안의 | 는 / 로, 공백은 _ 로 */
  function kvTarget(kind, val) {
    var k = String(kind == null ? '' : kind).replace(/[|=&\s]/g, '');
    var v = String(val == null ? '' : val).replace(/\|/g, '/').replace(/\s+/g, '_').slice(0, 40);
    return k ? ('k=' + k + '|val=' + v) : '';
  }
  function trackFilter(kind, val) {
    var tg = kvTarget(kind, val);
    if (tg) trackEvent('filter', tg);
  }
  function trackSetting(kind, val) {
    var tg = kvTarget(kind, val);
    if (tg) trackEvent('setting', tg);
  }

  /* ---------------- 체류 시간 · 스크롤 깊이 (익명, 이 페이지 방문 동안만 메모리에 유지) ---------------- */
  var engagement = {
    started: false,
    activeMs: 0,
    since: 0,
    lastDwellSec: -1,
    scrollMarks: {},
    scrollQueued: false
  };
  function nowMs() { try { return Date.now ? Date.now() : (new Date()).getTime(); } catch (e) { return 0; } }

  function pauseActive() {
    if (engagement.since) {
      var dt = nowMs() - engagement.since;
      if (dt > 0) engagement.activeMs += dt;
      engagement.since = 0;
    }
  }

  /* 누적 체류 초 — 화면을 숨기거나 떠날 때 1초 이상 쌓였고 지난 전송과 다를 때만 */
  function sendDwell() {
    var sec = Math.floor(engagement.activeMs / 1000);
    if (sec < 1) return false;
    if (sec === engagement.lastDwellSec) return false;
    engagement.lastDwellSec = sec;
    return trackEvent('dwell', 'sec=' + sec);
  }

  function onVisibilityChange() {
    try {
      var hidden = (document.visibilityState === 'hidden') || document.hidden === true;
      if (hidden) {
        pauseActive();
        sendDwell();
      } else if (engagement.started) {
        engagement.since = nowMs();
      }
    } catch (e) { /* noop */ }
  }

  function onPageHide() {
    if (!engagement.started) return;
    pauseActive();
    sendDwell();
  }

  function scrollPercent() {
    try {
      var doc = document.documentElement || document.body;
      if (!doc) return 0;
      var win = (typeof window !== 'undefined' && window) ? window : null;
      var top = win ? Number(win.pageYOffset || win.scrollY || 0) : 0;
      var h = win ? Number(win.innerHeight || 0) : 0;
      var sh = Number(doc.scrollHeight || 0);
      if (!sh || !h) return 0;
      var max = sh - h;
      if (max <= 0) return 100;
      return Math.max(0, Math.min(100, Math.round(((top + h) / sh) * 100)));
    } catch (e) { return 0; }
  }

  function onScroll() {
    if (!engagement.started || engagement.scrollQueued) return;
    engagement.scrollQueued = true;
    var run = function () {
      engagement.scrollQueued = false;
      var p = scrollPercent();
      var marks = [25, 50, 75, 100];
      for (var i = 0; i < marks.length; i++) {
        if (p >= marks[i] && !engagement.scrollMarks[marks[i]]) {
          engagement.scrollMarks[marks[i]] = true;
          trackEvent('scroll_depth', 'p=' + marks[i]);
        }
      }
    };
    try {
      if (typeof window !== 'undefined' && window && typeof window.requestAnimationFrame === 'function') window.requestAnimationFrame(run);
      else setTimeout(run, 120);
    } catch (e) { run(); }
  }

  function engagementStart() {
    if (engagement.started) return;
    engagement.started = true;
    engagement.since = nowMs();
    try { if (document && document.addEventListener) document.addEventListener('visibilitychange', onVisibilityChange); } catch (e) { /* noop */ }
    try {
      if (typeof window !== 'undefined' && window && window.addEventListener) {
        window.addEventListener('pagehide', onPageHide);
        window.addEventListener('beforeunload', onPageHide);
        try { window.addEventListener('scroll', onScroll, { passive: true }); } catch (e2) { window.addEventListener('scroll', onScroll); }
      }
    } catch (e) { /* noop */ }
  }

  function pagePath() {
    try { return String(location.pathname || '/') || '/'; } catch (e) { return '/'; }
  }

  var reviewRating = 5;                       // 작성 중인 별점 (기본 5점)
  var reviews = normalizeReviews(readStore('reviews', []));   // 최신순

  function reviewId() {
    return 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
  function cleanLine(s, max) {
    return String(s === undefined || s === null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, max);
  }
  function normalizeReview(r) {
    if (!r || typeof r !== 'object') return null;
    var text = cleanLine(r.text, REVIEW_MAX_TEXT);
    if (!text) return null;                                  // 빈 리뷰는 저장·렌더하지 않음
    var rating = Math.round(Number(r.rating));
    if (!(rating >= 1 && rating <= 5)) rating = 5;
    var date = String(r.date || '');
    return {
      id: String(r.id || reviewId()),
      sid: r.sid === undefined || r.sid === null ? '' : String(r.sid),   // 공유 저장소(Supabase) 행 id
      rating: rating,
      nickname: cleanLine(r.nickname, REVIEW_MAX_NICK),
      text: text,
      date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : dayKey(new Date()),
      ts: Number(r.ts) || 0,
      mine: r.mine !== false                                 // 이 브라우저에서 쓴 리뷰만 삭제 가능
    };
  }
  function normalizeReviews(list) {
    if (!Array.isArray(list)) return [];
    var out = [], seen = {};
    list.forEach(function (item) {
      var r = normalizeReview(item);
      if (!r || seen[r.id]) return;
      seen[r.id] = true;
      out.push(r);
    });
    return out;
  }
  function saveReviews() { writeStore('reviews', reviews); }

  function reviewStats() {
    var n = reviews.length, sum = 0;
    reviews.forEach(function (r) { sum += r.rating; });
    return { count: n, avg: n ? Math.round((sum / n) * 10) / 10 : 0 };
  }

  var REVIEW_STAR = '<svg class="ico-star" viewBox="0 0 20 20" width="15" height="15" aria-hidden="true" fill="none" ' +
    'stroke="currentColor" stroke-width="1.4" stroke-linejoin="round">' +
    '<path d="M10 2.6l2.3 4.7 5.2.8-3.8 3.7.9 5.2-4.7-2.5-4.7 2.5.9-5.2L2.5 8.1l5.2-.8z"/></svg>';

  function reviewStarRow(rating) {
    var out = '';
    for (var i = 1; i <= 5; i++) {
      out += '<span class="rstar' + (i <= rating ? ' is-on' : '') + '">' + REVIEW_STAR + '</span>';
    }
    return out;
  }

  function reviewCardHtml(r) {
    var nick = r.nickname ? esc(r.nickname) : esc(t('reviews.anonymous'));
    return '<li class="review">' +
      '<div class="review__top">' +
        '<p class="review__stars" role="img" aria-label="' + esc(t('reviews.ratingAria', { n: r.rating })) + '">' +
          reviewStarRow(r.rating) + '</p>' +
        '<p class="review__who"><span class="review__nick">' + nick + '</span>' +
          '<span class="review__date">' + esc(r.date) + '</span></p>' +
        (r.mine
          ? '<button class="review__del" type="button" data-review-del="' + esc(r.id) + '" aria-label="' + esc(t('reviews.deleteAria')) + '">' + esc(t('reviews.delete')) + '</button>'
          : '') +
      '</div>' +
      '<p class="review__text">' + esc(r.text) + '</p>' +
    '</li>';
  }

  function syncReviewStars() {
    var group = document.getElementById('reviewStars');
    if (group) group.setAttribute('aria-label', t('reviews.starsAria'));
    var label = document.getElementById('reviewStarsLabel');
    if (label) label.textContent = t('reviews.starsAria');
    document.querySelectorAll('#reviewStars button').forEach(function (btn) {
      var v = Number(btn.getAttribute('data-star')) || 0;
      btn.setAttribute('aria-pressed', v <= reviewRating ? 'true' : 'false');
      btn.setAttribute('aria-label', t('reviews.starAria', { n: v }));
    });
  }

  function renderReviews() {
    var stats = reviewStats();

    setText('reviewsTitleText', t('reviews.title'));
    var pill = document.getElementById('reviewsSummary');
    if (pill) {
      if (!stats.count) {
        pill.textContent = t('reviews.empty');
      } else {
        pill.textContent = t(stats.count === 1 ? 'reviews.summaryOne' : 'reviews.summary', {
          n: stats.count,
          avg: (Math.round(stats.avg * 10) / 10).toFixed(1)
        });
      }
      pill.classList.toggle('is-empty', !stats.count);
    }

    var form = document.getElementById('reviewForm');
    if (form) form.setAttribute('aria-label', t('reviews.formAria'));
    var nick = document.getElementById('reviewNick');
    if (nick) {
      nick.setAttribute('maxlength', String(REVIEW_MAX_NICK));
      nick.setAttribute('placeholder', t('reviews.nickPlaceholder'));
      nick.setAttribute('aria-label', t('reviews.nickAria'));
    }
    var text = document.getElementById('reviewText');
    if (text) {
      text.setAttribute('maxlength', String(REVIEW_MAX_TEXT));
      text.setAttribute('placeholder', t('reviews.textPlaceholder'));
      text.setAttribute('aria-label', t('reviews.textAria'));
    }
    setText('reviewSubmit', t('reviews.submit'));
    setText('reviewsHelper', t('reviews.helper'));

    syncReviewStars();

    var list = document.getElementById('reviewList');
    if (list) {
      list.hidden = !stats.count;
      list.innerHTML = reviews.map(reviewCardHtml).join('');
    }

    /* 플로팅 리뷰 버튼: 라벨·개수·열림 상태를 항상 현재 상태로 */
    var fab = document.getElementById('reviewFab');
    if (fab) {
      fab.setAttribute('aria-label', t('review.fabAria'));
      fab.setAttribute('aria-expanded', isReviewOpen() ? 'true' : 'false');
    }
    var fabLabel = document.querySelector('#reviewFab .fab__label');
    if (fabLabel) fabLabel.textContent = t('review.fab');
    var fabCount = document.getElementById('reviewFabCount');
    if (fabCount) {
      fabCount.textContent = String(stats.count);
      fabCount.hidden = !stats.count;
    }
  }

  function setReviewRating(n) {
    var v = Math.round(Number(n));
    if (!(v >= 1 && v <= 5)) return;
    reviewRating = v;
    syncReviewStars();
  }

  /* 모달 안에서는 토스트가 백드롭에 가려지므로 같은 문구를 안에도 보여 준다 */
  function reviewNote(msg) {
    var el = document.getElementById('reviewMsg');
    if (!el) return;
    el.textContent = msg || '';
    el.hidden = !msg;
  }

  function submitReview(ev) {
    if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
    var textEl = document.getElementById('reviewText');
    var nickEl = document.getElementById('reviewNick');
    var text = cleanLine(textEl ? textEl.value : '', REVIEW_MAX_TEXT);
    if (!text) {
      toast(t('toast.reviewEmpty'));
      reviewNote(t('toast.reviewEmpty'));
      if (textEl && textEl.focus) textEl.focus();
      return null;
    }
    var now = new Date();
    var entry = {
      id: reviewId(),
      rating: reviewRating,
      nickname: cleanLine(nickEl ? nickEl.value : '', REVIEW_MAX_NICK),
      text: text,
      date: dayKey(now),
      ts: now.getTime(),
      mine: true
    };
    reviews.unshift(entry);
    saveReviews();
    reviewRating = 5;
    if (textEl) textEl.value = '';
    renderReviews();
    toast(t('toast.reviewPosted'));
    reviewNote(t('toast.reviewPosted'));
    postReviewRemote(entry);
    return entry;
  }

  function deleteReview(id) {
    var target = null;
    reviews = reviews.filter(function (r) {
      if (r.id === String(id) && r.mine) { target = r; return false; }
      return true;
    });
    if (!target) return false;
    saveReviews();
    renderReviews();
    toast(t('toast.reviewDeleted'));
    removeReviewRemote(target.id);
    return true;
  }

  /* 공유 저장소 경로 — 기본은 Supabase REST, window.GONGMOZIP_REVIEW_ENDPOINT 가 있으면 그 주소 */
  function reviewRemoteUrl() { return REVIEW_ENDPOINT || SB_REVIEWS; }

  function reviewPayload(entry) {
    return REVIEW_ENDPOINT
      ? { rating: entry.rating, nickname: entry.nickname, text: entry.text }
      : { rating: entry.rating, nickname: entry.nickname, body: entry.text };
  }

  function postReviewRemote(entry) {
    if (!entry) return;
    try {
      var head = sbHeaders();
      head['Content-Type'] = 'application/json';
      head['Prefer'] = 'return=representation';
      fetch(reviewRemoteUrl(), {
        method: 'POST',
        headers: head,
        body: JSON.stringify(reviewPayload(entry))
      }).then(function (res) {
        return res && res.ok && typeof res.json === 'function' ? res.json() : null;
      }).then(function (row) {
        var saved = Array.isArray(row) ? row[0] : row;
        if (!saved || saved.id === undefined || saved.id === null) return;
        // 같은 리뷰가 공유 목록에서 한 번 더 보이지 않도록 서버 id 를 기억한다
        reviews.forEach(function (r) { if (r.id === entry.id) r.sid = String(saved.id); });
        saveReviews();
      }).catch(function () { /* 로컬 저장본은 그대로 둔다 */ });
    } catch (e) { /* 로컬 저장본은 그대로 둔다 */ }
  }
  /* Supabase 의 gongmozip_reviews 는 SELECT·INSERT 만 열려 있다(RLS).
     그래서 서버 쪽 삭제는 하지 않는다 — 내 브라우저 저장본에서만 지운다. */
  function removeReviewRemote(id) {
    if (!REVIEW_ENDPOINT) return;
    try {
      fetch(REVIEW_ENDPOINT.replace(/\/$/, '') + '/' + encodeURIComponent(id), { method: 'DELETE' })
        .catch(function () {});
    } catch (e) { /* noop */ }
  }

  /* 공유 저장소 행 → 리뷰 객체 (created_at → date·ts, body → text) */
  function rowToReview(row) {
    if (!row || typeof row !== 'object') return null;
    var created = String(row.created_at || '');
    var date = /^\d{4}-\d{2}-\d{2}/.test(created) ? created.slice(0, 10) : dayKey(new Date());
    var sid = row.id === undefined || row.id === null ? '' : String(row.id);
    return {
      id: 's' + (sid || (date + '-' + Math.random().toString(36).slice(2, 7))),
      sid: sid,
      rating: row.rating,
      nickname: row.nickname,
      text: row.body !== undefined && row.body !== null ? row.body : row.text,
      date: date,
      ts: Date.parse(created) || 0,
      mine: false
    };
  }

  /* 같은 목록인지 (불필요하게 저장본을 다시 쓰지 않기 위해) */
  function sameReviewList(a, b) {
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) {
      if (a[i].id !== b[i].id || (a[i].sid || '') !== (b[i].sid || '')) return false;
    }
    return true;
  }

  function loadReviewsRemote() {
    var url = reviewRemoteUrl();
    if (!url) return;
    try {
      var head = sbHeaders();
      head['Accept'] = 'application/json';
      var req = REVIEW_ENDPOINT
        ? url
        : url + '?select=id,created_at,rating,nickname,body&order=created_at.desc&limit=100';
      fetch(req, { headers: head })
        .then(function (res) { return res && res.ok ? res.json() : null; })
        .then(function (data) {
          var list = Array.isArray(data) ? data : (data && Array.isArray(data.reviews) ? data.reviews : null);
          if (!list) return;
          var mine = reviews.filter(function (r) { return r.mine; });
          var mineSid = {};
          mine.forEach(function (r) { if (r.sid) mineSid[String(r.sid)] = true; });
          var shared = list.map(rowToReview).filter(function (r) {
            return r && !(r.sid && mineSid[r.sid]);
          });
          var merged = normalizeReviews(mine.concat(shared));
          if (sameReviewList(merged, reviews)) return;   // 바뀐 게 없으면 저장본을 건드리지 않는다
          reviews = merged;
          saveReviews();
          renderReviews();
        })
        .catch(function () { /* 공유 저장소가 없거나 막혀도 로컬 리뷰로 동작 */ });
    } catch (e) { /* noop */ }
  }

  /* ---------------- helpers ---------------- */
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function parseDate(s) {
    var p = String(s).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function dayKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  function ddayOf(deadline) {
    return Math.round((parseDate(deadline) - today) / 86400000);
  }
  function ddayLabel(deadline) {
    var d = ddayOf(deadline);
    if (d < 0) return t('dday.closed');
    if (d === 0) return t('dday.today');
    return 'D-' + d;
  }
  /* 카드 눈썹의 날짜 — 해가 바뀌는 마감은 '27.01-18' 처럼 연도를 붙인다 */
  function deadlineShort(deadline) {
    var d = parseDate(deadline);
    var mmdd = String(deadline).slice(5);
    if (d.getFullYear() !== today.getFullYear()) return String(d.getFullYear()).slice(2) + '.' + mmdd;
    return mmdd;
  }
  function aiLabel(score) {
    if (score >= AI_GATE) return t('ai.optimal');
    if (score >= 60) return t('ai.assist');
    if (score >= 30) return t('ai.partial');
    return t('ai.none');
  }
  function isEn() { return state.lang === 'en'; }

  function catLabel(cat) {
    if (cat === '전체') return isEn() ? 'All' : '전체';
    if (isEn()) return CATEGORY_EN[cat] || cat; // 국제 공모전은 category_en 그대로 노출
    return cat;
  }
  function catLabelFor(c) {
    if (isEn() && c.category_en) return c.category_en;
    return catLabel(c.category);
  }
  /* 분야 → 짧은 식별자 토큰 (카드·칩의 data-tint 값) */
  function catTint(cat) {
    return CAT_TINT[cat] || 'all';
  }
  function effortLabel(id) {
    for (var i = 0; i < EFFORTS.length; i++) {
      if (EFFORTS[i].id === id) return isEn() ? EFFORTS[i].en : EFFORTS[i].ko;
    }
    return id;
  }
  function tierLabel(id) {
    if (id === 'high') return t('tier.high');
    if (id === 'mid') return t('tier.mid');
    return t('tier.coupon');
  }
  function hasEn(obj, field) {
    return isEn() && !!obj[field + '_en'];
  }
  function pick(obj, field) {
    if (hasEn(obj, field)) return obj[field + '_en'];
    return obj[field];
  }
  function formatDeadline(c) {
    if (!isEn()) return c.deadline_time;
    var d = parseDate(c.deadline);
    var base = MONTH_EN_S[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
    var m = String(c.deadline_time || '').match(/(\d{1,2}:\d{2})/);
    if (m) base += ' · ' + m[1] + ' KST';
    return base;
  }
  function validUrl(u) {
    var s = String(u || '').trim();
    return /^https?:\/\//i.test(s) ? s : '';
  }
  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }

  /* 히어로 헤드라인용 HTML: "1,000만" 처럼 천 단위 쉼표가 든 숫자 토큰은
     줄바꿈 계산에서 "1," / "000만" 으로 갈라지지 않도록 통째로 nowrap 스팬에 담는다.
     (사파리의 text-wrap: balance 가 쉼표 뒤에서 끊어 버리는 문제 방지) */
  var HERO_NUM_RE = /\d[\d,]*(?:\.\d+)?(?:만|억|조|천|백|분|초|명|개|팀|회|차|위|%|M|K)?/g;
  function heroCopyHTML(s) {
    var src = String(s === undefined || s === null ? '' : s), out = '', last = 0, m;
    HERO_NUM_RE.lastIndex = 0;
    while ((m = HERO_NUM_RE.exec(src))) {
      out += esc(src.slice(last, m.index)) + '<span class="hero__num">' + esc(m[0]) + '</span>';
      last = m.index + m[0].length;
    }
    return out + esc(src.slice(last));
  }
  /* 이미 HTML 인 문구(요일 로테이션 <b> 등)에서 텍스트 구간의 숫자만 감싼다 */
  function wrapHeroNums(html) {
    return String(html === undefined || html === null ? '' : html)
      .split(/(<[^>]+>)/).map(function (part) {
        if (part.charAt(0) === '<') return part;
        return part.replace(HERO_NUM_RE, function (m) {
          return '<span class="hero__num">' + m + '</span>';
        });
      }).join('');
  }

  function toast(msg, icon) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    // 아이콘은 글자 앞에 따로 끼워 넣는다 (텍스트 노드는 그대로 → 스크린리더·복사 안전)
    if (icon && el.insertAdjacentHTML) el.insertAdjacentHTML('afterbegin', inlineIcon(icon));
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-on'); }, 2000);
  }

  /* ---------------- theme ---------------- */
  function systemTheme() {
    try {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch (e) {
      return 'light';
    }
  }
  function storedTheme() {
    var v = readStore('theme', null);
    return (v === 'dark' || v === 'light') ? v : null;
  }
  function currentTheme() {
    return storedTheme() || systemTheme();
  }
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var btn = document.getElementById('themeBtn');
    if (btn) {
      var dark = theme === 'dark';
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      var label = dark ? t('theme.toLight') : t('theme.toDark');
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
    }
  }
  function toggleTheme() {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    writeStore('theme', next);
    applyTheme(next);
    toast(next === 'dark' ? t('toast.themeDark') : t('toast.themeLight'));
    trackSetting('theme', next);
  }

  /* ---------------- language ---------------- */
  function setLang(lang, opts) {
    var next = lang === 'en' ? 'en' : 'ko';
    var changed = next !== state.lang;
    state.lang = next;
    writeStore('lang', next);
    if (document.documentElement) document.documentElement.setAttribute('lang', next === 'en' ? 'en' : 'ko');
    document.title = t('doc.title');

    // 정적 라벨 (사전 문자열에 <b> 등 마크업이 포함될 수 있어 innerHTML 사용)
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      el.innerHTML = t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });

    // 히어로 아기 공: 글자가 바뀌었으니(한/영) 새 글자 위로 다시 앉힌다
    if (document.getElementById('gmzPerch')) gmzLayout(false);

    // 언어 토글 상태
    document.querySelectorAll('#langToggle button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === next ? 'true' : 'false');
    });

    // 후원 계좌 플레이스홀더
    var acc = document.getElementById('accountNumber');
    if (acc && acc.getAttribute('data-placeholder') === 'true') {
      acc.textContent = t('modal.placeholder');
    }
    var copy = document.getElementById('copyAccount');
    if (copy && !copy.classList.contains('is-copied')) copy.textContent = t('modal.copy');

    renderReviews();
    if (isBoardOpen()) renderBoard();
    if (isAwardPickOpen()) renderAwardPickList();
    if (isAwardOpen()) {
      renderAwardChips();
      setAwardKicker(!!awardOf(awardTarget));
      syncAwardSub();
    }

    applyTheme(currentTheme());
    updateInstallLabels();
    if (CONTESTS.length) render();
    if (changed && opts && opts.announce) {
      toast(next === 'en' ? t('toast.langEn') : t('toast.langKo'));
    }
  }

  /* ---------------- data load ---------------- */
  function buildSearch(c) {
    return norm([
      c.title, c.title_en, c.organizer, c.organizer_en,
      c.submission, c.submission_en, c.eligibility, c.eligibility_en,
      c.ai_fit, c.ai_fit_en, c.prize, c.prize_en, c.note, c.note_en,
      c.category, CATEGORY_EN[c.category] || '', (c.tags || []).join(' ')
    ].join(' '));
  }

  function loadData() {
    // 미리보기(미니앱) 빌드에서는 data.js 가 window.__CONTESTS__ 로 데이터를 넣습니다.
    if (typeof window !== 'undefined' && Array.isArray(window.__CONTESTS__)) {
      CONTESTS = window.__CONTESTS__.map(function (c) {
        c.id = String(c.id);
        c._search = buildSearch(c);
        return c;
      });
      return Promise.resolve();
    }
    return fetch(DATA_URL, { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!Array.isArray(data) || !data.length) throw new Error('empty data');
        CONTESTS = data.map(function (c) {
          c.id = String(c.id);
          c._search = buildSearch(c);
          return c;
        });
      });
  }

  /* ---------------- scores (추천순 · 인기순) ----------------
     추천순: AI 효율·상금·참여 난이도·응모 자격을 고루 본 점수 (잘 만들 수 있고 값어치 있고 해볼 만한 공모전)
     인기순: 주최 인지도·상금 규모·응모 폭이 큰 대표 공모전을 위로 (플래그십·화제작) */
  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

  function prizeScore(c) {
    var p = Number(c.prize_max) || 0;
    if (p <= 0) return 0;
    // ₩10,000 → 0 · ₩1M → 0.5 · ₩10M → 0.75 · ₩100M → 1 (로그 스케일)
    return clamp01((Math.log(p) / Math.LN10 - 4) / 4);
  }
  function effortScore(c) {
    if (c.effort === 'instant') return 1;
    if (c.effort === 'long') return 0.35;
    return 0.75; // short (2~5일)
  }
  function reachScore(c) {
    var g = c.eligibility_group || 'public';
    if (g === 'public') return 1;
    if (g === 'student') return 0.65;
    return 0.25;
  }
  var MAJOR_ORG_RE = /(SBS|KBS|MBC|JTBC|CJ|삼성|Samsung|현대|Hyundai|LG|SK|롯데|Lotte|신세계|카카오|Kakao|네이버|Naver|무신사|포스코|한화|GS|이마트|배달의민족|토스|KB|신한|우리은행|하나|농협|구글|Google|마이크로소프트|Microsoft|아마존|Amazon|테슬라|엔비디아|메타|Meta|유니클로|나이키|아디다스|스타벅스|맥도날드|세븐일레븐|GS25|CU|이케아)/i;
  var PUBLIC_ORG_RE = /(정부|부\b|청\b|위원회|공사|공단|재단|연구원|대학교|협회|시청|도청|구청|군청|광역시|특별시|진흥|사무국|Ministry|Agency|Institute|Foundation|University|Council|Office|Committee)/i;
  function profileScore(c) {
    var org = String(c.organizer || '');
    if (MAJOR_ORG_RE.test(org)) return 1;
    if (PUBLIC_ORG_RE.test(org)) return 0.7;
    return 0.35;
  }
  function recommendScore(c) {
    var ai = clamp01((Number(c.ai_score) || 0) / 100);
    var s = 0.40 * ai + 0.30 * prizeScore(c) + 0.20 * effortScore(c) + 0.10 * reachScore(c);
    return Math.round(s * 1000) / 10;
  }
  function popularScore(c) {
    var ai = clamp01((Number(c.ai_score) || 0) / 100);
    var s = 0.38 * profileScore(c) + 0.32 * prizeScore(c) + 0.22 * reachScore(c) + 0.08 * ai;
    return Math.round(s * 1000) / 10;
  }

  /* ---------------- 최신순 ----------------
     added_at/created_at(또는 camelCase) 이 있으면 그 시각 내림차순,
     없으면 새로 넣은 항목일수록 큰 id 숫자 내림차순. */
  function addedTime(c) {
    var raw = c.added_at || c.created_at || c.addedAt || c.createdAt || '';
    var ms = raw ? Date.parse(raw) : NaN;
    return isNaN(ms) ? 0 : ms;
  }
  function idNumber(c) {
    var n = parseInt(String(c.id).replace(/[^0-9]/g, ''), 10);
    return isNaN(n) ? 0 : n;
  }
  function newestDiff(a, b) {
    var ta = addedTime(a);
    var tb = addedTime(b);
    if (ta && tb) {
      if (ta !== tb) return tb - ta;
    } else if (ta) {
      return -1;   // 추가 시각을 아는 항목이 앞
    } else if (tb) {
      return 1;
    }
    return idNumber(b) - idNumber(a);
  }

  /* ---------------- filtering ---------------- */
  function openContests() {
    return CONTESTS.filter(function (c) { return ddayOf(c.deadline) >= 0; });
  }

  /* AI 최적 게이트가 켜졌는지 — 예전 상태 탭(status='ai')과 겸침 필터(state.ai) 둘 다 */
  function aiOn() { return state.ai === true || state.status === 'ai'; }

  /* 상단 탭(전체·내 찜·지원완료)은 '필터'가 아니라 보기 위치라서 초기화 대상에서 뺀다.
     내 찜·지원완료에서 필터 초기화를 눌러도 그 탭 안에서 필터만 풀린다. */
  function hasActiveFilters() {
    return state.cat !== '전체' || aiOn() || state.effort !== 'all' ||
      state.prize !== 'all' || state.elig !== 'all' || state.sort !== 'deadline' || !!state.q ||
      (!!state.aiClass && state.aiClass !== 'all') || state.within === 'd7';
  }

  /* opts.ignoreStatus: 캘린더는 상단 상태 탭과 무관하게 동작한다 */
  function filtered(opts) {
    var byStatus = !(opts && opts.ignoreStatus);
    var list = openContests();
    var q = norm(state.q);

    list = list.filter(function (c) {
      /* AI 최적은 상태 탭이 아니라 필터 — 전체·내 찜·지원완료·캘린더 어디서든 그대로 걸린다 */
      if (aiOn() && Number(c.ai_score) < AI_GATE) return false;
      if (state.cat !== '전체' && c.category !== state.cat) return false;
      if (state.effort !== 'all' && c.effort !== state.effort) return false;
      if (state.prize !== 'all' && c.prize_tier !== state.prize) return false;
      if (state.elig !== 'all' && (c.eligibility_group || 'public') !== state.elig) return false;
      /* 모바일 필터 — AI 보조 추천(60~84) · 일부 활용(30~59) */
      if (state.aiClass && state.aiClass !== 'all') {
        var aSc = Number(c.ai_score) || 0;
        if (state.aiClass === 'assist' && (aSc < 60 || aSc >= AI_GATE)) return false;
        if (state.aiClass === 'partial' && (aSc < 30 || aSc >= 60)) return false;
      }
      /* 모바일 필터 — D-7 이내 마감 */
      if (state.within === 'd7' && ddayOf(c.deadline) > 7) return false;
      if (byStatus) {
        if (state.status === 'target' && !targets.has(c.id)) return false;
        if (state.status === 'done' && !dones.has(c.id)) return false;
      }
      if (q && c._search.indexOf(q) === -1) return false;
      return true;
    });

    list.sort(function (a, b) {
      if (state.sort === 'prize') {
        var diff = (Number(b.prize_max) || 0) - (Number(a.prize_max) || 0);
        if (diff !== 0) return diff;
      } else if (state.sort === 'ai') {
        var s = (Number(b.ai_score) || 0) - (Number(a.ai_score) || 0);
        if (s !== 0) return s;
      } else if (state.sort === 'recommended') {
        var r = recommendScore(b) - recommendScore(a);
        if (r !== 0) return r;
      } else if (state.sort === 'popular') {
        var p = popularScore(b) - popularScore(a);
        if (p !== 0) return p;
      } else if (state.sort === 'newest') {
        var nd = newestDiff(a, b);
        if (nd !== 0) return nd;
      } else if (state.sort === 'deadline') {
        var dd = parseDate(a.deadline) - parseDate(b.deadline);
        if (dd !== 0) return dd;
      }
      // 동점이면 상금이 큰 쪽, 그다음 마감이 이른 쪽
      var byPrize = (Number(b.prize_max) || 0) - (Number(a.prize_max) || 0);
      if (byPrize !== 0 && state.sort !== 'prize') return byPrize;
      return parseDate(a.deadline) - parseDate(b.deadline);
    });

    return list;
  }

  /* 내 일정 = 찜(targets) 또는 지원 완료(dones) */
  function isMine(id) { return targets.has(id) || dones.has(id); }

  /* 캘린더용 목록: 상태 탭은 보지 않고, [내 일정만]이면 찜·완료만 남긴다 */
  function calendarScopeList() {
    var list = filtered({ ignoreStatus: true });
    if (state.calScope === 'mine') {
      list = list.filter(function (c) { return isMine(c.id); });
    }
    return list;
  }

  /* ---------------- chips ---------------- */
  function chipHTML(attrName, value, label, active, extraClass, icon, i18nKey) {
    return '<button type="button" class="chip ' + (extraClass || '') + '" ' +
      attrName + '="' + esc(value) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
      chipIcon(icon) +
      '<span class="chip__label"' + (i18nKey ? ' data-i18n="' + i18nKey + '"' : '') + '>' + label + '</span>' +
      '</button>';
  }

  function renderCategoryChips() {
    var host = document.getElementById('catChips');
    if (!host) return;
    var all = openContests();
    var counts = {};
    all.forEach(function (c) { counts[c.category] = (counts[c.category] || 0) + 1; });

    host.innerHTML = CATEGORIES.map(function (cat) {
      var n = cat === '전체' ? all.length : (counts[cat] || 0);
      return '<button type="button" class="cat" data-cat="' + esc(cat) + '" data-tint="' + esc(catTint(cat)) + '" aria-pressed="' +
          (state.cat === cat ? 'true' : 'false') + '">' +
        '<span class="cat__ico" aria-hidden="true">' + catIcon(cat) + '</span>' +
        '<span class="cat__label">' + esc(catLabel(cat)) + '</span>' +
        '<span class="cat__n">' + n + '</span>' +
        '</button>';
    }).join('');
  }

  function renderFilterChips() {
    var effortHost = document.getElementById('effortChips');
    var prizeHost = document.getElementById('prizeChips');
    var eligHost = document.getElementById('eligChips');
    var sortHost = document.getElementById('sortChips');

    if (effortHost) {
      effortHost.innerHTML = EFFORTS.map(function (o) {
        return chipHTML('data-effort', o.id, esc(isEn() ? o.en : o.ko), state.effort === o.id, '', o.icon, o.i18n);
      }).join('');
    }
    if (prizeHost) {
      prizeHost.innerHTML = PRIZES.map(function (o) {
        return chipHTML('data-prize', o.id, esc(isEn() ? o.en : o.ko), state.prize === o.id, '', o.icon, o.i18n);
      }).join('');
    }
    if (eligHost) {
      eligHost.innerHTML = ELIGS.map(function (o) {
        return chipHTML('data-elig', o.id, esc(isEn() ? o.en : o.ko), state.elig === o.id, '', '', o.i18n);
      }).join('');
    }
    if (sortHost) {
      sortHost.innerHTML = SORTS.map(function (o) {
        return chipHTML('data-sort', o.id, esc(isEn() ? o.en : o.ko), state.sort === o.id, '', '', o.i18n);
      }).join('');
    }
  }

  function syncPressed(selector, attr, current) {
    document.querySelectorAll(selector).forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute(attr) === current ? 'true' : 'false');
    });
  }

  /* ---------------- stats ---------------- */
  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = String(text);
  }

  var HERO_DAY_KEYS = ['hero.day.sun', 'hero.day.sun', 'hero.day.tue', 'hero.day.wed',
                       'hero.day.thu', 'hero.day.fri', 'hero.day.sat'];   // today.getDay(): 0=일, 1=월 … 6=토

  function renderStats() {
    var open = openContests();
    var urgent = open.filter(function (c) { var d = ddayOf(c.deadline); return d >= 0 && d <= 10; });
    var aiReady = 0, highPrize = 0;
    open.forEach(function (c) {
      if (Number(c.ai_score) >= AI_GATE) aiReady++;
      if ((Number(c.prize_max) || 0) >= 10000000) highPrize++;
    });

    var line = document.getElementById('heroLine');
    if (line) {
      var curated = isEn() ? HERO_COPY.en : HERO_COPY.ko;
      line.innerHTML = curated
        ? heroCopyHTML(curated)                          // 큐레이션 문구 (spotlight.json)
        : wrapHeroNums(t(HERO_DAY_KEYS[today.getDay()], { // 없으면 요일별 로테이션
            n: open.length, ai: aiReady, high: highPrize, u: urgent.length
          }));
    }

    var meta = document.getElementById('heroMeta');
    if (meta) {
      /* 지금 접수 중인 공모전만 센다 — 목록에서 빠진 마감 공모전 id 가 숫자에 끼지 않게 */
      var mineOpen = openSavedCounts();
      meta.innerHTML = t('hero.meta', {
        n: open.length, u: urgent.length, t: mineOpen.target, d: mineOpen.done
      });
    }
    setText('dataDate', '2027-01-02');
  }

  /* ---------------- card ---------------- */
  function origTag() {
    return isEn() ? ' <span class="orig-tag">KO</span>' : '';
  }

  /* 카드 앞면 상금 한 줄 — 절(·, /, —, , . ;) 단위로 나눠 금액이 있는 절을 먼저 쓰고,
     길면 괄호·절 경계에서만 줄인다. 상세의 전체 내역은 '상세' 안에 그대로 둔다. */
  var PRIZE_AMOUNT_RE = /[$₩€¥]|(?:USD|EUR|JPY|CNY)|(?:\d[\d,.]*\s*(?:만|억|천|백)?\s*(?:원|달러|엔|유로|위안|불))/i;

  function prizeClauses(raw) {
    var s = String(raw || '')
      .replace(/[☞※■□○●▶*]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!s) return [];
    var parts = s.split(/\s+(?:—|–)\s+|\s+\/\s+|\s+·\s+|,\s+|\.\s+|;\s+|\|\s*/);
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var cl = parts[i]
        .replace(/^[\s:·,;|\-–—]+/, '')
        .replace(/^\(?\d{1,2}[).]\s*/, '')
        .replace(/[\s:·,;|\-–—]+$/, '')
        .trim();
      if (cl) out.push(cl);
    }
    return out;
  }

  function prizeFit(s, MAX) {
    var out = String(s || '').replace(/\s+/g, ' ').trim();
    if (out.length > MAX) {
      // 부연 괄호는 빼되, 괄호 안에만 금액이 있으면 그대로 둔다
      var stripped = out.replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
      if (stripped && PRIZE_AMOUNT_RE.test(stripped)) out = stripped;
    }
    if (out.length > MAX) {
      var head = out.slice(0, MAX + 8);
      var at = Math.max(head.lastIndexOf(' · '), head.lastIndexOf(', '),
                        head.lastIndexOf(' / '), head.lastIndexOf(' — '));
      if (at >= 10) out = out.slice(0, at);
    }
    if (out.length > MAX) {
      var cut = out.slice(0, MAX + 1);
      var sp = cut.lastIndexOf(' ');
      out = (sp >= 10) ? out.slice(0, sp) : out.slice(0, MAX);
    }
    out = out.replace(/[\s,·:;/\-–—]+$/, '');
    if (isEn()) out = out.replace(/\s+(?:in|and|for|with|per|to|of|on|the|a|an|each|at)$/i, '');
    if (/\([^)]*$/.test(out)) {
      var beforeParen = out.replace(/\s*\([^()]*$/, '');
      out = (beforeParen && PRIZE_AMOUNT_RE.test(beforeParen)) ? beforeParen : out + ')';
    }
    out = out.trim();
    // 줄인 결과에 금액이 없으면 원문에서 금액 앞쪽으로 짧은 창을 잡는다
    if (out && !PRIZE_AMOUNT_RE.test(out)) {
      var m = String(s).match(PRIZE_AMOUNT_RE);
      if (m) {
        var end = m.index + m[0].length;
        if (String(s).charAt(end) === ')') end += 1;    // 금액을 감싼 괄호는 닫아서
        var win = String(s).slice(Math.max(0, end - MAX), end);
        var sp2 = win.indexOf(' ');
        if (sp2 > 0) win = win.slice(sp2 + 1);
        win = win.replace(/^[\s,·:;/\-–—]+/, '').trim();
        if (win) out = win;
      }
    }
    return out || t('card.prizeCheck');
  }

  function prizeShort(c) {
    var clauses = prizeClauses(pick(c, 'prize'));
    if (!clauses.length) return t('card.prizeCheck');
    var MAX = 26;
    var idx = -1, i;
    for (i = 0; i < clauses.length; i++) {
      if (PRIZE_AMOUNT_RE.test(clauses[i])) { idx = i; break; }
    }
    var out = idx === -1 ? clauses[0] : clauses[idx];
    // '총 21명(팀), 6,500만 원' 처럼 총계가 앞 절에 걸쳐 있으면 붙여 둔다
    if (idx > 0 && /^총/.test(clauses[idx - 1])) {
      var merged = clauses[idx - 1] + ' · ' + out;
      if (merged.length <= MAX + 4) out = merged;
    }
    // 너무 짧으면 다음 금액 절 하나까지 붙인다
    if (out.length < 12 && idx > -1 && idx + 1 < clauses.length && PRIZE_AMOUNT_RE.test(clauses[idx + 1])) {
      var two = out + ' · ' + clauses[idx + 1];
      if (two.length <= MAX) out = two;
    }
    return prizeFit(out, MAX);
  }

  function aiTagClass(score) {
    if (score >= AI_GATE) return 'ai-tag--best';
    if (score >= 55) return 'ai-tag--good';
    return 'ai-tag--caution';
  }

  function eligBadge(c) {
    var g = c.eligibility_group || 'public';
    var lab = ELIG_LABEL[g] || ELIG_LABEL.public;
    return '<span class="badge-elig badge-elig--' + g + '">' + esc(isEn() ? lab.en : lab.ko) + '</span>';
  }

  /* 상세 본문 글자 — 모바일(≤640px)에서만 날짜·시간과 가운뎃점으로 이은 낱말을
     한 덩어리(<span class="tok">)로 묶는다(.tok { white-space: nowrap } 도 모바일 미디어쿼리 안).
     PC는 원문 그대로라 HTML·줄바꿈이 전과 100% 같다. */
  function detailBody(body) {
    var s = esc(body);
    if (!isMobileSheet()) return s;
    s = s.replace(/\d{4}-\d{2}-\d{2}(?:~\d{4}-\d{2}-\d{2})?|\d{1,2}:\d{2}/g, function (m) {
      return '<span class="tok">' + m + '</span>';
    });
    s = s.replace(/[0-9A-Za-z가-힣]+(?:·[0-9A-Za-z가-힣]+)+/g, function (m) {
      return (m.length <= 26) ? '<span class="tok">' + m + '</span>' : m;
    });
    return s;
  }

  function detailItem(label, body, cls, koOnly) {
    if (!body) return '';
    return '<div class="detail-item"><strong>' + esc(label) + (koOnly ? origTag() : '') + '</strong>' +
      '<p' + (cls ? ' class="' + cls + '"' : '') + '>' + detailBody(body) + '</p></div>';
  }

  function cardHTML(c) {
    /* 모바일(≤640px)에서는 앱형 슬림 카드 + 상세 시트 마크업으로 그린다 (PC 마크업은 그대로) */
    if (isMobileSheet()) return mCardHTML(c);
    var isTarget = targets.has(c.id);
    var isDone = dones.has(c.id);
    var aw = awardOf(c.id);
    var hasNote = !!(notes[c.id] && String(notes[c.id]).trim());
    var score = Number(c.ai_score) || 0;
    var expanded = !!openCards[c.id];
    var dd = ddayOf(c.deadline);
    var cls = 'card' + (isTarget ? ' is-target' : '') + (isDone ? ' is-done' : '') + (expanded ? ' is-expanded' : '');
    var officialUrl = validUrl(c.official_url);

    return '' +
      '<article class="' + cls + '" data-card="' + esc(c.id) + '" data-tint="' + esc(catTint(c.category)) + '">' +
        /* 모바일 상세 시트의 닫기(X) — PC(>640px)에서는 CSS로 숨겨 둔다 */
        '<button type="button" class="sheet-close" data-act="more" data-id="' + esc(c.id) + '" aria-label="' + esc(t('modal.close')) + '" title="' + esc(t('modal.close')) + '">✕</button>' +
        '<div class="cardbody">' +
        '<div class="card-eyebrow">' +
          '<span class="eyebrow-meta">' +
            '<span class="dday' + (dd <= 3 ? ' is-urgent' : '') + '">' + esc(ddayLabel(c.deadline)) + '</span>' +
            '<span class="dot" aria-hidden="true">·</span>' + esc(deadlineShort(c.deadline)) +
            '<span class="dot" aria-hidden="true">·</span>' +
            '<span class="cat-tag"><span class="tint-dot" aria-hidden="true"></span>' + esc(catLabelFor(c)) + '</span>' +
            '<span class="dot" aria-hidden="true">·</span>' + eligBadge(c) +
          '</span>' +
          '<span class="ai-tag ' + aiTagClass(score) + '" title="AI fit ' + score + '/100">' + esc(aiLabel(score)) + '</span>' +
        '</div>' +

        '<h3 class="card-title" data-act="more" data-id="' + esc(c.id) + '">' + esc(pick(c, 'title')) + '</h3>' +
        '<p class="card-org">' + esc(pick(c, 'organizer')) + '</p>' +
        (aw
          ? '<p class="card-award"><span class="award-badge" aria-label="' + esc(t('card.awardBadgeAria', { rank: aw.rank })) + '">' +
              '🏆 ' + esc(aw.rank) + '</span>' +
              (aw.prizeWon ? '<span class="award-badge__prize">' + esc(won(aw.prizeWon)) + '</span>' : '') +
            '</p>'
          : '') +

        '<div class="prize-row"><span class="prize-row__ico" aria-hidden="true">💰</span><span>' + esc(prizeShort(c)) + '</span></div>' +
        '<p class="submit-preview">' + esc(pick(c, 'submission')) + '</p>' +

        '<div class="card-details">' +
          detailItem(t('card.prizeDetail'), pick(c, 'prize'), '', !hasEn(c, 'prize')) +
          detailItem(t('card.eligibility'), pick(c, 'eligibility'), '', !hasEn(c, 'eligibility')) +
          detailItem(t('card.deadline'), formatDeadline(c), '', false) +
          detailItem(t('card.submission'), pick(c, 'submission'), '', !hasEn(c, 'submission')) +
          detailItem(t('card.ai'), pick(c, 'ai_fit'), '', !hasEn(c, 'ai_fit')) +
          (pick(c, 'note') ? detailItem(t('card.notes'), pick(c, 'note'), '', !hasEn(c, 'note')) : '') +
          detailItem(t('card.source'), c.source, '', true) +
          (isEn() ? '<p class="detail-note">' + esc(t('card.kst')) + '</p>' : '') +
          '<div class="memo">' +
            '<h4>' + esc(t('card.memo')) + '</h4>' +
            '<textarea data-note="' + esc(c.id) + '" rows="2" placeholder="' + esc(t('card.memoPlaceholder')) + '">' + esc(notes[c.id] || '') + '</textarea>' +
            '<p class="memo__hint">' + esc(t('card.memoHint')) + '</p>' +
          '</div>' +
          '<div class="detail__links">' +
            (officialUrl
              ? '<a href="' + esc(officialUrl) + '" target="_blank" rel="noopener noreferrer" data-act="official" data-id="' + esc(c.id) + '">' + esc(t('card.official')) + '</a>'
              : '<span class="detail__nolink" title="' + esc(t('card.noLinkHint')) + '">' + esc(t('card.noLink')) + '</span>' +
                '<span class="detail__nohint">' + esc(t('card.noLinkHint')) + '</span>') +
            '<button type="button" class="detail__award' + (aw ? ' is-on' : '') + '" data-act="award" data-id="' + esc(c.id) + '" aria-label="' + esc(aw ? t('card.awardEdit') : t('card.awardAdd')) + '"><span class="detail__ico" aria-hidden="true">🏆</span><span>' + esc(aw ? t('card.awardEdit') : t('card.awardAdd')) + '</span></button>' +
            '<button type="button" class="detail__ics" data-act="ics" data-id="' + esc(c.id) + '" aria-label="' + esc(t('card.icsAria')) + '" title="' + esc(t('card.icsAria')) + '"><span class="detail__ico" aria-hidden="true">' + ICON_BELL + '</span><span>' + esc(t('card.ics')) + '</span></button>' +
            '<button type="button" class="detail__share" data-act="share" data-id="' + esc(c.id) + '" aria-label="' + esc(t('card.shareAria', { title: pick(c, 'title') })) + '" title="' + esc(t('card.share')) + '"><span class="detail__ico" aria-hidden="true">' + ICON_SHARE + '</span><span>' + esc(t('card.share')) + '</span></button>' +
          '</div>' +
        '</div>' +

        '<div class="card-actions">' +
          '<button type="button" class="btn btn-target' + (hasNote ? ' has-note' : '') + '" data-act="target" data-id="' + esc(c.id) + '" aria-pressed="' + isTarget + '">' +
            '<span class="btn__ico" aria-hidden="true">' + ICON_BOOKMARK + '</span><span class="btn__label">' + esc(isTarget ? t('card.bookmarked') : t('card.bookmark')) + '</span>' +
          '</button>' +
          '<button type="button" class="btn btn-done" data-act="done" data-id="' + esc(c.id) + '" aria-pressed="' + isDone + '">' +
            '<span class="btn__ico" aria-hidden="true">' + ICON_CHECK + '</span><span class="btn__label">' + esc(isDone ? t('card.done') : t('card.doneShort')) + '</span>' +
          '</button>' +
          // 🏆 수상 기록 버튼은 액션 줄에 두지 않는다 — 줄 높이가 흔들리는 원인이라
          // 카드 상세(.detail__award)와 내 현황판에서만 연다. 수상 배지는 제목 아래에 남는다.
          (officialUrl
            ? '<a class="btn btn-link" href="' + esc(officialUrl) + '" target="_blank" rel="noopener noreferrer" data-act="official" data-id="' + esc(c.id) + '"><span class="btn__label">' + esc(t('card.open')) + '</span></a>'
            : '<button type="button" class="btn btn-link is-off" data-act="nolink" data-id="' + esc(c.id) + '" aria-disabled="true" title="' + esc(t('card.noLinkHint')) + '"><span class="btn__label">' + esc(t('card.noLink')) + '</span></button>') +
          '<button type="button" class="btn btn-share" data-act="share" data-id="' + esc(c.id) + '" aria-label="' + esc(t('card.shareAria', { title: pick(c, 'title') })) + '" title="' + esc(t('card.share')) + '"><span class="btn__ico" aria-hidden="true">' + ICON_SHARE + '</span></button>' +
          '<button type="button" class="btn btn-expand" data-act="more" data-id="' + esc(c.id) + '" aria-expanded="' + expanded + '">' + esc(expanded ? t('card.collapse') : t('card.expand')) + '</button>' +
        '</div>' +
        '</div>' +
      '</article>';
  }

  function renderCards(list) {
    var host = document.getElementById('cardsView');
    if (!host) return;
    var total = list.length;
    var shown = Math.min(state.shown, total);
    host.innerHTML = list.slice(0, shown).map(cardHTML).join('');
    updateLoadMore(shown, total);
    equalizeCardRows();
  }

  /* 같은 줄의 카드 높이 맞추기
     CSS 그리드는 기본값(align-items: stretch)으로 아이템을 줄 높이만큼 늘리기 때문에,
     한 카드의 '상세'를 펼치면 그 줄의 닫힌 카드 2장까지 같이 길어지며 아래가 텅 비었다.
     그래서 그리드는 align-items: start 로 두고(styles.css .grid),
     닫힌 카드끼리는 그 줄에서 가장 큰 닫힌 카드 높이를 min-height 로 맞춰 준다.
     펼친 카드는 계산에서 빼서 혼자만 길어진다. */
  function equalizeCardRows() {
    var host = document.getElementById('cardsView');
    if (!host) return;
    var cards = [].slice.call(host.querySelectorAll('.card'));
    var i, j, rect, top = null, row = [], rows = [], maxH, closed, prevH = [];
    if (!cards.length) return;
    /* 상세를 펼치기 전 높이를 기억해 둔다 — 펼친 카드 옆의 닫힌 카드는 그대로 유지 */
    for (i = 0; i < cards.length; i++) prevH.push(cards[i].getBoundingClientRect().height);
    for (i = 0; i < cards.length; i++) cards[i].style.minHeight = '';
    for (i = 0; i < cards.length; i++) {
      rect = cards[i].getBoundingClientRect();
      if (top === null || Math.abs(rect.top - top) > 2) {
        if (row.length) rows.push(row);
        row = [];
        top = rect.top;
      }
      row.push({ el: cards[i], h: rect.height, prev: prevH[i] });
    }
    if (row.length) rows.push(row);
    for (i = 0; i < rows.length; i++) {
      maxH = 0;
      closed = [];
      var hasExpanded = false;
      for (j = 0; j < rows[i].length; j++) {
        if (rows[i][j].el.classList.contains('is-expanded')) { hasExpanded = true; continue; }
        closed.push(rows[i][j]);
        if (rows[i][j].h > maxH) maxH = rows[i][j].h;
      }
      if (!closed.length || maxH < 1) continue;
      for (j = 0; j < closed.length; j++) {
        var keep = hasExpanded ? Math.max(maxH, closed[j].prev || 0) : maxH;
        if (Math.abs(closed[j].h - keep) > 0.5) closed[j].el.style.minHeight = keep.toFixed(2) + 'px';
      }
    }
  }

  function updateLoadMore(shown, total) {
    var box = document.getElementById('gridMore');
    var btn = document.getElementById('loadMore');
    if (!box || !btn) return;
    if (total > shown) {
      box.hidden = false;
      btn.innerHTML = esc(t('grid.more')) +
        ' <span class="loadmore__n">' + shown + ' / ' + total + '</span>';
      btn.setAttribute('aria-label', t('grid.moreAria') + ' (' + shown + ' / ' + total + ')');
    } else {
      box.hidden = true;
      btn.innerHTML = '';
    }
  }

  /* ---------------- spotlight (이번 주 추천) ----------------
     전체 보기 + 검색·필터 없음일 때만. 이번 주 고른 id(data/spotlight.json) 우선,
     없거나 만료면 추천순 상위로 채워 항상 4장을 큰 편집 카드로 */
  function spotlightOn() {
    return state.view === 'cards' && state.status === 'all' && state.cat === '전체' &&
      state.effort === 'all' && state.prize === 'all' && state.elig === 'all' && !state.q;
  }

  function spotlightItems() {
    var open = openContests();
    var picks = [];
    var seen = {};

    // 1) 이번 주 직접 고른 id 먼저 (접수 중인 것만, 중복 제거)
    if (SPOTLIGHT && SPOTLIGHT.ids.length) {
      var byId = {};
      open.forEach(function (c) { byId[c.id] = c; });
      SPOTLIGHT.ids.forEach(function (id) {
        var c = byId[String(id)];
        if (c && !seen[c.id] && picks.length < SPOT_COUNT) { picks.push(c); seen[c.id] = 1; }
      });
    }

    // 2) 고른 id 가 만료·누락됐으면 추천 점수 상위로 빈자리 채움
    if (picks.length < SPOT_COUNT) {
      var list = open.slice();
      list.sort(function (a, b) {
        var r = recommendScore(b) - recommendScore(a);
        if (r !== 0) return r;
        return parseDate(a.deadline) - parseDate(b.deadline);
      });
      for (var i = 0; i < list.length && picks.length < SPOT_COUNT; i++) {
        var c = list[i];
        if (!seen[c.id]) { picks.push(c); seen[c.id] = 1; }
      }
    }
    return picks.slice(0, SPOT_COUNT);
  }

  /* ---------------- weekly curation (data/spotlight.json) ----------------
     choi 가 고른 이번 주 추천 id + 문구. 파일이 없으면 자동 추천으로 그대로 동작. */
  var HERO_COPY = { ko: '', en: '' };   // 이번 주 큐레이션 헤드라인 (spotlight.json hero_ko / hero_en)

  function applySpotlight(cfg) {
    if (cfg && (cfg.hero_ko || cfg.hero_en)) {
      HERO_COPY.ko = String(cfg.hero_ko || cfg.hero_en || '');
      HERO_COPY.en = String(cfg.hero_en || cfg.hero_ko || '');
    } else if (cfg) {
      HERO_COPY.ko = '';
      HERO_COPY.en = '';
    }
    if (!cfg || !Array.isArray(cfg.ids) || !cfg.ids.length) { SPOTLIGHT = null; return; }
    var copy = {};
    if (cfg.title_ko || cfg.title_en) {
      copy['spot.title'] = { ko: cfg.title_ko || cfg.title_en, en: cfg.title_en || cfg.title_ko };
      copy['spot.aria'] = copy['spot.title'];   // 스크린리더용 섹션 라벨도 같이
    }
    if (cfg.sub_ko || cfg.sub_en) {
      copy['spot.sub'] = { ko: cfg.sub_ko || cfg.sub_en, en: cfg.sub_en || cfg.sub_ko };
    }
    SPOTLIGHT = {
      updated: cfg.updated || '',
      ids: cfg.ids.map(String),
      copy: copy
    };
  }

  function loadSpotlight() {
    // 미니앱(미리보기) 빌드에서는 data.js 가 window.__SPOTLIGHT__ 로 넣습니다.
    if (typeof window !== 'undefined' && window.__SPOTLIGHT__) {
      applySpotlight(window.__SPOTLIGHT__);
      setLang(state.lang, { announce: false });
      return;
    }
    var req;
    try { req = fetch(SPOT_URL, { cache: 'no-cache' }); } catch (e) { return; }
    if (!req || typeof req.then !== 'function') return;
    req.then(function (res) {
      if (!res || !res.ok) return null;
      return res.json();
    }).then(function (cfg) {
      applySpotlight(cfg);
      setLang(state.lang, { announce: false });   // 문구·스포트라이트 다시 그림
    }).catch(function () { /* 큐레이션이 없어도 자동 추천으로 동작 */ });
  }

  function spotHTML(c, i) {
    var dd = ddayOf(c.deadline);
    return '<button type="button" class="spot__card" data-tint="' + esc(catTint(c.category)) + '" ' +
        'data-act="spot" data-id="' + esc(c.id) + '" aria-label="' + esc(pick(c, 'title')) + '">' +
      '<span class="spot__top">' +
        '<span class="spot__eyebrow">' + esc(i === 0 ? t('spot.top') : t('spot.pick')) + '</span>' +
        '<span class="spot__dday' + (dd <= 3 ? ' is-urgent' : '') + '">' + esc(ddayLabel(c.deadline)) + '</span>' +
      '</span>' +
      '<span class="spot__cat"><span class="tint-dot" aria-hidden="true"></span>' + esc(catLabelFor(c)) + '</span>' +
      '<span class="spot__name">' + esc(pick(c, 'title')) + '</span>' +
      '<span class="spot__prize">' + esc(prizeShort(c)) + '</span>' +
      '<span class="spot__foot">' +
        '<span class="spot__org">' + esc(pick(c, 'organizer')) + '</span>' +
        '<span class="spot__cta" aria-hidden="true">' + esc(t('spot.cta')) + ' →</span>' +
      '</span>' +
    '</button>';
  }

  function renderSpotlight() {
    var sec = document.getElementById('spotlight');
    var row = document.getElementById('spotRow');
    if (!sec || !row) return;
    if (!spotlightOn()) { sec.hidden = true; row.innerHTML = ''; return; }
    var items = spotlightItems();
    if (!items.length) { sec.hidden = true; row.innerHTML = ''; return; }
    row.innerHTML = items.map(spotHTML).join('');
    sec.hidden = false;
  }

  /* ---------------- .ics (D-1 캘린더 알림) --------------
     사용자 클릭 안에서 동기적으로 <a download> 를 만들어 눌러야
     아이폰·안드로이드·맥 기본 캘린더의 가져오기 시트가 뜬다. */

  function icsEsc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\r?\n/g, '\\n');
  }

  /* RFC 5545: 한 줄 75옥텟, 넘치면 다음 줄을 공백으로 시작 */
  function icsFold(line) {
    var out = [];
    var cur = '';
    var bytes = 0;
    for (var i = 0; i < line.length; i++) {
      var ch = line.charAt(i);
      var code = line.charCodeAt(i);
      var size = code < 0x80 ? 1 : (code < 0x800 ? 2 : 3);
      if (code >= 0xD800 && code <= 0xDBFF && i + 1 < line.length) {
        ch = line.substr(i, 2);
        size = 4;
        i++;
      }
      if (bytes + size > 75) {
        out.push(cur);
        cur = ' ';
        bytes = 1;
      }
      cur += ch;
      bytes += size;
    }
    out.push(cur);
    return out.join('\r\n');
  }

  function icsDate(deadline) {
    var d = parseDate(deadline);
    return String(d.getFullYear()) + pad(d.getMonth() + 1) + pad(d.getDate());
  }

  function icsNowStamp() {
    var d = new Date();
    return String(d.getUTCFullYear()) + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) +
      'T' + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + 'Z';
  }

  function buildICS(c) {
    var day = icsDate(c.deadline);
    // 마감일 09:00 KST == 00:00 UTC. VALARM -P1D → 정확히 하루 전 09:00 KST.
    var start = day + 'T000000Z';
    var end = day + 'T010000Z';
    var title = pick(c, 'title') || '';
    var org = String(pick(c, 'organizer') || '')
      .replace(/^\s*(?:주최\s*[·/]\s*주관|주최|주관|Host|Organizer)\s*[:：]\s*/i, '');
    var url = validUrl(c.official_url);
    var tm = String(c.deadline_time || '').match(/(\d{1,2}:\d{2})/);

    var desc = [];
    if (org) desc.push((isEn() ? 'Host: ' : '주최: ') + org);
    desc.push((isEn() ? 'Deadline: ' : '마감: ') + String(c.deadline) + (tm ? ' ' + tm[1] + ' KST' : ''));
    if (pick(c, 'submission')) desc.push((isEn() ? 'Deliverables: ' : '제출물: ') + pick(c, 'submission'));
    if (pick(c, 'prize')) desc.push((isEn() ? 'Prize: ' : '상금: ') + pick(c, 'prize'));
    if (url) desc.push((isEn() ? 'Notice: ' : '공고: ') + url);
    desc.push(isEn()
      ? 'Reminder one day before the deadline at 09:00 KST — saved from GongmoZip.'
      : '마감 하루 전 09:00(KST) 알림 — 공모집에서 저장했어요.');

    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//GongmoZip//Contest Deadline//KO',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:gongmozip-' + String(c.id) + '-' + day + '@gongmozip',
      'DTSTAMP:' + icsNowStamp(),
      'DTSTART:' + start,
      'DTEND:' + end,
      'SUMMARY:' + icsEsc(isEn() ? title + ' — deadline' : title + ' 마감'),
      'DESCRIPTION:' + icsEsc(desc.join('\n')),
      'TRANSP:TRANSPARENT',
      'CATEGORIES:' + icsEsc(catLabelFor(c))
    ];
    if (url) lines.push('URL:' + icsEsc(url));
    lines.push('BEGIN:VALARM');
    lines.push('ACTION:DISPLAY');
    lines.push('DESCRIPTION:' + icsEsc(isEn() ? 'Deadline tomorrow: ' + title : '내일 마감: ' + title));
    lines.push('TRIGGER:-P1D');
    lines.push('END:VALARM');
    lines.push('END:VEVENT');
    lines.push('END:VCALENDAR');

    return lines.map(icsFold).join('\r\n') + '\r\n';
  }

  function icsFileName(c) {
    return 'gongmozip-' + String(c.id) + '-' + icsDate(c.deadline) + '.ics';
  }

  function contestById(id) {
    for (var i = 0; i < CONTESTS.length; i++) {
      if (CONTESTS[i].id === id) return CONTESTS[i];
    }
    return null;
  }

  /* 클릭 핸들러 안에서 동기적으로 호출 — 사용자의 탭 안에서 다운로드가 시작된다 */
  function downloadICS(id) {
    var c = contestById(id);
    if (!c) return false;
    var text = buildICS(c);
    var name = icsFileName(c);
    try {
      var a = document.createElement('a');
      var url = '';
      if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL && URL.createObjectURL) {
        url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
      } else {
        url = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(text);
      }
      a.href = url;
      a.download = name;
      if (a.setAttribute) a.setAttribute('download', name);
      if (a.style) a.style.display = 'none';
      if (document.body && document.body.appendChild) document.body.appendChild(a);
      if (typeof a.click === 'function') a.click();
      if (document.body && document.body.removeChild) document.body.removeChild(a);
      if (typeof setTimeout === 'function') {
        setTimeout(function () {
          if (url.indexOf('blob:') === 0 && typeof URL !== 'undefined' && URL && URL.revokeObjectURL) {
            URL.revokeObjectURL(url);
          }
        }, 10000);
      }
      lastIcsName = name;
      toast(t('toast.ics'));
      return true;
    } catch (e) {
      if (window.console && console.error) console.error('ics 실패', e);
      toast(t('toast.icsFail'));
      return false;
    }
  }

  /* ---------------- D-1 배너 (찜했고 아직 완료 안 한, 오늘·내일 마감) ---------------- */
  function urgentMine() {
    var out = CONTESTS.filter(function (c) {
      if (!targets.has(c.id) || dones.has(c.id)) return false;
      var d = ddayOf(c.deadline);
      return d === 0 || d === 1;
    });
    out.sort(function (a, b) { return parseDate(a.deadline) - parseDate(b.deadline); });
    return out;
  }

  function bannerText(n, hasToday, hasTomorrow) {
    if (isEn()) {
      var when = hasToday && hasTomorrow ? 'today or tomorrow' : (hasToday ? 'today' : 'tomorrow');
      return '⏰ ' + n + ' saved ' + (n === 1 ? 'contest' : 'contests') + ' closing ' + when;
    }
    var koWhen = hasToday && hasTomorrow ? '오늘·내일' : (hasToday ? '오늘' : '내일');
    return '⏰ ' + koWhen + ' 마감되는 찜한 공모전 ' + n + '건이 있어요';
  }

  function renderDdayBanner() {
    var el = document.getElementById('ddayBanner');
    if (!el) return;
    if (bannerDismissedOn === dayKey(today)) { el.hidden = true; return; }
    var items = urgentMine();
    if (!items.length) { el.hidden = true; return; }
    var todayN = 0;
    for (var i = 0; i < items.length; i++) {
      if (ddayOf(items[i].deadline) === 0) todayN++;
    }
    var text = bannerText(items.length, todayN > 0, todayN < items.length);
    var label = document.getElementById('ddayBannerText');
    if (label) label.textContent = text;
    var go = document.getElementById('ddayBannerGo');
    if (go) {
      go.setAttribute('aria-label', text + ' — ' + t('dday.bannerAria'));
      go.setAttribute('title', t('dday.bannerAria'));
    }
    el.hidden = false;
  }

  /* 배너 탭 → 필터를 풀고 내 찜 목록에서 가장 급한 카드를 연다 */
  /* 찜한 공모전은 이제 현황판의 '찜' 탭에서 본다 — 배너는 그 탭을 연다 */
  function goToUrgent() {
    openBoard('target');
    var items = urgentMine();
    if (items.length) {
      var list = document.getElementById('boardList');
      if (list && list.querySelector) {
        var row = list.querySelector('[data-bopen="' + items[0].id + '"]');
        if (row && row.scrollIntoView) row.scrollIntoView({ block: 'nearest' });
      }
    }
  }

  function dismissDdayBanner() {
    bannerDismissedOn = dayKey(today);
    writeStore('ddayDismiss', bannerDismissedOn);
    renderDdayBanner();
  }

  /* ---------------- calendar ---------------- */
  function monthTitle(y, m) {
    return isEn() ? MONTH_EN[m] + ' ' + y : y + '년 ' + (m + 1) + '월';
  }
  function monthShort(m) {
    return isEn() ? MONTH_EN_S[m] : (m + 1) + '월';
  }

  function renderCalendar(list) {
    var grid = document.getElementById('calGrid');
    var title = document.getElementById('calTitle');
    var summary = document.getElementById('calSummary');
    var agenda = document.getElementById('calAgenda');
    var week = document.getElementById('calWeek');
    if (!grid || !title || !summary || !agenda) return;

    var y = state.month.getFullYear();
    var m = state.month.getMonth();
    title.textContent = monthTitle(y, m);

    if (week) {
      var names = isEn() ? WEEK_EN_S : WEEK_KO;
      week.innerHTML = names.map(function (n) { return '<span>' + esc(n) + '</span>'; }).join('');
    }

    var baseList = filtered({ ignoreStatus: true });
    var mineCount = {};
    baseList.forEach(function (c) {
      if (!isMine(c.id)) return;
      var mk = dayKey(parseDate(c.deadline));
      mineCount[mk] = (mineCount[mk] || 0) + 1;
    });

    var byDay = {};
    list.forEach(function (c) {
      var p = parseDate(c.deadline);
      if (p.getFullYear() !== y || p.getMonth() !== m) return;
      var k = dayKey(p);
      (byDay[k] = byDay[k] || []).push(c);
    });

    var firstWeekday = new Date(y, m, 1).getDay();
    var daysInMonth = new Date(y, m + 1, 0).getDate();
    var cells = [];
    var i;

    for (i = 0; i < firstWeekday; i++) {
      cells.push('<span class="cal__cell cal__cell--empty" aria-hidden="true"></span>');
    }

    for (var d = 1; d <= daysInMonth; d++) {
      var date = new Date(y, m, d);
      var k = dayKey(date);
      var items = byDay[k] || [];
      var isToday = date.getTime() === today.getTime();
      var isSelected = state.selectedDay === k;
      var dow = date.getDay();
      var cl = ['cal__cell'];
      if (dow === 0) cl.push('cal__cell--sun');
      if (dow === 6) cl.push('cal__cell--sat');
      if (items.length) cl.push('has-deadline');
      if (isToday) cl.push('is-today');
      if (isSelected) cl.push('is-selected');

      // [전체] 모드에서도 내 찜·지원일은 점으로 표시
      var mineN = mineCount[k] || 0;
      var showDot = mineN > 0 && state.calScope === 'all';
      if (showDot) cl.push('has-mine');

      var label = isEn()
        ? MONTH_EN_S[m] + ' ' + d + (items.length ? ', ' + items.length + ' deadlines' : '')
        : (m + 1) + '월 ' + d + '일' + (items.length ? ', 마감 ' + items.length + '건' : '');
      if (showDot) label += t('cal.ariaMine', { n: mineN });

      cells.push(
        '<button type="button" class="' + cl.join(' ') + '" data-day="' + k + '" aria-label="' + esc(label) + '"' +
          (items.length ? '' : ' tabindex="-1"') + '>' +
          '<span>' + d + '</span>' +
          (items.length ? '<span class="cal__count">' + items.length + '</span>' : '') +
          (showDot ? '<span class="cal__dot" aria-hidden="true"></span>' : '') +
        '</button>'
      );
    }

    var tail = (7 - ((firstWeekday + daysInMonth) % 7)) % 7;
    for (i = 0; i < tail; i++) {
      cells.push('<span class="cal__cell cal__cell--empty" aria-hidden="true"></span>');
    }
    grid.innerHTML = cells.join('');

    var total = Object.keys(byDay).reduce(function (n, key) { return n + byDay[key].length; }, 0);
    if (total) {
      summary.innerHTML = t(state.calScope === 'mine' ? 'cal.summaryMine' : 'cal.summary',
        { month: monthShort(m), n: total });
    } else {
      // 내 일정만 모드에서 빈 달은 어젠다 쪽 안내 문구로 충분하다
      summary.innerHTML = state.calScope === 'mine' ? '' : t('cal.summaryNone', { month: monthShort(m) });
    }

    var keys = Object.keys(byDay).sort();
    if (!keys.length) {
      agenda.innerHTML = '<p class="cal__none">' +
        i18nInline(state.calScope === 'mine' ? 'cal.mineEmpty' : 'cal.empty') + '</p>';
      return;
    }

    agenda.innerHTML = keys.map(function (key) {
      var date = parseDate(key);
      var items = byDay[key].slice().sort(function (a, b) { return (b.prize_max || 0) - (a.prize_max || 0); });
      var dd = Math.round((date - today) / 86400000);
      var ddText = dd === 0 ? t('dday.today') : (dd > 0 ? 'D-' + dd : t('dday.closed'));
      var dateLabel = isEn()
        ? MONTH_EN_S[date.getMonth()] + ' ' + date.getDate() + ' (' + WEEK_EN[date.getDay()] + ')'
        : (date.getMonth() + 1) + '/' + date.getDate() + ' (' + WEEK_KO[date.getDay()] + ')';

      return '<div class="agenda__day" id="day-' + key + '">' +
        '<p class="agenda__date"><span>' + esc(dateLabel) + '</span><em>' + esc(ddText) + '</em></p>' +
        items.map(function (c) {
          var isT = targets.has(c.id);
          var isD = dones.has(c.id);
          var au = validUrl(c.official_url);
          return '<div class="agenda__item">' +
            '<div class="agenda__main">' +
              (au
                ? '<a class="agenda__title" href="' + esc(au) + '" target="_blank" rel="noopener noreferrer">' + esc(pick(c, 'title')) + '</a>'
                : '<button type="button" class="agenda__title agenda__title--off" data-act="nolink" data-id="' + esc(c.id) + '" title="' + esc(t('card.noLinkHint')) + '">' + esc(pick(c, 'title')) + '</button>') +
              '<p class="agenda__sub">' + esc(catLabelFor(c)) + ' · ' + esc(pick(c, 'prize')) + '</p>' +
            '</div>' +
            '<div class="agenda__acts">' +
              '<button type="button" class="minibtn minibtn--ics" data-act="ics" data-id="' + esc(c.id) + '" aria-label="' + esc(t('card.icsAria')) + '" title="' + esc(t('card.ics')) + '">' + ICON_BELL + '</button>' +
              '<button type="button" class="minibtn" data-act="target" data-id="' + esc(c.id) + '" aria-pressed="' + isT + '" aria-label="' + esc(t('card.bookmark')) + '">' + ICON_BOOKMARK + '</button>' +
              '<button type="button" class="minibtn minibtn--done" data-act="done" data-id="' + esc(c.id) + '" aria-pressed="' + isD + '" aria-label="' + esc(t('card.done')) + '">' + ICON_CHECK + '</button>' +
            '</div>' +
          '</div>';
        }).join('') +
      '</div>';
    }).join('');
  }

  /* ---------------- render ---------------- */
  function activeFilterCount() {
    var n = 0;
    if (state.cat !== '전체') n++;
    if (state.effort !== 'all') n++;
    if (state.prize !== 'all') n++;
    if (state.elig !== 'all') n++;
    if (state.aiClass && state.aiClass !== 'all') n++;
    if (state.within === 'd7') n++;
    return n;
  }

  function currentSortLabel() {
    for (var i = 0; i < SORTS.length; i++) {
      if (SORTS[i].id === state.sort) return isEn() ? SORTS[i].en : SORTS[i].ko;
    }
    return '';
  }

  function render() {
    var sig = [state.cat, state.status, aiOn() ? 'ai' : '', state.aiClass, state.within, state.effort, state.prize, state.elig, state.sort, state.q].join('|');
    if (sig !== pagingSig) { pagingSig = sig; state.shown = PAGE_SIZE; }

    renderStats();
    renderCategoryChips();
    renderFilterChips();
    /* 상단 내비 하이라이트는 항상 하나만: 캘린더·내 현황일 때는 상태 탭(전체)을 끈다 */
    if (state.view === 'calendar' || state.view === 'board') {
      document.querySelectorAll('#statusTabs button').forEach(function (btn) {
        btn.setAttribute('aria-pressed', 'false');
      });
    } else {
      syncPressed('#statusTabs button', 'data-status', state.status);
    }
    syncPressed('#viewToggle button', 'data-view', state.view);
    syncPressed('#calSeg button', 'data-cal', state.calScope);
    renderDdayBanner();

    var aiQuick = document.getElementById('aiQuick');
    if (aiQuick) aiQuick.setAttribute('aria-pressed', aiOn() ? 'true' : 'false');

    var badge = document.getElementById('filterCount');
    if (badge) {
      var count = activeFilterCount();
      badge.textContent = String(count);
      badge.hidden = count === 0;
    }

    var sortLabel = document.getElementById('sortLabel');
    if (sortLabel) sortLabel.textContent = currentSortLabel();

    var list = filtered();
    var calList = state.view === 'calendar' ? calendarScopeList() : null;
    var shownList = calList || list;

    var cardsView = document.getElementById('cardsView');
    var calView = document.getElementById('calendarView');
    var boardView = document.getElementById('boardView');
    var empty = document.getElementById('emptyState');
    var resultEl = document.getElementById('resultCount');
    if (resultEl) {
      resultEl.innerHTML = state.q
        ? t('result.countQ', { n: shownList.length, q: esc(state.q) })
        : t('result.count', { n: shownList.length });
    }

    var resetBtn = document.getElementById('resetBtn');
    if (resetBtn) resetBtn.hidden = !hasActiveFilters();

    syncBoardNav();      // 내 현황 배지(수상 건수)·눌림 표시

    /* 목록·캘린더 화면 전용 UI(히어로·아기 공·분야 칩·검색/필터 툴바·AI 안내·D-1 배너)는
       내 현황 페이지에서 감춰 현황판이 본문을 다 쓴다 */
    var onBoard = state.view === 'board';
    setListChrome(!onBoard);

    if (onBoard) {
      if (cardsView) cardsView.hidden = true;
      if (calView) calView.hidden = true;
      var moreBoxB = document.getElementById('gridMore');
      if (moreBoxB) moreBoxB.hidden = true;
      var spotB = document.getElementById('spotlight');
      if (spotB) spotB.hidden = true;
      if (empty) empty.hidden = true;
      if (boardView) boardView.hidden = false;
      renderBoard();
    } else if (state.view === 'cards') {
      if (boardView) boardView.hidden = true;
      if (cardsView) cardsView.hidden = false;
      if (calView) calView.hidden = true;
      renderSpotlight();
      if (list.length) {
        renderCards(list);
        if (empty) empty.hidden = true;
      } else if (cardsView) {
        cardsView.innerHTML = '';
        updateLoadMore(0, 0);
        if (empty) empty.hidden = false;
      }
    } else {
      if (boardView) boardView.hidden = true;
      if (cardsView) cardsView.hidden = true;
      var moreBox = document.getElementById('gridMore');
      if (moreBox) moreBox.hidden = true;
      var spotSec = document.getElementById('spotlight');
      if (spotSec) spotSec.hidden = true;
      if (calView) calView.hidden = false;
      if (empty) empty.hidden = true;
      renderCalendar(calList);
    }
    renderMobileChrome();
    syncSheet();
  }

  /* 히어로·분야 칩·검색/필터 툴바·AI 안내·D-1 배너 = 목록·캘린더 화면에서만 보이는 UI */
  var LIST_CHROME_IDS = ['hero', 'catChips', 'toolbar', 'aiNote'];
  function setListChrome(show) {
    for (var i = 0; i < LIST_CHROME_IDS.length; i++) {
      var n = document.getElementById(LIST_CHROME_IDS[i]);
      if (n) n.hidden = !show;
    }
    var banner = document.getElementById('ddayBanner');
    /* 배너는 renderDdayBanner() 가 정한 값을 존중한다 — 현황 페이지에서만 덜어낸다 */
    if (banner && !show) banner.hidden = true;
  }

  /* ---------------- actions ---------------- */
  function toggleTarget(id) {
    if (targets.has(id)) { targets.delete(id); pruneSnapshots(); toast(t('toast.bookmarkOff')); trackEvent('bookmark_remove', id); }
    else { targets.add(id); rememberSnapshot(id); toast(t('toast.bookmarkOn'), 'bookmark'); trackEvent('bookmark_add', id); }
    saveTargets();
  }

  function toggleDone(id) {
    if (dones.has(id)) { dones.delete(id); pruneSnapshots(); toast(t('toast.doneOff')); trackEvent('done_remove', id); }
    else { dones.add(id); rememberSnapshot(id); toast(t('toast.doneOn'), 'check'); trackEvent('done_add', id); }
    saveDones();
  }

  function refreshInPlace(id) {
    var isT = targets.has(id);
    var isD = dones.has(id);
    var card = document.querySelector('[data-card="' + id + '"]');
    if (card) {
      card.classList.toggle('is-target', isT);
      card.classList.toggle('is-done', isD);
      var tBtn = card.querySelector('.btn-target');
      if (tBtn) {
        tBtn.setAttribute('aria-pressed', String(isT));
        var tl = tBtn.querySelector('.btn__label');
        if (tl) tl.textContent = isT ? t('card.bookmarked') : t('card.bookmark');
      }
      var dBtn = card.querySelector('.btn-done');
      if (dBtn) {
        dBtn.setAttribute('aria-pressed', String(isD));
        var dl = dBtn.querySelector('.btn__label');
        if (dl) dl.textContent = isD ? t('card.done') : t('card.doneShort');
      }
    }
    document.querySelectorAll('[data-act="target"][data-id="' + id + '"]').forEach(function (b) {
      if (b.classList.contains('minibtn')) {
        b.setAttribute('aria-pressed', String(isT));
      }
    });
    document.querySelectorAll('[data-act="done"][data-id="' + id + '"]').forEach(function (b) {
      if (b.classList.contains('minibtn')) {
        b.setAttribute('aria-pressed', String(isD));
      }
    });
    /* 모바일 상세 시트 안의 찜(하트)·지원완료 버튼도 같은 상태를 따른다 */
    if (card && typeof card.querySelectorAll === 'function') {
      card.querySelectorAll('[data-act="target"]').forEach(function (b) { b.setAttribute('aria-pressed', String(isT)); });
      card.querySelectorAll('[data-act="done"]').forEach(function (b) { b.setAttribute('aria-pressed', String(isD)); });
    }
    renderMobileChrome();   // 하단 탭바 '내 찜' 배지·세그먼트 숫자도 바로 반영
    renderStats();
    renderDdayBanner();
    if (state.status === 'target' || state.status === 'done') render();
  }

  function toggleMore(id) {
    if (isMobileSheet()) { mobileToggleMore(id); return; }
    if (openCards[id]) delete openCards[id];
    else openCards[id] = true;
    var expanded = !!openCards[id];
    if (expanded) trackEvent('detail_open', id);
    var card = document.querySelector('[data-card="' + id + '"]');
    if (card && card.classList) {
      card.classList.toggle('is-expanded', expanded);
      if (expanded && card.scrollTop) card.scrollTop = 0;   // 모바일 시트는 열 때마다 맨 위부터
    }
    document.querySelectorAll('[data-act="more"][data-id="' + id + '"]').forEach(function (b) {
      if (b.classList.contains('btn-expand')) {
        b.setAttribute('aria-expanded', String(expanded));
        b.textContent = expanded ? t('card.collapse') : t('card.expand');
      }
    });
    equalizeCardRows();
    syncSheet();
  }

  /* 스포트라이트 카드 → 본문 그리드의 해당 카드로 이동해 상세를 연다
     (목록에 아직 안 보이는 카드라면 페이지를 그만큼 펼침) */
  function revealCard(id, opts) {
    var block = (opts && opts.block) || 'center';
    var list = filtered();
    var idx = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) { idx = i; break; }
    }
    if (idx === -1) return;
    if (idx >= state.shown) state.shown = Math.ceil((idx + 1) / PAGE_SIZE) * PAGE_SIZE;
    openCards[id] = true;
    trackEvent('detail_open', id);
    render();
    if (isMobileSheet()) return;   // 모바일은 상세 시트가 화면을 덮으므로 스크롤 이동이 필요 없다
    var card = document.querySelector('[data-card="' + id + '"]');
    if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: block });
  }

  /* ?contest=39 로 들어오면 필터를 초기화하고 그 카드를 펼쳐 화면 안으로 데려온다 (공유 링크 착지점) */
  function openSharedContest() {
    var id = contestIdFromUrl();
    if (!id) return false;
    if (!contestById(id)) return false;
    state.status = 'all';
    state.ai = false;
    state.view = 'cards';
    state.cat = '전체';
    state.effort = 'all';
    state.prize = 'all';
    state.elig = 'all';
    state.sort = 'deadline';
    state.q = '';
    var search = document.getElementById('search');
    if (search) search.value = '';
    var clear = document.getElementById('searchClear');
    if (clear) clear.hidden = true;
    revealCard(id, { block: 'start' });   // 펼친 카드 제목이 상단바에 가리지 않게
    return true;
  }

  function handleAct(act, id) {
    if (act === 'nolink') { toast(t('toast.noLink')); return; }
    if (!id) return;
    if (act === 'official') { trackEvent('official_click', id); return; }   // 링크 이동은 그대로
    if (act === 'ics') { trackEvent('ics_click', id); downloadICS(id); return; }
    if (act === 'award') { openAward(id); return; }
    if (act === 'share') { shareContest(id); return; }
    if (act === 'target') { toggleTarget(id); refreshInPlace(id); return; }
    if (act === 'done') { toggleDone(id); refreshInPlace(id); return; }
    if (act === 'more') { toggleMore(id); return; }
    if (act === 'spot') { revealCard(id); return; }
  }

  function saveNote(id, value) {
    if (value && value.trim()) notes[id] = value;
    else delete notes[id];
    saveNotes();
    var btn = document.querySelector('.btn-target[data-id="' + id + '"]');
    if (btn) btn.classList.toggle('has-note', !!(value && value.trim()));
  }

  /* ---------------- tip modal ---------------- */
  var lastFocused = null;

  function openTip() {
    var dlg = document.getElementById('tipModal');
    if (!dlg) return;
    lastFocused = document.activeElement;
    if (typeof dlg.showModal === 'function') {
      if (!dlg.open) dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
    syncModalState();
    trackEvent('donate_open', 'modal');      // 후원 모달 열기(전환 관심 지표)
    var closeBtn = document.getElementById('tipClose');
    if (closeBtn) setTimeout(function () { closeBtn.focus(); }, 30);
  }
  function closeTip() {
    var dlg = document.getElementById('tipModal');
    if (!dlg) return;
    if (typeof dlg.close === 'function') {
      if (dlg.open) dlg.close();
    } else {
      dlg.removeAttribute('open');
    }
    syncModalState();
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  /* 리뷰 팝오버 — 모달이 아니라 화면을 막지 않는 작은 카드.
     showModal() 대신 show() 로 열어서 뒤 화면 스크롤·탭이 그대로 살아 있다. */
  function reviewPopover() { return document.getElementById('reviewModal'); }
  function isReviewOpen() {
    var dlg = reviewPopover();
    if (!dlg) return false;
    return !!dlg.open || (typeof dlg.hasAttribute === 'function' && dlg.hasAttribute('open'));
  }
  function setReviewFab(open) {
    var fab = document.getElementById('reviewFab');
    if (fab && typeof fab.setAttribute === 'function') {
      fab.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
  }
  function openReview() {
    var dlg = reviewPopover();
    if (!dlg) return;
    renderReviews();
    reviewNote('');
    if (!isReviewOpen()) {
      if (typeof dlg.show === 'function') dlg.show();
      else dlg.setAttribute('open', '');
      trackEvent('review_open', 'fab');       // 리뷰 작성창 열기
    }
    setReviewFab(true);
    syncToTop();
  }
  function closeReview() {
    var dlg = reviewPopover();
    if (!dlg) return;
    if (!isReviewOpen()) { setReviewFab(false); return; }
    if (typeof dlg.close === 'function') dlg.close();
    else dlg.removeAttribute('open');
    setReviewFab(false);
    syncToTop();
  }
  function toggleReview() { if (isReviewOpen()) closeReview(); else openReview(); }
  /* 후원 모달(진짜 모달)이 뜰 때만 플로팅 버튼을 숨긴다 */
  function syncModalState() {
    var body = document.body;
    if (!body || !body.classList) return;
    var d = document.getElementById('tipModal');
    body.classList.toggle('is-modal-open', !!(d && d.open));
  }
  function selectText(el) {
    try {
      var range = document.createRange();
      range.selectNodeContents(el);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    } catch (e) { /* 선택을 지원하지 않는 환경 */ }
  }

  function fallbackCopy(text, done, sourceEl, failMsg) {
    var copied = false;
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      copied = document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) {
      copied = false;
    }
    if (copied) {
      done();
      return;
    }
    // 복사가 막힌 화면(아이폰 미니앱 등)에서는 계좌번호를 선택해 두고 길게 눌러 복사하게 안내
    if (sourceEl) selectText(sourceEl);
    toast(failMsg || t('toast.copyFail'));
  }
  function copyAccount() {
    var el = document.getElementById('accountNumber');
    var btn = document.getElementById('copyAccount');
    if (!el) return;
    var text = el.textContent.trim();

    if (el.getAttribute('data-placeholder') === 'true') {
      toast(t('toast.copyPlaceholder'));
      return;
    }
    var done = function () {
      if (btn) {
        btn.classList.add('is-copied');
        btn.textContent = t('modal.copied');
        setTimeout(function () { btn.classList.remove('is-copied'); btn.textContent = t('modal.copy'); }, 1600);
      }
      toast(t('toast.copied'));
      trackEvent('donate_copy', 'account');   // 계좌번호 복사까지 간 실제 전환에 가까운 행동
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done, el); });
    } else {
      fallbackCopy(text, done, el);
    }
  }

  /* ---------------- 공유 (카드 · 공모집) -------------
     navigator.share 가 있으면 OS 공유 시트(카톡·인스타·메시지)로 보내고,
     없으면 링크를 복사해 토스트로 알린다. 미니앱 샌드박스처럼 클립보드가
     막힌 화면에서도 오류 없이 부드러운 안내만 띄운다. */
  var lastShare = null;                     // 점검용: 마지막 공유 내용

  function canShareNatively() {
    return typeof navigator !== 'undefined' && !!navigator && typeof navigator.share === 'function';
  }

  function siteUrl() {
    try {
      var href = String(location.href || '');
      return href ? href.split('#')[0] : '';
    } catch (e) {
      return '';
    }
  }

  /* 공모전 하나로 바로 들어오는 딥링크 — 항상 공모집 화면(?contest=id)으로 돌아온다 */
  function contestUrl(id) {
    var base = siteUrl().split('#')[0].split('?')[0];
    return base + '?contest=' + encodeURIComponent(String(id));
  }

  function contestIdFromUrl() {
    try {
      var q = String((typeof location !== 'undefined' && location && location.search) || '');
      var m = q.match(/[?&]contest=([^&#]+)/);
      if (!m) return '';
      var id = decodeURIComponent(m[1]);
      return /^[A-Za-z0-9_-]+$/.test(id) ? id : '';
    } catch (e) { return ''; }
  }

  function shareCopy(text) {
    var done = function () { toast(t('toast.shared')); };
    if (typeof navigator !== 'undefined' && navigator && navigator.clipboard && navigator.clipboard.writeText) {
      try {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done, null, t('toast.shared')); });
        return;
      } catch (e) { /* 아래 fallback */ }
    }
    fallbackCopy(text, done, null, t('toast.shared'));
  }

  function doShare(payload) {
    var text = String(payload.text || '');
    if (payload.url) text += (text ? '\n' : '') + payload.url;
    lastShare = { kind: payload.kind || '', id: payload.id == null ? '' : String(payload.id),
                  title: payload.title, text: payload.text, url: payload.url, method: 'copy' };
    trackEvent('share_click', (payload.kind || '') + (payload.id ? ':' + payload.id : ''));

    if (canShareNatively()) {
      try {
        var res = navigator.share({ title: payload.title, text: payload.text, url: payload.url });
        lastShare.method = 'share';
        if (res && typeof res.then === 'function') {
          res.then(function () {}, function (err) {
            // 사용자가 공유 시트를 닫은 경우(AbortError)는 조용히 넘아간다
            if (err && (err.name === 'AbortError' || err.name === 'NotAllowedError')) return;
            lastShare.method = 'copy';
            shareCopy(text);
          });
        }
        return true;
      } catch (e) { /* 공유 시트를 못 열면 복사로 */ }
    }
    lastShare.method = 'copy';
    shareCopy(text);
    return true;
  }

  function shareContest(id) {
    var c = contestById(id);
    if (!c) return false;
    var title = pick(c, 'title');
    return doShare({
      kind: 'contest',
      id: id,
      title: title,
      text: t('share.contestText', {
        title: title,
        prize: prizeShort(c),
        deadline: c.deadline,
        ai: aiLabel(Number(c.ai_score) || 0)
      }),
      url: contestUrl(id)
    });
  }

  function shareSite() {
    return doShare({
      kind: 'site',
      title: isEn() ? 'GongmoZip' : '공모집 (GongmoZip)',
      text: t('share.siteText'),
      url: siteUrl()
    });
  }

  /* ---------------- 내 현황판 (personal board) ----------------
     찜 · 지원완료 · 7일 내 마감 · 수상(건수·누적 상금)을 한 화면에서 보고,
     찜 / 지원완료 / 수상·성과 3개 탭으로 목록을 넘겨 봅니다.
     모달이 아니라 본문 전체를 쓰는 페이지 뷰(#boardView, view === 'board')입니다.
     저장은 localStorage 뿐 — 서버로 나가는 값이 없습니다. */
  var boardTab = 'target';                 // target | done | award

  function boardEl() { return document.getElementById('boardView'); }
  function isBoardOpen() { return state.view === 'board'; }

  function boardMsg(text) {
    var el = document.getElementById('boardMsg');
    if (!el) return;
    if (text) { el.textContent = text; el.hidden = false; }
    else { el.textContent = ''; el.hidden = true; }
  }

  function syncBoardNav() {
    var n = Object.keys(awards).length;
    var badge = document.getElementById('boardNavCount');
    if (badge) { badge.textContent = String(n); badge.hidden = n === 0; }
    var btn = document.getElementById('boardBtn');
    if (btn && typeof btn.setAttribute === 'function') {
      btn.setAttribute('aria-pressed', isBoardOpen() ? 'true' : 'false');
    }
  }

  function bstatHTML(kind, value, label, sub, on) {
    return '<button type="button" class="bstat bstat--' + kind + (on ? ' is-on' : '') + '" data-bstat="' + kind + '">' +
      '<span class="bstat__n">' + esc(value) + '</span>' +
      '<span class="bstat__k">' + esc(label) + '</span>' +
      (sub ? '<span class="bstat__sub">' + esc(sub) + '</span>' : '') +
    '</button>';
  }

  function bRowHTML(c, award, expired) {
    var custom = !!(award && award.custom) || !!c.custom;
    var dd = custom ? -1 : ddayOf(c.deadline);
    var meta;
    var more = '';
    if (custom) {
      meta = '<span class="brow__tag">' + esc(t('award.customTag')) + '</span>' +
        (c.organizer ? '<span class="dot" aria-hidden="true">·</span>' +
          '<span class="brow__host">' + esc(c.organizer) + '</span>' : '');
    } else if (expired) {
      /* 마감됐거나 목록에서 빠진 공모전: 회색 마감 배지 · 마감일 · 분야, 아래 줄에 주최 · 상금 */
      meta = '<span class="brow__closed">' + esc(t('dday.closed')) + '</span>' +
        (c.deadline ? '<span class="dot" aria-hidden="true">·</span>' + esc(deadlineShort(c.deadline)) : '') +
        (c.category ? '<span class="dot" aria-hidden="true">·</span>' + esc(catLabelFor(c)) : '');
      var bits = [];
      if (pick(c, 'organizer')) bits.push(pick(c, 'organizer'));
      if (pick(c, 'prize')) bits.push(prizeShort(c));
      more = bits.join(' · ');
    } else {
      meta = '<span class="brow__dd' + (dd < 0 ? ' brow__dd--closed' : (dd <= 3 ? ' is-urgent' : '')) + '">' +
        esc(dd >= 0 ? ddayLabel(c.deadline) : t('dday.closed')) + '</span>' +
        '<span class="dot" aria-hidden="true">·</span>' + esc(deadlineShort(c.deadline)) +
        '<span class="dot" aria-hidden="true">·</span>' + esc(catLabelFor(c));
    }

    var awardBlock = '';
    if (award) {
      awardBlock = '<span class="brow__award">' +
        '<span class="brow__rank"><span aria-hidden="true">🏆</span> ' + esc(award.rank) + '</span>' +
        (award.prizeWon ? '<span class="brow__prize">' + esc(won(award.prizeWon)) + '</span>' : '') +
        (award.memo ? '<span class="brow__memo">' + esc(award.memo) + '</span>' : '') +
      '</span>';
    }

    var acts = '';
    var onTrackerTab = boardTab === 'target' || boardTab === 'done';
    if (award) {
      acts += '<button type="button" class="brow__btn" data-baward="' + esc(c.id) + '">' + esc(t('board.rowEdit')) + '</button>';
    } else if (boardTab === 'done' || (expired && onTrackerTab)) {
      acts += '<button type="button" class="brow__btn brow__btn--award" data-baward="' + esc(c.id) + '">' +
        '<span aria-hidden="true">🏆</span> ' + esc(t('board.rowAward')) + '</button>';
    }
    if (expired && onTrackerTab) {
      acts += '<button type="button" class="brow__btn brow__btn--remove" data-bremove="' + esc(c.id) + '" aria-label="' +
        esc(t('board.rowRemoveAria', { title: pick(c, 'title') })) + '">' + esc(t('board.rowRemove')) + '</button>';
    }

    return '<div class="brow' + (expired ? ' brow--expired' : '') + (award ? ' has-award' : '') + '">' +
      '<button type="button" class="brow__open" data-bopen="' + esc(c.id) + '" aria-label="' +
        esc(t('board.rowAria', { title: pick(c, 'title') })) + '">' +
        '<span class="brow__title">' + esc(pick(c, 'title')) + '</span>' +
        '<span class="brow__meta">' + meta + '</span>' +
        (more ? '<span class="brow__meta brow__meta--more" title="' + esc(more) + '">' + esc(more) + '</span>' : '') +
        awardBlock +
      '</button>' +
      (acts ? '<span class="brow__acts">' + acts + '</span>' : '') +
    '</div>';
  }

  function bEmptyHTML(tab) {
    return '<div class="bempty">' +
      (tab === 'award' ? '<p class="bempty__ico" aria-hidden="true">🏆</p>' : '') +
      '<p class="bempty__t">' + esc(t('board.empty.' + tab)) + '</p>' +
      '<p class="bempty__h">' + esc(t('board.empty.' + tab + 'Hint')) + '</p>' +
    '</div>';
  }

  /* 찜·지원완료 탭의 행 — 활성(지금 카드로 보이는 공모전)이 먼저, 마감·목록에서 빠진 공모전은 아래
     (목록에 없는 공모전은 스냅샷으로 그린다) */
  function boardRowEntries(tab) {
    var set = tab === 'target' ? targets : (tab === 'done' ? dones : null);
    var active = [], expired = [];
    if (set) {
      set.forEach(function (rawId) {
        var id = String(rawId);
        var c = contestById(id);
        if (c) {
          if (ddayOf(c.deadline) >= 0) active.push({ c: c, expired: false });
          else expired.push({ c: c, expired: true });
        } else if (snapshots[id]) {
          expired.push({ c: snapshotContest(snapshots[id]), expired: true });
        }
      });
      active.sort(function (a, b) {
        var d = parseDate(a.c.deadline) - parseDate(b.c.deadline);
        if (d !== 0) return d;
        return (Number(b.c.prize_max) || 0) - (Number(a.c.prize_max) || 0);
      });
      expired.sort(function (a, b) {
        var da = a.c.deadline ? parseDate(a.c.deadline).getTime() : 0;
        var db = b.c.deadline ? parseDate(b.c.deadline).getTime() : 0;
        if (db !== da) return db - da;                    // 최근 마감이 위로
        return (Number(b.c.prize_max) || 0) - (Number(a.c.prize_max) || 0);
      });
    }
    return { active: active, expired: expired };
  }

  function boardCounts(tab) {
    var e = boardRowEntries(tab);
    return e.active.length + e.expired.length;
  }

  function boardRows() {
    if (boardTab === 'target' || boardTab === 'done') {
      var e = boardRowEntries(boardTab);
      return e.active.concat(e.expired).map(function (x) { return x.c; });
    }
    return awardEntries().map(function (e) { return e.contest; });
  }

  function boardListHTML() {
    var entries;
    if (boardTab === 'target' || boardTab === 'done') {
      var e = boardRowEntries(boardTab);
      entries = e.active.concat(e.expired);
    } else {
      entries = awardEntries().map(function (x) {
        var c = x.contest;
        var exp = !x.custom && (!!c._snapshot || !c.deadline || ddayOf(c.deadline) < 0);
        return { c: c, expired: exp };
      });
    }
    if (!entries.length) return bEmptyHTML(boardTab);
    var sum = '';
    if (boardTab === 'award') {
      var aw = awardTotals();
      sum = '<p class="board__sum"><span aria-hidden="true">🏆</span> ' +
        esc(aw.prize ? t('board.summary', { n: aw.count, prize: won(aw.prize) })
                     : t('board.summaryNone', { n: aw.count })) + '</p>';
    }
    return sum + entries.map(function (en) { return bRowHTML(en.c, awardOf(en.c.id), en.expired); }).join('');
  }

  /* ---------------- 수상 기록 바로가기 (수상·성과 탭) ----------------
     수상·성과 탭 위의 「＋ 수상 기록하기」는 지원완료가 0건이어도 항상 열린다.
     고르는 시트에는 ① 검색창(공모집 전체 200여 건을 제목·주최로 실시간 검색)
     ② 검색어가 비어 있을 때는 내가 지원완료한 공모전 목록
     ③ 하단에 「＋ 목록에 없는 공모전 직접 입력」이 있다. */
  var awardPickQuery = '';

  function doneList() {
    var e = boardRowEntries('done');
    return e.active.concat(e.expired).map(function (x) { return x.c; });
  }

  /* 지원완료한 공모전(기록 여부와 상관없이) — 고르는 시트의 기본 목록 */
  function awardCandidates() {
    return doneList();
  }

  /* 검색 — 제목이 먼저, 그다음 주최. 해가 바뀌는 마감이 위로 오게 정렬 */
  function awardSearchResults(q) {
    var nq = norm(q);
    if (!nq) return [];
    var out = [];
    for (var i = 0; i < CONTESTS.length; i++) {
      var c = CONTESTS[i];
      var title = norm([c.title, c.title_en].join(' '));
      var org = norm([c.organizer, c.organizer_en].join(' '));
      var rank = title.indexOf(nq) === 0 ? 0 : (title.indexOf(nq) !== -1 ? 1 : (org.indexOf(nq) !== -1 ? 2 : -1));
      if (rank !== -1) out.push({ c: c, rank: rank });
    }
    out.sort(function (a, b) {
      if (a.rank !== b.rank) return a.rank - b.rank;
      return parseDate(a.c.deadline) - parseDate(b.c.deadline);
    });
    return out.map(function (x) { return x.c; });
  }

  function awardPickEl() { return document.getElementById('awardPickModal'); }
  function isAwardPickOpen() {
    var d = awardPickEl();
    if (!d) return false;
    return !!d.open || (typeof d.hasAttribute === 'function' && d.hasAttribute('open'));
  }

  function renderAwardBar() {
    var bar = document.getElementById('boardAwardBar');
    if (!bar) return;
    var on = boardTab === 'award';
    bar.hidden = !on;
    if (!on) return;
    var n = doneList().length;
    var cue = document.getElementById('boardAwardBarText');
    var cta = document.getElementById('boardAwardCta');
    if (cue) cue.textContent = t(n ? 'board.awardCtaHint' : 'board.needDone');
    if (cta) cta.hidden = false;            // 지원완료 0건이어도 항상 열린다
  }

  function setAwardPickQuery(q) {
    awardPickQuery = String(q === undefined || q === null ? '' : q);
    var input = document.getElementById('awardPickSearch');
    if (input && input.value !== awardPickQuery) input.value = awardPickQuery;
    renderAwardPickList();
    return awardPickQuery;
  }

  function renderAwardPickList() {
    var host = document.getElementById('awardPickList');
    if (!host) return;
    var q = String(awardPickQuery || '').trim();
    var all = q ? awardSearchResults(q) : awardCandidates();
    var list = all.slice(0, 40);            // 200+ 건을 한 번에 그리지 않는다
    var hint = document.getElementById('awardPickHint');
    var empty = document.getElementById('awardPickEmpty');
    if (hint) {
      hint.textContent = q
        ? t('pick.hintSearch', { n: all.length, total: CONTESTS.length })
        : t(doneList().length ? 'pick.hintDone' : 'pick.hintNone', { n: doneList().length });
    }
    if (empty) empty.hidden = !(q && !all.length);
    host.hidden = !list.length;
    host.innerHTML = list.map(function (c) {
      var ex = awardOf(c.id);
      return '<button type="button" class="pick__row" data-pick="' + esc(c.id) + '">' +
        '<span class="pick__title">' + esc(pick(c, 'title')) + '</span>' +
        '<span class="pick__meta">' +
          (ex ? '<span class="pick__rank"><span aria-hidden="true">🏆</span> ' + esc(ex.rank) + '</span>' : '') +
          '<span>' + esc(deadlineShort(c.deadline)) + '</span>' +
          '<span class="dot" aria-hidden="true">·</span>' +
          '<span>' + esc(catLabelFor(c)) + '</span>' +
          (c.organizer ? '<span class="pick__org">' + esc(pick(c, 'organizer')) + '</span>' : '') +
        '</span>' +
      '</button>';
    }).join('');
  }

  function openAwardPick() {
    var d = awardPickEl();
    if (!d) return false;
    awardPickQuery = '';
    var input = document.getElementById('awardPickSearch');
    if (input) input.value = '';
    renderAwardPickList();
    if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); }
    else d.setAttribute('open', '');
    return true;
  }

  function closeAwardPick() {
    var d = awardPickEl();
    if (!d) return;
    if (typeof d.close === 'function') { if (d.open) d.close(); }
    else d.removeAttribute('open');
    awardPickQuery = '';
  }

  function startAwardRecord() {
    return openAwardPick();          // 지원완료 0건이어도 검색·직접 입력으로 연다
  }

  function renderBoard() {
    var stats = boardStats();
    var host = document.getElementById('boardStats');
    if (host) {
      host.innerHTML =
        bstatHTML('target', stats.target, t('board.stat.target'), '', boardTab === 'target') +
        bstatHTML('done', stats.done, t('board.stat.done'), '', boardTab === 'done') +
        bstatHTML('urgent', stats.urgent, t('board.stat.urgent'), t('board.stat.urgentSub'), false) +
        bstatHTML('award', stats.awards, t('board.stat.award'),
          stats.awards ? t('board.stat.awardSub', { prize: won(stats.prize) }) : t('board.stat.awardNone'),
          boardTab === 'award');
    }

    document.querySelectorAll('#boardTabs [data-btab]').forEach(function (b) {
      var on = b.getAttribute('data-btab') === boardTab;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.setAttribute('tabindex', on ? '0' : '-1');
      if (b.classList && b.classList.toggle) b.classList.toggle('is-on', on);
    });
    document.querySelectorAll('#boardTabs [data-n]').forEach(function (s) {
      var k = s.getAttribute('data-n');
      s.textContent = String(k === 'target' ? stats.target : (k === 'done' ? stats.done : stats.awards));
    });

    var list = document.getElementById('boardList');
    if (list) list.innerHTML = boardListHTML();
    renderAwardBar();
    syncBoardNav();
  }

  function setBoardTab(tab) {
    boardTab = (tab === 'done' || tab === 'award') ? tab : 'target';
    boardMsg('');
    renderBoard();
    var list = document.getElementById('boardList');
    if (list && typeof list.scrollTop === 'number') list.scrollTop = 0;
  }

  /* 현황판의 [마감] 행에서 「빼기」 — 지금 보고 있는 탭(찜 · 지원완료)에서만 뺀다 */
  function removeBoardRow(id) {
    var key = String(id === undefined || id === null ? '' : id);
    if (!key) return false;
    if (boardTab === 'target') {
      if (targets.delete(key)) { saveTargets(); pruneSnapshots(); toast(t('toast.bookmarkOff')); trackEvent('bookmark_remove', key); }
    } else if (boardTab === 'done') {
      if (dones.delete(key)) { saveDones(); pruneSnapshots(); toast(t('toast.doneOff')); trackEvent('done_remove', key); }
    } else {
      return false;
    }
    render();
    if (isBoardOpen()) renderBoard();
    return true;
  }

  function openBoard(tab) {
    if (tab) boardTab = (tab === 'done' || tab === 'award') ? tab : 'target';
    boardMsg('');
    state.view = 'board';
    render();               // render() 가 #boardView 를 켜고 renderBoard() 까지 한다
    syncBoardNav();
    if (typeof window.scrollTo === 'function') {
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    }
  }

  /* 전체 목록(카드) 화면으로 돌아간다 — 캘린더로 갈 때는 viewToggle 이 직접 view 를 바꾼다 */
  function closeBoard() {
    boardMsg('');
    if (state.view !== 'board') { syncBoardNav(); return; }
    state.view = 'cards';
    render();
  }

  /* 현황판의 행을 누르면 그 공모전 카드로 — 필터를 풀고 카드를 펼친다 */
  function jumpToContest(id) {
    if (!contestById(id)) return false;
    state.status = 'all';
    state.ai = false;
    state.view = 'cards';
    state.cat = '전체';
    state.effort = 'all';
    state.prize = 'all';
    state.elig = 'all';
    state.sort = 'deadline';
    state.q = '';
    var search = document.getElementById('search');
    if (search) search.value = '';
    var clear = document.getElementById('searchClear');
    if (clear) clear.hidden = true;
    closeBoard();
    revealCard(id, { block: 'center' });
    return true;
  }

  /* ---------------- 수상 기록 (award sheet) ---------------- */
  var AWARD_RANKS = [
    { ko: '대상', en: 'Grand Prize' },
    { ko: '최우수상', en: 'Top Excellence' },
    { ko: '우수상', en: 'Excellence' },
    { ko: '장려상', en: 'Encouragement' },
    { ko: '입선', en: 'Honorable Mention' }
  ];
  var awardTarget = '';                    // 지금 기록 중인 공모전 id

  function awardEl() { return document.getElementById('awardModal'); }
  function isAwardOpen() {
    var d = awardEl();
    if (!d) return false;
    return !!d.open || (typeof d.hasAttribute === 'function' && d.hasAttribute('open'));
  }
  function awardRankLabel(r) { return isEn() ? r.en : r.ko; }

  function awardMsg(text) {
    var el = document.getElementById('awardMsg');
    if (!el) return;
    if (text) { el.textContent = text; el.hidden = false; }
    else { el.textContent = ''; el.hidden = true; }
  }

  function renderAwardChips() {
    var host = document.getElementById('awardChips');
    if (!host) return;
    host.innerHTML = AWARD_RANKS.map(function (r) {
      return '<button type="button" class="achip" data-rank-ko="' + esc(r.ko) + '" data-rank-en="' + esc(r.en) +
        '" aria-pressed="false">' + esc(awardRankLabel(r)) + '</button>';
    }).join('');
    syncAwardChips();
  }

  function syncAwardChips() {
    var input = document.getElementById('awardRank');
    var val = input ? String(input.value || '').replace(/\s+/g, ' ').trim().toLowerCase() : '';
    document.querySelectorAll('#awardChips .achip').forEach(function (b) {
      var ko = String(b.getAttribute('data-rank-ko') || '').toLowerCase();
      var en = String(b.getAttribute('data-rank-en') || '').toLowerCase();
      b.setAttribute('aria-pressed', val && (val === ko || val === en) ? 'true' : 'false');
    });
  }

  function setAwardKicker(editing) {
    var el = document.getElementById('awardKicker');
    if (el) el.textContent = t(editing ? 'award.editKicker' : 'award.kicker');
  }

  /* 지금 시트가 직접 입력(목록에 없는 공모전) 모드인가 */
  function awardSheetCustom() {
    if (!awardTarget) return false;
    return isCustomAward(awardTarget) || String(awardTarget).indexOf(CUSTOM_PREFIX) === 0;
  }

  /* 직접 입력한 공모전의 제목·주최 줄 */
  function syncAwardSub() {
    var subEl = document.getElementById('awardSub');
    if (!subEl) return;
    if (awardSheetCustom()) { subEl.textContent = t('award.customSub'); return; }
    var c = awardTarget ? contestAny(awardTarget) : null;
    if (!c) { subEl.textContent = ''; return; }
    subEl.textContent = t('award.sub', { deadline: deadlineShort(c.deadline), cat: catLabelFor(c) });
  }

  /* 수상 시트의 입력칸을 채운다 — custom=true 면 제목·주최 칸도 보인다 */
  function fillAwardSheet(custom) {
    var d = awardEl();
    if (!d) return false;
    var ex = awardTarget ? awardOf(awardTarget) : null;
    var c = custom ? null : (awardTarget ? contestAny(awardTarget) : null);

    var titleEl = document.getElementById('awardTitle');
    if (titleEl) titleEl.textContent = custom ? t('award.customHeading') : pick(c, 'title');
    syncAwardSub();
    setAwardKicker(!!ex);

    var customBox = document.getElementById('awardCustomFields');
    if (customBox) customBox.hidden = !custom;
    var titleIn = document.getElementById('awardCustomTitle');
    if (titleIn) titleIn.value = custom && ex ? ex.title : '';
    var hostIn = document.getElementById('awardCustomHost');
    if (hostIn) hostIn.value = custom && ex ? (ex.host || '') : '';

    var rankIn = document.getElementById('awardRank');
    var prizeIn = document.getElementById('awardPrize');
    var memoIn = document.getElementById('awardMemo');
    if (rankIn) rankIn.value = ex ? ex.rank : '';
    if (prizeIn) prizeIn.value = ex && ex.prizeWon ? comma(ex.prizeWon) : '';
    if (memoIn) memoIn.value = ex ? ex.memo : '';
    var del = document.getElementById('awardDelete');
    if (del) del.hidden = !ex;
    awardMsg('');
    renderAwardChips();

    if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); }
    else d.setAttribute('open', '');
    return true;
  }

  function openAward(id) {
    var key = String(id === undefined || id === null ? '' : id);
    /* 목록에 없어진 공모전도 스냅샷이 있으면 그 공모전의 수상으로 기록·수정한다 */
    var c = contestAny(key);
    var ex = awardOf(key);
    if (!c && !(ex && ex.custom)) return false;     // 모르는 id — 빈 시트를 열지 않는다
    awardTarget = key;
    return fillAwardSheet(!c);                      // 목록에 없는 공모전 = 직접 입력 모드
  }

  /* 목록에 없는 공모전 — 새 기록의 id 는 저장할 때가 아니라 열 때 만들되 저장 전이면 사라진다 */
  function nextCustomAwardId() {
    var base = CUSTOM_PREFIX + Date.now();
    var id = base, n = 1;
    while (awards[id]) { n += 1; id = base + '_' + n; }
    return id;
  }

  function openCustomAward() {
    awardTarget = nextCustomAwardId();
    return fillAwardSheet(true);
  }

  function closeAward() {
    var d = awardEl();
    if (!d) return;
    if (typeof d.close === 'function') { if (d.open) d.close(); }
    else d.removeAttribute('open');
    awardMsg('');
    awardTarget = '';
  }

  function submitAward(ev) {
    if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
    var id = awardTarget;
    if (!id) return false;
    var ex = awardOf(id);
    var custom = !!(ex && ex.custom) || String(id).indexOf(CUSTOM_PREFIX) === 0;

    var title = '', host = '';
    if (custom) {
      var titleIn = document.getElementById('awardCustomTitle');
      title = squeeze(titleIn ? titleIn.value : '').slice(0, 80);
      if (!title) {
        awardMsg(t('award.needTitle'));
        if (titleIn && typeof titleIn.focus === 'function') titleIn.focus();
        return false;
      }
      var hostIn = document.getElementById('awardCustomHost');
      host = squeeze(hostIn ? hostIn.value : '').slice(0, 40);
    }

    var rankIn = document.getElementById('awardRank');
    var rank = rankIn ? squeeze(rankIn.value).slice(0, 24) : '';
    if (!rank) {
      awardMsg(t('award.needRank'));
      if (rankIn && typeof rankIn.focus === 'function') rankIn.focus();
      return false;
    }
    var prizeIn = document.getElementById('awardPrize');
    var prize = prizeIn ? Math.max(0, parseInt(String(prizeIn.value || '').replace(/[^0-9]/g, ''), 10) || 0) : 0;
    var memoIn = document.getElementById('awardMemo');
    var memo = memoIn ? squeeze(memoIn.value).slice(0, 60) : '';

    var entry = {
      rank: rank,
      prizeWon: prize,
      memo: memo,
      recordedAt: ex && ex.recordedAt ? ex.recordedAt : new Date().toISOString()
    };
    if (custom) {
      entry.custom = true;
      entry.title = title;
      entry.host = host;
    }
    awards[id] = entry;
    saveAwards();
    closeAward();
    render();
    if (isBoardOpen()) renderBoard();
    toast(t('toast.awardSaved', { rank: rank }));
    return true;
  }

  function deleteAwardRecord(id) {
    var key = String(id || awardTarget || '');
    if (!key || !awards[key]) { closeAward(); return false; }
    delete awards[key];
    saveAwards();
    closeAward();
    render();
    if (isBoardOpen()) renderBoard();
    toast(t('toast.awardDeleted'));
    return true;
  }

  /* ---------------- 기록 되돌리기 (테스트 시드용) ----------------
     화면에는 백업/불러오기 버튼을 두지 않는다. 저장소 값을 한 번에 세팅해야 하는
     자동 검사(check_board·harness)만 이 함수를 쓴다. */
  function applyRecords(input) {
    var data = input;
    if (typeof data === 'string') {
      try { data = JSON.parse(data); } catch (e) { return false; }
    }
    if (!data || typeof data !== 'object' || Object.prototype.toString.call(data) === '[object Array]') return false;
    var rawT = Array.isArray(data.target) ? data.target : data.targets;
    var rawD = Array.isArray(data.done) ? data.done : data.dones;
    if (!Array.isArray(rawT) && !Array.isArray(rawD) && !data.awards) return false;
    targets = new Set((Array.isArray(rawT) ? rawT : []).map(String));
    dones = new Set((Array.isArray(rawD) ? rawD : []).map(String));
    notes = (data.notes && typeof data.notes === 'object' && Object.prototype.toString.call(data.notes) !== '[object Array]')
      ? data.notes : {};
    awards = normalizeAwards(data.awards || {});
    if (data.snapshots && typeof data.snapshots === 'object' && Object.prototype.toString.call(data.snapshots) !== '[object Array]') {
      snapshots = normalizeSnapshots(data.snapshots);
    }
    saveTargets(); saveDones(); saveNotes(); saveAwards();
    syncSnapshotsWithData();          // 찜·지원완료의 스냅샷을 채우고, 고아 id 는 정리한다
    render();
    if (isBoardOpen()) renderBoard();
    return true;
  }

  /* ---------------- calendar nav ---------------- */
  function moveMonth(delta) {
    state.month = new Date(state.month.getFullYear(), state.month.getMonth() + delta, 1);
    state.selectedDay = null;
    render();
  }
  function gotoToday() {
    state.month = new Date(today.getFullYear(), today.getMonth(), 1);
    state.selectedDay = dayKey(today);
    render();
    var el = document.getElementById('day-' + state.selectedDay);
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------------- install ---------------- */
  var deferredPrompt = null;

  function updateInstallLabels() {
    var btn = document.getElementById('installBtn');
    if (!btn) return;
    btn.setAttribute('aria-label', t('install.aria'));
    btn.setAttribute('title', t('install.aria'));
  }

  /* ---------------- events ---------------- */
  function bind() {
    /* 이용자 솔직 리뷰 */
    var reviewForm = document.getElementById('reviewForm');
    if (reviewForm) reviewForm.addEventListener('submit', submitReview);

    /* 플로팅 리뷰 버튼 → 리뷰 팝오버 열기/닫기 토글 */
    var reviewFab = document.getElementById('reviewFab');
    if (reviewFab) reviewFab.addEventListener('click', toggleReview);
    var reviewClose = document.getElementById('reviewClose');
    if (reviewClose) reviewClose.addEventListener('click', closeReview);
    var reviewTextInput = document.getElementById('reviewText');
    if (reviewTextInput) reviewTextInput.addEventListener('input', function () { reviewNote(''); });

    /* 공모집 자체 공유 (footer) */
    var siteShareBtn = document.getElementById('siteShare');
    if (siteShareBtn) siteShareBtn.addEventListener('click', shareSite);

    /* 내 현황판 — 상단 내비 '내 현황' 진입 (모달 대신 본문 페이지 전환) */
    var boardBtn = document.getElementById('boardBtn');
    if (boardBtn) boardBtn.addEventListener('click', function () {
      if (state.view !== 'board') { openBoard(); trackFilter('view', 'board'); }
    });
    var boardBack = document.getElementById('boardBack');
    if (boardBack) boardBack.addEventListener('click', closeBoard);
    var boardTabsEl = document.getElementById('boardTabs');
    if (boardTabsEl) {
      boardTabsEl.addEventListener('click', function (e) {
        var btn = e.target && e.target.closest ? e.target.closest('[data-btab]') : null;
        if (!btn) return;
        setBoardTab(btn.getAttribute('data-btab'));
      });
    }
    var boardStatsEl = document.getElementById('boardStats');
    if (boardStatsEl) {
      boardStatsEl.addEventListener('click', function (e) {
        var btn = e.target && e.target.closest ? e.target.closest('[data-bstat]') : null;
        if (!btn) return;
        var k = btn.getAttribute('data-bstat');
        setBoardTab(k === 'done' ? 'done' : (k === 'award' ? 'award' : 'target'));
      });
    }
    var boardListEl = document.getElementById('boardList');
    if (boardListEl) {
      boardListEl.addEventListener('click', function (e) {
        var rm = e.target && e.target.closest ? e.target.closest('[data-bremove]') : null;
        if (rm) { removeBoardRow(rm.getAttribute('data-bremove')); return; }
        var edit = e.target && e.target.closest ? e.target.closest('[data-baward]') : null;
        if (edit) { openAward(edit.getAttribute('data-baward')); return; }
        var open = e.target && e.target.closest ? e.target.closest('[data-bopen]') : null;
        if (!open) return;
        var oid = open.getAttribute('data-bopen');
        // 마감됐거나 목록에서 빠진 공모전, 직접 입력 수상은 갈 카드가 없다 → 행을 누르면 수상 기록/수정이 열린다
        var live = contestById(oid);
        if (!live || ddayOf(live.deadline) < 0) { openAward(oid); return; }
        if (!jumpToContest(oid)) openAward(oid);
      });
    }
    /* 수상·성과 탭의 「＋ 수상 기록하기」 바 — 지원완료 0건이어도 항상 열린다 */
    var boardAwardCta = document.getElementById('boardAwardCta');
    if (boardAwardCta) boardAwardCta.addEventListener('click', startAwardRecord);
    /* 어떤 공모전의 수상인지 고르는 시트 */
    var awardPickModal = document.getElementById('awardPickModal');
    if (awardPickModal) {
      var awardPickCloseBtn = document.getElementById('awardPickClose');
      if (awardPickCloseBtn) awardPickCloseBtn.addEventListener('click', closeAwardPick);
      var awardPickSearchEl = document.getElementById('awardPickSearch');
      if (awardPickSearchEl) {
        awardPickSearchEl.addEventListener('input', function (e) {
          setAwardPickQuery(e && e.target ? e.target.value : awardPickSearchEl.value);
        });
        awardPickSearchEl.addEventListener('search', function (e) {
          setAwardPickQuery(e && e.target ? e.target.value : '');
        });
      }
      var awardPickListEl = document.getElementById('awardPickList');
      if (awardPickListEl) {
        awardPickListEl.addEventListener('click', function (e) {
          var row = e.target && e.target.closest ? e.target.closest('[data-pick]') : null;
          if (!row) return;
          var id = row.getAttribute('data-pick');
          closeAwardPick();
          openAward(id);           // 고르면 바로 수상 시트로
        });
      }
      // 「＋ 목록에 없는 공모전 직접 입력」 — 하단 버튼과 빈 검색 결과 안내 양쪽
      awardPickModal.addEventListener('click', function (e) {
        var custom = e.target && e.target.closest ? e.target.closest('[data-pick-custom]') : null;
        if (!custom) return;
        closeAwardPick();
        openCustomAward();
      });
    }
    /* 수상 기록 시트 */
    var awardForm = document.getElementById('awardForm');
    if (awardForm) awardForm.addEventListener('submit', submitAward);
    var awardCloseBtn = document.getElementById('awardClose');
    if (awardCloseBtn) awardCloseBtn.addEventListener('click', closeAward);
    var awardDeleteBtn = document.getElementById('awardDelete');
    if (awardDeleteBtn) {
      awardDeleteBtn.addEventListener('click', function () { deleteAwardRecord(awardTarget); });
    }
    var awardChipsEl = document.getElementById('awardChips');
    if (awardChipsEl) {
      awardChipsEl.addEventListener('click', function (e) {
        var chip = e.target && e.target.closest ? e.target.closest('[data-rank-ko]') : null;
        if (!chip) return;
        var input = document.getElementById('awardRank');
        var label = isEn() ? chip.getAttribute('data-rank-en') : chip.getAttribute('data-rank-ko');
        if (input) {
          var same = String(input.value || '').toLowerCase() === String(label || '').toLowerCase();
          input.value = same ? '' : label;          // 같은 칩을 한 번 더 누르면 해제
        }
        syncAwardChips();
        awardMsg('');
      });
    }
    var awardRankIn = document.getElementById('awardRank');
    if (awardRankIn) {
      awardRankIn.addEventListener('input', function () { syncAwardChips(); awardMsg(''); });
    }
    ['awardCustomTitle', 'awardCustomHost'].forEach(function (fid) {
      var el = document.getElementById(fid);
      if (el) el.addEventListener('input', function () { awardMsg(''); });
    });
    var awardPrizeIn = document.getElementById('awardPrize');
    if (awardPrizeIn) {
      awardPrizeIn.addEventListener('input', function () { awardMsg(''); });
      awardPrizeIn.addEventListener('blur', function () {
        var n = parseInt(String(awardPrizeIn.value || '').replace(/[^0-9]/g, ''), 10);
        awardPrizeIn.value = n ? comma(n) : '';
      });
    }

    var reviewStars = document.getElementById('reviewStars');
    if (reviewStars) {
      reviewStars.addEventListener('click', function (e) {
        var btn = e && e.target && e.target.closest ? e.target.closest('[data-star]') : null;
        if (!btn) return;
        setReviewRating(btn.getAttribute('data-star'));
      });
    }

    var reviewList = document.getElementById('reviewList');
    if (reviewList) {
      reviewList.addEventListener('click', function (e) {
        var btn = e && e.target && e.target.closest ? e.target.closest('[data-review-del]') : null;
        if (!btn) return;
        deleteReview(btn.getAttribute('data-review-del'));
      });
    }

    var grid = document.getElementById('cardsView');
    if (grid) {
      grid.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-act]');
        if (!btn) return;
        handleAct(btn.getAttribute('data-act'), btn.getAttribute('data-id'));
      });

      grid.addEventListener('input', function (e) {
        var ta = e.target.closest('[data-note]');
        if (!ta) return;
        var id = ta.getAttribute('data-note');
        clearTimeout(noteTimers[id]);
        noteTimers[id] = setTimeout(function () { saveNote(id, ta.value); }, 300);
      });

      grid.addEventListener('toggle', function (e) {
        var d = e.target;
        if (!d || d.tagName !== 'DETAILS') return;
        var id = d.getAttribute('data-more');
        if (!id) return;
        if (d.open) openCards[id] = true;
        else delete openCards[id];
      }, true);
    }

    var calAgenda = document.getElementById('calAgenda');
    if (calAgenda) {
      calAgenda.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-act]');
        if (!btn) return;
        handleAct(btn.getAttribute('data-act'), btn.getAttribute('data-id'));
      });
    }

    var calGrid = document.getElementById('calGrid');
    if (calGrid) {
      calGrid.addEventListener('click', function (e) {
        var cell = e.target.closest('[data-day]');
        if (!cell) return;
        state.selectedDay = cell.getAttribute('data-day');
        document.querySelectorAll('.cal__cell.is-selected').forEach(function (el) { el.classList.remove('is-selected'); });
        cell.classList.add('is-selected');
        var target = document.getElementById('day-' + state.selectedDay);
        if (target && target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    var prev = document.getElementById('calPrev');
    var next = document.getElementById('calNext');
    var todayBtn = document.getElementById('calToday');
    if (prev) prev.addEventListener('click', function () { moveMonth(-1); });
    if (next) next.addEventListener('click', function () { moveMonth(1); });
    if (todayBtn) todayBtn.addEventListener('click', gotoToday);

    /* 캘린더 안쪽 [전체 / 내 일정만] — 상단 내비와 별개 */
    var calSeg = document.getElementById('calSeg');
    if (calSeg) {
      calSeg.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-cal]');
        if (!btn) return;
        var v = btn.getAttribute('data-cal') === 'mine' ? 'mine' : 'all';
        if (v === state.calScope) return;
        state.calScope = v;
        writeStore('calScope', v);
        render();
        trackFilter('cal', v);                 // 캘린더 [전체 / 내 일정만]
      });
    }

    /* D-1 배너: 탭하면 내 찜에서 급한 공모전으로, ✕ 면 오늘 하루 숨김 */
    var ddayGo = document.getElementById('ddayBannerGo');
    if (ddayGo) ddayGo.addEventListener('click', goToUrgent);
    var ddayClose = document.getElementById('ddayBannerClose');
    if (ddayClose) ddayClose.addEventListener('click', dismissDdayBanner);

    var langToggle = document.getElementById('langToggle');
    if (langToggle) {
      langToggle.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-lang]');
        if (!btn) return;
        if (btn.getAttribute('data-lang') === state.lang) return;
        setLang(btn.getAttribute('data-lang'), { announce: true });
        trackSetting('lang', btn.getAttribute('data-lang'));
      });
    }

    /* footer 문의·협찬 이메일 클릭 */
    if (document.querySelectorAll) {
      document.querySelectorAll('a[href^="mailto:"]').forEach(function (a) {
        a.addEventListener('click', function () { trackEvent('contact_click', 'email'); });
      });
    }

    var catChips = document.getElementById('catChips');
    if (catChips) {
      catChips.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-cat]');
        if (!btn) return;
        var prev = state.cat;
        state.cat = btn.getAttribute('data-cat');
        render();
        if (prev !== state.cat) trackFilter('cat', state.cat);
      });
    }

    var effortChips = document.getElementById('effortChips');
    if (effortChips) {
      effortChips.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-effort]');
        if (!btn) return;
        var prev = state.effort;
        state.effort = btn.getAttribute('data-effort');
        render();
        if (prev !== state.effort) trackFilter('effort', state.effort);
      });
    }

    var prizeChips = document.getElementById('prizeChips');
    if (prizeChips) {
      prizeChips.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-prize]');
        if (!btn) return;
        var prev = state.prize;
        state.prize = btn.getAttribute('data-prize');
        render();
        if (prev !== state.prize) trackFilter('prize', state.prize);
      });
    }

    var eligChips = document.getElementById('eligChips');
    if (eligChips) {
      eligChips.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-elig]');
        if (!btn) return;
        var prev = state.elig;
        state.elig = btn.getAttribute('data-elig');
        render();
        if (prev !== state.elig) trackFilter('elig', state.elig);
      });
    }

    var sortChips = document.getElementById('sortChips');
    if (sortChips) {
      sortChips.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-sort]');
        if (!btn) return;
        var prev = state.sort;
        state.sort = btn.getAttribute('data-sort');
        render();
        closePops();   // 정렬은 단일 선택 — 고르면 바로 닫기
        if (prev !== state.sort) trackFilter('sort', state.sort);
      });
    }

    /* 상단 로고(공모집) 클릭 시 처음 화면(전체·카드 뷰·필터 초기화·최상단 스크롤)으로 복귀 */
    var brand = document.querySelector('.nav__brand');
    if (brand) {
      brand.addEventListener('click', function (e) {
        e.preventDefault();
        state.view = 'cards';
        state.status = 'all';
        state.ai = false;
        state.cat = '전체';
        state.effort = 'all';
        state.prize = 'all';
        state.elig = 'all';
        state.sort = 'deadline';
        state.q = '';
        state.selectedDay = null;
        var searchInput = document.getElementById('search');
        if (searchInput) searchInput.value = '';
        mSearchOpen = false;
        closeMobileFilter();
        closeAllDetails();
        closePops();
        if (searchPanel && !searchPanel.hidden && typeof setSearchOpen === 'function') {
          setSearchOpen(false);
        }
        if (typeof closeReview === 'function') closeReview();
        if (typeof closeTip === 'function') closeTip();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    var tabs = document.getElementById('statusTabs');
    if (tabs) {
      tabs.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-status]');
        if (!btn) return;
        var prev = state.status;
        state.status = btn.getAttribute('data-status');
        state.view = 'cards';
        render();
        if (prev !== state.status) trackFilter('status', state.status);
      });
    }

    var viewToggle = document.getElementById('viewToggle');
    if (viewToggle) {
      viewToggle.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-view]');
        if (!btn) return;
        state.view = state.view === 'calendar' ? 'cards' : 'calendar';
        state.selectedDay = null;
        render();
        trackFilter('view', state.view);
      });
    }

    var search = document.getElementById('search');
    var searchClear = document.getElementById('searchClear');
    /* 인기 검색어 — 입력이 1.5초 멈췄을 때만, 2자 이상·직전과 다른 말만(최대 40자, 소문자) */
    var searchLogTimer = 0;
    var lastSearchLogged = '';
    function logSearchTerm(raw) {
      var q = String(raw == null ? '' : raw).replace(/[\s\u00A0]+/g, ' ').replace(/[|]/g, ' ').trim().toLowerCase().slice(0, 40).trim();
      if (q.length < 2) return;
      if (q === lastSearchLogged) return;
      lastSearchLogged = q;
      trackEvent('search', q);
    }
    if (search) {
      search.addEventListener('input', function () {
        var v = search.value;
        if (searchClear) searchClear.hidden = !v;
        state.q = v.trim();
        if (v.trim() && state.view === 'board') state.view = 'cards';   // 결과는 목록 화면에
        render(); // 28건 규모: 즉시 반영
        clearTimeout(searchLogTimer);
        searchLogTimer = setTimeout(function () { logSearchTerm(v); }, 1500);
      });
      search.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && search.value) {
          search.value = '';
          state.q = '';
          if (searchClear) searchClear.hidden = true;
          clearTimeout(searchLogTimer);
          render();
        }
      });
    }
    if (searchClear) {
      searchClear.addEventListener('click', function () {
        if (search) { search.value = ''; search.focus(); }
        state.q = '';
        searchClear.hidden = true;
        clearTimeout(searchLogTimer);
        render();
      });
    }

    /* ---- 접히는 검색창 ---- */
    var searchBtn = document.getElementById('searchBtn');
    var searchPanel = document.getElementById('searchPanel');

    function setSearchOpen(open) {
      if (!searchPanel || !searchBtn) return;
      searchPanel.hidden = !open;
      searchBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && search) { try { search.focus(); search.select(); } catch (err) {} }
    }
    if (searchBtn) {
      searchBtn.addEventListener('click', function () {
        /* 현황판에서는 검색 결과가 목록 화면에 나오므로 먼저 카드 뷰로 돌아간다 */
        if (state.view === 'board') { state.view = 'cards'; render(); }
        setSearchOpen(!!(searchPanel && searchPanel.hidden));
      });
    }

    /* ---- 필터 / 정렬 팝오버 (한 번에 하나만) ---- */
    var POPOVERS = [['filterBtn', 'filterDrawer'], ['sortBtn', 'sortPanel']];

    function closePops(keep) {
      POPOVERS.forEach(function (pair) {
        if (pair[0] === keep) return;
        var b = document.getElementById(pair[0]);
        var p = document.getElementById(pair[1]);
        if (b) b.setAttribute('aria-expanded', 'false');
        if (p) p.hidden = true;
      });
    }

    function togglePop(btnId, popId) {
      var b = document.getElementById(btnId);
      var p = document.getElementById(popId);
      if (!b || !p) return;
      var open = p.hidden;
      closePops(open ? btnId : null);
      p.hidden = !open;
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    POPOVERS.forEach(function (pair) {
      var b = document.getElementById(pair[0]);
      if (b) {
        b.addEventListener('click', function (e) {
          // 같은 클릭이 document 까지 올라가 closePops() 로 방금 연 팝오버를 닫는 것을 막는다
          if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
          togglePop(pair[0], pair[1]);
        });
      }
    });

    var aiQuick = document.getElementById('aiQuick');
    if (aiQuick) {
      aiQuick.addEventListener('click', function () {
        /* 지금 보는 화면을 그대로 두고 AI 최적만 겸쳐 건다.
           내 찜·지원완료는 그 상태 안에서, 캘린더는 캘린더 안에서 AI 최적만 남는다. */
        var on = aiOn();
        if (state.view === 'calendar' || state.status === 'target' || state.status === 'done') {
          state.ai = !on;
          if (state.status === 'ai') state.status = 'all';
        } else {
          state.ai = false;
          state.status = on ? 'all' : 'ai';
        }
        render();
        trackFilter('ai', aiOn() ? 'on' : 'off');
      });
    }

    /* ---- 더 보기 / 스포트라이트 ---- */
    var loadMoreBtn = document.getElementById('loadMore');
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', function () {
        state.shown += PAGE_SIZE;
        render();
        trackEvent('load_more', 'n=' + state.shown);
      });
    }

    var spotRow = document.getElementById('spotRow');
    if (spotRow) {
      spotRow.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-act]');
        if (!btn) return;
        handleAct(btn.getAttribute('data-act'), btn.getAttribute('data-id'));
      });
    }

    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || typeof t.closest !== 'function') return;
      // 헤더·툴바 버튼·팝오버 내부 클릭은 무시 (팝오버가 열린 채로 유지)
      if (t.closest('.nav') || t.closest('.bar__wrap') || t.closest('.pop')) return;
      closePops();
      if (searchPanel && !searchPanel.hidden && search && !search.value.trim()) setSearchOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (isMobileSheet() && mobileEscape()) return;
      closePops();
      if (isReviewOpen()) closeReview();
      if (searchPanel && !searchPanel.hidden) setSearchOpen(false);
      /* 수상 시트·고르는 시트·리뷰 팝오버가 열려 있으면 그쪽 Esc 가 먼저 — 페이지는 그대로 */
      if (state.view === 'board' && !isAwardOpen() && !isAwardPickOpen() && !isReviewOpen()) closeBoard();
    });

    // "/" 키로 검색창 바로 가기
    document.addEventListener('keydown', function (e) {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      var tag = (e.target && e.target.tagName) ? e.target.tagName : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
      if (!search) return;
      e.preventDefault();
      if (state.view === 'board') { state.view = 'cards'; render(); }   // 현황판에서는 결과가 목록 화면에
      setSearchOpen(true);
      search.focus();
      search.select();
    });

    function resetAll() {
      /* 지금 보고 있는 탭(전체·내 찜·지원완료)과 화면(목록·캘린더)은 그대로 두고,
         검색어·분야·정렬·AI·소요시간·상금·자격 필터만 초기화한다 */
      state.cat = '전체';
      if (state.status === 'ai') state.status = 'all';   // 옛 AI 상태 탭 호환
      state.ai = false;
      state.aiClass = 'all';
      state.within = 'all';
      state.effort = 'all';
      state.prize = 'all';
      state.elig = 'all';
      state.sort = 'deadline';
      state.q = '';
      if (search) search.value = '';
      if (searchClear) searchClear.hidden = true;
      clearTimeout(searchLogTimer);
      closePops();
      render();
      toast(t('toast.reset'));
      trackFilter('reset', 'all');
    }
    resetAllFn = resetAll;

    var resetBtn = document.getElementById('resetBtn');
    if (resetBtn) resetBtn.addEventListener('click', resetAll);
    var emptyReset = document.getElementById('emptyReset');
    if (emptyReset) emptyReset.addEventListener('click', resetAll);

    var themeBtn = document.getElementById('themeBtn');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

    var tipBtn = document.getElementById('tipBtn');
    var tipClose = document.getElementById('tipClose');
    var tipLater = document.getElementById('tipLater');
    var copyBtn = document.getElementById('copyAccount');
    if (tipBtn) tipBtn.addEventListener('click', openTip);
    if (tipClose) tipClose.addEventListener('click', closeTip);
    if (tipLater) tipLater.addEventListener('click', closeTip);
    if (copyBtn) copyBtn.addEventListener('click', copyAccount);

    var dlg = document.getElementById('tipModal');
    if (dlg) {
      dlg.addEventListener('click', function (e) {
        var rect = dlg.getBoundingClientRect();
        var inside = e.clientX >= rect.left && e.clientX <= rect.right &&
                     e.clientY >= rect.top && e.clientY <= rect.bottom;
        if (!inside) closeTip();
      });
    }

    var installBtn = document.getElementById('installBtn');
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredPrompt = e;
      if (installBtn) installBtn.hidden = false;
    });
    if (installBtn) {
      installBtn.addEventListener('click', function () {
        if (!deferredPrompt) { toast(t('toast.installHint')); return; }
        trackEvent('pwa_install', 'prompt');
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function () {
          deferredPrompt = null;
          installBtn.hidden = true;
        });
      });
    }
    window.addEventListener('appinstalled', function () {
      if (installBtn) installBtn.hidden = true;
      trackEvent('pwa_install', 'installed');
      toast(t('toast.installed'));
    });

    // 시스템 테마 변경 (사용자가 직접 고른 값이 없을 때만 따라감)
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(prefers-color-scheme: dark)');
        var onChange = function () { if (!storedTheme()) applyTheme(systemTheme()); };
        if (mq.addEventListener) mq.addEventListener('change', onChange);
        else if (mq.addListener) mq.addListener(onChange);
      } catch (e2) { /* noop */ }
    }
  }

  /* ---------------- hero 아기 공 (공모집 글자 위 착지) ---------------- */
  // 아기 공 3마리가 '공모집' 글자 바로 위에 툭툭 떨어져 얹힌다.
  // 공은 .hero__name 안에 붙어 있고, 글자별 가로/세로 위치는 실제 글리프를 재서 잡는다
  // (한/영 · 320~1200px 어디서나 공 모 집 위) — 폭이 바뀌면 다시 잰다.
  var gmzResizeT = 0;
  var gmzLaid = false;
  var gmzCanvas = null;

  function gmzReduced() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  // 글자 상자(em) 위에서 실제 글리프 잉크 위까지의 거리 — 한글은 거의 0, 영문 소문자는 커서
  // 공이 '글자 위'에 정확히 닿게 한다. (캔버스로 잰다. 못 재면 0)
  function gmzInkTop(font, ch, fs) {
    try {
      if (!gmzCanvas) gmzCanvas = document.createElement('canvas').getContext('2d');
      if (!gmzCanvas) return 0;
      gmzCanvas.font = font;
      var m = gmzCanvas.measureText(ch);
      if (m && typeof m.fontBoundingBoxAscent === 'number' && typeof m.actualBoundingBoxAscent === 'number'
          && m.fontBoundingBoxAscent > fs * 0.4) {
        return Math.max(0, m.fontBoundingBoxAscent - m.actualBoundingBoxAscent);
      }
    } catch (e) { /* 캔버스를 못 쓰면 em 위 기준 */ }
    return 0;
  }

  function gmzTextNode(el) {
    for (var n = el && el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3 && String(n.nodeValue).replace(/\s+/g, '')) return n;
    }
    return null;
  }

  function gmzLayout(animate) {
    var name = document.querySelector('.hero__name');
    var stage = document.getElementById('gmzPerch');
    if (!name || !stage) return false;

    var text = name.querySelector('.hero__text');
    var node = gmzTextNode(text);
    var balls = stage.querySelectorAll('.gmzball');
    if (!node || balls.length !== 3) return false;

    var cs = window.getComputedStyle(name);
    var fs = parseFloat(cs.fontSize) || 32;
    var ball = fs * 0.62;
    var overlap = ball * 0.14;
    var font = [cs.fontStyle, cs.fontWeight, fs + 'px', cs.fontFamily].join(' ');
    var nameRect = name.getBoundingClientRect();
    if (!nameRect.width) return false;
    var stageRect = stage.getBoundingClientRect();

    // 글자(한글·영문·숫자)만 골라 왼쪽·가운데·오른쪽 하나씩 → 공·모·집 / G·m·p
    var str = String(node.nodeValue);
    var letters = [];
    for (var i = 0; i < str.length; i++) {
      if (/[0-9A-Za-z\uAC00-\uD7A3]/.test(str.charAt(i))) letters.push(i);
    }
    if (letters.length < 3) return false;
    var picks = [letters[0], letters[Math.round((letters.length - 1) / 2)], letters[letters.length - 1]];

    var range = document.createRange();
    var spots = [];
    for (var k = 0; k < 3; k++) {
      range.setStart(node, picks[k]);
      range.setEnd(node, picks[k] + 1);
      var r = range.getBoundingClientRect();
      if (!r.width) return false;
      spots.push({
        cx: (r.left + r.width / 2) - nameRect.left,
        cy: (r.top - stageRect.top) + gmzInkTop(font, str.charAt(picks[k]), fs) - ball + overlap
      });
    }
    for (var j = 0; j < 3; j++) {
      balls[j].style.setProperty('--cx', spots[j].cx.toFixed(2) + 'px');
      balls[j].style.setProperty('--cy', spots[j].cy.toFixed(2) + 'px');
    }
    stage.classList.add('is-ready');
    gmzLaid = true;
    if (animate) {
      stage.classList.remove('is-drop');
      if (stage.offsetWidth) { /* 리플로우로 애니메이션 처음부터 */ }
      stage.classList.add('is-drop');
    }
    return true;
  }

  function gmzHop() {
    var stage = document.getElementById('gmzPerch');
    var live = document.getElementById('gmzBoxLive');
    if (!stage || !gmzLaid) return;
    if (!gmzReduced()) {
      stage.classList.remove('is-drop');
      stage.classList.remove('is-hop');
      if (stage.offsetWidth) { /* 리플로우로 애니메이션 재시작 */ }
      stage.classList.add('is-hop');
    }
    if (live) live.textContent = t('hero.perchHop');
  }

  function initMascotPerch() {
    var stage = document.getElementById('gmzPerch');
    if (!stage) return;
    stage.addEventListener('click', gmzHop);
    stage.addEventListener('animationend', function (e) {
      if (e.animationName === 'gmzHop') stage.classList.remove('is-hop');
      if (e.animationName === 'gmzDrop') {
        // 마지막으로 앉은 공까지 끝나면 드롭 클래스를 지워 완전히 가만히
        var left = document.getAnimations().filter(function (a) {
          return a.playState === 'running' && (a.animationName === 'gmzDrop');
        });
        if (!left.length) stage.classList.remove('is-drop');
      }
    });

    var dropped = gmzReduced() ? gmzLayout(false) : gmzLayout(true);
    // 웹폰트가 늦게 와도 제자리: 한 번 더 재고, 창 폭이 바뀌어도 따라간다
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(function () { if (!dropped) gmzLayout(false); });
    }
    window.addEventListener('resize', function () {
      clearTimeout(gmzResizeT);
      gmzResizeT = setTimeout(function () { gmzLayout(false); }, 120);
    });
  }

  /* ---------------- service worker ---------------- */
  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* 오프라인 캐시는 없어도 동작 */ });
    });
  }

  /* ---------------- 맨 위로 버튼 ---------------- */
  // 한 자리 교체형 — 400px 넘게 내리면 리뷰 버튼이 사라지고 같은 자리에 ↑ 원형 버튼이 뜬다.
  // 누르면 부드럽게 맨 위로 (모션 줄이기 설정이면 즉시), 다시 400px 아래로 올라오면 리뷰 버튼 복귀.
  var toTopEl = null;
  var toTopQueued = false;
  function toTopY() {
    return Number(window.pageYOffset || window.scrollY ||
      (document.documentElement && document.documentElement.scrollTop) || 0) || 0;
  }
  function syncToTop() {
    if (!toTopEl) toTopEl = document.getElementById('toTop');
    if (!toTopEl || !toTopEl.classList) return false;
    // 리뷰 팝오버를 보는 중에는 리뷰 버튼이 그대로 닫기 손잡이로 남는다
    // 모바일 상세 시트가 열렸을 때는 스크롤 위치와 상관없이 ↑ 를 띄운다 (누르면 시트 맨 위로)
    var on = (toTopY() >= 400 || sheetOpen()) && !isReviewOpen();
    /* 모바일: 페이지 맨 아래(푸터)에 닿으면 ↑ 를 잠시 숨겨 푸터의 공유·리뷰 버튼을 가리지 않게 */
    if (on && isMobileSheet() && !sheetOpen()) {
      var docEl = document.documentElement || {};
      var docH = Math.max(docEl.scrollHeight || 0, (document.body && document.body.scrollHeight) || 0);
      var vh = window.innerHeight || docEl.clientHeight || 0;
      if (vh && docH && (toTopY() + vh >= docH - 110)) on = false;
    }
    toTopEl.classList.toggle('is-on', on);
    if (document.body && document.body.classList) document.body.classList.toggle('to-top-on', on);
    return on;
  }
  function sheetOpen() {
    return !!(document.body && document.body.classList && document.body.classList.contains('has-sheet'));
  }
  function toTopShown() {
    if (!toTopEl) toTopEl = document.getElementById('toTop');
    return !!(toTopEl && toTopEl.classList && toTopEl.classList.contains('is-on'));
  }
  function scrollToTopNow() {
    var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    // 모바일 상세 시트가 열려 있으면 화면에 보이는 시트를 맨 위로 올린다
    var sheet = sheetOpen() ? document.querySelector('#cardsView .card.is-expanded') : null;
    if (sheet) {
      try {
        var scroller = (sheet.querySelector && sheet.querySelector('.m-sheet__scroll')) || sheet;
        scroller.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        return;
      } catch (e) { /* 아래 기본 동작으로 */ }
    }
    if (typeof window.scrollTo === 'function') {
      try { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }
      catch (e) { window.scrollTo(0, 0); }
    }
  }
  function initToTop() {
    toTopEl = document.getElementById('toTop');
    if (!toTopEl) return;
    toTopEl.addEventListener('click', scrollToTopNow);
    var onScroll = function () {
      if (toTopQueued) return;
      toTopQueued = true;
      var raf = window.requestAnimationFrame || function (fn) { return setTimeout(fn, 16); };
      raf(function () { toTopQueued = false; syncToTop(); });
    };
    try { window.addEventListener('scroll', onScroll, { passive: true }); }
    catch (e) { window.addEventListener('scroll', onScroll); }
    window.addEventListener('resize', onScroll);
    window.addEventListener('pageshow', syncToTop);
    syncToTop();
  }

  /* ---------------- 모바일 상세 시트 ---------------- */
  /* 상단 내비의 실제 높이를 --nav-h 로 알려 준다.
     모바일에서 상세 시트가 시작할 위치와 공유 링크 착지 시 스크롤 여백에 쓴다. */
  function syncNavH() {
    var nav = document.querySelector('.nav');
    var root = document.documentElement;
    if (!nav || !root || !root.style || typeof root.style.setProperty !== 'function') return;
    var h = Math.round(nav.getBoundingClientRect().height);
    if (h > 0) root.style.setProperty('--nav-h', h + 'px');
  }
  function isMobileSheet() {
    return !!(window.matchMedia && window.matchMedia('(max-width: 640px)').matches);
  }
  /* 모바일(≤640px)에서 상세(펼친 카드)가 열려 있으면 body.has-sheet —
     배경 스크롤을 잠그고, ↑ 버튼을 띄워 누르면 시트 맨 위로 올라가게 한다.
     PC·태블릿에서는 아무 일도 하지 않는다. */
  function syncSheet() {
    var body = document.body;
    if (!body || !body.classList) return;
    var open = !!document.querySelector('#cardsView .card.is-expanded');
    var on = open && isMobileSheet() && state.view === 'cards';
    body.classList.toggle('has-sheet', on);
    if (on) syncNavH();
    if (typeof syncToTop === 'function') syncToTop();   // 시트를 열면 ↑ 를 띄우고, 닫으면 원래 규칙으로
  }
  function initMobileSheet() {
    syncNavH();
    var nav = document.querySelector('.nav');
    if (nav && typeof window.ResizeObserver === 'function') {
      try { new window.ResizeObserver(syncNavH).observe(nav); } catch (e) { /* 구형 브라우저 */ }
    }
    var relayout = function () { syncNavH(); syncSheet(); };
    window.addEventListener('resize', relayout);
    window.addEventListener('orientationchange', relayout);
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width: 640px)');
        var onBp = function () { relayout(); if (CONTESTS.length) render(); };   // 폭 경계를 넘으면 목록을 다시 그려 모바일용 묶음을 맞춘다
        if (mq.addEventListener) mq.addEventListener('change', onBp);
        else if (mq.addListener) mq.addListener(onBp);
      } catch (e) { /* 구형 브라우저 */ }
    }
  }

  /* =========================================================
     모바일(≤640px) 앱형 UI — 시안(downloads/gongmozip_app_mockup/) 반영
     · 홈 상단(검색바·빠른칩·목록 머리) / 하단 탭바 / 검색+필터 시트 / 상세 시트
     · PC(>640px)에서는 isMobileSheet()가 false라 카드 마크업·동작이 기존과 같다
     ========================================================= */
  var M_ICON_ATTRS = 'aria-hidden="true"';
  var M_ICONS = {
    flame: '<svg class="m-ico" viewBox="0 0 24 24" width="14" height="14" ' + M_ICON_ATTRS + ' fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
    spark: '<svg class="m-ico" viewBox="0 0 24 24" width="14" height="14" ' + M_ICON_ATTRS + ' fill="currentColor"><path d="M10.2 15.1a2 2 0 0 0-1.4-1.4L3 12.3a.5.5 0 0 1 0-1l5.8-1.5a2 2 0 0 0 1.4-1.4L11.7 3a.5.5 0 0 1 1 0l1.5 5.4a2 2 0 0 0 1.4 1.4l5.8 1.5a.5.5 0 0 1 0 1l-5.8 1.4a2 2 0 0 0-1.4 1.4l-1.5 5.5a.5.5 0 0 1-1 0z"/></svg>',
    coin: '<svg class="m-ico" viewBox="0 0 24 24" width="14" height="14" ' + M_ICON_ATTRS + ' fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M7.4 9.2 9.6 15l2.4-5.2L14.4 15l2.2-5.8M7.6 13.4h8.8"/></svg>',
    heart: '<svg class="ico-h" viewBox="0 0 24 24" width="21" height="21" ' + M_ICON_ATTRS + ' fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.4C10.2 19.1 3.9 14.7 3.9 9.6a4.5 4.5 0 0 1 8.1-2.7 4.5 4.5 0 0 1 8.1 2.7c0 5.1-6.3 9.5-8.1 10.8z"/></svg>',
    heartFill: '<svg class="ico-h-fill" viewBox="0 0 24 24" width="21" height="21" ' + M_ICON_ATTRS + ' fill="currentColor"><path d="M12 20.4C10.2 19.1 3.9 14.7 3.9 9.6a4.5 4.5 0 0 1 8.1-2.7 4.5 4.5 0 0 1 8.1 2.7c0 5.1-6.3 9.5-8.1 10.8z"/></svg>',
    heartBar: '<svg class="ico-h" viewBox="0 0 24 24" width="23" height="23" ' + M_ICON_ATTRS + ' fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.4C10.2 19.1 3.9 14.7 3.9 9.6a4.5 4.5 0 0 1 8.1-2.7 4.5 4.5 0 0 1 8.1 2.7c0 5.1-6.3 9.5-8.1 10.8z"/></svg>',
    heartBarFill: '<svg class="ico-h-fill" viewBox="0 0 24 24" width="23" height="23" ' + M_ICON_ATTRS + ' fill="currentColor"><path d="M12 20.4C10.2 19.1 3.9 14.7 3.9 9.6a4.5 4.5 0 0 1 8.1-2.7 4.5 4.5 0 0 1 8.1 2.7c0 5.1-6.3 9.5-8.1 10.8z"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" width="24" height="24" ' + M_ICON_ATTRS + ' fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 9H5a2.3 2.3 0 0 1 0-4.6h1.5M17.5 9H19a2.3 2.3 0 0 0 0-4.6h-1.5M4.5 21h15M10.3 14.5V17c0 .6-.5 1-1 1.3-1.1.5-1.8 1.6-1.8 2.7M13.7 14.5V17c0 .6.5 1 1 1.3 1.1.5 1.8 1.6 1.8 2.7M17.5 2.8H6.5V9a5.5 5.5 0 0 0 11 0z"/></svg>',
    arrowUR: '<svg viewBox="0 0 24 24" width="16" height="16" ' + M_ICON_ATTRS + ' fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9.2 7H17v7.8"/></svg>',
    check: '<svg class="mck" viewBox="0 0 24 24" width="12" height="12" ' + M_ICON_ATTRS + ' fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4.8 12.6 9.6 17.4 19.2 6.8"/></svg>',
    link: '<svg viewBox="0 0 24 24" width="14" height="14" ' + M_ICON_ATTRS + ' fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9.2 7H17v7.8"/></svg>'
  };
  /* 인기 검색어 — 공모집 데이터에서 자주 찾는 말 (탭하면 검색어로 들어간다) */
  var M_POPULAR = ['왕건카레', '면사랑', 'AI 영상', '해커톤', '숏폼'];

  function mOrgPlain(org) {
    return String(org === undefined || org === null ? '' : org)
      .replace(/^\s*(?:주최\s*[·/]\s*주관|주최|주관|Host|Organizer)\s*[:：]\s*/i, '').trim();
  }
  function mAiClass(score) {
    return score >= AI_GATE ? 'is-opt' : (score >= 60 ? 'is-assist' : 'is-low');
  }
  function mSparkSvg() {
    return '<svg viewBox="0 0 24 24" width="11" height="11" aria-hidden="true" fill="currentColor"><path d="M10.2 15.1a2 2 0 0 0-1.4-1.4L3 12.3a.5.5 0 0 1 0-1l5.8-1.5a2 2 0 0 0 1.4-1.4L11.7 3a.5.5 0 0 1 1 0l1.5 5.4a2 2 0 0 0 1.4 1.4l5.8 1.5a.5.5 0 0 1 0 1l-5.8 1.4a2 2 0 0 0-1.4 1.4l-1.5 5.5a.5.5 0 0 1-1 0z"/></svg>';
  }
  function mSheetAriaLabel(c) {
    return t('m.sheetAria', { title: pick(c, 'title') });
  }

  /* ---- 모바일 카드 앞면(116px) ---- */
  function mCardHTML(c) {
    var isTarget = targets.has(c.id);
    var score = Number(c.ai_score) || 0;
    var expanded = !!openCards[c.id];
    var dd = ddayOf(c.deadline);
    var cls = 'card m-card' + (isTarget ? ' is-target' : '') + (dones.has(c.id) ? ' is-done' : '') + (expanded ? ' is-expanded' : '');
    var ddCls = 'm-dday' + (dd === 0 ? ' is-today' : (dd <= 3 ? ' is-d3' : (dd <= 7 ? ' is-d7' : '')));
    var ddMain = dd === 0 ? 'D-DAY' : 'D-' + dd;
    var org = mOrgPlain(pick(c, 'organizer'));
    var meta = (org ? '<b>' + esc(org) + '</b> · ' : '') + esc(prizeShort(c));

    return '<article class="' + cls + '" data-card="' + esc(c.id) + '" data-tint="' + esc(catTint(c.category)) + '">' +
      '<div class="m-face" data-act="more" data-id="' + esc(c.id) + '">' +
        '<div class="' + ddCls + '"><b>' + esc(ddMain) + '</b><span>' + esc(deadlineShort(c.deadline)) + '</span></div>' +
        '<div class="m-body">' +
          '<h3 class="m-title" data-act="more" data-id="' + esc(c.id) + '">' + esc(pick(c, 'title')) + '</h3>' +
          '<p class="m-meta">' + meta + '</p>' +
          '<div class="m-row">' +
            '<span class="m-ai ' + mAiClass(score) + '">' + mSparkSvg() + esc(aiLabel(score)) + ' ' + score + '</span>' +
            '<span class="m-cat">' + esc(catLabelFor(c)) + '</span>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="m-heart btn-target" data-act="target" data-id="' + esc(c.id) + '" aria-pressed="' + (isTarget ? 'true' : 'false') + '" aria-label="' + esc(t('m.heartAria', { title: pick(c, 'title') })) + '">' + M_ICONS.heart + M_ICONS.heartFill + '</button>' +
      '</div>' +
      (expanded ? mSheetHTML(c) : '') +
    '</article>';
  }

  /* ---- 모바일 상세 시트 본문 ---- */
  function mInfoRow(label, body, koOnly, cls) {
    if (!body) return '';
    return '<div class="m-irow' + (cls ? ' ' + cls : '') + '">' +
      '<div class="m-ik">' + esc(label) + '</div>' +
      '<div class="m-iv">' + (koOnly && isEn() ? '<span class="orig-tag">KO</span> ' : '') + esc(body) + '</div>' +
    '</div>';
  }

  function mSheetHTML(c) {
    var isTarget = targets.has(c.id);
    var isDone = dones.has(c.id);
    var aw = awardOf(c.id);
    var score = Number(c.ai_score) || 0;
    var dd = ddayOf(c.deadline);
    var officialUrl = validUrl(c.official_url);
    var tgCls = dd === 0 ? ' is-today' : (dd <= 3 ? ' is-d3' : (dd <= 7 ? ' is-d7' : ''));
    var tgMain = dd === 0 ? 'D-DAY' : 'D-' + dd;
    var tm = String(c.deadline_time || '').match(/(\d{1,2}:\d{2})/);
    var dateTag;
    if (isEn()) {
      var d = parseDate(c.deadline);
      dateTag = MONTH_EN_S[d.getMonth()] + ' ' + d.getDate() + (tm ? ' ' + tm[1] : '');
    } else {
      dateTag = deadlineShort(c.deadline) + (tm ? ' ' + tm[1] : '');
    }
    var clauses = prizeClauses(pick(c, 'prize'));
    var main = prizeShort(c);
    var rest = [];
    for (var i = 0; i < clauses.length && rest.length < 3; i++) {
      if (clauses[i] && main.indexOf(clauses[i]) === -1) rest.push(clauses[i]);
    }
    var sub = rest.join(' · ');
    var elig = ELIG_LABEL[c.eligibility_group || 'public'] || ELIG_LABEL.public;
    var note = pick(c, 'note');
    var orgName = mOrgPlain(pick(c, 'organizer'));

    return '<div class="m-sheet" role="dialog" aria-modal="true" aria-label="' + esc(mSheetAriaLabel(c)) + '">' +
      '<span class="m-handle" aria-hidden="true"></span>' +
      '<button type="button" class="m-sheet__x sheet-close" data-act="more" data-id="' + esc(c.id) + '" aria-label="' + esc(t('modal.close')) + '" title="' + esc(t('modal.close')) + '">✕</button>' +
      '<div class="m-sheet__scroll">' +
        '<div class="m-tags">' +
          '<span class="m-tdday' + tgCls + '">' + esc(tgMain) + '</span>' +
          '<span class="m-tagdate">' + esc(dateTag) + '</span>' +
          '<span class="m-tagcat">' + esc(catLabelFor(c)) + '</span>' +
          '<span class="m-tagelig">' + esc(isEn() ? elig.en : elig.ko) + '</span>' +
        '</div>' +
        '<h2 class="m-dtitle">' + esc(pick(c, 'title')) + '</h2>' +
        '<div class="m-dorg">' +
          '<span class="m-who">' + (orgName ? '<span class="m-who-k">' + esc(t('m.host')) + '</span> <b>' + esc(orgName) + '</b>' : '') + '</span>' +
          '<span class="m-ai m-ai--lg ' + mAiClass(score) + '">' + mSparkSvg() + esc(t('m.aiScore', { label: aiLabel(score), n: score })) + '</span>' +
        '</div>' +
        (aw ? '<p class="m-awardline"><span class="award-badge">🏆 ' + esc(aw.rank) + '</span>' + (aw.prizeWon ? '<span class="award-badge__prize">' + esc(won(aw.prizeWon)) + '</span>' : '') + '</p>' : '') +
        '<div class="m-prize">' +
          '<div class="m-prize__txt">' +
            '<div class="m-prize__eyebrow">' + esc(t('m.prizeEyebrow')) + '</div>' +
            '<div class="m-prize__main">' + esc(main) + '</div>' +
            (sub ? '<div class="m-prize__sub">' + esc(sub) + '</div>' : '') +
          '</div>' +
          '<span class="m-trophy" aria-hidden="true">' + M_ICONS.trophy + '</span>' +
        '</div>' +
        '<div class="m-info">' +
          mInfoRow(t('m.lbl.prize'), pick(c, 'prize'), !hasEn(c, 'prize')) +
          mInfoRow(t('m.lbl.elig'), pick(c, 'eligibility'), !hasEn(c, 'eligibility')) +
          mInfoRow(t('m.lbl.deadline'), formatDeadline(c), false, 'm-irow--deadline') +
          mInfoRow(t('m.lbl.submit'), pick(c, 'submission'), !hasEn(c, 'submission')) +
          mInfoRow(t('m.lbl.ai'), pick(c, 'ai_fit'), !hasEn(c, 'ai_fit')) +
          (note ? mInfoRow(t('m.lbl.note'), note, !hasEn(c, 'note')) : '') +
          mInfoRow(t('m.lbl.source'), c.source, true) +
        '</div>' +
        (isEn() ? '<p class="m-kst">' + esc(t('card.kst')) + '</p>' : '') +
        '<div class="m-links">' +
          '<button type="button" class="m-linkbtn' + (aw ? ' is-on' : '') + '" data-act="award" data-id="' + esc(c.id) + '" aria-label="' + esc(aw ? t('card.awardEdit') : t('card.awardAdd')) + '"><span class="m-linkico" aria-hidden="true">🏆</span><span>' + esc(aw ? t('card.awardEdit') : t('card.awardAdd')) + '</span></button>' +
          '<button type="button" class="m-linkbtn" data-act="ics" data-id="' + esc(c.id) + '" aria-label="' + esc(t('card.icsAria')) + '" title="' + esc(t('card.icsAria')) + '"><span class="m-linkico" aria-hidden="true">' + ICON_BELL + '</span><span>' + esc(t('card.ics')) + '</span></button>' +
          '<button type="button" class="m-linkbtn" data-act="share" data-id="' + esc(c.id) + '" aria-label="' + esc(t('card.shareAria', { title: pick(c, 'title') })) + '" title="' + esc(t('card.share')) + '"><span class="m-linkico" aria-hidden="true">' + ICON_SHARE + '</span><span>' + esc(t('card.share')) + '</span></button>' +
          (officialUrl ? '' : '<p class="m-nolink">' + esc(t('card.noLinkHint')) + '</p>') +
        '</div>' +
        '<div class="m-memo">' +
          '<h4>' + esc(t('card.memo')) + '</h4>' +
          '<textarea data-note="' + esc(c.id) + '" rows="2" placeholder="' + esc(t('card.memoPlaceholder')) + '">' + esc(notes[c.id] || '') + '</textarea>' +
          '<p class="m-memohint">' + esc(t('card.memoHint')) + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="m-bar">' +
        '<button type="button" class="m-bar__heart" data-act="target" data-id="' + esc(c.id) + '" aria-pressed="' + (isTarget ? 'true' : 'false') + '" aria-label="' + esc(t('m.heartAria', { title: pick(c, 'title') })) + '">' + M_ICONS.heartBar + M_ICONS.heartBarFill + '</button>' +
        '<button type="button" class="m-bar__done btn-done" data-act="done" data-id="' + esc(c.id) + '" aria-pressed="' + (isDone ? 'true' : 'false') + '"><span class="m-do">' + esc(t('m.doneOff')) + '</span><span class="m-dc">' + esc(t('m.doneOn')) + '</span></button>' +
        (officialUrl
          ? '<a class="m-bar__go" href="' + esc(officialUrl) + '" target="_blank" rel="noopener noreferrer" data-act="official" data-id="' + esc(c.id) + '">' + esc(t('m.goOfficial')) + M_ICONS.arrowUR + '</a>'
          : '<button type="button" class="m-bar__go is-off" data-act="nolink" data-id="' + esc(c.id) + '">' + esc(t('card.noLink')) + '</button>') +
      '</div>' +
    '</div>';
  }

  /* 모바일에서 상세 열기/닫기 — 카드 안에 시트 본문을 끼워 넣고/빼며 is-expanded 를 토글한다 */
  function mobileToggleMore(id) {
    var wasOpen = !!openCards[id];
    var expanded = !wasOpen;
    if (wasOpen) delete openCards[id];
    else openCards[id] = true;
    if (expanded) trackEvent('detail_open', id);
    var card = document.querySelector('#cardsView [data-card="' + id + '"].m-card') || document.querySelector('#cardsView [data-card="' + id + '"]');
    var c = contestById(id);
    if (card) {
      var sheet = card.querySelector ? card.querySelector('.m-sheet') : null;
      if (expanded) {
        if (!sheet && c && typeof card.insertAdjacentHTML === 'function') {
          card.insertAdjacentHTML('beforeend', mSheetHTML(c));
        }
        if (card.classList) card.classList.add('is-expanded');
      } else {
        if (sheet && sheet.parentNode && typeof sheet.parentNode.removeChild === 'function') sheet.parentNode.removeChild(sheet);
        if (card.classList) card.classList.remove('is-expanded');
      }
    }
    equalizeCardRows();
    syncSheet();
  }

  function closeMobileDetail() {
    var exp = document.querySelector('#cardsView .card.is-expanded');
    if (exp && typeof exp.getAttribute === 'function') {
      var id = exp.getAttribute('data-card');
      if (id && openCards[id]) { mobileToggleMore(id); return true; }
    }
    if (Object.keys(openCards).length) {
      closeAllDetails();
      render();
      return true;
    }
    return false;
  }
  function closeAllDetails() {
    var ids = Object.keys(openCards);
    for (var i = 0; i < ids.length; i++) delete openCards[ids[i]];
  }

  /* ---- 모바일 홈 상단(검색바·빠른칩·목록 머리) ---- */
  function renderMobileQuickChips() {
    var host = document.getElementById('mQuickChips');
    if (!host) return;
    var hasClassList = !!(state.aiClass && state.aiClass !== 'all');
    var allOn = state.cat === '전체' && state.within !== 'd7' && !aiOn() && !hasClassList && state.prize === 'all';
    var html = '';
    html += '<button type="button" class="mchip' + (allOn ? ' is-on' : '') + '" data-mq="all" aria-pressed="' + (allOn ? 'true' : 'false') + '">' + esc(t('m.chip.all')) + '</button>';
    html += '<button type="button" class="mchip' + (state.within === 'd7' ? ' is-on' : '') + '" data-mq="d7" aria-pressed="' + (state.within === 'd7' ? 'true' : 'false') + '">' + M_ICONS.flame + esc(t('m.chip.d7')) + '</button>';
    html += '<button type="button" class="mchip' + (aiOn() ? ' is-on' : '') + '" data-mq="ai" aria-pressed="' + (aiOn() ? 'true' : 'false') + '">' + M_ICONS.spark + esc(t('m.chip.ai')) + '</button>';
    html += '<button type="button" class="mchip' + (state.prize === 'high' ? ' is-on' : '') + '" data-mq="high" aria-pressed="' + (state.prize === 'high' ? 'true' : 'false') + '">' + M_ICONS.coin + esc(t('m.chip.high')) + '</button>';
    for (var i = 1; i < CATEGORIES.length; i++) {
      var cat = CATEGORIES[i];
      var on = state.cat === cat;
      html += '<button type="button" class="mchip' + (on ? ' is-on' : '') + '" data-mq="cat:' + esc(cat) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(catLabel(cat)) + '</button>';
    }
    var sx = host.scrollLeft || 0;
    host.innerHTML = html;
    if (sx) host.scrollLeft = sx;
  }

  function renderMobilePopular() {
    var host = document.getElementById('mPopularChips');
    if (!host) return;
    host.innerHTML = M_POPULAR.map(function (q, i) {
      return '<button type="button" class="mpop-chip" data-mpop="' + esc(q) + '"><em>' + (i + 1) + '</em>' + esc(q) + '</button>';
    }).join('');
  }

  function renderMobileChrome() {
    var body = document.body;
    if (!body || !body.classList) return;
    var savedView = state.view === 'cards' && (state.status === 'target' || state.status === 'done');
    body.classList.toggle('m-search-on', !!mSearchOpen);
    body.classList.toggle('m-saved-on', savedView);
    body.classList.toggle('m-board-on', state.view === 'board');
    body.classList.toggle('m-cal-on', state.view === 'calendar');
    body.classList.toggle('m-has-q', !!(state.q && String(state.q).trim()));

    /* 하단 탭바 활성 표시 */
    var active = mSearchOpen ? 'search'
      : (state.view === 'board' ? 'board'
        : (state.view === 'calendar' ? 'cal' : (savedView ? 'saved' : 'home')));
    document.querySelectorAll('#mTabBar [data-mtab]').forEach(function (b) {
      var on = b.getAttribute('data-mtab') === active;
      if (b.classList && b.classList.toggle) b.classList.toggle('is-on', on);
      b.setAttribute('aria-current', on ? 'page' : 'false');
    });

    /* 내 찜 배지 */
    var badge = document.getElementById('mSavedBadge');
    if (badge) {
      var n = targets.size;
      badge.textContent = n > 99 ? '99+' : String(n);
      badge.hidden = n === 0;
    }

    renderMobileQuickChips();

    /* 목록 머리: 접수 중 N개 · 오늘 마감 M (검색 중이면 검색 결과 수) */
    var cnt = document.getElementById('mListCount');
    if (cnt) {
      var list = filtered();
      if (state.q) {
        cnt.innerHTML = t('m.resultQ', { n: list.length, q: esc(state.q) });
      } else if (savedView) {
        cnt.innerHTML = t('m.countSaved', { n: list.length });
      } else {
        var todayN = 0;
        for (var i = 0; i < list.length; i++) if (ddayOf(list[i].deadline) === 0) todayN++;
        cnt.innerHTML = t('m.count', { n: list.length, today: todayN });
      }
    }

    var sl = document.getElementById('mSortLabel');
    if (sl) sl.textContent = currentSortLabel();

    var fn = document.getElementById('mFilterN');
    if (fn) {
      var afc = activeFilterCount();
      fn.textContent = String(afc);
      fn.hidden = afc === 0;
    }

    /* 내 찜 / 지원완료 전환 세그먼트 */
    document.querySelectorAll('#mSavedSeg [data-mseg]').forEach(function (b) {
      var k = b.getAttribute('data-mseg');
      b.setAttribute('aria-pressed', state.status === k ? 'true' : 'false');
      var c = b.querySelector ? b.querySelector('b') : null;
      if (c) c.textContent = String(k === 'target' ? targets.size : dones.size);
    });

    /* 모바일 검색 입력칸 — state.q 와 맞춘다(입력 중엔 건드리지 않음) */
    var ms = document.getElementById('mSearch');
    if (ms) {
      if (!state.q && ms.value) ms.value = '';
      var box = ms.parentNode;
      if (box && box.classList && typeof box.classList.toggle === 'function') box.classList.toggle('has-q', !!state.q);
    }

    syncMobileFilter();
  }

  /* ---- 모바일 필터 바텀시트 ---- */
  function mfIsOn(kind, v) {
    if (kind === 'cat') return state.cat === v;
    if (kind === 'effort') return state.effort === v;
    if (kind === 'prize') return state.prize === v;
    if (kind === 'elig') return state.elig === v;
    if (kind === 'sort') return state.sort === v;
    if (kind === 'ai') {
      if (v === 'opt') return aiOn();
      if (v === 'all') return !aiOn() && !(state.aiClass && state.aiClass !== 'all');
      return !aiOn() && state.aiClass === v;
    }
    return false;
  }

  function mfChip(kind, val, label, acc) {
    var on = mfIsOn(kind, val);
    /* 라벨을 .mfchip-l 로 감싼다 — ✓ 는 그 왼쪽 바깥에 절대 배치되어 선택돼도 칩 너비를 바꾸지 않는다 */
    return '<button type="button" class="mfchip' + (acc ? ' acc' : '') + (on ? ' on' : '') + '" data-mf="' + kind + '" data-v="' + esc(val) + '" aria-pressed="' + (on ? 'true' : 'false') + '"><span class="mfchip-l">' + M_ICONS.check + esc(label) + '</span></button>';
  }

  function renderMobileFilter() {
    var host = document.getElementById('mFilterBody');
    if (!host) return;
    var en = isEn();
    var html = '';

    html += '<div class="mfsec"><div class="mfsec-t">' + esc(t('m.f.cat')) + '</div><div class="mfchips">';
    for (var i = 0; i < CATEGORIES.length; i++) html += mfChip('cat', CATEGORIES[i], catLabel(CATEGORIES[i]), false);
    html += '</div></div>';

    var ais = [['all', t('m.ai.all')], ['opt', t('m.ai.opt')], ['assist', t('m.ai.assist')], ['partial', t('m.ai.partial')]];
    html += '<div class="mfsec"><div class="mfsec-t">' + esc(t('m.f.ai')) + '</div><div class="mfchips">';
    for (var a = 0; a < ais.length; a++) html += mfChip('ai', ais[a][0], ais[a][1], ais[a][0] !== 'all');
    html += '</div></div>';

    html += '<div class="mfsec"><div class="mfsec-t">' + esc(t('m.f.elig')) + '</div><div class="mfchips">';
    for (var e = 0; e < ELIGS.length; e++) html += mfChip('elig', ELIGS[e].id, en ? ELIGS[e].en : ELIGS[e].ko, false);
    html += '</div></div>';

    html += '<div class="mfsec"><div class="mfsec-t">' + esc(t('m.f.sort')) + '</div><div class="mfchips mfchips--sort">';
    for (var s = 0; s < SORTS.length; s++) html += mfChip('sort', SORTS[s].id, en ? SORTS[s].en : SORTS[s].ko, true);
    html += '</div></div>';

    html += '<div class="mfsec"><div class="mfsec-t">' + esc(t('m.f.effort')) + '</div><div class="mfchips">';
    for (var f = 0; f < EFFORTS.length; f++) html += mfChip('effort', EFFORTS[f].id, en ? EFFORTS[f].en : EFFORTS[f].ko, false);
    html += '</div></div>';

    html += '<div class="mfsec"><div class="mfsec-t">' + esc(t('m.f.prize')) + '</div><div class="mfchips">';
    for (var p = 0; p < PRIZES.length; p++) html += mfChip('prize', PRIZES[p].id, en ? PRIZES[p].en : PRIZES[p].ko, false);
    html += '</div></div>';

    host.innerHTML = html;
    syncMobileFilter();
  }

  function syncMobileFilter() {
    var body = document.getElementById('mFilterBody');
    if (body && typeof body.querySelectorAll === 'function') {
      var chips = body.querySelectorAll('[data-mf]');
      for (var i = 0; i < chips.length; i++) {
        var b = chips[i];
        var on = mfIsOn(b.getAttribute('data-mf'), b.getAttribute('data-v'));
        if (b.classList && b.classList.toggle) b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    }
    var cta = document.getElementById('mFilterApply');
    if (cta) cta.innerHTML = t('m.apply', { n: filtered().length });
  }

  function mfApply(kind, v) {
    var prev;
    if (kind === 'cat') { prev = state.cat; state.cat = v; if (prev !== state.cat) trackFilter('cat', state.cat); }
    else if (kind === 'effort') { prev = state.effort; state.effort = v; if (prev !== state.effort) trackFilter('effort', state.effort); }
    else if (kind === 'prize') { prev = state.prize; state.prize = v; if (prev !== state.prize) trackFilter('prize', state.prize); }
    else if (kind === 'elig') { prev = state.elig; state.elig = v; if (prev !== state.elig) trackFilter('elig', state.elig); }
    else if (kind === 'sort') { prev = state.sort; state.sort = v; if (prev !== state.sort) trackFilter('sort', state.sort); }
    else if (kind === 'ai') {
      if (v === 'opt') { state.ai = true; state.aiClass = 'all'; }
      else if (v === 'all') { state.ai = false; state.aiClass = 'all'; }
      else { state.ai = false; state.aiClass = v; }
      if (state.status === 'ai') state.status = 'all';
      trackFilter('ai', v);
    } else { return; }
    render();
  }

  function mobileFilterEl() { return document.getElementById('mFilter'); }
  function mobileFilterOpen() {
    var el = mobileFilterEl();
    return !!(el && el.classList && el.classList.contains('is-open'));
  }
  function openMobileFilter() {
    var el = mobileFilterEl();
    if (!el) return;
    renderMobileFilter();
    el.hidden = false;
    el.setAttribute('aria-hidden', 'false');
    if (el.classList) el.classList.add('is-open');
  }
  function closeMobileFilter() {
    var el = mobileFilterEl();
    if (!el) return;
    if (el.classList) el.classList.remove('is-open');
    el.hidden = true;
    el.setAttribute('aria-hidden', 'true');
  }

  /* ---- 모바일 검색 모드 ---- */
  function focusMobileSearch() {
    var input = document.getElementById('mSearch');
    if (!input) return;
    if (typeof setTimeout === 'function') {
      setTimeout(function () { try { input.focus(); } catch (e) {} }, 30);
    }
  }
  function setMobileSearch(open) {
    mSearchOpen = !!open;
    var input = document.getElementById('mSearch');
    if (input) input.value = state.q || '';
    render();
    if (mSearchOpen) {
      focusMobileSearch();
      try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch (e) { try { window.scrollTo(0, 0); } catch (e2) {} }
    }
  }
  function onMobileSearchInput(v) {
    var val = String(v === undefined || v === null ? '' : v);
    var search = document.getElementById('search');
    if (search) search.value = val;
    var clr = document.getElementById('searchClear');
    if (clr) clr.hidden = !val;
    state.q = val.trim();
    if (state.q && state.view === 'board') state.view = 'cards';
    render();
    clearTimeout(mSearchLogTimer);
    mSearchLogTimer = setTimeout(function () {
      var q = val.replace(/[\s\u00A0]+/g, ' ').trim().toLowerCase().slice(0, 40).trim();
      if (q.length < 2 || q === mSearchLogged) return;
      mSearchLogged = q;
      trackEvent('search', q);
    }, 1500);
  }
  var mSearchLogTimer = 0;
  var mSearchLogged = '';

  /* 모바일에서 Esc — 필터 시트 → 상세 시트 → 검색 모드 순으로 닫는다 */
  function mobileEscape() {
    if (mobileFilterOpen()) { closeMobileFilter(); return true; }
    if (closeMobileDetail()) return true;
    if (mSearchOpen) { mSearchOpen = false; render(); return true; }
    return false;
  }

  function initMobileApp() {
    renderMobilePopular();

    var seg = document.getElementById('mSavedSeg');
    if (seg) {
      seg.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('[data-mseg]') : null;
        if (!b) return;
        var v = b.getAttribute('data-mseg') === 'done' ? 'done' : 'target';
        if (state.status === v && state.view === 'cards') return;
        state.view = 'cards';
        state.status = v;
        render();
        trackFilter('status', v);
      });
    }

    var quick = document.getElementById('mQuickChips');
    if (quick) {
      quick.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('[data-mq]') : null;
        if (!b) return;
        var k = b.getAttribute('data-mq');
        if (k === 'all') {
          state.cat = '전체'; state.within = 'all'; state.ai = false; state.aiClass = 'all'; state.prize = 'all';
          if (state.status === 'ai') state.status = 'all';
          trackFilter('quick', 'all');
        } else if (k === 'd7') {
          state.within = state.within === 'd7' ? 'all' : 'd7';
          trackFilter('within', state.within);
        } else if (k === 'ai') {
          var on = aiOn();
          state.aiClass = 'all';
          if (state.view === 'cards' && (state.status === 'target' || state.status === 'done')) {
            state.ai = !on;
            if (state.status === 'ai') state.status = 'all';
          } else {
            state.ai = false;
            state.status = on ? 'all' : 'ai';
          }
          trackFilter('ai', aiOn() ? 'on' : 'off');
        } else if (k === 'high') {
          state.prize = state.prize === 'high' ? 'all' : 'high';
          trackFilter('prize', state.prize);
        } else if (k.indexOf('cat:') === 0) {
          var cat = k.slice(4);
          state.cat = state.cat === cat ? '전체' : cat;
          trackFilter('cat', state.cat);
        }
        if (state.view === 'board') state.view = 'cards';
        render();
      });
    }

    var pop = document.getElementById('mPopularChips');
    if (pop) {
      pop.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('[data-mpop]') : null;
        if (!b) return;
        var q = b.getAttribute('data-mpop');
        var input = document.getElementById('mSearch');
        if (input) { input.value = q; try { input.blur(); } catch (err) {} }
        onMobileSearchInput(q);
      });
    }

    var sOpen = document.getElementById('mSearchOpen');
    if (sOpen) {
      sOpen.addEventListener('click', function () {
        if (state.view !== 'cards') { state.view = 'cards'; }
        setMobileSearch(true);
      });
    }
    var mSearch = document.getElementById('mSearch');
    if (mSearch) {
      mSearch.addEventListener('input', function () { onMobileSearchInput(mSearch.value); });
      mSearch.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { try { mSearch.blur(); } catch (err) {} }
        if (e.key === 'Escape' && mSearch.value) { e.stopPropagation(); mSearch.value = ''; onMobileSearchInput(''); }
      });
    }
    var mClear = document.getElementById('mSearchClear');
    if (mClear) {
      mClear.addEventListener('click', function () {
        var input = document.getElementById('mSearch');
        if (input) { input.value = ''; try { input.focus(); } catch (e) {} }
        onMobileSearchInput('');
      });
    }
    var mBack = document.getElementById('mSearchBack');
    if (mBack) {
      mBack.addEventListener('click', function () { setMobileSearch(false); });   // 검색어는 유지한 채 목록으로
    }
    var mCancel = document.getElementById('mSearchCancel');
    if (mCancel) {
      mCancel.addEventListener('click', function () {
        var input = document.getElementById('mSearch');
        if (input) input.value = '';
        mSearchOpen = false;
        state.q = '';
        var search = document.getElementById('search');
        if (search) search.value = '';
        var clr = document.getElementById('searchClear');
        if (clr) clr.hidden = true;
        clearTimeout(mSearchLogTimer);
        render();
      });
    }

    var fOpen = document.getElementById('mFilterOpen');
    if (fOpen) fOpen.addEventListener('click', openMobileFilter);
    var sortOpen = document.getElementById('mSortOpen');
    if (sortOpen) sortOpen.addEventListener('click', openMobileFilter);

    var filt = document.getElementById('mFilter');
    if (filt) {
      filt.addEventListener('click', function (e) {
        var tg = e.target;
        if (!tg || !tg.closest) return;
        if (tg.closest('#mFilterScrim') || tg.closest('#mFilterClose') || tg.closest('#mFilterApply')) { closeMobileFilter(); return; }
        if (tg.closest('#mFilterReset')) {
          if (typeof resetAllFn === 'function') resetAllFn();
          syncMobileFilter();
          return;
        }
        var chip = tg.closest('[data-mf]');
        if (chip) mfApply(chip.getAttribute('data-mf'), chip.getAttribute('data-v'));
      });
    }

    var bd = document.getElementById('mBackdrop');
    if (bd) bd.addEventListener('click', function () { closeMobileDetail(); });

    var tab = document.getElementById('mTabBar');
    if (tab) {
      tab.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('[data-mtab]') : null;
        if (!b) return;
        var k = b.getAttribute('data-mtab');
        closeMobileFilter();
        if (Object.keys(openCards).length) closeAllDetails();
        if (k === 'home') {
          state.view = 'cards'; state.status = 'all'; mSearchOpen = false;
          render(); trackFilter('view', 'all');
        } else if (k === 'search') {
          state.view = 'cards'; state.status = 'all'; mSearchOpen = true;
          render(); focusMobileSearch(); trackFilter('view', 'search');
        } else if (k === 'saved') {
          state.view = 'cards'; state.status = 'target'; mSearchOpen = false;
          render(); trackFilter('status', 'target');
        } else if (k === 'cal') {
          state.view = 'calendar'; state.selectedDay = null; mSearchOpen = false;
          render(); trackFilter('view', 'calendar');
        } else if (k === 'board') {
          mSearchOpen = false;
          if (state.view !== 'board') { openBoard(); trackFilter('view', 'board'); }
          else { render(); }
        }
        try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch (err) { try { window.scrollTo(0, 0); } catch (e2) {} }
      });
    }

    var br = document.getElementById('mBoardReview');
    if (br) br.addEventListener('click', openReview);
    var fr = document.getElementById('footReview');
    if (fr) fr.addEventListener('click', openReview);
  }

  /* ---------------- boot ---------------- */
  /* 카드 줄 높이 맞추기 — 창 폭이 바뀌거나 웹폰트가 늦게 와도 다시 맞춘다 */
  var cardFitT = 0;
  function initCardRowFit() {
    window.addEventListener('resize', function () {
      clearTimeout(cardFitT);
      cardFitT = setTimeout(equalizeCardRows, 120);
    });
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(function () { equalizeCardRows(); });
    }
  }

  function boot() {
    var savedLang = readStore('lang', null);
    state.lang = savedLang === 'en' ? 'en' : 'ko';
    state.calScope = readStore('calScope', 'all') === 'mine' ? 'mine' : 'all';
    var dismissed = readStore('ddayDismiss', '');
    bannerDismissedOn = dismissed ? String(dismissed) : '';

    applyTheme(currentTheme());
    setLang(state.lang, { announce: false });
    initMascotPerch();
    renderReviews();
    loadSpotlight();
    bind();
    initCardRowFit();
    initMobileSheet();
    initMobileApp();
    initToTop();
    loadReviewsRemote();
    registerSW();
    trackEvent('page_view', pagePath());
    engagementStart();               // 체류 시간·스크롤 깊이 수집 시작

    // 디버깅·자동 점검용 훅 (앱 동작에는 영향 없음)
    window.__gongmoZip = {
      state: state,
      t: t,
      render: render,
      filtered: filtered,
      setLang: setLang,
      sorts: function () { return SORTS; },
      scores: function (c) { return { recommended: recommendScore(c), popular: popularScore(c) }; },
      contests: function () { return CONTESTS; },
      pageSize: function () { return PAGE_SIZE; },
      page: function () {
        var total = filtered().length;
        return { shown: Math.min(state.shown, total), total: total };
      },
      spotlight: function () { return spotlightOn() ? spotlightItems() : []; },
      spotlightConfig: function () { return SPOTLIGHT; },
      calendarList: function () { return calendarScopeList(); },
      saved: function () { return { targets: Array.from(targets), dones: Array.from(dones) }; },
      snapshots: function () { return snapshots; },
      boardCounts: boardCounts,
      removeBoardRow: removeBoardRow,
      awards: function () { return awards; },
      awardOf: awardOf,
      normalizeAwards: normalizeAwards,
      awardTotals: awardTotals,
      openAward: openAward,
      openCustomAward: openCustomAward,
      awardTarget: function () { return awardTarget; },
      isCustomAward: isCustomAward,
      awardEntries: function () { return awardEntries().map(function (e) { return e.contest.id; }); },
      closeAward: closeAward,
      submitAward: submitAward,
      deleteAwardRecord: deleteAwardRecord,
      boardStats: boardStats,
      boardListHTML: boardListHTML,
      doneList: function () { return doneList().map(function (c) { return c.id; }); },
      awardCandidates: function () { return awardCandidates().map(function (c) { return c.id; }); },
      startAwardRecord: startAwardRecord,
      openAwardPick: openAwardPick,
      closeAwardPick: closeAwardPick,
      awardPickOpen: isAwardPickOpen,
      awardPickHTML: function () { renderAwardPickList(); var h = document.getElementById('awardPickList'); return h ? h.innerHTML : ''; },
      setAwardPickQuery: setAwardPickQuery,
      awardSearch: function (q) { return awardSearchResults(q).map(function (c) { return c.id; }); },
      renderAwardBar: renderAwardBar,
      boardTab: function () { return boardTab; },
      setBoardTab: setBoardTab,
      openBoard: openBoard,
      closeBoard: closeBoard,
      boardOpen: isBoardOpen,
      renderBoard: renderBoard,
      targetsDueSoon: function () { return targetsDueSoon().map(function (c) { return c.id; }); },
      jumpToContest: jumpToContest,
      applyRecords: applyRecords,
      equalizeCardRows: equalizeCardRows,
      syncSheet: syncSheet,
      syncNavH: syncNavH,
      cardHTML: cardHTML,
      comma: comma,
      won: won,
      urgent: function () { return urgentMine().map(function (c) { return c.id; }); },
      dday: function (c) { return ddayOf(c.deadline); },
      ics: function (c) { return buildICS(c); },
      icsName: function (c) { return icsFileName(c); },
      lastIcs: function () { return lastIcsName; },
      reviews: function () { return reviews.slice(); },
      reviewStats: reviewStats,
      reviewRating: function () { return reviewRating; },
      reviewEndpoint: function () { return REVIEW_ENDPOINT; },
      reviewRemoteUrl: reviewRemoteUrl,
      rowToReview: rowToReview,
      trackEvent: trackEvent,
      toggleTarget: toggleTarget,
      toggleDone: toggleDone,
      recentEvents: function () { return recentEvents.slice(); },
      clearRecentEvents: function () { recentEvents = []; },
      trackingDisabled: trackingDisabled,
      encodeEventTarget: encodeEventTarget,
      envLabel: envLabel,
      refLabel: refLabel,
      landingLabel: landingLabel,
      trackFilter: trackFilter,
      trackSetting: trackSetting,
      engagement: function () { return engagement; },
      engagementStart: engagementStart,
      pageHideHook: onPageHide,
      visibilityHook: onVisibilityChange,
      scrollHook: onScroll,
      toTopShown: toTopShown,
      syncToTop: syncToTop,
      scrollToTop: scrollToTopNow,
      normalizeReviews: normalizeReviews,
      renderReviews: renderReviews,
      submitReview: submitReview,
      deleteReview: deleteReview,
      openReview: openReview,
      closeReview: closeReview,
      toggleReview: toggleReview,
      reviewOpen: isReviewOpen,
      shareContest: shareContest,
      shareSite: shareSite,
      contestUrl: contestUrl,
      openSharedContest: openSharedContest,
      prizeShort: prizeShort,
      deadlineShort: deadlineShort,
      applySpotlight: applySpotlight,
      heroCopy: function () { return { ko: HERO_COPY.ko, en: HERO_COPY.en }; },
      aiGate: function () { return AI_GATE; },
      lastShare: function () { return lastShare; },
      bannerText: bannerText,
      perchBalls: function () { return document.querySelectorAll('#gmzPerch .gmzball').length; },
      perchPlacement: function () {
        return Array.prototype.map.call(document.querySelectorAll('#gmzPerch .gmzball'), function (b) {
          var st = window.getComputedStyle(b);
          return { cx: st.getPropertyValue('--cx').trim(), cy: st.getPropertyValue('--cy').trim(), rot: b.style.getPropertyValue('--rot').trim() };
        });
      },
      perchHop: gmzHop,
      showAll: function () { render(); state.shown = 1e9; render(); }
    };

    loadData().then(function () {
      state.month = new Date(today.getFullYear(), today.getMonth(), 1);
      syncSnapshotsWithData();      // 기존 찜·지원완료 스냅샷 채우기 · 고아 id 정리
      render();
      openSharedContest();          // ?contest=39 공유 링크로 들어온 경우
    }).catch(function (err) {
      var host = document.getElementById('cardsView');
      if (host) {
        host.innerHTML = '<div class="empty">' +
          '<p class="empty__emoji" aria-hidden="true">📡</p>' +
          '<h2>' + esc(t('load.title')) + '</h2>' +
          '<p>' + esc(t('load.body')) + '<br><code>python3 -m http.server 8000</code></p>' +
          '<button class="primarybtn" type="button" id="retryBtn">' + esc(t('load.retry')) + '</button>' +
          '</div>';
        var retry = document.getElementById('retryBtn');
        if (retry) retry.addEventListener('click', function () { location.reload(); });
      }
      var resultEl = document.getElementById('resultCount');
      if (resultEl) resultEl.textContent = '—';
      if (window.console && console.error) console.error('데이터 로드 실패', err);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
