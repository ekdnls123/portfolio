/* 설정: 테마(라이트/다크/시스템) · 기본 환경 · 단축키 안내 · 전체 백업/복원 */
(function () {
  'use strict';
  const { $, $$, esc, Store, Settings, Theme, Notes, Tasks, toast, MOD } = App;

  /* 테마 */
  const paintTheme = () => { const m = Theme.mode(); $$('.theme-opt').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m)); };
  $$('.theme-opt').forEach(b => b.addEventListener('click', () => {
    Theme.set(b.dataset.mode);
    toast({ light: '라이트 모드', dark: '다크 모드', system: '시스템 설정을 따라요' }[b.dataset.mode] + (b.dataset.mode === 'system' ? '' : '로 바꿨어요'), 'success', 1600);
  }));
  document.addEventListener('themechange', paintTheme);
  paintTheme();

  /* 기본 환경 */
  const s = Settings.get();
  $('#reduceMotion').checked = !!s.reduceMotion;
  $('#backupReminder').checked = !!s.backupReminder;
  $('#noteCategory').innerHTML = Notes.CATS.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  $('#noteCategory').value = s.noteCategory;
  const saved = msg => toast(msg || '설정을 저장했어요', 'success', 1400);
  $('#reduceMotion').addEventListener('change', e => { if (Settings.set({ reduceMotion: e.target.checked })) saved(e.target.checked ? '움직임을 줄였어요' : '애니메이션을 다시 켰어요'); });
  $('#backupReminder').addEventListener('change', e => { if (Settings.set({ backupReminder: e.target.checked })) saved(e.target.checked ? '백업 알림을 켰어요' : '백업 알림을 껐어요'); });
  $('#noteCategory').addEventListener('change', e => { if (Settings.set({ noteCategory: e.target.value })) saved(); });
  // 일정 알림
  const perm = () => ('Notification' in window ? Notification.permission : 'unsupported');
  $('#notify').checked = !!s.notify && perm() === 'granted';
  $('#notifyLead').value = String(s.notifyLead);
  const syncLead = () => { $('#notifyLead').disabled = !$('#notify').checked; };
  syncLead();
  $('#notify').addEventListener('change', async e => { const on = await App.setNotify(e.target.checked); e.target.checked = !!on; syncLead(); });
  $('#notifyLead').addEventListener('change', e => { if (Settings.set({ notifyLead: +e.target.value })) saved(`일정 ${+e.target.value ? e.target.value + '분 전' : '정각'}에 알려 드릴게요`); });
  // 날씨 지역
  const W = App.Weather;
  $('#weatherRegion').innerHTML = (s.weatherRegion === 'here' ? '<option value="here">현재 위치</option>' : '') + W.REGIONS.map(r => `<option value="${r.id}">${r.name}</option>`).join('');
  $('#weatherRegion').value = W.region().id;
  $('#weatherRegion').addEventListener('change', e => { W.setRegion(e.target.value).then(() => saved('날씨 지역을 바꿨어요')).catch(() => toast('지역은 저장했지만 날씨를 받지 못했어요', 'error')); });

  /* 단축키 */
  $('#keyTable').innerHTML = [
    ['명령 팔레트 (페이지 이동 · 메모/일정 검색 · 명령)', [MOD, 'K']], ['새 메모 작성', [MOD, 'M']], ['단축키 안내', [MOD, '/']],
    ['다크 모드 전환', [MOD, 'D']], ['창 · 팝업 닫기', ['Esc']], ['메모 바로 저장 (메모 화면)', [MOD, 'S']], ['메모 굵게 · 기울임', [MOD, 'B / I']], ['메모 미리보기 전환', [MOD, 'E']], ['캘린더 날짜 이동 (달력에 초점이 있을 때)', ['←', '→', '↑', '↓']]
  ].map(([l, k]) => `<tr><td>${esc(l)}</td><td>${k.map(x => `<kbd>${x}</kbd>`).join('')}</td></tr>`).join('');

  /* 데이터 현황 */
  function stats() {
    const notes = Notes.all().length;
    const tkeys = Tasks.keys(), tasks = tkeys.reduce((n, k) => n + Tasks.read(k.slice(5)).length, 0);
    const ev = Store.get('ncal-events', []), xs = Store.get('ncal-spend-expenses', null);
    $('#dataStats').innerHTML = [
      [notes + '개', '메모'], [tasks + '개', `할 일 (${tkeys.length}일치)`],
      [(Array.isArray(ev) ? ev.length : 0) + '개', '일정'], [(Array.isArray(xs) ? xs.length : 0) + '건', '지출']
    ].map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('');
    const bytes = Store.usage(), mb = bytes / 1024 / 1024;
    $('#usageText').textContent = `약 ${mb < 0.1 ? Math.ceil(bytes / 1024) + 'KB' : mb.toFixed(2) + 'MB'} 사용 중 (브라우저 한도는 보통 5MB 안팎). 사진이 많으면 빨리 차요.`;
  }
  stats();

  /* 전체 백업 */
  $('#exportAll').addEventListener('click', () => {
    const tasks = {};
    Tasks.keys().forEach(k => { const v = Tasks.read(k.slice(5)); if (v.length) tasks[k] = v; });
    const data = {
      notes: Notes.all(), tasks,
      events: Store.get('ncal-events', []), hidden: Store.get('ncal-hidden', []),
      expenses: Store.get('ncal-spend-expenses', []), settings: Settings.get(), theme: Theme.mode()
    };
    const json = JSON.stringify({ app: 'jaeho-workspace', version: 2, exportedAt: new Date().toISOString(), data }, null, 1);
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = `workspace-backup-${App.ymd(new Date())}.json`; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    // 할 일 화면의 백업 알림도 초기화
    const bk = Store.get('memo-backup-info', {}) || {}; bk.lastExport = Date.now(); delete bk.snooze; Store.set('memo-backup-info', bk);
    toast('백업 파일을 저장했어요', 'success');
  });

  /* 복원 (합치기) */
  $('#importAll').addEventListener('click', () => $('#importFile').click());
  $('#importFile').addEventListener('change', async e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    let raw;
    try { raw = JSON.parse(await f.text()); } catch (err) { toast('파일을 읽지 못했어요. .json 백업 파일인지 확인해 주세요.', 'error', 4000); return; }
    // 지원 형식: 전체 백업 / 예전 하루 메모(daily-memo) / 예전 캘린더(calendar-spend)
    let d = null;
    if (raw && raw.app === 'jaeho-workspace' && raw.data) d = raw.data;
    else if (raw && raw.app === 'daily-memo' && raw.data) d = { tasks: raw.data };
    else if (raw && (Array.isArray(raw.events) || Array.isArray(raw.expenses))) d = { events: raw.events, expenses: raw.expenses, hidden: raw.hidden };
    if (!d) { toast('이 사이트에서 만든 백업 파일이 아니에요.', 'error', 4000); return; }

    const plan = {};
    // 메모
    const curNotes = Notes.all(), nIds = new Set(curNotes.map(n => n.id));
    const newNotes = (Array.isArray(d.notes) ? d.notes : []).map(Notes.clean).filter(n => n && !nIds.has(n.id) && (nIds.add(n.id), true));
    if (newNotes.length) plan.notes = newNotes;
    // 할 일
    let taskAdd = 0; const taskPlan = [];
    if (d.tasks && typeof d.tasks === 'object') for (const [k, v] of Object.entries(d.tasks)) {
      if (!/^memo:\d{4}-\d{2}-\d{2}$/.test(k) || !Array.isArray(v)) continue;
      const cur = Tasks.read(k.slice(5)), ids = new Set(cur.map(t => String(t.id)));
      const inc = v.filter(t => t && typeof t.text === 'string' && !ids.has(String(t.id)) && (ids.add(String(t.id)), true)).map(t => ({ id: t.id ? String(t.id) : App.uid(), text: t.text.slice(0, 200), done: !!t.done, ...(typeof t.img === 'string' && t.img.startsWith('data:image/') ? { img: t.img } : {}) }));
      if (inc.length) { taskPlan.push([k, cur.concat(inc)]); taskAdd += inc.length; }
    }
    // 일정 · 지출
    const mergeArr = (key, items, ok) => {
      const cur = Store.get(key, []), list = Array.isArray(cur) ? cur : [], ids = new Set(list.map(x => String(x.id)));
      const inc = (Array.isArray(items) ? items : []).filter(x => ok(x) && x.id != null && !ids.has(String(x.id)) && (ids.add(String(x.id)), true));
      return inc.length ? list.concat(inc) : null;
    };
    const evNext = mergeArr('ncal-events', d.events, x => x && typeof x.title === 'string' && App.parseYmd(x.start));
    const xNext = mergeArr('ncal-spend-expenses', d.expenses, x => x && App.parseYmd(x.date) && +x.amount > 0);
    const evAdd = evNext ? evNext.length - (Store.get('ncal-events', []) || []).length : 0;
    const xAdd = xNext ? xNext.length - ((Store.get('ncal-spend-expenses', []) || []).length || 0) : 0;

    const total = newNotes.length + taskAdd + evAdd + xAdd;
    if (!total) { toast('새로 가져올 항목이 없어요 (이미 모두 들어 있어요)'); return; }
    const ok = await App.confirm({
      title: '백업을 불러올까요?',
      message: `메모 ${newNotes.length}개 · 할 일 ${taskAdd}개 · 일정 ${evAdd}개 · 지출 ${xAdd}건을 추가해요.\n지금 있는 데이터는 지워지지 않고 합쳐져요.`,
      ok: '불러오기'
    });
    if (!ok) return;
    const backup = {};
    const touch = k => { if (!(k in backup)) backup[k] = localStorage.getItem(k); };
    try {
      if (newNotes.length) { touch('notes:v1'); localStorage.setItem('notes:v1', JSON.stringify(curNotes.concat(newNotes))); }
      for (const [k, v] of taskPlan) { touch(k); localStorage.setItem(k, JSON.stringify(v)); }
      if (evNext) { touch('ncal-events'); localStorage.setItem('ncal-events', JSON.stringify(evNext)); }
      if (xNext) { touch('ncal-spend-expenses'); localStorage.setItem('ncal-spend-expenses', JSON.stringify(xNext)); }
      if (Array.isArray(d.hidden)) { touch('ncal-hidden'); const h = Store.get('ncal-hidden', []); localStorage.setItem('ncal-hidden', JSON.stringify([...new Set([...(Array.isArray(h) ? h : []), ...d.hidden.filter(x => typeof x === 'string')])])); }
    } catch (err) {
      for (const [k, v] of Object.entries(backup)) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (_) {} }
      toast('저장 공간이 부족해서 복원을 취소했어요. 기존 데이터는 그대로예요.', 'error', 5000);
      return;
    }
    stats(); App.updateCounts();
    toast(`복원 완료: 총 ${total}개 항목을 추가했어요`, 'success', 3000);
  });

  window.addEventListener('storage', stats);
  if (location.hash === '#backup') setTimeout(() => $('#backup').scrollIntoView({ block: 'start' }), 100);
})();
