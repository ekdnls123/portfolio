/* =====================================================================
   공통 앱 스크립트 (모든 페이지)
   - Store / Settings / Notes : localStorage 읽기·쓰기 (오류·용량 초과 처리)
   - 화면 틀 : 사이드바 · 상단 헤더 · 모바일 하단 내비
   - UI : 토스트 · 모달 · 확인창 · 명령 팔레트(⌘K) · 단축키 안내
   - 테마 : 라이트 / 다크 / 시스템
   - 애니메이션 : 스크롤 등장(data-reveal)
   페이지 스크립트는 window.App 으로 이 기능들을 씀
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- 아이콘 (선 굵기·크기 통일) ---------- */
  const ICONS = {
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
    note: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    tasks: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m8 12 3 3 5-6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    settings: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    chevR: '<path d="m9 6 6 6-6 6"/>',
    chevL: '<path d="m15 6-6 6 6 6"/>',
    chevD: '<path d="m6 9 6 6 6-6"/>',
    pin: '<path d="M12 17v5M9 3h6l-1 6 4 4H6l4-4z"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    github: '<path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>',
    mapPin: '<path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    upload: '<path d="M12 21V9M7 14l5-5 5 5M5 3h14"/>',
    arrowL: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    arrowR: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    wallet: '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"/><path d="M21 11h-4a2 2 0 0 0 0 4h4z"/>',
    edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.2-5 6.5-5s5.7 1.8 6.5 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5c2.6 0 4.5 1.5 5 4.5"/>',
    building: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 18h8"/>',
    graduation: '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
    book: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    printer: '<path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2"/><rect x="6" y="14" width="12" height="7"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    folder: '<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>'
  };
  const icon = (name, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;

  /* ---------- 공통 도우미 ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseYmd = s => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    if (!m) return null;
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    return ymd(d) === s ? d : null;
  };
  const DOW = ['일', '월', '화', '수', '목', '금', '토'];
  const fmtDay = d => `${d.getMonth() + 1}월 ${d.getDate()}일 (${DOW[d.getDay()]})`;
  const fmtFull = d => `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${DOW[d.getDay()]}요일`;
  const fmtStamp = ms => { const d = new Date(ms); return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}. ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  function relTime(ms) {
    const diff = Date.now() - ms, m = Math.floor(diff / 60000);
    if (m < 1) return '방금';
    if (m < 60) return `${m}분 전`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}시간 전`;
    const d = new Date(ms), t = new Date(); t.setHours(0, 0, 0, 0);
    const days = Math.round((t - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
    if (days === 1) return '어제';
    if (days < 7) return `${days}일 전`;
    return d.getFullYear() === t.getFullYear() ? `${d.getMonth() + 1}월 ${d.getDate()}일` : `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`;
  }
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
  const won = n => Math.round(n).toLocaleString('ko-KR') + '원';
  const isEditable = el => !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const MOD = isMac ? '⌘' : 'Ctrl';

  /* ---------- 저장소 ---------- */
  const Store = {
    get(k, fallback) {
      try { const raw = localStorage.getItem(k); return raw === null ? fallback : JSON.parse(raw); }
      catch (e) { return fallback; }
    },
    set(k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); return true; }
      catch (e) {
        toast('저장 공간이 부족해 저장하지 못했어요. 사진이 있는 항목을 정리하거나 설정에서 백업 후 정리해 주세요.', 'error', 5000);
        return false;
      }
    },
    remove(k) { try { localStorage.removeItem(k); } catch (e) {} },
    keys() { const out = []; try { for (let i = 0; i < localStorage.length; i++) out.push(localStorage.key(i)); } catch (e) {} return out; },
    usage() { let n = 0; for (const k of this.keys()) n += k.length + (localStorage.getItem(k) || '').length; return n * 2; }
  };

  /* ---------- 설정 ---------- */
  const SETTINGS_KEY = 'app-settings';
  const DEFAULT_SETTINGS = { reduceMotion: false, noteCategory: 'work', backupReminder: true, weekStart: 0 };
  const Settings = {
    get() { const v = Store.get(SETTINGS_KEY, {}); return Object.assign({}, DEFAULT_SETTINGS, v && typeof v === 'object' ? v : {}); },
    set(patch) {
      const next = Object.assign(this.get(), patch);
      const ok = Store.set(SETTINGS_KEY, next);
      document.documentElement.classList.toggle('reduce-motion', !!next.reduceMotion);
      return ok;
    }
  };

  /* ---------- 메모(노트) 데이터 ---------- */
  const NOTE_CATS = [
    { id: 'work', name: '업무', c: '#334B70' },
    { id: 'meeting', name: '회의', c: '#2F6F8F' },
    { id: 'idea', name: '아이디어', c: '#B7791F' },
    { id: 'study', name: '학습', c: '#2F855A' },
    { id: 'personal', name: '개인', c: '#64748B' }
  ];
  const NOTES_KEY = 'notes:v1';
  const cleanNote = n => {
    if (!n || typeof n !== 'object') return null;
    const now = Date.now();
    return {
      id: n.id ? String(n.id) : uid(),
      title: typeof n.title === 'string' ? n.title.slice(0, 200) : '',
      body: typeof n.body === 'string' ? n.body.slice(0, 100000) : '',
      cat: NOTE_CATS.some(c => c.id === n.cat) ? n.cat : 'personal',
      pinned: !!n.pinned,
      date: parseYmd(n.date) ? n.date : '',
      created: Number.isFinite(+n.created) && +n.created > 0 ? +n.created : now,
      updated: Number.isFinite(+n.updated) && +n.updated > 0 ? +n.updated : now
    };
  };
  const Notes = {
    CATS: NOTE_CATS,
    cat: id => NOTE_CATS.find(c => c.id === id) || NOTE_CATS[NOTE_CATS.length - 1],
    all() { const v = Store.get(NOTES_KEY, []); return Array.isArray(v) ? v.map(cleanNote).filter(Boolean) : []; },
    saveAll(list) { return Store.set(NOTES_KEY, list); },
    sort(list) { return list.slice().sort((a, b) => (b.pinned - a.pinned) || (b.updated - a.updated)); },
    titleOf: n => n.title.trim() || (n.body.trim().split('\n')[0] || '').slice(0, 60) || '제목 없음',
    preview: n => { const lines = n.body.trim().split('\n'); if (!n.title.trim()) lines.shift(); return lines.join(' ').replace(/\s+/g, ' ').trim().slice(0, 140); },
    clean: cleanNote
  };

  /* 할 일 (memo:YYYY-MM-DD 키, 예전 하루 메모와 같은 형식) */
  const Tasks = {
    read(k) {
      const v = Store.get('memo:' + k, []);
      return Array.isArray(v) ? v.filter(t => t && typeof t.text === 'string') : [];
    },
    write(k, list) { return Store.set('memo:' + k, list); },
    keys() { return Store.keys().filter(k => /^memo:\d{4}-\d{2}-\d{2}$/.test(k)).sort(); }
  };
  /* 일정 (ncal-events, 캘린더와 같은 형식) */
  const EVENT_CATS = [
    { id: 'my', name: '개인', c: '#334B70' }, { id: 'work', name: '업무', c: '#2F6F8F' },
    { id: 'study', name: '학습', c: '#B7791F' }, { id: 'health', name: '건강', c: '#2F855A' },
    { id: 'family', name: '가족', c: '#A0522D' }, { id: 'etc', name: '기타', c: '#64748B' }
  ];
  const Events = {
    CATS: EVENT_CATS,
    cat: id => EVENT_CATS.find(c => c.id === id) || EVENT_CATS[0],
    all() { const v = Store.get('ncal-events', []); return Array.isArray(v) ? v.filter(e => e && typeof e.title === 'string' && parseYmd(e.start)) : []; },
    on(k, list) { return (list || this.all()).filter(e => e.start <= k && k <= (e.end || e.start)).sort((a, b) => (a.time || '').localeCompare(b.time || '')); }
  };

  /* ---------- 테마 ---------- */
  const Theme = {
    mode() { const m = Store.get('ncal-theme', 'system'); return ['light', 'dark', 'system'].includes(m) ? m : 'system'; },
    resolved() { return document.documentElement.getAttribute('data-theme'); },
    apply(mode, animate = true) {
      const dark = mode === 'dark' || (mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
      const root = document.documentElement;
      if (animate && !root.classList.contains('reduce-motion')) {
        root.classList.add('theme-anim');
        clearTimeout(Theme._t);
        Theme._t = setTimeout(() => root.classList.remove('theme-anim'), 400);
      }
      root.setAttribute('data-theme', dark ? 'dark' : 'light');
      root.setAttribute('data-theme-mode', mode);
      paintThemeButtons();
      document.dispatchEvent(new CustomEvent('themechange', { detail: { mode, dark } }));
    },
    set(mode) { Store.set('ncal-theme', mode); this.apply(mode); },
    toggle() {
      const next = this.resolved() === 'dark' ? 'light' : 'dark';
      this.set(next);
      toast(next === 'dark' ? '다크 모드로 바꿨어요' : '라이트 모드로 바꿨어요', 'success', 1600);
    }
  };
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (Theme.mode() === 'system') Theme.apply('system'); });
  function paintThemeButtons() {
    const dark = Theme.resolved() === 'dark';
    $$('[data-theme-toggle]').forEach(b => {
      b.innerHTML = icon(dark ? 'sun' : 'moon');
      b.setAttribute('aria-label', dark ? '라이트 모드로 전환' : '다크 모드로 전환');
      b.title = (dark ? '라이트 모드' : '다크 모드') + ` (${MOD}+D)`;
    });
  }

  /* ---------- 화면 틀 ---------- */
  const NAV = [
    { group: '포트폴리오', items: [
      { id: 'home', href: 'index.html', label: '홈', icon: 'home' },
      { id: 'about', href: 'about.html', label: '프로필', icon: 'user' },
      { id: 'career', href: 'career.html', label: '경력', icon: 'briefcase' }
    ] },
    { group: '워크스페이스', items: [
      { id: 'memo', href: 'memo.html', label: '메모', icon: 'note' },
      { id: 'tasks', href: 'tasks.html', label: '할 일', icon: 'tasks' },
      { id: 'calendar', href: 'calendar.html', label: '캘린더', icon: 'calendar' }
    ] }
  ];
  const SETTINGS_NAV = { id: 'settings', href: 'settings.html', label: '설정', icon: 'settings' };
  const ALL_NAV = NAV.flatMap(g => g.items.map(i => ({ ...i, group: g.group }))).concat([{ ...SETTINGS_NAV, group: '환경' }]);

  function buildShell() {
    const page = document.body.dataset.page;
    const cur = ALL_NAV.find(n => n.id === page);
    const link = n => `<a class="sb-link" href="${n.href}" ${n.id === page ? 'aria-current="page"' : ''} data-nav="${n.id}">${icon(n.icon)}<span>${n.label}</span>${n.id === 'memo' || n.id === 'tasks' ? '<span class="count" data-count="' + n.id + '"></span>' : ''}</a>`;

    const sb = document.createElement('nav');
    sb.className = 'sidebar';
    sb.id = 'sidebar';
    sb.setAttribute('aria-label', '주 메뉴');
    sb.innerHTML = `
      <button class="btn btn-ghost btn-icon btn-sm sb-close" type="button" id="sbClose" aria-label="메뉴 닫기">${icon('x')}</button>
      <a class="sb-profile" href="about.html" aria-label="프로필 보기">
        <span class="avatar">JH</span>
        <span><b>박재호</b><small>인사 · 총무 · 경영지원</small></span>
      </a>
      <button class="sb-search" type="button" data-open-palette>${icon('search', 'ico-sm')}<span>검색 및 명령</span><kbd>${MOD} K</kbd></button>
      ${NAV.map(g => `<div class="sb-group">${g.group}</div>${g.items.map(link).join('')}`).join('')}
      <div class="sb-foot">
        ${link(SETTINGS_NAV)}
        <button class="sb-link" type="button" data-open-shortcuts>${icon('keyboard')}<span>단축키</span><span class="count kbd-hint">${MOD} /</span></button>
      </div>`;

    const tb = document.createElement('header');
    tb.className = 'topbar';
    const crumb = cur ? (cur.group === '환경' ? `<b>${cur.label}</b>` : `<span class="tb-group">${cur.group}</span><span class="sep">/</span><b>${cur.label}</b>`) : '';
    tb.innerHTML = `
      <button class="btn btn-ghost btn-icon tb-menu" type="button" id="menuBtn" aria-label="메뉴 열기" aria-controls="sidebar" aria-expanded="false">${icon('menu')}</button>
      <div class="tb-title">${crumb}</div>
      <div class="tb-actions">
        <button class="btn btn-ghost btn-icon" type="button" data-open-palette aria-label="검색 및 명령 (${MOD}+K)" title="검색 및 명령 (${MOD}+K)">${icon('search')}</button>
        <button class="btn btn-ghost btn-icon" type="button" data-theme-toggle></button>
      </div>`;

    const bn = document.createElement('nav');
    bn.className = 'bottom-nav';
    bn.setAttribute('aria-label', '빠른 메뉴');
    const bnItems = [ALL_NAV[0], ALL_NAV[3], ALL_NAV[4], ALL_NAV[5]];
    bn.innerHTML = bnItems.map(n => `<a class="bn-link" href="${n.href}" ${n.id === page ? 'aria-current="page"' : ''}>${icon(n.icon)}<span>${n.label}</span></a>`).join('') +
      `<button class="bn-link" type="button" id="bnMore" ${['about', 'career', 'settings'].includes(page) ? 'aria-current="page"' : ''}>${icon('menu')}<span>전체</span></button>`;

    const scrim = document.createElement('div');
    scrim.className = 'scrim';
    scrim.id = 'scrim';

    const toasts = document.createElement('div');
    toasts.className = 'toasts';
    toasts.id = 'toasts';
    toasts.setAttribute('role', 'status');
    toasts.setAttribute('aria-live', 'polite');

    document.body.prepend(sb, tb);
    document.body.append(bn, scrim, toasts);

    const openSide = () => { sb.classList.add('open'); scrim.classList.add('on'); $('#menuBtn').setAttribute('aria-expanded', 'true'); };
    const closeSide = () => { sb.classList.remove('open'); scrim.classList.remove('on'); $('#menuBtn').setAttribute('aria-expanded', 'false'); };
    $('#menuBtn').addEventListener('click', openSide);
    $('#bnMore').addEventListener('click', openSide);
    scrim.addEventListener('click', closeSide);
    $('#sbClose').addEventListener('click', closeSide);
    App.closeSidebar = closeSide;

    const onScroll = () => tb.classList.toggle('scrolled', window.scrollY > 4);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    paintThemeButtons();
    updateCounts();
  }
  function updateCounts() {
    const t = ymd(new Date());
    const left = Tasks.read(t).filter(x => !x.done).length;
    const n = Notes.all().length;
    $$('[data-count="tasks"]').forEach(el => el.textContent = left ? left : '');
    $$('[data-count="memo"]').forEach(el => el.textContent = n ? n : '');
  }

  /* ---------- 토스트 ---------- */
  function toast(msg, type = 'info', ms = 2400) {
    const box = $('#toasts');
    if (!box) { console.log(msg); return; }
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.innerHTML = (type === 'success' ? icon('check') : type === 'error' ? icon('alert') : '') + `<span>${esc(msg)}</span>`;
    box.append(el);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, ms);
  }

  /* ---------- 모달 ---------- */
  const openStack = [];
  function openModal(el, focusSel) {
    if (!el || el.classList.contains('open')) return;
    el._lastFocus = document.activeElement;
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    openStack.push(el);
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      const f = (focusSel && $(focusSel, el)) || $('[autofocus]', el) || $('input,textarea,select,button', el);
      if (f && !(matchMedia('(max-width: 767px)').matches && /INPUT|TEXTAREA/.test(f.tagName) && !focusSel)) f.focus({ preventScroll: true });
    });
  }
  function closeModal(el) {
    if (!el || !el.classList.contains('open')) return;
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
    const i = openStack.indexOf(el);
    if (i >= 0) openStack.splice(i, 1);
    if (!openStack.length) document.documentElement.style.overflow = '';
    if (el._lastFocus && el._lastFocus.focus) el._lastFocus.focus({ preventScroll: true });
    if (typeof el._onClose === 'function') el._onClose();
  }
  function makeModal(html, cls = '') {
    const el = document.createElement('div');
    el.className = 'modal ' + cls;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<div class="modal-box">${html}</div>`;
    el.addEventListener('mousedown', e => { if (e.target === el) closeModal(el); });
    document.body.append(el);
    return el;
  }
  /* 확인창: await App.confirm({...}) → true/false */
  function confirmBox({ title = '확인', message = '', ok = '확인', cancel = '취소', danger = false } = {}) {
    return new Promise(resolve => {
      const el = makeModal(`
        <div class="modal-head"><h2 class="modal-title">${esc(title)}</h2></div>
        <div class="modal-body"><p>${esc(message).replace(/\n/g, '<br>')}</p></div>
        <div class="modal-foot"><button class="btn btn-secondary" data-r="0">${esc(cancel)}</button><button class="btn ${danger ? 'btn-danger-solid' : 'btn-primary'}" data-r="1">${esc(ok)}</button></div>`);
      let result = false;
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-r]');
        if (!b) return;
        result = b.dataset.r === '1';
        closeModal(el);
      });
      el._onClose = () => { resolve(result); setTimeout(() => el.remove(), 300); };
      openModal(el, '[data-r="1"]');
    });
  }

  /* ---------- 단축키 안내 ---------- */
  let shortcutsModal;
  const SHORTCUTS = [
    ['명령 팔레트 열기', [MOD, 'K']],
    ['새 메모 작성', [MOD, 'M']],
    ['단축키 안내', [MOD, '/']],
    ['다크 모드 전환', [MOD, 'D']],
    ['창 · 팝업 닫기', ['Esc']]
  ];
  function openShortcuts() {
    if (!shortcutsModal) {
      shortcutsModal = makeModal(`
        <div class="modal-head"><h2 class="modal-title">키보드 단축키</h2><button class="btn btn-ghost btn-icon btn-sm" data-close aria-label="닫기">${icon('x')}</button></div>
        <div class="modal-body">
          <table class="kbd-table"><tbody>${SHORTCUTS.map(([l, k]) => `<tr><td>${l}</td><td>${k.map(x => `<kbd>${x}</kbd>`).join('')}</td></tr>`).join('')}</tbody></table>
          <p style="font-size:13px">입력창에 글을 쓰는 중에는 ${MOD}+K 와 Esc 만 동작해요.${isMac ? ' 맥에서 ⌘M 이 창을 내리면 Ctrl+M 을 쓰세요.' : ''}</p>
        </div>
        <div class="modal-foot"><button class="btn btn-secondary" data-close>닫기</button></div>`);
      shortcutsModal.setAttribute('aria-label', '키보드 단축키');
      shortcutsModal.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(shortcutsModal); });
    }
    openModal(shortcutsModal);
  }

  /* ---------- 명령 팔레트 ---------- */
  let pal, palItems = [], palActive = 0;
  function paletteCommands() {
    const cmds = ALL_NAV.map(n => ({ group: '이동', icon: n.icon, label: n.label, hint: n.group, run: () => go(n.href) }));
    cmds.push(
      { group: '작업', icon: 'plus', label: '새 메모 작성', hint: `${MOD} M`, run: newNote },
      { group: '작업', icon: 'calendar', label: '새 일정 추가', run: () => go('calendar.html?new=1') },
      { group: '작업', icon: 'tasks', label: '오늘 할 일 추가', run: () => go('tasks.html?focus=1') },
      { group: '작업', icon: 'wallet', label: '지출 기록하기', run: () => go('calendar.html?view=exp') },
      { group: '작업', icon: 'calendar', label: '캘린더: 오늘로 이동', run: () => go('calendar.html?date=' + ymd(new Date())) },
      { group: '작업', icon: 'download', label: '전체 데이터 백업', run: () => go('settings.html#backup') },
      { group: '테마', icon: 'sun', label: '라이트 모드', run: () => Theme.set('light') },
      { group: '테마', icon: 'moon', label: '다크 모드', run: () => Theme.set('dark') },
      { group: '테마', icon: 'monitor', label: '시스템 설정 따르기', run: () => Theme.set('system') },
      { group: '도움말', icon: 'keyboard', label: '키보드 단축키', hint: `${MOD} /`, run: openShortcuts }
    );
    return cmds;
  }
  function openPalette() {
    if (!pal) {
      pal = makeModal(`
        <div class="pal-input">${icon('search')}<input type="text" id="palQ" placeholder="페이지 이동, 메모·일정 검색, 명령 실행" autocomplete="off" spellcheck="false" aria-label="검색 및 명령" role="combobox" aria-expanded="true" aria-controls="palList"></div>
        <div class="pal-list" id="palList" role="listbox"></div>
        <div class="pal-foot"><span><kbd>↑</kbd><kbd>↓</kbd> 이동</span><span><kbd>Enter</kbd> 실행</span><span><kbd>Esc</kbd> 닫기</span></div>`, 'palette');
      pal.setAttribute('aria-label', '명령 팔레트');
      const q = $('#palQ', pal);
      q.addEventListener('input', renderPalette);
      q.addEventListener('keydown', e => {
        if (e.isComposing) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          if (!palItems.length) return;
          palActive = (palActive + (e.key === 'ArrowDown' ? 1 : -1) + palItems.length) % palItems.length;
          paintActive();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          runPal(palActive);
        }
      });
      $('#palList', pal).addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) runPal(+b.dataset.i); });
      $('#palList', pal).addEventListener('mousemove', e => { const b = e.target.closest('[data-i]'); if (b && +b.dataset.i !== palActive) { palActive = +b.dataset.i; paintActive(); } });
    }
    $('#palQ', pal).value = '';
    renderPalette();
    openModal(pal, '#palQ');
  }
  function renderPalette() {
    const raw = $('#palQ', pal).value.trim(), q = raw.toLowerCase();
    let items = paletteCommands().filter(c => !q || c.label.toLowerCase().includes(q) || (c.hint || '').toLowerCase().includes(q));
    if (q) {
      const notes = Notes.sort(Notes.all()).filter(n => (n.title + '\n' + n.body).toLowerCase().includes(q)).slice(0, 6)
        .map(n => ({ group: '메모', icon: 'note', label: Notes.titleOf(n), sub: Notes.preview(n), hint: relTime(n.updated), run: () => go('memo.html?id=' + encodeURIComponent(n.id)) }));
      const evs = Events.all().filter(e => (e.title + ' ' + (e.memo || '')).toLowerCase().includes(q)).sort((a, b) => b.start.localeCompare(a.start)).slice(0, 5)
        .map(e => ({ group: '일정', icon: 'calendar', label: e.title, hint: e.start.replace(/-/g, '. '), run: () => go('calendar.html?date=' + e.start) }));
      items = notes.concat(evs, items);
    }
    palItems = items;
    palActive = 0;
    const list = $('#palList', pal);
    if (!items.length) { list.innerHTML = `<div class="pal-empty">"${esc(raw)}"에 맞는 결과가 없어요</div>`; return; }
    let last = '', html = '';
    items.forEach((c, i) => {
      if (c.group !== last) { html += `<div class="pal-group">${c.group}</div>`; last = c.group; }
      html += `<button class="pal-item" type="button" role="option" data-i="${i}">${icon(c.icon)}<span class="pal-main">${esc(c.label)}${c.sub ? `<span class="pal-sub">${esc(c.sub)}</span>` : ''}</span>${c.hint ? `<small>${esc(c.hint)}</small>` : ''}</button>`;
    });
    list.innerHTML = html;
    paintActive();
  }
  function paintActive() {
    $$('.pal-item', pal).forEach(b => {
      const on = +b.dataset.i === palActive;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on);
      if (on) b.scrollIntoView({ block: 'nearest' });
    });
  }
  function runPal(i) {
    const c = palItems[i];
    if (!c) return;
    closeModal(pal);
    setTimeout(c.run, 10);
  }

  /* ---------- 이동 · 새 메모 ---------- */
  function go(href) {
    const cur = location.pathname.split('/').pop() || 'index.html';
    const [path, hash] = href.split('#');
    if (path === cur && !href.includes('?') && hash) { location.hash = hash; return; }
    location.href = href;
  }
  function newNote() {
    if (typeof App.handlers.newNote === 'function') App.handlers.newNote();
    else go('memo.html?new=1');
  }

  /* ---------- 단축키 ---------- */
  document.addEventListener('keydown', e => {
    if (e.isComposing || e.keyCode === 229) return;
    const mod = e.ctrlKey || e.metaKey;
    const k = e.key.toLowerCase();
    if (e.key === 'Escape') {
      const top = openStack[openStack.length - 1];
      if (top) { e.preventDefault(); closeModal(top); return; }
      const sb = $('#sidebar');
      if (sb && sb.classList.contains('open')) { App.closeSidebar(); return; }
      if (typeof App.handlers.escape === 'function') App.handlers.escape(e);
      return;
    }
    if (!mod || e.altKey) return;
    if (k === 'k') { e.preventDefault(); pal && pal.classList.contains('open') ? closeModal(pal) : openPalette(); return; }
    if (isEditable(e.target) || openStack.length) return;   // 글 쓰는 중·창이 열려 있을 때는 나머지 단축키 무시
    if (k === 'm') { e.preventDefault(); newNote(); }
    else if (k === '/' || e.code === 'Slash') { e.preventDefault(); openShortcuts(); }
    else if (k === 'd' && !e.shiftKey) { e.preventDefault(); Theme.toggle(); }
  });

  /* ---------- 스크롤 등장 애니메이션 ---------- */
  let io;
  function reveal(root = document) {
    const els = $$('[data-reveal]:not(.in)', root);
    if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('in')); return; }
    io = io || new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px', threshold: 0 });
    els.forEach(el => io.observe(el));
  }

  /* ---------- 공개 API ---------- */
  const App = window.App = {
    icon, ICONS, $, $$, esc, pad, ymd, parseYmd, fmtDay, fmtFull, fmtStamp, relTime, uid, won, DOW, MOD, isEditable,
    Store, Settings, Notes, Tasks, Events, Theme,
    toast, openModal, closeModal, makeModal, confirm: confirmBox, openPalette, openShortcuts, reveal, go, newNote, updateCounts,
    handlers: {}
  };

  document.addEventListener('click', e => {
    if (e.target.closest('[data-open-palette]')) { openPalette(); return; }
    if (e.target.closest('[data-open-shortcuts]')) { App.closeSidebar && App.closeSidebar(); openShortcuts(); return; }
    if (e.target.closest('[data-theme-toggle]')) { Theme.toggle(); }
  });
  // 다른 탭에서 데이터·테마가 바뀌면 반영
  window.addEventListener('storage', e => {
    if (e.key === 'ncal-theme') Theme.apply(Theme.mode(), false);
    if (e.key === NOTES_KEY || (e.key || '').startsWith('memo:')) updateCounts();
  });

  buildShell();
  // 페이지 스크립트가 내용을 그린 뒤에 등장 효과 시작
  requestAnimationFrame(() => reveal());
})();
