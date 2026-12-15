/* =====================================================================
   메모(노트): 작성 · 수정(자동 저장) · 삭제 · 검색 · 카테고리 · 고정 · 정렬 · 캘린더 날짜 연결
   저장 키: notes:v1  [{ id, title, body, cat, pinned, date, created, updated }]
   주소: memo.html?id=… (열기) / ?new=1[&date=YYYY-MM-DD] (새 메모)
   ===================================================================== */
(function () {
  'use strict';
  const { $, $$, esc, icon, relTime, fmtStamp, Notes, Settings, toast } = App;

  let notes = Notes.all();
  let currentId = null;
  let filter = 'all';
  let query = '';
  let sortBy = App.Store.get('notes-sort', 'updated');
  let saveTimer = 0, dirty = false;
  const mobile = () => matchMedia('(max-width: 767px)').matches;

  /* ---------- 저장 ---------- */
  function setState(s) {
    const el = $('#saveState');
    el.classList.toggle('saving', s === 'saving');
    el.classList.toggle('error', s === 'error');
    el.querySelector('span').textContent = s === 'saving' ? '저장 중…' : s === 'error' ? '저장 실패' : '저장됨';
    el.title = s === 'saving' ? '저장 중' : s === 'error' ? '저장 실패' : '자동 저장됨';
  }
  function persist() {
    clearTimeout(saveTimer);
    if (!dirty) return true;
    const ok = Notes.saveAll(notes);
    dirty = !ok;
    setState(ok ? 'saved' : 'error');
    if (ok) App.updateCounts();
    return ok;
  }
  function scheduleSave() {
    dirty = true;
    setState('saving');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { persist(); renderList(); }, 500);
  }
  window.addEventListener('beforeunload', persist);
  document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });

  const cur = () => notes.find(n => n.id === currentId) || null;
  const isBlank = n => n && !n.title.trim() && !n.body.trim();

  /* ---------- 목록 ---------- */
  function visible() {
    const q = query.toLowerCase();
    let list = notes.filter(n => (filter === 'all' || (filter === 'pinned' ? n.pinned : n.cat === filter)) &&
      (!q || (n.title + '\n' + n.body).toLowerCase().includes(q)));
    const by = {
      updated: (a, b) => b.updated - a.updated,
      created: (a, b) => b.created - a.created,
      title: (a, b) => Notes.titleOf(a).localeCompare(Notes.titleOf(b), 'ko')
    }[sortBy] || ((a, b) => b.updated - a.updated);
    return list.sort((a, b) => (b.pinned - a.pinned) || by(a, b));
  }
  function mark(text) {
    if (!query) return esc(text);
    const low = text.toLowerCase(), q = query.toLowerCase();
    let out = '', i = 0, j;
    while ((j = low.indexOf(q, i)) !== -1) { out += esc(text.slice(i, j)) + '<mark>' + esc(text.slice(j, j + q.length)) + '</mark>'; i = j + q.length; }
    return out + esc(text.slice(i));
  }
  function renderFilters() {
    const count = id => id === 'all' ? notes.length : id === 'pinned' ? notes.filter(n => n.pinned).length : notes.filter(n => n.cat === id).length;
    const opts = [{ id: 'all', name: '전체' }, { id: 'pinned', name: '고정됨' }].concat(Notes.CATS);
    $('#filters').innerHTML = opts.map(o => `<button class="chip" type="button" data-f="${o.id}" aria-pressed="${filter === o.id}">${o.c ? `<i class="dot" style="--c:${o.c}"></i>` : ''}${esc(o.name)}<span style="opacity:.65">${count(o.id)}</span></button>`).join('');
  }
  function renderList() {
    const list = visible();
    $('#nCount').textContent = notes.length ? notes.length + '개' : '';
    $('#nInfo').textContent = query ? `검색 결과 ${list.length}개` : (filter !== 'all' ? `${list.length}개` : '');
    renderFilters();
    if (!list.length) {
      $('#items').innerHTML = notes.length
        ? `<div class="empty"><div class="empty-ico">${icon('search')}</div><b>찾는 메모가 없어요</b><p>${query ? `"${esc(query)}"이(가) 들어간 메모가 없어요.` : '이 카테고리에는 아직 메모가 없어요.'}</p></div>`
        : `<div class="empty"><div class="empty-ico">${icon('note')}</div><b>첫 메모를 남겨 보세요</b><p>회의 내용, 아이디어, 업무 기록을 정리해 두세요.</p><button class="btn btn-primary btn-sm" type="button" data-new>${icon('plus', 'ico-sm')}새 메모</button></div>`;
      return;
    }
    $('#items').innerHTML = list.map(n => {
      const c = Notes.cat(n.cat);
      const pv = Notes.preview(n);
      return `<button class="n-item" type="button" role="listitem" data-id="${esc(n.id)}" aria-current="${n.id === currentId}">
        <span class="t">${n.pinned ? icon('pin') : ''}<span>${mark(Notes.titleOf(n))}</span></span>
        <span class="p">${pv ? mark(pv) : '<span style="color:var(--text-3)">내용 없음</span>'}</span>
        <span class="m"><i class="dot" style="--c:${c.c}"></i>${esc(c.name)} · ${relTime(n.updated)}${n.date ? `<span class="date">${icon('calendar', 'ico-sm')}${+n.date.slice(5, 7)}/${+n.date.slice(8)}</span>` : ''}</span>
      </button>`;
    }).join('');
  }

  /* ---------- 편집 ---------- */
  function renderMeta(n) {
    const words = n.body.trim() ? n.body.trim().length : 0;
    $('#edMeta').innerHTML = `<span>만든 날 ${fmtStamp(n.created)}</span><span>수정 ${fmtStamp(n.updated)}</span><span>${words.toLocaleString()}자</span>` +
      (n.date ? `<a class="card-link" href="calendar.html?date=${n.date}">${icon('calendar', 'ico-sm')} ${+n.date.slice(5, 7)}월 ${+n.date.slice(8)}일 캘린더</a>` : '');
  }
  function openNote(id, { focus = false, push = true } = {}) {
    const prev = cur();
    if (prev && prev.id !== id && isBlank(prev)) removeNote(prev.id, true);   // 아무것도 안 쓴 새 메모는 정리
    persist();
    const n = notes.find(x => x.id === id);
    currentId = n ? n.id : null;
    $('#edEmpty').hidden = !!n;
    $('#edWrap').hidden = !n;
    $('#notes').classList.toggle('editing', !!n);
    if (n) {
      $('#edTitle').value = n.title;
      $('#edBody').value = n.body;
      $('#edCat').value = n.cat;
      $('#edDate').value = n.date || '';
      $('#pinBtn').setAttribute('aria-pressed', n.pinned);
      $('#pinBtn').title = n.pinned ? '고정 해제' : '상단에 고정';
      renderMeta(n);
      setMode(n.body.trim() ? viewPref : 'edit', false);
      setState('saved');
      const ed = $('#editor');
      ed.classList.remove('swap'); void ed.offsetWidth; ed.classList.add('swap');
      if (focus) { setMode('edit', false); setTimeout(() => (n.title ? $('#edBody') : $('#edTitle')).focus(), mobile() ? 260 : 0); }
    }
    const u = new URL(location.href);
    u.search = n ? '?id=' + encodeURIComponent(n.id) : '';
    if (push && mobile() && n) history.pushState({ note: n.id, pushed: true }, '', u);
    else history.replaceState(n ? { note: n.id } : null, '', u);
    renderList();
  }
  function closeEditor() {
    const n = cur();
    if (n && isBlank(n)) removeNote(n.id, true);
    persist();
    currentId = null;
    $('#notes').classList.remove('editing');
    $('#edEmpty').hidden = false;
    $('#edWrap').hidden = true;
    history.replaceState(null, '', location.pathname);
    renderList();
  }
  function createNote(date) {
    const now = Date.now();
    const s = Settings.get();
    const cat = Notes.CATS.some(c => c.id === filter) ? filter : s.noteCategory;
    const n = Notes.clean({ id: App.uid(), title: '', body: '', cat, pinned: false, date: date || '', created: now, updated: now });
    notes.unshift(n);
    if (!Notes.saveAll(notes)) { notes.shift(); return; }
    query = ''; $('#q').value = '';
    if (filter !== 'all' && filter !== cat) filter = 'all';
    openNote(n.id, { focus: true });
  }
  function removeNote(id, silent) {
    notes = notes.filter(n => n.id !== id);
    Notes.saveAll(notes);
    App.updateCounts();
    if (!silent) toast('메모를 삭제했어요', 'success');
  }
  function touch(patch) {
    const n = cur();
    if (!n) return;
    Object.assign(n, patch, { updated: Date.now() });
    renderMeta(n);
    scheduleSave();
  }

  /* ---------- 서식 · 미리보기 ---------- */
  const ta = $('#edBody');
  let mode = 'edit', viewPref = App.Store.get('notes-view', 'edit');
  function setMode(m, remember = true) {
    mode = m;
    $$('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
    $$('#fmtBar [data-fmt]').forEach(b => { b.disabled = m === 'view'; });
    ta.hidden = m === 'view';
    $('#edPreview').hidden = m !== 'view';
    if (m === 'view') { const n = cur(); $('#edPreview').innerHTML = n && n.body.trim() ? App.md(n.body) : '<p class="muted">내용이 없어요. 편집을 눌러 작성해 보세요.</p>'; }
    if (remember) { viewPref = m; App.Store.set('notes-view', m); }
  }
  // 선택 영역 바꾸기 (가능하면 execCommand 로 실행 취소(Ctrl+Z) 기록 유지)
  function replace(start, end, text, selA, selB) {
    ta.focus();
    ta.setSelectionRange(start, end);
    let ok = false;
    try { ok = document.execCommand('insertText', false, text); } catch (e) {}
    if (!ok || ta.value.slice(start, start + text.length) !== text) ta.setRangeText(text, start, end, 'end');
    ta.setSelectionRange(selA ?? start + text.length, selB ?? selA ?? start + text.length);
    touch({ body: ta.value });
  }
  function wrap(before, after, ph) {
    const a = ta.selectionStart, b = ta.selectionEnd, sel = ta.value.slice(a, b);
    if (sel && sel.startsWith(before) && sel.endsWith(after) && sel.length >= before.length + after.length) {
      const inner = sel.slice(before.length, sel.length - after.length); replace(a, b, inner, a, a + inner.length); return;
    }
    const t = sel || ph;
    replace(a, b, before + t + after, a + before.length, a + before.length + t.length);
  }
  const PREFIX = { h: '## ', ul: '- ', task: '- [ ] ', quote: '> ' };
  const STRIP = /^(\s*)(#{1,3} |[-*] \[[ xX]\] |[-*•] |\d+[.)] |> )/;
  function linePrefix(kind) {
    const v = ta.value;
    const a = v.lastIndexOf('\n', ta.selectionStart - 1) + 1;
    let b = v.indexOf('\n', ta.selectionEnd - (ta.selectionEnd > ta.selectionStart && v[ta.selectionEnd - 1] === '\n' ? 1 : 0));
    if (b < 0) b = v.length;
    const lines = v.slice(a, b).split('\n');
    const has = l => kind === 'ol' ? /^\s*\d+[.)] /.test(l) : kind === 'h' ? /^#{1,3} /.test(l) : l.startsWith(PREFIX[kind]);
    const filled = lines.filter(l => l.trim()), allHave = filled.length > 0 && filled.every(has);
    let n = 0;
    const out = lines.map(l => {
      if (!l.trim() && lines.length > 1) return l;
      const bare = l.replace(STRIP, '$1');
      if (allHave) return bare;
      return (kind === 'ol' ? `${++n}. ` : PREFIX[kind]) + bare;
    }).join('\n');
    replace(a, b, out, a + out.length);
  }
  function fmt(k) {
    if (mode === 'view' || !cur()) return;
    if (k === 'bold') wrap('**', '**', '굵은 글씨');
    else if (k === 'italic') wrap('*', '*', '기울인 글씨');
    else if (k === 'strike') wrap('~~', '~~', '취소선');
    else if (k === 'mark') wrap('==', '==', '강조');
    else if (k === 'code') {
      const sel = ta.value.slice(ta.selectionStart, ta.selectionEnd);
      if (sel.includes('\n')) wrap('```\n', '\n```', ''); else wrap('`', '`', '코드');
    }
    else if (k === 'link') {
      const a = ta.selectionStart, b = ta.selectionEnd, t = ta.value.slice(a, b) || '링크 글자', ins = `[${t}](https://)`;
      replace(a, b, ins, a + t.length + 3, a + ins.length - 1);
    }
    else if (k === 'hr') { const a = ta.selectionStart, pre = a && ta.value[a - 1] !== '\n' ? '\n' : ''; replace(a, ta.selectionEnd, `${pre}\n---\n`); }
    else linePrefix(k);
  }
  $('#fmtBar').addEventListener('mousedown', e => { if (e.target.closest('[data-fmt]')) e.preventDefault(); });   // 선택 영역 유지
  $('#fmtBar').addEventListener('click', e => {
    const b = e.target.closest('[data-fmt]'); if (b) { fmt(b.dataset.fmt); return; }
    const m = e.target.closest('[data-mode]'); if (m) { setMode(m.dataset.mode); if (m.dataset.mode === 'edit') ta.focus(); }
  });
  ta.addEventListener('keydown', e => {
    if (e.isComposing || e.keyCode === 229) return;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && !e.shiftKey && e.key.toLowerCase() === 'b') { e.preventDefault(); fmt('bold'); return; }
    if (mod && !e.shiftKey && e.key.toLowerCase() === 'i') { e.preventDefault(); fmt('italic'); return; }
    // Enter: 목록 이어 쓰기 / 빈 항목이면 목록 끝내기
    if (e.key === 'Enter' && !e.shiftKey && !mod && ta.selectionStart === ta.selectionEnd) {
      const v = ta.value, pos = ta.selectionStart, ls = v.lastIndexOf('\n', pos - 1) + 1, line = v.slice(ls, pos);
      const m = /^(\s*)([-*] \[[ xX]\] |[-*•] |(\d+)([.)]) |> )(.*)$/.exec(line);
      if (!m) return;
      e.preventDefault();
      if (!m[5].trim() && pos === (v.indexOf('\n', pos) < 0 ? v.length : v.indexOf('\n', pos))) { replace(ls, pos, ''); return; }
      const next = m[3] ? `${+m[3] + 1}${m[4]} ` : /\[[ xX]\]/.test(m[2]) ? '- [ ] ' : m[2];
      replace(pos, pos, '\n' + m[1] + next);
    }
  });
  // 미리보기에서 체크리스트 바로 체크
  $('#edPreview').addEventListener('change', e => {
    const box = e.target.closest('input[data-line]'), n = cur();
    if (!box || !n) return;
    const lines = n.body.split('\n'), i = +box.dataset.line;
    if (lines[i] == null) return;
    lines[i] = lines[i].replace(/\[( |x|X)\]/, box.checked ? '[x]' : '[ ]');
    ta.value = lines.join('\n');
    touch({ body: ta.value });
    box.closest('li').classList.toggle('done', box.checked);
  });
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'e' && cur()) { e.preventDefault(); setMode(mode === 'view' ? 'edit' : 'view'); if (mode === 'edit') ta.focus(); }
  });

  /* ---------- 이벤트 ---------- */
  $('#edTitle').addEventListener('input', e => touch({ title: e.target.value.slice(0, 200) }));
  $('#edBody').addEventListener('input', e => touch({ body: e.target.value }));
  $('#edTitle').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('#edBody').focus(); } });
  $('#edCat').addEventListener('change', e => { touch({ cat: e.target.value }); persist(); renderList(); });
  $('#edDate').addEventListener('change', e => { touch({ date: App.parseYmd(e.target.value) ? e.target.value : '' }); persist(); renderList(); toast(e.target.value ? '캘린더에 연결했어요' : '캘린더 연결을 해제했어요', 'success', 1600); });
  $('#pinBtn').addEventListener('click', () => {
    const n = cur(); if (!n) return;
    n.pinned = !n.pinned;   // 고정은 수정 시각을 바꾸지 않음
    dirty = true; persist();
    $('#pinBtn').setAttribute('aria-pressed', n.pinned);
    $('#pinBtn').title = n.pinned ? '고정 해제' : '상단에 고정';
    renderList();
    toast(n.pinned ? '상단에 고정했어요' : '고정을 해제했어요', 'success', 1400);
  });
  $('#delBtn').addEventListener('click', async () => {
    const n = cur(); if (!n) return;
    if (!isBlank(n)) {
      const ok = await App.confirm({ title: '메모를 삭제할까요?', message: `"${Notes.titleOf(n)}"\n삭제한 메모는 되돌릴 수 없어요.`, ok: '삭제', danger: true });
      if (!ok) return;
    }
    removeNote(n.id, isBlank(n));
    currentId = null;
    closeEditor();
  });
  $('#backBtn').addEventListener('click', () => { if (history.state && history.state.pushed && mobile()) history.back(); else closeEditor(); });
  window.addEventListener('popstate', () => {
    const id = new URLSearchParams(location.search).get('id');
    if (id && notes.some(n => n.id === id)) openNote(id, { push: false }); else if (currentId) closeEditor();
  });

  $('#items').addEventListener('click', e => { const b = e.target.closest('.n-item'); if (b) openNote(b.dataset.id); });
  $('#filters').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; filter = b.dataset.f; renderList(); });
  $('#q').addEventListener('input', e => { query = e.target.value.trim(); renderList(); });
  $('#q').addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); e.target.value = ''; query = ''; renderList(); }
    if (e.key === 'Enter' && !e.isComposing) { const f = $('.n-item'); if (f) openNote(f.dataset.id, { focus: true }); }
  });
  $('#sort').value = sortBy;
  $('#sort').addEventListener('change', e => { sortBy = e.target.value; App.Store.set('notes-sort', sortBy); renderList(); });
  $('#newBtn').addEventListener('click', () => createNote());
  document.addEventListener('click', e => { if (e.target.closest('[data-new]')) createNote(); });

  // Ctrl/⌘+S: 바로 저장 (브라우저 '페이지 저장' 대신)
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); if (cur()) { dirty = true; if (persist()) toast('저장했어요', 'success', 1200); } }
  });
  App.handlers.newNote = () => createNote();
  App.handlers.escape = () => { if (mobile() && currentId) closeEditor(); };

  // 다른 탭에서 바꾼 내용 반영 (지금 편집 중인 메모는 덮어쓰지 않음)
  window.addEventListener('storage', e => {
    if (e.key !== 'notes:v1') return;
    const mine = cur();
    const fresh = Notes.all();
    if (mine && dirty) { const i = fresh.findIndex(n => n.id === mine.id); if (i >= 0) fresh[i] = mine; else fresh.unshift(mine); }
    notes = fresh;
    if (currentId && !notes.some(n => n.id === currentId)) { currentId = null; closeEditor(); return; }
    if (mine && !dirty) { const n = cur(); if (n && document.activeElement !== $('#edTitle') && document.activeElement !== $('#edBody')) { $('#edTitle').value = n.title; $('#edBody').value = n.body; renderMeta(n); } }
    renderList();
  });

  /* ---------- 시작 ---------- */
  $('#edCat').innerHTML = Notes.CATS.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  $('#edEmptyHint').textContent = `목록에서 메모를 고르거나 ${App.MOD}+M 으로 바로 새 메모를 쓸 수 있어요.`;
  const p = new URLSearchParams(location.search);
  renderList();
  if (p.get('new')) createNote(App.parseYmd(p.get('date')) ? p.get('date') : '');
  else if (p.get('id') && notes.some(n => n.id === p.get('id'))) openNote(p.get('id'), { push: false });
  else if (!mobile() && notes.length) openNote(visible()[0].id, { push: false });
})();
