/* =====================================================================
   캘린더: 월 · 연 · 지출 보기 / 일정 추가·수정·삭제 / 날짜별 일정·할 일·연결된 메모 / 지출 기록·그래프 / 백업
   저장 키 (예전 캘린더와 동일 → 기존 데이터 그대로 사용)
     ncal-events          [{ id, title, start, end, time, cal, memo, img }]
     ncal-hidden          [숨긴 분류 id]
     ncal-spend-expenses  [{ id, date, amount, cat, memo, sample? }]
     memo:YYYY-MM-DD      할 일 (할 일 화면과 공유)
     notes:v1             메모 (date 가 있으면 그 날짜에 표시)
   주소: calendar.html?date=YYYY-MM-DD / ?view=exp|year / ?new=1
   ===================================================================== */
(function () {
  'use strict';
  const { $, $$, esc, icon, ymd, parseYmd, DOW, Store, Events, Notes, Tasks, toast, won } = App;
  const CALS = Events.CATS, calOf = Events.cat, holiday = window.holidayOf;
  const narrow = () => matchMedia('(max-width: 1023px)').matches;

  /* ---------- 상태 ---------- */
  const today = new Date(), todayK = ymd(today);
  let cur = new Date(today.getFullYear(), today.getMonth(), 1);
  let sel = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let view = 'month', query = '', editing = null, editingX = null, pendingImg = '', wkOff = 0;

  const params = new URLSearchParams(location.search);
  { const d = parseYmd(params.get('date')); if (d) { sel = d; cur = new Date(d.getFullYear(), d.getMonth(), 1); } }
  if (['exp', 'year'].includes(params.get('view'))) view = params.get('view');

  /* ---------- 데이터 ---------- */
  const XCATS = [
    { id: 'food', name: '식대·회식', c: '#C05621' }, { id: 'trans', name: '교통·출장', c: '#2F6F8F' },
    { id: 'shop', name: '사무용품', c: '#B7791F' }, { id: 'cult', name: '복리후생', c: '#4A6FA5' },
    { id: 'life', name: '시설·공과금', c: '#2F855A' }, { id: 'learn', name: '교육·훈련', c: '#0F766E' }, { id: 'etc', name: '기타', c: '#64748B' }
  ];
  const xcatOf = id => XCATS.find(c => c.id === id) || XCATS[XCATS.length - 1];
  const reDate = /^\d{4}-\d{2}-\d{2}$/;
  const cleanX = x => {
    if (!x || typeof x !== 'object' || !reDate.test(x.date || '') || !(+x.amount > 0)) return null;
    const o = { id: x.id ?? Date.now() + Math.random(), date: x.date, amount: Math.round(+x.amount), cat: XCATS.some(c => c.id === x.cat) ? x.cat : 'etc', memo: typeof x.memo === 'string' ? x.memo.slice(0, 100) : '' };
    if (x.sample) o.sample = true;
    return o;
  };
  const cleanEv = e => {
    if (!e || typeof e !== 'object' || typeof e.title !== 'string' || !reDate.test(e.start || '')) return null;
    const end = reDate.test(e.end || '') && e.end >= e.start ? e.end : e.start;
    const o = { id: e.id ?? Date.now() + Math.random(), title: e.title.slice(0, 200), start: e.start, end, time: /^\d{2}:\d{2}$/.test(e.time || '') ? e.time : '', cal: CALS.some(c => c.id === e.cal) ? e.cal : 'my', memo: typeof e.memo === 'string' ? e.memo : '', img: typeof e.img === 'string' && /^data:image\//.test(e.img) ? e.img : '' };
    if (Events.REPEATS.some(r => r.id && r.id === e.repeat)) {
      o.repeat = e.repeat;
      if (reDate.test(e.until || '') && e.until >= e.start) o.until = e.until;
      if (Array.isArray(e.skip)) { const sk = e.skip.filter(x => reDate.test(x)); if (sk.length) o.skip = sk; }
    }
    return o;
  };

  // 샘플 지출 (예전 지출 캘린더와 같은 방식: 저장된 기록이 없을 때만, 한 번에 지울 수 있음)
  const SEED = [
    { id: 9001, date: '2026-11-02', amount: 5500, cat: 'food', memo: '구내식당 점심', sample: true },
    { id: 9002, date: '2026-11-03', amount: 18000, cat: 'learn', memo: '직무교육 교재', sample: true },
    { id: 9003, date: '2026-11-04', amount: 1500, cat: 'trans', memo: '출장 버스', sample: true },
    { id: 9004, date: '2026-11-05', amount: 4800, cat: 'food', memo: '회의 간식', sample: true },
    { id: 9005, date: '2026-11-06', amount: 12000, cat: 'shop', memo: 'USB 메모리 (사무용품)', sample: true }
  ];
  const SEED_IDS = new Set(SEED.map(x => x.id));
  const isSample = x => x.sample || SEED_IDS.has(x.id);
  function makeSample() {
    let s = 20260601;
    const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; return s / 0x7fffffff; };
    const MEMO = { food: ['구내식당 점심', '팀 회식', '야근 식대', '간식·다과', '회의 도시락'], trans: ['출장 버스', '출장 택시', 'KTX 출장', '주차비'], shop: ['A4 용지', '토너 교체', '문구류', '사무용 소모품'], cult: ['직원 생일 선물', '경조사비', '체육대회 비용', '명절 선물'], life: ['사무실 전기요금', '관리비', '인터넷 요금', '복합기 임대료'], learn: ['직무교육 수강료', '외부 교육 교재', '자격증 응시료'], etc: ['채용 공고 비용', '건강검진', '수수료'] };
    const AMT = { food: [4000, 25000], trans: [1200, 15000], shop: [10000, 70000], cult: [5000, 30000], life: [3000, 60000], learn: [8000, 80000], etc: [3000, 50000] };
    const cats = Object.keys(MEMO), out = [];
    let id = 5000;
    for (let back = 6; back >= 0; back--) {
      const first = new Date(today.getFullYear(), today.getMonth() - back, 1), yy = first.getFullYear(), mo = first.getMonth() + 1;
      const last = back === 0 ? today.getDate() : new Date(yy, mo, 0).getDate();
      const n = back === 0 ? Math.max(3, Math.round(last * 0.8)) : 18 + Math.floor(rnd() * 10);
      for (let i = 0; i < n; i++) {
        const cat = cats[Math.floor(rnd() * cats.length)], dd = 1 + Math.floor(rnd() * last), [lo, hi] = AMT[cat];
        out.push({ id: id++, date: `${yy}-${App.pad(mo)}-${App.pad(dd)}`, amount: Math.round((lo + rnd() * (hi - lo)) / 100) * 100, cat, memo: MEMO[cat][Math.floor(rnd() * MEMO[cat].length)], sample: true });
      }
    }
    return out;
  }

  let events, hidden, xpenses;
  function loadData() {
    const ev = Store.get('ncal-events', []);
    events = Array.isArray(ev) ? ev.map(cleanEv).filter(Boolean) : [];
    const hd = Store.get('ncal-hidden', []);
    hidden = Array.isArray(hd) ? hd.filter(h => typeof h === 'string') : [];
    const xs = Store.get('ncal-spend-expenses', null);
    xpenses = Array.isArray(xs) ? xs.map(cleanX).filter(Boolean) : [...SEED.map(x => ({ ...x })), ...makeSample()];
  }
  loadData();
  // 예전 calendar.html 의 지출(ncal-expenses)을 한 번만 합침 (예전 자동 샘플 3건 제외, 원본은 보관)
  if (!localStorage.getItem('ncal-merged-v1')) {
    const old = Store.get('ncal-expenses', null);
    if (Array.isArray(old)) {
      const OLD = { 101: '점심', 102: '버스', 103: '생활용품' }, ids = new Set(xpenses.map(x => String(x.id)));
      let n = 0;
      old.map(cleanX).filter(Boolean).forEach(x => { if (OLD[x.id] === x.memo || ids.has(String(x.id))) return; xpenses.push(x); ids.add(String(x.id)); n++; });
      if (n) Store.set('ncal-spend-expenses', xpenses);
    }
    try { localStorage.setItem('ncal-merged-v1', '1'); } catch (e) {}
  }
  const saveEvents = () => Store.set('ncal-events', events) && Store.set('ncal-hidden', hidden);
  const saveX = () => Store.set('ncal-spend-expenses', xpenses);

  function eventsOn(k) {
    const q = query.toLowerCase();
    return events.filter(e => !hidden.includes(e.cal) && Events.occurs(e, k) && (!q || e.title.toLowerCase().includes(q) || (e.memo || '').toLowerCase().includes(q)))
      .sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  }
  const memoItems = k => { const t = Tasks.read(k); return t.filter(x => !x.done).concat(t.filter(x => x.done)); };
  const notesOn = k => Notes.sort(Notes.all().filter(n => n.date === k));
  const monthX = (y, m) => { const p = `${y}-${App.pad(m + 1)}`; return xpenses.filter(x => x.date.startsWith(p)); };

  /* ---------- 렌더링 ---------- */
  function render() {
    $$('.seg [data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
    $('#monthView').hidden = view !== 'month';
    $('#yearView').hidden = view !== 'year';
    $('#xpView').hidden = view !== 'exp';
    $('#searchBtn').hidden = view === 'exp';
    if (view === 'exp') toggleSearch(false);
    $('#panel').hidden = view === 'exp';
    $('#calPage').classList.toggle('no-panel', view === 'exp');
    $('#addLabel').textContent = view === 'exp' ? '지출' : '일정';
    if (view === 'month') renderMonth();
    else if (view === 'year') renderYear();
    else renderExpense();
    if (view !== 'exp') renderPanel();
  }

  function renderMonth() {
    const y = cur.getFullYear(), m = cur.getMonth();
    $('#title').textContent = `${y}년 ${m + 1}월`;
    const first = new Date(y, m, 1), start = new Date(y, m, 1 - first.getDay());
    const rows = Math.ceil((first.getDay() + new Date(y, m + 1, 0).getDate()) / 7);
    $('#weeks').style.gridTemplateRows = narrow() ? '' : `repeat(${rows}, minmax(0, 1fr))`;
    const allNotes = Notes.all();
    const MAX = 3;
    let html = '';
    for (let i = 0; i < rows * 7; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const k = ymd(d), h = holiday(d), evs = eventsOn(k), dow = d.getDay(), ms = memoItems(k);
      const nCount = allNotes.filter(n => n.date === k).length;
      const done = ms.filter(t => t.done).length;
      const room = Math.max(0, MAX - evs.length), msShow = ms.slice(0, room);
      const more = Math.max(0, evs.length - MAX);
      const xs = xpenses.filter(x => x.date === k).reduce((s, x) => s + x.amount, 0);
      const cls = ['cell', d.getMonth() !== m ? 'other' : '', dow === 0 ? 'sun' : dow === 6 ? 'sat' : '', h ? 'hol' : '', k === todayK ? 'today' : '', k === ymd(sel) ? 'sel' : ''].filter(Boolean).join(' ');
      const aria = `${d.getMonth() + 1}월 ${d.getDate()}일 ${DOW[dow]}요일${h ? ', ' + h : ''}${evs.length ? `, 일정 ${evs.length}개` : ''}${ms.length ? `, 할 일 ${ms.length}개` : ''}`;
      html += `<div class="${cls}" data-k="${k}" role="gridcell" tabindex="${k === ymd(sel) ? 0 : -1}" aria-label="${esc(aria)}" aria-selected="${k === ymd(sel)}">
        <div class="c-top"><span class="num">${d.getDate()}</span>${h ? `<span class="hn">${esc(h)}</span>` : ''}
          <span class="c-badges">${ms.length ? `<span class="mbadge${done === ms.length ? ' all' : ''}" title="할 일 ${ms.length}개 중 ${done}개 완료">${done}/${ms.length}</span>` : ''}${nCount ? `<span class="mbadge" title="연결된 메모 ${nCount}개">✎${nCount}</span>` : ''}</span></div>
        <div class="evs">${evs.slice(0, MAX).map(e => `<div class="ev" data-id="${esc(e.id)}" style="--c:${calOf(e.cal).c}" title="${esc(e.title)}">${e.time ? `<b>${e.time}</b>` : ''}<span class="tx">${e.repeat ? '↻ ' : ''}${e.img ? '🖼 ' : ''}${esc(e.title)}</span></div>`).join('')}${msShow.map(t => `<div class="mo${t.done ? ' done' : ''}">${t.done ? '✓' : '·'} ${esc(t.text)}</div>`).join('')}</div>
        ${more ? `<div class="more">일정 +${more}</div>` : ''}${xs ? `<span class="dsum">${xs.toLocaleString('ko-KR')}</span>` : ''}
      </div>`;
    }
    $('#weeks').innerHTML = html;
    if (query) {
      const ym = `${y}-${App.pad(m + 1)}`;
      const n = events.filter(e => !hidden.includes(e.cal) && e.start.slice(0, 7) <= ym && ym <= e.end.slice(0, 7) && (e.title + ' ' + (e.memo || '')).toLowerCase().includes(query.toLowerCase())).length;
      $('#qCount').textContent = n ? `이번 달 ${n}개 일치` : '이번 달에 없어요';
    } else $('#qCount').textContent = '';
  }

  function renderYear() {
    const y = cur.getFullYear();
    $('#title').textContent = `${y}년`;
    let html = '';
    for (let m = 0; m < 12; m++) {
      const first = new Date(y, m, 1), start = new Date(y, m, 1 - first.getDay());
      let g = DOW.map(c => `<span class="dw">${c}</span>`).join('');
      for (let i = 0; i < 42; i++) {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), k = ymd(d);
        const has = d.getMonth() === m && eventsOn(k).length;
        g += `<span class="d${d.getMonth() !== m ? ' o' : ''}${d.getDay() === 0 || holiday(d) ? ' sun' : ''}${k === todayK ? ' t' : ''}">${d.getDate()}${has ? '<i></i>' : ''}</span>`;
      }
      html += `<button class="mb" type="button" data-m="${m}" aria-label="${y}년 ${m + 1}월 보기"><h3>${m + 1}월</h3><div class="mg">${g}</div></button>`;
    }
    $('#yearView').innerHTML = html;
  }

  /* 오른쪽 패널: 선택한 날 */
  function renderPanel() {
    const k = ymd(sel), h = holiday(sel);
    $('#dayH').textContent = `${sel.getMonth() + 1}월 ${sel.getDate()}일 ${DOW[sel.getDay()]}요일`;
    $('#daySub').textContent = [k === todayK ? '오늘' : '', h, sel.getFullYear() !== today.getFullYear() ? sel.getFullYear() + '년' : ''].filter(Boolean).join(' · ') || ' ';
    const evs = eventsOn(k);
    $('#dayEvents').innerHTML = evs.length
      ? evs.map(e => `<button class="ag-item" type="button" data-id="${esc(e.id)}" style="--c:${calOf(e.cal).c}"><i class="bar"></i><span style="min-width:0;flex:1"><b>${esc(e.title)}</b><small>${e.time || '종일'}${e.end !== e.start && !e.repeat ? ` · ~${+e.end.slice(5, 7)}/${+e.end.slice(8)}` : ''}${e.repeat ? ' · ↻ ' + Events.repeatName(e.repeat) : ''} · ${esc(calOf(e.cal).name)}${e.memo ? ' · ' + esc(e.memo.slice(0, 40)) : ''}</small></span>${e.img ? `<span class="img-ic">${icon('image', 'ico-sm')}</span>` : ''}</button>`).join('')
      : `<p class="ag-empty">${query ? '검색어에 맞는 일정이 없어요.' : '일정이 없어요. + 를 눌러 추가하세요.'}</p>`;

    // 할 일
    const all = Tasks.read(k), done = all.filter(t => t.done).length;
    $('#mpOpen').href = 'tasks.html?date=' + k;
    $('#mpProg').hidden = !all.length;
    $('#mpProg i').style.width = (all.length ? Math.round(done / all.length * 100) : 0) + '%';
    $('#mpList').innerHTML = all.length
      ? all.filter(t => !t.done).concat(all.filter(t => t.done)).map(t => `<li class="${t.done ? 'done' : ''}" data-id="${esc(t.id)}"><label class="check"><input type="checkbox" ${t.done ? 'checked' : ''} aria-label="완료: ${esc(t.text)}"><span></span></label><span class="tx">${t.img ? '📷 ' : ''}${esc(t.text)}</span><button class="btn btn-ghost btn-icon btn-sm rm" type="button" aria-label="삭제">${icon('x', 'ico-sm')}</button></li>`).join('')
      : '<li class="ag-empty" style="border:0">할 일이 없어요.</li>';

    // 연결된 메모
    const ns = notesOn(k);
    $('#noteNew').href = 'memo.html?new=1&date=' + k;
    $('#dayNotes').innerHTML = ns.length
      ? ns.map(n => `<a class="ln-note" href="memo.html?id=${encodeURIComponent(n.id)}"><b>${esc(Notes.titleOf(n))}</b><small>${esc(Notes.cat(n.cat).name)} · ${esc(Notes.preview(n) || '내용 없음')}</small></a>`).join('')
      : '<p class="ag-empty">이 날짜에 연결된 메모가 없어요.</p>';

    renderSummary();
    $('#calList').innerHTML = CALS.map(c => `<label style="--c:${c.c}"><span class="check"><input type="checkbox" data-id="${c.id}" ${hidden.includes(c.id) ? '' : 'checked'}><span></span></span>${esc(c.name)}<span class="muted" style="margin-left:auto;font-size:12.5px">${events.filter(e => e.cal === c.id).length}</span></label>`).join('');
  }

  /* 이번 달 · 주간 지출 요약 */
  function renderSummary() {
    const y = cur.getFullYear(), m = cur.getMonth(), list = monthX(y, m), total = list.reduce((s, x) => s + x.amount, 0);
    $('#scTotal').textContent = won(total);
    $('#scMonth').textContent = `${y}년 ${m + 1}월 · ${list.length}건`;
    const rows = XCATS.map(c => ({ c, sum: list.filter(x => x.cat === c.id).reduce((s, x) => s + x.amount, 0) })).filter(r => r.sum > 0).sort((a, b) => b.sum - a.sum);
    $('#scStack').innerHTML = rows.map(r => `<i style="flex:${r.sum};background:${r.c.c}" title="${esc(r.c.name)} ${won(r.sum)}"></i>`).join('');
    $('#scLegend').innerHTML = rows.length ? rows.slice(0, 5).map(r => `<span><i style="background:${r.c.c}"></i>${esc(r.c.name)}<b>${won(r.sum)}</b><em>${Math.round(r.sum / total * 100)}%</em></span>`).join('') : '<span class="muted">이번 달 지출이 없어요</span>';
    const base = new Date(today.getFullYear(), today.getMonth(), today.getDate() + wkOff * 7 - today.getDay()), end = new Date(base.getFullYear(), base.getMonth(), base.getDate() + 6);
    const wk = xpenses.filter(x => x.date >= ymd(base) && x.date <= ymd(end));
    $('#wkLabel').textContent = `${wkOff === 0 ? '이번 주' : wkOff > 0 ? `${wkOff}주 뒤` : `${-wkOff}주 전`} · ${base.getMonth() + 1}/${base.getDate()}–${end.getMonth() + 1}/${end.getDate()}`;
    $('#wkTotal').textContent = won(wk.reduce((s, x) => s + x.amount, 0));
    $('#wkCount').textContent = `${wk.length}건`;
  }

  /* ---------- 지출 화면 ---------- */
  function renderExpense() {
    const y = cur.getFullYear(), m = cur.getMonth(), ym = `${y}-${App.pad(m + 1)}`;
    $('#title').textContent = innerWidth < 420 ? `${y !== today.getFullYear() ? y + '년 ' : ''}${m + 1}월 지출` : `${y}년 ${m + 1}월 지출`;
    if (!$('#qDate').value.startsWith(ym)) $('#qDate').value = (today.getFullYear() === y && today.getMonth() === m) ? todayK : `${ym}-01`;
    const list = monthX(y, m).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id);
    const pm = m === 0 ? 11 : m - 1, py = m === 0 ? y - 1 : y;
    const prevTotal = monthX(py, pm).reduce((s, x) => s + x.amount, 0), total = list.reduce((s, x) => s + x.amount, 0);
    const days = new Date(y, m + 1, 0).getDate(), firstDow = new Date(y, m, 1).getDay(), weeks = Math.ceil((firstDow + days) / 7);
    const daily = Array(days).fill(0), weekly = Array(weeks).fill(0);
    list.forEach(x => { const d = +x.date.slice(8); daily[d - 1] += x.amount; weekly[Math.floor((firstDow + d - 1) / 7)] += x.amount; });
    const maxD = Math.max(1, ...daily), maxW = Math.max(1, ...weekly);
    const diff = prevTotal ? Math.round((total - prevTotal) / prevTotal * 100) : null;
    const sums = XCATS.map(c => ({ ...c, sum: list.filter(x => x.cat === c.id).reduce((s, x) => s + x.amount, 0) })).filter(c => c.sum > 0).sort((a, b) => b.sum - a.sum);
    let acc = 0;
    const grad = sums.length ? `conic-gradient(${sums.map(c => { const a = acc; acc += c.sum / total * 100; return `${c.c} ${a.toFixed(2)}% ${acc.toFixed(2)}%`; }).join(',')})` : 'var(--surface-2)';
    const weekBars = weekly.map((v, i) => {
      const s = Math.max(1, i * 7 - firstDow + 1), e = Math.min(days, (i + 1) * 7 - firstDow);
      return `<div class="wcol" title="${s}~${e}일 ${won(v)}"><span class="v">${v ? won(v) : '-'}</span><div class="wt"><div class="wb" style="height:${v / maxW * 100}%"></div></div><span class="l">${s}~${e}일</span></div>`;
    }).join('');
    const groups = {};
    list.forEach(x => (groups[x.date] = groups[x.date] || []).push(x));
    const listHtml = Object.keys(groups).sort((a, b) => a < b ? 1 : -1).map(dk => {
      const xs = groups[dk], sum = xs.reduce((s, x) => s + x.amount, 0), dd = new Date(y, m, +dk.slice(8));
      return `<div class="grp"><span>${dd.getMonth() + 1}/${dd.getDate()} (${DOW[dd.getDay()]})</span><span>${won(sum)}</span></div>` +
        xs.map(x => `<div class="x-item" data-id="${esc(x.id)}" role="button" tabindex="0"><i style="background:${xcatOf(x.cat).c}"></i><div class="x-main"><b>${esc(x.memo || xcatOf(x.cat).name)}</b><small>${esc(xcatOf(x.cat).name)}${isSample(x) ? ' · 샘플' : ''}</small></div><strong>-${won(x.amount)}</strong><button class="btn btn-ghost btn-icon btn-sm" type="button" data-del="${esc(x.id)}" aria-label="삭제">${icon('x', 'ico-sm')}</button></div>`).join('');
    }).join('');
    const top = sums[0];
    $('#xpBody').innerHTML = `
      <div class="xp-head">
        <div><div class="xp-label">${m + 1}월 총 지출</div><div class="xp-total">${won(total)}</div><div class="xp-sub">${diff === null ? '지난달 기록 없음' : `지난달보다 ${diff >= 0 ? '+' : ''}${diff}%`}</div></div>
        <button class="btn btn-secondary" type="button" id="xAdd">${icon('edit', 'ico-sm')}자세히 입력</button>
      </div>
      <div class="xp-stats"><div><span>건수</span><b>${list.length}건</b></div><div><span>일평균</span><b>${won(total / days)}</b></div><div><span>가장 많이 쓴 분류</span><b>${top ? esc(top.name) : '-'}</b></div></div>
      <div class="xp-grid">
        <section class="card"><div class="card-head"><h3 class="card-title">분류별 비율</h3></div>
          ${sums.length ? `<div class="donut" style="background:${grad}"><div class="hole"><small>합계</small><b>${won(total)}</b></div></div><div class="legend">${sums.map(c => `<div class="lg"><i style="background:${c.c}"></i><span>${esc(c.name)}</span><em>${Math.round(c.sum / total * 100)}%</em><b>${won(c.sum)}</b></div>`).join('')}</div>` : '<p class="ag-empty">지출이 없어요</p>'}
        </section>
        <section class="card"><div class="card-head"><h3 class="card-title">주별 지출</h3></div><div class="wbars">${weekBars}</div></section>
        <section class="card span2"><div class="card-head"><h3 class="card-title">일별 지출</h3></div><div class="xbars">${daily.map((v, i) => `<div class="xbar-col" title="${i + 1}일 ${won(v)}"><div class="xbar-track"><div class="xbar" style="height:${v / maxD * 100}%"></div></div><span>${i + 1}</span></div>`).join('')}</div></section>
        <section class="card span2"><div class="card-head"><h3 class="card-title">날짜별 내역</h3></div>${list.length ? listHtml : `<div class="empty"><div class="empty-ico">${icon('wallet')}</div><b>이번 달 지출 내역이 없어요</b><p>위에서 금액을 입력해 바로 기록해 보세요.</p></div>`}</section>
      </div>`;
  }

  /* 빠른 입력 */
  let qCat = 'food';
  const paintQcat = () => $$('#qCats .qcat').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === qCat));
  $('#qCats').innerHTML = XCATS.map(c => `<button class="chip qcat" type="button" data-c="${c.id}" style="--c:${c.c}"><i class="dot"></i>${esc(c.name)}</button>`).join('');
  paintQcat();
  $('#qCats').addEventListener('click', e => { const b = e.target.closest('.qcat'); if (!b) return; qCat = b.dataset.c; paintQcat(); $('#qAmt').focus(); });
  function quickSave() {
    const amount = Math.round(+$('#qAmt').value);
    if (!(amount > 0)) { $('#qMsg').textContent = '금액을 먼저 입력해 주세요.'; $('#qAmt').focus(); return; }
    const date = parseYmd($('#qDate').value) ? $('#qDate').value : todayK;
    xpenses.push({ id: Date.now(), amount, date, cat: qCat, memo: $('#qMemo').value.trim().slice(0, 100) });
    if (!saveX()) { xpenses.pop(); return; }
    $('#qMsg').textContent = `저장됨 · ${date} ${xcatOf(qCat).name} ${won(amount)}`;
    $('#qAmt').value = ''; $('#qMemo').value = ''; $('#qAmt').focus();
    toast(`${won(amount)} 기록했어요`, 'success', 1400);
    render();
  }
  $('#qSave').addEventListener('click', quickSave);
  const enterSave = e => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); quickSave(); } };
  $('#qAmt').addEventListener('keydown', enterSave);
  $('#qMemo').addEventListener('keydown', enterSave);

  $('#xpView').addEventListener('click', async e => {
    if (e.target.closest('#xAdd')) { openX(null); return; }
    const del = e.target.closest('[data-del]');
    if (del) {
      e.stopPropagation();
      const x = xpenses.find(v => String(v.id) === del.dataset.del);
      if (x && await App.confirm({ title: '지출을 삭제할까요?', message: `${x.date} · ${x.memo || xcatOf(x.cat).name} · ${won(x.amount)}`, ok: '삭제', danger: true })) {
        xpenses = xpenses.filter(v => v !== x); saveX(); render(); toast('삭제했어요', 'success', 1400);
      }
      return;
    }
    const it = e.target.closest('.x-item');
    if (it) openX(xpenses.find(x => String(x.id) === it.dataset.id));
  });
  $('#xpView').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('x-item')) e.target.click(); });

  /* ---------- 지출 모달 ---------- */
  $('#xCat').innerHTML = XCATS.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  function openX(x) {
    editingX = x || null;
    $('#xh').textContent = x ? '지출 수정' : '지출 추가';
    $('#xAmt').value = x ? x.amount : '';
    const base = sel.getFullYear() === cur.getFullYear() && sel.getMonth() === cur.getMonth() ? sel : cur;
    $('#xDate').value = x ? x.date : ymd(base);
    $('#xCat').value = x ? x.cat : 'food';
    $('#xMemo').value = x ? x.memo || '' : '';
    $('#xDel').hidden = !x;
    App.openModal($('#xModal'), '#xAmt');
  }
  $('#xForm').addEventListener('submit', e => {
    e.preventDefault();
    const amount = Math.round(+$('#xAmt').value);
    if (!(amount > 0)) { $('#xAmt').focus(); return; }
    const o = { amount, date: parseYmd($('#xDate').value) ? $('#xDate').value : todayK, cat: $('#xCat').value, memo: $('#xMemo').value.trim().slice(0, 100) };
    if (editingX) { Object.assign(editingX, o); delete editingX.sample; } else xpenses.push({ id: Date.now(), ...o });
    if (!saveX()) return;
    App.closeModal($('#xModal')); render(); toast(editingX ? '수정했어요' : '기록했어요', 'success', 1400);
  });
  $('#xDel').addEventListener('click', async () => {
    if (!editingX || !(await App.confirm({ title: '지출을 삭제할까요?', message: '삭제한 기록은 되돌릴 수 없어요.', ok: '삭제', danger: true }))) return;
    xpenses = xpenses.filter(x => x !== editingX); saveX(); App.closeModal($('#xModal')); render(); toast('삭제했어요', 'success', 1400);
  });

  /* ---------- 일정 모달 ---------- */
  $('#fCal').innerHTML = CALS.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  $('#fRepeat').innerHTML = Events.REPEATS.map(r => `<option value="${r.id}">${esc(r.name)}</option>`).join('');
  $('#fRepeat').addEventListener('change', () => { $('#fUntilWrap').hidden = !$('#fRepeat').value; });
  let editingOcc = null;
  function openEv(e, date) {
    editing = e || null;
    editingOcc = e && e.repeat ? Events.occStart(e, date || ymd(sel)) : null;
    $('#evH').textContent = e ? '일정 수정' : '일정 추가';
    $('#fTitle').value = e ? e.title : '';
    $('#fStart').value = e ? e.start : (date || ymd(sel));
    $('#fEnd').value = e ? e.end : (date || ymd(sel));
    $('#fTime').value = e ? e.time || '' : '';
    $('#fCal').value = e ? e.cal : 'my';
    $('#fMemo').value = e ? e.memo || '' : '';
    $('#fRepeat').value = e ? e.repeat || '' : '';
    $('#fUntil').value = e ? e.until || '' : '';
    $('#fUntilWrap').hidden = !$('#fRepeat').value;
    pendingImg = e ? e.img || '' : '';
    $('#fImgBox').hidden = !pendingImg;
    pendingImg ? ($('#fImgPrev').src = pendingImg) : $('#fImgPrev').removeAttribute('src');
    $('#fDel').hidden = !e;
    App.openModal($('#evModal'), '#fTitle');
  }
  $('#fStart').addEventListener('change', () => { if ($('#fEnd').value < $('#fStart').value) $('#fEnd').value = $('#fStart').value; });
  $('#evForm').addEventListener('submit', e => {
    e.preventDefault();
    const title = $('#fTitle').value.trim();
    if (!title) { $('#fTitle').focus(); return; }
    const s = parseYmd($('#fStart').value) ? $('#fStart').value : ymd(sel);
    let en = parseYmd($('#fEnd').value) ? $('#fEnd').value : s;
    if (en < s) en = s;
    const o = { title: title.slice(0, 200), start: s, end: en, time: $('#fTime').value, cal: $('#fCal').value, memo: $('#fMemo').value, img: pendingImg || '' };
    const rep = $('#fRepeat').value, until = $('#fUntil').value;
    const wasEdit = !!editing;
    const target = editing || { id: Date.now() };
    Object.assign(target, o);
    if (rep) { target.repeat = rep; if (parseYmd(until) && until >= s) target.until = until; else delete target.until; }
    else { delete target.repeat; delete target.until; delete target.skip; }
    if (!editing) events.push(target);
    if (!saveEvents()) return;
    if (!(wasEdit && target.repeat)) sel = parseYmd(s);
    if (view === 'month' && (sel.getMonth() !== cur.getMonth() || sel.getFullYear() !== cur.getFullYear())) cur = new Date(sel.getFullYear(), sel.getMonth(), 1);
    App.closeModal($('#evModal')); render(); App.refreshBell(); toast(wasEdit ? '일정을 수정했어요' : '일정을 추가했어요', 'success', 1600);
  });
  $('#fDel').addEventListener('click', async () => {
    if (!editing) return;
    if (editing.repeat && editingOcc) {
      const d = parseYmd(editingOcc);
      const pick = await App.choose({ title: '반복 일정을 삭제할까요?', message: `"${editing.title.slice(0, 40)}" · ${Events.repeatName(editing.repeat)}\n${d.getMonth() + 1}월 ${d.getDate()}일 회차만 지우거나, 이후 회차 또는 전체를 지울 수 있어요.`,
        options: [{ id: 'one', label: '이 날짜만' }, { id: 'after', label: '이후 모두' }, { id: 'all', label: '전체 삭제', danger: true }] });
      if (!pick) return;
      if (pick === 'one') editing.skip = [...new Set([...(editing.skip || []), editingOcc])];
      else if (pick === 'after' && editingOcc > editing.start) editing.until = ymd(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1));
      else events = events.filter(e => e !== editing);
      saveEvents(); App.closeModal($('#evModal')); render(); App.refreshBell();
      toast(pick === 'one' ? '이 날짜의 일정만 지웠어요' : pick === 'after' ? '이후 반복 일정을 지웠어요' : '반복 일정을 모두 지웠어요', 'success', 1600);
      return;
    }
    if (!(await App.confirm({ title: '일정을 삭제할까요?', message: `"${editing.title.slice(0, 40)}"\n삭제한 일정은 되돌릴 수 없어요.`, ok: '삭제', danger: true }))) return;
    events = events.filter(e => e !== editing); saveEvents(); App.closeModal($('#evModal')); render(); App.refreshBell(); toast('일정을 삭제했어요', 'success', 1400);
  });
  function compress(file) {
    return new Promise((res, rej) => {
      if (!file.type.startsWith('image/')) return rej(new Error('이미지 파일만 첨부할 수 있어요.'));
      const url = URL.createObjectURL(file), im = new Image();
      im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('이 사진은 읽을 수 없어요. (HEIC 등) JPG·PNG로 다시 골라 주세요.')); };
      im.onload = () => {
        URL.revokeObjectURL(url);
        const s = Math.min(1, 1024 / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', 0.82));
      };
      im.src = url;
    });
  }
  $('#fImg').addEventListener('change', async e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    try { pendingImg = await compress(f); $('#fImgPrev').src = pendingImg; $('#fImgBox').hidden = false; } catch (err) { toast(err.message, 'error', 4000); }
  });
  $('#fImgRm').addEventListener('click', () => { pendingImg = ''; $('#fImgBox').hidden = true; });
  // 모달 공통: 닫기 버튼 · 바깥 클릭
  $$('#evModal, #xModal').forEach(md => {
    md.addEventListener('click', e => { if (e.target.closest('[data-close]')) App.closeModal(md); });
    md.addEventListener('mousedown', e => { if (e.target === md) App.closeModal(md); });
  });

  /* ---------- 달력 조작 ---------- */
  function selectDay(k, openIfSame) {
    const d = parseYmd(k);
    if (!d) return;
    const same = ymd(sel) === k;
    sel = d;
    if (d.getMonth() !== cur.getMonth() || d.getFullYear() !== cur.getFullYear()) cur = new Date(d.getFullYear(), d.getMonth(), 1);
    if (same && openIfSame) { openEv(null, k); return; }
    render();
    const cell = $(`.cell[data-k="${k}"]`);
    if (cell) cell.focus({ preventScroll: true });
  }
  $('#weeks').addEventListener('click', e => {
    const ev = e.target.closest('.ev');
    if (ev && !narrow()) { const x = events.find(v => String(v.id) === ev.dataset.id); if (x) { openEv(x, ev.closest('.cell').dataset.k); return; } }
    const c = e.target.closest('.cell');
    if (c) selectDay(c.dataset.k, !narrow());
  });
  $('#weeks').addEventListener('dblclick', e => { const c = e.target.closest('.cell'); if (c && !e.target.closest('.ev')) openEv(null, c.dataset.k); });
  // 키보드: 방향키로 날짜 이동, Enter 로 일정 추가
  $('#weeks').addEventListener('keydown', e => {
    const c = e.target.closest('.cell');
    if (!c) return;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (step) { e.preventDefault(); const d = parseYmd(c.dataset.k); selectDay(ymd(new Date(d.getFullYear(), d.getMonth(), d.getDate() + step))); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEv(null, c.dataset.k); }
  });
  $('#yearView').addEventListener('click', e => { const b = e.target.closest('.mb'); if (!b) return; cur = new Date(cur.getFullYear(), +b.dataset.m, 1); setView('month'); });
  $('#dayEvents').addEventListener('click', e => { const b = e.target.closest('.ag-item'); if (b) openEv(events.find(v => String(v.id) === b.dataset.id), ymd(sel)); });
  $('#dayAdd').addEventListener('click', () => openEv(null, ymd(sel)));
  $('#addBtn').addEventListener('click', () => view === 'exp' ? openX(null) : openEv(null, ymd(sel)));
  $('#toExp').addEventListener('click', () => setView('exp'));

  const go = n => { cur = view === 'year' ? new Date(cur.getFullYear() + n, 0, 1) : new Date(cur.getFullYear(), cur.getMonth() + n, 1); render(); };
  $('#prev').addEventListener('click', () => go(-1));
  $('#next').addEventListener('click', () => go(1));
  $('#todayBtn').addEventListener('click', () => { cur = new Date(today.getFullYear(), today.getMonth(), 1); sel = new Date(today.getFullYear(), today.getMonth(), today.getDate()); render(); });
  $('#printBtn').addEventListener('click', () => window.print());
  $('#q').addEventListener('input', e => { query = e.target.value.trim(); render(); });
  function toggleSearch(on) {
    const wrap = $('#searchWrap');
    if (!wrap) return;
    wrap.hidden = !on;
    $('#searchBtn').setAttribute('aria-pressed', on);
    $('.cal-main').classList.toggle('searching', on);
    if (on) setTimeout(() => $('#q').focus(), 0);
    else if (query) { $('#q').value = ''; query = ''; render(); }
  }
  $('#searchBtn').addEventListener('click', () => toggleSearch($('#searchWrap').hidden));
  $('#q').addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); toggleSearch(false); $('#searchBtn').focus(); } });
  function setView(v) {
    view = v;
    const u = new URL(location.href);
    v === 'month' ? u.searchParams.delete('view') : u.searchParams.set('view', v);
    u.searchParams.delete('new');
    history.replaceState(null, '', u);
    render();
  }
  $$('.seg [data-view]').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
  $('#wkPrev').addEventListener('click', () => { wkOff--; renderSummary(); });
  $('#wkNext').addEventListener('click', () => { wkOff++; renderSummary(); });
  $('#calList').addEventListener('change', e => {
    const i = e.target.closest('input[data-id]');
    if (!i) return;
    hidden = i.checked ? hidden.filter(x => x !== i.dataset.id) : [...hidden, i.dataset.id];
    saveEvents(); render();
  });

  /* ---------- 패널: 할 일 ---------- */
  $('#mpForm').addEventListener('submit', e => {
    e.preventDefault();
    const text = $('#mpText').value.trim();
    if (!text) return;
    const k = ymd(sel), all = Tasks.read(k);
    all.push({ id: App.uid(), text: text.slice(0, 200), done: false });
    if (!Tasks.write(k, all)) return;
    $('#mpText').value = ''; render(); App.updateCounts();
    setTimeout(() => $('#mpText').focus(), 0);
  });
  $('#mpList').addEventListener('change', e => {
    if (e.target.type !== 'checkbox') return;
    const k = ymd(sel), all = Tasks.read(k), t = all.find(x => String(x.id) === e.target.closest('li').dataset.id);
    if (!t) return;
    t.done = e.target.checked;
    if (Tasks.write(k, all)) { render(); App.updateCounts(); }
  });
  $('#mpList').addEventListener('click', async e => {
    const b = e.target.closest('.rm');
    if (!b) return;
    const k = ymd(sel), all = Tasks.read(k), t = all.find(x => String(x.id) === b.closest('li').dataset.id);
    if (!t) return;
    if (t.img && !(await App.confirm({ title: '할 일을 삭제할까요?', message: '사진이 첨부된 할 일이에요.', ok: '삭제', danger: true }))) return;
    if (Tasks.write(k, all.filter(x => x !== t))) { render(); App.updateCounts(); toast('삭제했어요', 'success', 1200); }
  });

  /* ---------- 백업 ---------- */
  $('#bkSave').addEventListener('click', () => {
    const data = { app: 'calendar-spend', version: 1, savedAt: new Date().toISOString(), expenses: xpenses, events, hidden };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = `calendar-backup-${todayK}.json`; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('백업 파일을 저장했어요', 'success');
  });
  $('#bkLoad').addEventListener('click', () => $('#bkFile').click());
  const mergeNew = (list, items, clean) => {
    const ids = new Set(list.map(x => String(x.id))); let n = 0;
    (Array.isArray(items) ? items : []).map(clean).filter(Boolean).forEach(it => { if (!ids.has(String(it.id))) { list.push(it); ids.add(String(it.id)); n++; } });
    return n;
  };
  $('#bkFile').addEventListener('change', async e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    try {
      const raw = JSON.parse(await f.text());
      const d = raw && raw.data && (raw.data.events || raw.data.expenses) ? raw.data : raw;   // 설정의 전체 백업 파일도 받음
      if (!d || (!Array.isArray(d.expenses) && !Array.isArray(d.events))) throw new Error('format');
      const ne = mergeNew(xpenses, d.expenses, cleanX), nv = mergeNew(events, d.events, cleanEv);
      if (Array.isArray(d.hidden)) hidden = [...new Set([...hidden, ...d.hidden.filter(h => CALS.some(c => c.id === h))])];
      saveX(); saveEvents(); render();
      toast(`복원 완료: 지출 ${ne}건, 일정 ${nv}건 추가 (중복은 건너뜀)`, 'success', 3500);
    } catch (err) { toast('백업 파일을 읽을 수 없어요. 이 앱에서 만든 .json 파일인지 확인해 주세요.', 'error', 4000); }
  });
  $('#bkSample').addEventListener('click', async () => {
    if (!(await App.confirm({ title: '샘플 지출을 다시 넣을까요?', message: '기존 샘플을 지우고 최근 7개월 샘플을 새로 넣어요. 직접 입력한 지출은 그대로 남아요.', ok: '넣기' }))) return;
    xpenses = [...xpenses.filter(x => !isSample(x)), ...makeSample()]; saveX(); render(); toast('샘플을 넣었어요', 'success');
  });
  $('#bkClear').addEventListener('click', async () => {
    const n = xpenses.filter(isSample).length;
    if (!n) { toast('지울 샘플이 없어요'); return; }
    if (!(await App.confirm({ title: `샘플 지출 ${n}건을 지울까요?`, message: '직접 입력한 지출은 그대로 남아요.', ok: '지우기', danger: true }))) return;
    xpenses = xpenses.filter(x => !isSample(x)); saveX(); render(); toast('샘플 지출을 지웠어요', 'success');
  });

  /* ---------- 다른 탭과 동기화 ---------- */
  window.addEventListener('storage', e => {
    if (!e.key) return;
    if (['ncal-events', 'ncal-hidden', 'ncal-spend-expenses'].includes(e.key)) { loadData(); render(); }
    else if (e.key.startsWith('memo:') || e.key === 'notes:v1') render();
  });
  window.addEventListener('pageshow', e => { if (e.persisted) { loadData(); render(); } });
  matchMedia('(max-width: 1023px)').addEventListener('change', render);

  render();
  if (params.get('new')) {
    if (view === 'exp') openX(null); else openEv(null, ymd(sel));
    const u = new URL(location.href); u.searchParams.delete('new'); history.replaceState(null, '', u);
  }
})();
