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
    repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
    bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    bold: '<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z"/>',
    italic: '<path d="M19 4h-9M14 20H5M15 4 9 20"/>',
    heading: '<path d="M6 4v16M18 4v16M6 12h12"/>',
    quote: '<path d="M3 21c3 0 7-1 7-8V5H3v7h4M14 21c3 0 7-1 7-8V5h-7v7h4"/>',
    code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
    listOl: '<path d="M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>',
    checkSq: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>',
    minus: '<path d="M5 12h14"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    fileText: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M9 13h6M9 17h6"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    locate: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7"/>',
    droplet: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8"/>',
    thermo: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/>',
    wSun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    wMoon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    wCloudSun: '<path d="M12 2v2M5.2 5.2l1.4 1.4M2 12h2M17.4 6.6l1.4-1.4"/><path d="M15.9 9.6A4.5 4.5 0 0 0 7.6 11"/><path d="M17 20H8a4 4 0 1 1 .8-7.9A5 5 0 0 1 18.5 14 3 3 0 0 1 17 20z"/>',
    wCloud: '<path d="M17.5 19H8a5 5 0 1 1 1-9.9A6 6 0 0 1 20.6 12 3.5 3.5 0 0 1 17.5 19z"/>',
    wFog: '<path d="M4 9h16M3 13h18M5 17h14M8 21h8"/>',
    wDrizzle: '<path d="M17.5 15H8a5 5 0 1 1 1-9.9A6 6 0 0 1 20.6 8 3.5 3.5 0 0 1 17.5 15z"/><path d="M8 19v1M12 18v1M16 19v1"/>',
    wRain: '<path d="M17.5 14H8a5 5 0 1 1 1-9.9A6 6 0 0 1 20.6 7 3.5 3.5 0 0 1 17.5 14z"/><path d="m8 17-1 3M12 17l-1 4M16 17l-1 3"/>',
    wSnow: '<path d="M17.5 14H8a5 5 0 1 1 1-9.9A6 6 0 0 1 20.6 7 3.5 3.5 0 0 1 17.5 14z"/><path d="M8 18h.01M12 20h.01M16 18h.01M10 22h.01M14 22h.01"/>',
    wStorm: '<path d="M17.5 14H8a5 5 0 1 1 1-9.9A6 6 0 0 1 20.6 7 3.5 3.5 0 0 1 17.5 14z"/><path d="m13 14-3 4h4l-3 4"/>'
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
  const DEFAULT_SETTINGS = { reduceMotion: false, noteCategory: 'work', backupReminder: true, weekStart: 0, notify: false, notifyLead: 10, weatherRegion: 'suncheon' };
  const Settings = {
    get() { const v = Store.get(SETTINGS_KEY, {}); return Object.assign({}, DEFAULT_SETTINGS, v && typeof v === 'object' ? v : {}); },
    set(patch) {
      const next = Object.assign(this.get(), patch);
      const ok = Store.set(SETTINGS_KEY, next);
      document.documentElement.classList.toggle('reduce-motion', !!next.reduceMotion);
      return ok;
    }
  };

  /* ---------- 메모 서식 (마크다운 일부: 제목 · 굵게 · 기울임 · 취소선 · 목록 · 체크리스트 · 인용 · 코드 · 구분선 · 링크) ---------- */
  function mdInline(raw) {
    const codes = [];
    let t = raw.replace(/`([^`\n]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
    t = esc(t)
      .replace(/\[([^\]\n]+)\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)/g, (_, a, u) => `<a href="${u.replace(/"/g, '%22')}" target="_blank" rel="noopener noreferrer">${a}</a>`)
      .replace(/(^|[\s(])((?:https?:\/\/)[^\s<)]+)/g, (_, p, u) => `${p}<a href="${u.replace(/"/g, '%22')}" target="_blank" rel="noopener noreferrer">${u}</a>`)
      .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
      .replace(/~~([^~\n]+)~~/g, '<del>$1</del>')
      .replace(/==([^=\n]+)==/g, '<mark>$1</mark>');
    return t.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[+i])}</code>`);
  }
  function md(src) {
    const lines = String(src || '').replace(/\r/g, '').split('\n');
    let html = '', list = null, para = [], quote = [];
    const flushPara = () => { if (para.length) { html += `<p>${para.map(mdInline).join('<br>')}</p>`; para = []; } };
    const flushList = () => { if (list) { html += `</${list}>`; list = null; } };
    const flushQuote = () => { if (quote.length) { html += `<blockquote>${quote.map(mdInline).join('<br>')}</blockquote>`; quote = []; } };
    const flush = () => { flushPara(); flushList(); flushQuote(); };
    for (let i = 0; i < lines.length; i++) {
      const L = lines[i];
      let m;
      if (/^```/.test(L)) {
        flush();
        const buf = [];
        while (++i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i]);
        html += `<pre><code>${esc(buf.join('\n'))}</code></pre>`;
        continue;
      }
      if ((m = /^(#{1,3})\s+(.*)$/.exec(L))) { flush(); html += `<h${m[1].length + 2}>${mdInline(m[2])}</h${m[1].length + 2}>`; continue; }
      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(L)) { flush(); html += '<hr>'; continue; }
      if ((m = /^>\s?(.*)$/.exec(L))) { flushPara(); flushList(); quote.push(m[1]); continue; }
      flushQuote();
      if ((m = /^\s*[-*]\s\[( |x|X)\]\s?(.*)$/.exec(L))) {
        flushPara(); if (list !== 'ul class="tasks"') { flushList(); html += '<ul class="tasks">'; list = 'ul class="tasks"'; }
        const on = m[1] !== ' ';
        html += `<li class="${on ? 'done' : ''}"><label><input type="checkbox" data-line="${i}" ${on ? 'checked' : ''}><span>${mdInline(m[2]) || '&nbsp;'}</span></label></li>`;
        continue;
      }
      if ((m = /^\s*[-*•]\s+(.*)$/.exec(L))) { flushPara(); if (list !== 'ul') { flushList(); html += '<ul>'; list = 'ul'; } html += `<li>${mdInline(m[1])}</li>`; continue; }
      if ((m = /^\s*(\d+)[.)]\s+(.*)$/.exec(L))) { flushPara(); if (list !== 'ol') { flushList(); html += `<ol start="${+m[1]}">`; list = 'ol'; } html += `<li>${mdInline(m[2])}</li>`; continue; }
      if (!L.trim()) { flush(); continue; }
      flushList();
      para.push(L);
    }
    flush();
    return html.replace(/<\/ul class="tasks">/g, '</ul>');
  }
  const mdStrip = s => String(s || '').replace(/^```.*$/gm, '').replace(/^#{1,3}\s+/gm, '').replace(/^\s*[-*]\s\[( |x|X)\]\s?/gm, '')
    .replace(/^\s*[-*•]\s+/gm, '· ').replace(/^>\s?/gm, '').replace(/^\s*(-{3,}|\*{3,})\s*$/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1$2').replace(/~~([^~]+)~~/g, '$1').replace(/==([^=]+)==/g, '$1')
    .replace(/`([^`]+)`/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

  /* ---------- 메모(노트) 데이터 ---------- */
  const NOTE_CATS = [
    { id: 'work', name: '업무', c: '#3D63C9' },
    { id: 'meeting', name: '회의', c: '#2E90FA' },
    { id: 'idea', name: '아이디어', c: '#F79009' },
    { id: 'study', name: '학습', c: '#12B76A' },
    { id: 'personal', name: '개인', c: '#7A8199' }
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
    titleOf: n => n.title.trim() || (mdStrip(n.body).trim().split('\n')[0] || '').slice(0, 60) || '제목 없음',
    preview: n => { const lines = mdStrip(n.body).trim().split('\n'); if (!n.title.trim()) lines.shift(); return lines.join(' ').replace(/\s+/g, ' ').trim().slice(0, 140); },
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
    { id: 'my', name: '개인', c: '#3D63C9' }, { id: 'work', name: '업무', c: '#2E90FA' },
    { id: 'study', name: '학습', c: '#F79009' }, { id: 'health', name: '건강', c: '#12B76A' },
    { id: 'family', name: '가족', c: '#EF6820' }, { id: 'etc', name: '기타', c: '#7A8199' }
  ];
  const REPEATS = [
    { id: '', name: '반복 안 함' }, { id: 'daily', name: '매일' }, { id: 'weekly', name: '매주' },
    { id: 'monthly', name: '매월' }, { id: 'yearly', name: '매년' }
  ];
  const dayNum = k => { const d = parseYmd(k); return d ? Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) : NaN; };
  /* 일정 e 가 날짜 k 에 걸리는지 (반복 · 여러 날 · 제외한 날 포함) */
  function occurs(e, k) {
    const s = e.start, en = e.end && e.end >= s ? e.end : s;
    if (!e.repeat) return s <= k && k <= en;
    if (k < s) return false;
    const dur = Math.min(dayNum(en) - dayNum(s), 31), sd = parseYmd(s), kd = parseYmd(k);
    for (let o = 0; o <= dur; o++) {
      const d = new Date(kd.getFullYear(), kd.getMonth(), kd.getDate() - o), dk = ymd(d);
      if (dk < s) break;
      if ((e.until && dk > e.until) || (Array.isArray(e.skip) && e.skip.includes(dk))) continue;
      const ok = e.repeat === 'daily' ? true
        : e.repeat === 'weekly' ? (dayNum(dk) - dayNum(s)) % 7 === 0
        : e.repeat === 'monthly' ? d.getDate() === sd.getDate()
        : e.repeat === 'yearly' ? d.getDate() === sd.getDate() && d.getMonth() === sd.getMonth() : false;
      if (ok) return true;
    }
    return false;
  }
  /* 그 날짜에 해당하는 반복 회차의 시작일 */
  function occStart(e, k) {
    if (!e.repeat) return e.start;
    const dur = Math.min(dayNum(e.end || e.start) - dayNum(e.start), 31), kd = parseYmd(k);
    for (let o = 0; o <= dur; o++) { const dk = ymd(new Date(kd.getFullYear(), kd.getMonth(), kd.getDate() - o)); if (occurs({ ...e, end: e.start }, dk)) return dk; }
    return k;
  }
  const Events = {
    CATS: EVENT_CATS, REPEATS,
    cat: id => EVENT_CATS.find(c => c.id === id) || EVENT_CATS[0],
    repeatName: id => (REPEATS.find(r => r.id === id) || REPEATS[0]).name,
    all() { const v = Store.get('ncal-events', []); return Array.isArray(v) ? v.filter(e => e && typeof e.title === 'string' && parseYmd(e.start)) : []; },
    occurs, occStart,
    on(k, list) { return (list || this.all()).filter(e => occurs(e, k)).sort((a, b) => (a.time || '').localeCompare(b.time || '')); },
    /* from 부터 days 일 동안의 일정 [{e, k}] (시간 순) */
    upcoming(fromK, days, list) {
      const all = list || this.all(), out = [], f = parseYmd(fromK);
      for (let i = 0; i < days; i++) { const k = ymd(new Date(f.getFullYear(), f.getMonth(), f.getDate() + i)); all.forEach(e => { if (occurs(e, k) && (i === 0 || occStart(e, k) === k)) out.push({ e, k }); }); }
      return out.sort((a, b) => (a.k + (a.e.time || '')).localeCompare(b.k + (b.e.time || '')));
    }
  };
  const fmtTime = t => { if (!t) return '종일'; const [h, m] = t.split(':').map(Number); return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${pad(m)}`; };

  /* 일정 시간 표시: '오전 8:00 – 오후 8:00' */
  const fmtSpan = e => fmtTime(e.time) + (e.time && e.timeEnd ? ' – ' + fmtTime(e.timeEnd) : '');

  /* 기본 일정 · 할 일(schedule.js)을 항목마다 한 번만 넣기 + 예전 지출 자료 한 번 비우기 */
  const isSeedTask = t => String(t.id || '').startsWith('sc-');
  (function prepareData() {
    try {
      if (!localStorage.getItem('expenses-cleared-v1')) {
        const old = Store.get('ncal-spend-expenses', null);
        // 직접 입력한 지출이 있었다면 화면에서만 비우고 원본은 따로 보관
        if (Array.isArray(old) && old.some(x => x && !x.sample)) localStorage.setItem('ncal-spend-expenses-old', JSON.stringify(old));
        localStorage.setItem('ncal-spend-expenses', '[]');
        localStorage.setItem('ncal-merged-v1', '1');
        localStorage.setItem('expenses-cleared-v1', '1');
      }
      const S = window.SCHEDULE;
      if (!S) return;
      const saved = Store.get('schedule-seeded', []), seen = new Set(Array.isArray(saved) ? saved : []), before = seen.size;
      const newEv = (S.events || []).filter(e => !seen.has(e.id));
      if (newEv.length) {
        const cur = Store.get('ncal-events', []), list = Array.isArray(cur) ? cur : [], ids = new Set(list.map(e => e && e.id));
        localStorage.setItem('ncal-events', JSON.stringify(list.concat(newEv.filter(e => !ids.has(e.id)))));
        newEv.forEach(e => seen.add(e.id));
      }
      for (const [k, items] of Object.entries(S.tasks || {})) {
        const add = items.filter(t => !seen.has(t.id));
        if (!add.length) continue;
        const list = Tasks.read(k), ids = new Set(list.map(t => t.id));
        localStorage.setItem('memo:' + k, JSON.stringify(list.concat(add.filter(t => !ids.has(t.id)))));
        add.forEach(t => seen.add(t.id));
      }
      if (seen.size !== before) localStorage.setItem('schedule-seeded', JSON.stringify([...seen]));
    } catch (e) {}
  })();

  /* ---------- 날씨 (Open-Meteo, API 키 없음) ---------- */
  const REGIONS = [
    ['seoul', '서울', 37.5665, 126.978], ['incheon', '인천', 37.4563, 126.7052], ['suwon', '수원', 37.2636, 127.0286],
    ['chuncheon', '춘천', 37.8813, 127.7298], ['gangneung', '강릉', 37.7519, 128.8761], ['cheongju', '청주', 36.6424, 127.489],
    ['daejeon', '대전', 36.3504, 127.3845], ['sejong', '세종', 36.48, 127.289], ['jeonju', '전주', 35.8242, 127.148],
    ['gwangju', '광주', 35.1595, 126.8526], ['mokpo', '목포', 34.8118, 126.3922], ['suncheon', '순천', 34.9506, 127.4872],
    ['gwangyang', '광양', 34.9407, 127.6959], ['yeosu', '여수', 34.7604, 127.6622], ['daegu', '대구', 35.8714, 128.6014],
    ['pohang', '포항', 36.019, 129.3435], ['ulsan', '울산', 35.5384, 129.3114], ['busan', '부산', 35.1796, 129.0756],
    ['changwon', '창원', 35.2281, 128.6811], ['jeju', '제주', 33.4996, 126.5312]
  ].map(([id, name, lat, lon]) => ({ id, name, lat, lon }));
  const WMO = c => c === 0 ? ['맑음', 'sun'] : c === 1 ? ['대체로 맑음', 'sun'] : c === 2 ? ['구름 조금', 'cloudSun'] : c === 3 ? ['흐림', 'cloud']
    : c <= 48 ? ['안개', 'fog'] : c <= 57 ? ['이슬비', 'drizzle'] : c <= 67 ? ['비', 'rain'] : c <= 77 ? ['눈', 'snow']
    : c <= 82 ? ['소나기', 'rain'] : c <= 86 ? ['눈 소나기', 'snow'] : ['뇌우', 'storm'];
  const Weather = {
    REGIONS,
    region() {
      const id = Settings.get().weatherRegion;
      if (id === 'here') { const h = Store.get('weather-here', null); if (h && isFinite(h.lat)) return { id: 'here', name: '현재 위치', lat: h.lat, lon: h.lon }; }
      return REGIONS.find(r => r.id === id) || REGIONS.find(r => r.id === 'suncheon');
    },
    setRegion(id) { Settings.set({ weatherRegion: id }); return this.load(true); },
    desc: c => WMO(c)[0],
    iconOf(c, isDay = 1) { const t = WMO(c)[1]; const n = { sun: isDay ? 'wSun' : 'wMoon', cloudSun: 'wCloudSun', cloud: 'wCloud', fog: 'wFog', drizzle: 'wDrizzle', rain: 'wRain', snow: 'wSnow', storm: 'wStorm' }[t]; return icon(n, 'ico-w'); },
    cached() { const c = Store.get('weather-cache', null), r = this.region(); return c && c.key === `${r.lat},${r.lon}` ? c : null; },
    _p: null,
    load(force) {
      const r = this.region(), c = this.cached();
      if (!force && c && Date.now() - c.at < 20 * 60 * 1000) return Promise.resolve(c);
      if (this._p) return this._p;
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${r.lat}&longitude=${r.lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FSeoul&forecast_days=5`;
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 8000);
      this._p = fetch(url, { signal: ctl.signal }).then(res => { if (!res.ok) throw new Error('http ' + res.status); return res.json(); })
        .then(j => {
          if (!j.current || !j.daily) throw new Error('format');
          const out = { key: `${r.lat},${r.lon}`, name: r.name, at: Date.now(), cur: j.current, daily: j.daily };
          try { localStorage.setItem('weather-cache', JSON.stringify(out)); } catch (e) {}
          document.dispatchEvent(new CustomEvent('weatherchange', { detail: out }));
          return out;
        })
        .catch(err => { const stale = this.cached(); if (stale) return { ...stale, stale: true }; throw err; })
        .finally(() => { clearTimeout(timer); this._p = null; });
      return this._p;
    },
    locate() {
      return new Promise((res, rej) => {
        if (!navigator.geolocation) return rej(new Error('이 브라우저는 위치 정보를 지원하지 않아요.'));
        navigator.geolocation.getCurrentPosition(p => {
          Store.set('weather-here', { lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3) });
          res(this.setRegion('here'));
        }, () => rej(new Error('위치 권한이 없어 현재 위치를 쓸 수 없어요.')), { timeout: 10000, maximumAge: 600000 });
      });
    }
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
      b.setAttribute('aria-checked', dark);
      b.title = (dark ? '라이트 모드로 전환' : '다크 모드로 전환') + ` (${MOD}+D)`;
    });
  }

  /* ---------- 화면 틀 ---------- */
  const NAV = [
    { group: '포트폴리오', items: [
      { id: 'home', href: 'index.html', label: '홈', icon: 'home' },
      { id: 'about', href: 'about.html', label: '프로필', icon: 'user' },
      { id: 'career', href: 'career.html', label: '경력', icon: 'briefcase' },
      { id: 'resume', href: 'resume.html', label: '이력서', icon: 'fileText' }
    ] },
    { group: '직접 만든 도구', items: [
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
    const isPortfolio = NAV[0].items.some(n => n.id === page);   // 방문자가 보는 페이지: 시계·날씨·알림을 숨김
    document.body.classList.toggle('is-portfolio', isPortfolio);
    const link = n => `<a class="sb-link" href="${n.href}" ${n.id === page ? 'aria-current="page"' : ''} data-nav="${n.id}">${icon(n.icon)}<span>${n.label}</span>${n.id === 'tasks' ? '<span class="count" data-count="' + n.id + '"></span>' : ''}</a>`;

    const sb = document.createElement('nav');
    sb.className = 'sidebar';
    sb.id = 'sidebar';
    sb.setAttribute('aria-label', '주 메뉴');
    sb.innerHTML = `
      <button class="btn btn-ghost btn-icon btn-sm sb-close" type="button" id="sbClose" aria-label="메뉴 닫기">${icon('x')}</button>
      <a class="sb-brand" href="index.html" aria-label="홈으로">
        <span class="sb-logo">JH</span>
        <b>박재호</b><small>Portfolio</small>
      </a>
      ${NAV.map(g => g.items.map(link).join('')).join(`<div class="sb-divider" role="separator"></div><p class="sb-group">${NAV[1].group}</p>`)}
      ${link(SETTINGS_NAV)}
      <div class="sb-foot">
        <button class="sb-help" type="button" data-open-palette>
          <span class="ibox">${icon('keyboard', 'ico-sm')}</span><b>단축키 안내</b>${icon('chevR', 'ico-sm')}
          <kbd class="kbd-hint">${MOD} + K</kbd>
          <p>빠른 검색과 이동을 시작해 보세요!</p>
        </button>
      </div>`;

    const tb = document.createElement('header');
    tb.className = 'topbar';
    tb.innerHTML = `
      <button class="btn btn-ghost btn-icon tb-menu" type="button" id="menuBtn" aria-label="메뉴 열기" aria-controls="sidebar" aria-expanded="false">${icon('menu')}</button>
      <div class="tb-info">
        <time class="tb-clock" id="tbClock" aria-label="현재 날짜와 시간"></time>
        <a class="tb-weather" id="tbWeather" href="settings.html" aria-label="날씨"></a>
      </div>
      <div class="tb-actions">
        <button class="tb-search" type="button" data-open-palette aria-label="검색 및 명령 (${MOD}+K)">${icon('search')}<span>찾고 싶은 내용을 입력하세요…</span><kbd class="kbd-hint">${MOD} K</kbd></button>
        <button class="tb-switch" type="button" role="switch" data-theme-toggle aria-label="다크 모드">${icon('sun', 'i-sun')}${icon('moon', 'i-moon')}</button>
        <button class="tb-icon" type="button" id="bellBtn" aria-label="알림" aria-haspopup="dialog" aria-expanded="false" aria-controls="notifPop">${icon('bell')}<span class="tb-badge" id="bellBadge"></span></button>
        <a class="tb-avatar" href="about.html" aria-label="프로필" title="프로필"><span>JH</span></a>
      </div>`;

    const bn = document.createElement('nav');
    bn.className = 'bottom-nav';
    bn.setAttribute('aria-label', '빠른 메뉴');
    const bnItems = isPortfolio ? NAV[0].items : [NAV[0].items[0], ...NAV[1].items];
    bn.innerHTML = bnItems.map(n => `<a class="bn-link" href="${n.href}" ${n.id === page ? 'aria-current="page"' : ''}>${icon(n.icon)}<span>${n.label}</span></a>`).join('') +
      `<button class="bn-link" type="button" id="bnMore" ${page === 'settings' ? 'aria-current="page"' : ''}>${icon('menu')}<span>전체</span></button>`;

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
    startClock();
    paintTopWeather(Weather.cached());
    Weather.load().then(paintTopWeather).catch(() => {});
    document.addEventListener('weatherchange', e => paintTopWeather(e.detail));
    initNotifications();
  }

  /* 상단 시계 (분이 바뀔 때마다 갱신) */
  function startClock() {
    const el = $('#tbClock');
    const tick = () => {
      const d = new Date();
      el.dateTime = d.toISOString();
      el.innerHTML = `<span class="cl-date">${d.getMonth() + 1}월 ${d.getDate()}일 (${DOW[d.getDay()]})</span><b>${fmtTime(pad(d.getHours()) + ':' + pad(d.getMinutes()))}</b>`;
      el.title = fmtFull(d);
      document.dispatchEvent(new CustomEvent('minute', { detail: d }));
      setTimeout(tick, 60000 - (d.getSeconds() * 1000 + d.getMilliseconds()) + 50);
    };
    tick();
  }
  function paintTopWeather(w) {
    const el = $('#tbWeather');
    if (!el) return;
    if (!w) { el.innerHTML = ''; return; }
    el.innerHTML = `${Weather.iconOf(w.cur.weather_code, w.cur.is_day)}<span class="w-name">${esc(w.name)}</span><b>${Math.round(w.cur.temperature_2m)}°</b>`;
    el.title = `${w.name} · ${Weather.desc(w.cur.weather_code)} ${Math.round(w.cur.temperature_2m)}°C`;
  }

  /* ---------- 알림: 종 아이콘 패널 + 일정 시간 알림 ---------- */
  const NOTIFIED_KEY = 'notified:v1';
  function notifItems() {
    const now = new Date(), tk = ymd(now), hm = pad(now.getHours()) + ':' + pad(now.getMinutes());
    const up = Events.upcoming(tk, 2);
    const today = up.filter(x => x.k === tk && (!x.e.time || x.e.time >= hm));
    const tomorrow = up.filter(x => x.k !== tk);
    const left = Tasks.read(tk).filter(t => !t.done);
    const bk = Store.get('memo-backup-info', {}) || {};
    const hasData = Notes.all().length || Tasks.keys().some(k => Tasks.read(k.slice(5)).some(t => !isSeedTask(t)));
    const needBackup = Settings.get().backupReminder && hasData && (!bk.lastExport || Date.now() - bk.lastExport > 7 * 864e5);
    return { today, tomorrow, left, needBackup };
  }
  function paintBell() {
    const { today, left, needBackup } = notifItems();
    const n = today.length + (left.length ? 1 : 0) + (needBackup ? 1 : 0);
    const b = $('#bellBadge');
    if (b) b.textContent = n ? (n > 9 ? '9+' : n) : '';
    const btn = $('#bellBtn');
    if (btn) btn.setAttribute('aria-label', n ? `알림 ${n}개` : '알림');
  }
  let pop;
  function renderPop() {
    const { today, tomorrow, left, needBackup } = notifItems(), s = Settings.get();
    const evRow = x => `<a class="np-item" href="calendar.html?date=${x.k}" style="--c:${Events.cat(x.e.cal).c}"><i class="dot"></i><span><b>${esc(x.e.title)}</b><small>${fmtSpan(x.e)}${x.e.repeat ? ' · ' + Events.repeatName(x.e.repeat) : ''} · ${esc(Events.cat(x.e.cal).name)}</small></span></a>`;
    const perm = 'Notification' in window ? Notification.permission : 'unsupported';
    pop.innerHTML = `
      <div class="np-head"><b>알림</b><a class="card-link" href="calendar.html">캘린더 ${icon('chevR', 'ico-sm')}</a></div>
      ${!today.length && !tomorrow.length && !left.length && !needBackup ? '<p class="np-empty">새 알림이 없어요. 여유로운 하루예요.</p>' : ''}
      ${today.length ? `<div class="np-sec"><h4>오늘 남은 일정</h4>${today.map(evRow).join('')}</div>` : ''}
      ${tomorrow.length ? `<div class="np-sec"><h4>내일</h4>${tomorrow.slice(0, 4).map(evRow).join('')}</div>` : ''}
      ${left.length ? `<div class="np-sec"><h4>할 일</h4><a class="np-item" href="tasks.html"><i class="dot" style="--c:var(--warning)"></i><span><b>오늘 남은 할 일 ${left.length}개</b><small>${esc(left.slice(0, 2).map(t => t.text).join(', '))}${left.length > 2 ? ' 외' : ''}</small></span></a></div>` : ''}
      ${needBackup ? `<div class="np-sec"><h4>데이터</h4><a class="np-item" href="settings.html#backup"><i class="dot" style="--c:var(--danger)"></i><span><b>백업한 지 7일이 넘었어요</b><small>설정에서 백업 파일을 받아 두세요</small></span></a></div>` : ''}
      <div class="np-foot"><span>${perm === 'unsupported' ? '이 브라우저는 알림을 지원하지 않아요' : s.notify && perm === 'granted' ? `일정 ${s.notifyLead}분 전에 알려 드려요` : '일정 시간에 맞춰 알림을 받아 보세요'}</span>
        ${perm !== 'unsupported' ? `<label class="switch" title="일정 알림"><input type="checkbox" id="npNotify" ${s.notify && perm === 'granted' ? 'checked' : ''} aria-label="일정 알림 받기"><span></span></label>` : ''}</div>`;
    const sw = $('#npNotify', pop);
    if (sw) sw.addEventListener('change', async () => { await setNotify(sw.checked); renderPop(); });
  }
  async function setNotify(on) {
    if (on && 'Notification' in window && Notification.permission !== 'granted') {
      const r = await Notification.requestPermission();
      if (r !== 'granted') { toast('브라우저 알림이 차단돼 있어요. 주소창의 사이트 설정에서 알림을 허용해 주세요.', 'error', 4500); Settings.set({ notify: false }); return false; }
    }
    Settings.set({ notify: on });
    toast(on ? `일정 ${Settings.get().notifyLead}분 전에 알려 드릴게요 (사이트가 열려 있을 때)` : '일정 알림을 껐어요', 'success', 2200);
    return on;
  }
  function togglePop(open) {
    const btn = $('#bellBtn');
    open = open ?? !pop.classList.contains('open');
    if (open) renderPop();
    pop.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
  }
  function checkReminders() {
    const s = Settings.get();
    const now = new Date(), tk = ymd(now), nowMin = now.getHours() * 60 + now.getMinutes();
    const sent = Store.get(NOTIFIED_KEY, {}) || {};
    let changed = false;
    Events.on(tk).forEach(e => {
      if (!e.time) return;
      const [h, m] = e.time.split(':').map(Number), at = h * 60 + m, key = `${e.id}@${tk}`;
      if (sent[key] || nowMin < at - s.notifyLead || nowMin > at + 1) return;
      sent[key] = Date.now(); changed = true;
      const msg = `${fmtTime(e.time)} · ${e.title}`;
      toast((at - nowMin > 0 ? `${at - nowMin}분 뒤 일정: ` : '지금 일정: ') + msg, 'info', 6000);
      if (s.notify && 'Notification' in window && Notification.permission === 'granted') {
        try { const n = new Notification('일정 알림', { body: msg, icon: 'assets/favicon.svg', tag: key }); n.onclick = () => { window.focus(); location.href = 'calendar.html?date=' + tk; }; } catch (err) {}
      }
    });
    if (changed) {
      for (const k of Object.keys(sent)) if (Date.now() - sent[k] > 3 * 864e5) delete sent[k];
      Store.set(NOTIFIED_KEY, sent);
    }
  }
  function initNotifications() {
    pop = document.createElement('div');
    pop.className = 'notif-pop'; pop.id = 'notifPop';
    pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', '알림');
    document.body.append(pop);
    $('#bellBtn').addEventListener('click', e => { e.stopPropagation(); togglePop(); });
    document.addEventListener('click', e => { if (pop.classList.contains('open') && !pop.contains(e.target)) togglePop(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && pop.classList.contains('open')) { togglePop(false); $('#bellBtn').focus(); e.stopImmediatePropagation(); } }, true);
    document.addEventListener('minute', () => { paintBell(); checkReminders(); });
    window.addEventListener('storage', e => { if (e.key === 'ncal-events' || (e.key || '').startsWith('memo:')) paintBell(); });
    paintBell();
    checkReminders();
  }
  function updateCounts() {
    const t = ymd(new Date());
    const left = Tasks.read(t).filter(x => !x.done).length;
    const n = Notes.all().length;
    $$('[data-count="tasks"]').forEach(el => el.textContent = left ? left : '');
    $$('[data-count="memo"]').forEach(el => el.textContent = n ? n : '');
    paintBell();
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

  /* 여러 버튼 중 하나 고르기: await App.choose({ title, message, options:[{id,label,danger?,primary?}] }) → id | null */
  function chooseBox({ title = '선택', message = '', options = [] } = {}) {
    return new Promise(resolve => {
      const el = makeModal(`
        <div class="modal-head"><h2 class="modal-title">${esc(title)}</h2></div>
        <div class="modal-body"><p>${esc(message).replace(/\n/g, '<br>')}</p></div>
        <div class="modal-foot" style="flex-wrap:wrap"><button class="btn btn-secondary" data-c="">취소</button>${options.map(o => `<button class="btn ${o.danger ? 'btn-danger-solid' : o.primary ? 'btn-primary' : 'btn-secondary'}" data-c="${esc(o.id)}">${esc(o.label)}</button>`).join('')}</div>`);
      let result = null;
      el.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; result = b.dataset.c || null; closeModal(el); });
      el._onClose = () => { resolve(result); setTimeout(() => el.remove(), 300); };
      openModal(el, '[data-c=""]');
    });
  }

  /* ---------- 단축키 안내 ---------- */
  let shortcutsModal;
  const SHORTCUTS = [
    ['명령 팔레트 열기', [MOD, 'K']],
    ['새 메모 작성', [MOD, 'M']],
    ['단축키 안내', [MOD, '/']],
    ['다크 모드 전환', [MOD, 'D']],
    ['창 · 팝업 닫기', ['Esc']],
    ['메모: 굵게 · 기울임', [MOD, 'B'], [MOD, 'I']],
    ['메모: 미리보기 전환', [MOD, 'E']]
  ];
  function openShortcuts() {
    if (!shortcutsModal) {
      shortcutsModal = makeModal(`
        <div class="modal-head"><h2 class="modal-title">키보드 단축키</h2><button class="btn btn-ghost btn-icon btn-sm" data-close aria-label="닫기">${icon('x')}</button></div>
        <div class="modal-body">
          <table class="kbd-table"><tbody>${SHORTCUTS.map(([l, ...ks]) => `<tr><td>${l}</td><td>${ks.map(k => k.map(x => `<kbd>${x}</kbd>`).join('')).join(' <span style="color:var(--text-3)">/</span> ')}</td></tr>`).join('')}</tbody></table>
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
      { group: '작업', icon: 'wSun', label: '날씨 지역 바꾸기', run: () => go('settings.html') },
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
    }, { rootMargin: '0px 0px 400px 0px', threshold: 0 });
    els.forEach(el => io.observe(el));
    setTimeout(() => els.forEach(el => el.classList.add('in')), 1200);   // 어떤 경우에도 빈칸으로 남지 않게
  }

  /* 대표 프로젝트 카드 (홈 · 경력 페이지 공용) */
  const projectFeature = p => `
    <article class="card pf-card card-hover" data-reveal>
      <a class="pf-img" href="${esc(p.pdf)}" target="_blank" rel="noopener" aria-label="${esc(p.title)} 포트폴리오 PDF 열기"><img src="${esc(p.img)}" alt="${esc(p.title)} 화면" width="1280" height="800" loading="lazy"></a>
      <div class="pf-body">
        <p class="pf-kind">${esc(p.kind)}</p>
        <h3>${esc(p.title)}</h3>
        <p class="pf-desc">${esc(p.desc)}</p>
        <p class="pf-role"><b>맡은 일</b> ${esc(p.role)}</p>
        <dl class="pf-facts">${p.facts.map(([v, l]) => `<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        <div class="chips">${p.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
        <div class="pf-links">
          <a class="btn btn-primary" href="${esc(p.pdf)}" target="_blank" rel="noopener">포트폴리오 보기 (PDF)</a>
          <a class="btn btn-secondary" href="${esc(p.site)}" target="_blank" rel="noopener">사이트 열기</a>
          <a class="btn btn-ghost" href="${esc(p.repo)}" target="_blank" rel="noopener">${icon('github', 'ico-sm')}GitHub</a>
        </div>
      </div>
    </article>`;

  /* ---------- 공개 API ---------- */
  const App = window.App = {
    icon, ICONS, $, $$, esc, pad, ymd, parseYmd, fmtDay, fmtFull, fmtStamp, fmtTime, fmtSpan, isSeedTask, relTime, uid, won, DOW, MOD, isEditable,
    Store, Settings, Notes, Tasks, Events, Theme, Weather,
    md, mdStrip,
    toast, openModal, closeModal, makeModal, confirm: confirmBox, choose: chooseBox, openPalette, openShortcuts, reveal, go, newNote, updateCounts, setNotify, projectFeature,
    refreshBell: () => paintBell(),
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
  // 페이지별 스크립트가 카드를 다 만든 뒤에 실행 (먼저 실행되면 늦게 만들어진 카드가 투명한 채로 남음)
  if (document.readyState === 'complete') reveal();
  else document.addEventListener('DOMContentLoaded', () => reveal());
})();
