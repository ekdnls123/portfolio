/* =====================================================================
   할 일 (예전 memo.html '하루 메모'를 옮겨 온 화면 — 기능 · 데이터 그대로)
   저장 키: memo:YYYY-MM-DD  [{ id, text, done, img? }]
   주소: tasks.html?date=YYYY-MM-DD / ?view=week[&undone=1] / ?focus=1
   ===================================================================== */
(function () {
  'use strict';
  const { $, esc, ymd, parseYmd, DOW, Store, Settings, toast } = App;

  const now = new Date();
  const todayYmd = ymd(now);
  const params = new URLSearchParams(location.search);
  const day = parseYmd(params.get('date')) || new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dYmd = ymd(day);
  const isToday = dYmd === todayYmd;
  const KEY = 'memo:' + dYmd;
  const KEY_RE = /^memo:\d{4}-\d{2}-\d{2}$/;
  const isWeek = params.get('view') === 'week';
  const shift = n => ymd(new Date(day.getFullYear(), day.getMonth(), day.getDate() + n));
  const mon = new Date(day.getFullYear(), day.getMonth(), day.getDate() - (day.getDay() + 6) % 7);
  const weekDays = Array.from({ length: 7 }, (_, i) => new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i));
  const thisWeek = weekDays.some(d => ymd(d) === todayYmd);

  /* ---------- 데이터 정리 ---------- */
  const isImg = s => typeof s === 'string' && /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(s);
  function clean(t) {
    if (!t || typeof t !== 'object' || typeof t.text !== 'string') return null;
    const o = { id: t.id ? String(t.id) : App.uid(), text: t.text.slice(0, 200), done: !!t.done };
    if (isImg(t.img)) o.img = t.img;
    return o;
  }
  const readKey = k => { const v = Store.get(k, []); return Array.isArray(v) ? v.map(clean).filter(Boolean) : []; };
  const memoKeys = () => Store.keys().filter(k => KEY_RE.test(k)).sort();
  let todos = readKey(KEY);
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(todos)); }
    catch (e) { toast('저장 공간이 가득 찼어요 (약 5MB). 사진이 있는 할 일을 지우거나 내보내기 후 정리해 주세요.', 'error', 5000); return false; }
    updateUsage(); scheduleSearch(); App.updateCounts();
    return true;
  }

  /* ---------- 머리말 · 이동 ---------- */
  const label = d => `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${DOW[d.getDay()]}요일`;
  $('#calLink').href = 'calendar.html?date=' + dYmd;
  $('#tabDay').addEventListener('click', () => { location.href = 'tasks.html?date=' + dYmd; });
  $('#tabWeek').addEventListener('click', () => { location.href = 'tasks.html?view=week&date=' + dYmd; });
  if (isWeek) {
    document.body.classList.add('week');
    $('#tabWeek').setAttribute('aria-pressed', 'true');
    const sun = weekDays[6];
    $('#dateLabel').textContent = `${mon.getMonth() + 1}월 ${mon.getDate()}일 – ${sun.getMonth() + 1}월 ${sun.getDate()}일`;
    $('#pageTitle').textContent = thisWeek ? '이번 주 할 일' : '주간 할 일';
    $('#todayTag').innerHTML = thisWeek ? '<span class="badge">이번 주</span>' : '';
    $('#todayLink').textContent = '이번 주';
    $('#todayLink').href = 'tasks.html?view=week';
    $('#undoneOnly').checked = params.get('undone') === '1';
    document.title = `주간 할 일 ${mon.getMonth() + 1}/${mon.getDate()} · 박재호`;
  } else {
    $('#tabDay').setAttribute('aria-pressed', 'true');
    $('#dateLabel').textContent = label(day);
    $('#pageTitle').textContent = isToday ? '오늘 할 일' : `${day.getMonth() + 1}월 ${day.getDate()}일 할 일`;
    $('#todayTag').innerHTML = isToday ? '<span class="badge">오늘</span>' : '';
    document.title = `${day.getMonth() + 1}/${day.getDate()} 할 일 · 박재호`;
  }
  function navLinks() {
    const u = isWeek && $('#undoneOnly').checked ? '&undone=1' : '';
    $('#prevDay').href = isWeek ? `tasks.html?view=week&date=${shift(-7)}${u}` : `tasks.html?date=${shift(-1)}`;
    $('#nextDay').href = isWeek ? `tasks.html?view=week&date=${shift(7)}${u}` : `tasks.html?date=${shift(1)}`;
    $('#prevDay').setAttribute('aria-label', isWeek ? '지난주' : '전날');
    $('#nextDay').setAttribute('aria-label', isWeek ? '다음 주' : '다음 날');
  }
  navLinks();

  /* ---------- 하루 보기 ---------- */
  const list = $('#list');
  function setProgress(total, done, text) {
    const pct = total ? Math.round(done / total * 100) : 0;
    $('#progText').textContent = text;
    $('#progPct').textContent = pct + '%';
    $('#progBar').style.width = pct + '%';
  }
  function render() {
    const ordered = todos.filter(t => !t.done).concat(todos.filter(t => t.done));
    list.innerHTML = ordered.map(t => `
      <li class="t-item${t.done ? ' done' : ''}" data-id="${esc(t.id)}">
        <label class="check"><input type="checkbox" ${t.done ? 'checked' : ''} aria-label="완료: ${esc(t.text)}"><span></span></label>
        <span class="txt">${esc(t.text)}</span>
        ${t.img ? `<button type="button" class="thumb" aria-label="사진 크게 보기"><img src="${t.img}" alt="" loading="lazy"></button>` : ''}
        <button type="button" class="btn btn-ghost btn-icon btn-sm del" aria-label="삭제: ${esc(t.text)}">${App.icon('x')}</button>
      </li>`).join('');
    $('#empty').hidden = !!todos.length;
    const total = todos.length, done = todos.filter(t => t.done).length;
    setProgress(total, done, total ? `할 일 ${total}개 중 ${done}개 완료` : (isToday ? '오늘의 할 일을 적어 보세요' : '이날의 할 일'));
    const n = todos.filter(t => !t.done).length;
    const b = $('#carryBtn');
    b.hidden = isWeek || !n;
    b.innerHTML = `${App.icon('arrowRight', 'ico-sm')}못 한 일 ${isToday ? '내일' : '다음 날'}로 옮기기 (${n}개)`;
  }

  /* ---------- 이번 주 보기 ---------- */
  function renderWeek() {
    const undoneOnly = $('#undoneOnly').checked;
    let total = 0, done = 0;
    $('#week').innerHTML = weekDays.map(d => {
      const k = ymd(d), items = readKey('memo:' + k), dn = items.filter(t => t.done).length;
      total += items.length; done += dn;
      const shown = items.filter(t => !t.done).concat(undoneOnly ? [] : items.filter(t => t.done));
      return `<a class="wday${k === todayYmd ? ' today' : ''}" href="tasks.html?date=${k}" aria-label="${d.getMonth() + 1}월 ${d.getDate()}일 할 일 열기">
        <div class="wd-h"><span>${d.getMonth() + 1}월 ${d.getDate()}일<small>${DOW[d.getDay()]}요일${k === todayYmd ? ' · 오늘' : ''}</small></span><span class="wd-c">${items.length ? `${dn}/${items.length}` : ''}</span></div>
        <ul class="wl">${shown.length ? shown.map(t => `<li class="${t.done ? 'done' : ''}">${t.done ? '✓' : '·'} ${t.img ? '📷 ' : ''}${esc(t.text)}</li>`).join('') : `<li class="none">${items.length ? '모두 완료했어요' : '할 일 없음'}</li>`}</ul>
      </a>`;
    }).join('');
    setProgress(total, done, total ? `${thisWeek ? '이번 주' : '이 주'} ${total}개 중 ${done}개 완료` : `${thisWeek ? '이번 주' : '이 주'} 할 일이 없어요`);
  }
  $('#undoneOnly').addEventListener('change', () => {
    $('#undoneOnly').checked ? params.set('undone', '1') : params.delete('undone');
    history.replaceState(null, '', 'tasks.html?' + params.toString());
    navLinks(); renderWeek();
  });

  /* ---------- 사진: 긴 변 1024px, JPEG 75% ---------- */
  let pendingImg = null;
  function shrink(file) {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) return reject(new Error('이미지 파일만 첨부할 수 있어요.'));
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        const s = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * s)); c.height = Math.max(1, Math.round(img.naturalHeight * s));
        const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.75));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('이 사진은 읽을 수 없어요. (HEIC 등) JPG·PNG로 다시 골라 주세요.')); };
      img.src = url;
    });
  }
  function setPending(data) {
    pendingImg = data;
    $('#pv').hidden = !data;
    $('#picBtn').classList.toggle('on', !!data);
    if (data) { $('#pvImg').src = data; $('#pvInfo').textContent = `사진이 함께 추가돼요 (약 ${Math.ceil(data.length / 1024)}KB)`; }
    else $('#pvImg').removeAttribute('src');
  }
  $('#picBtn').addEventListener('click', () => $('#picIn').click());
  $('#picIn').addEventListener('change', async e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    $('#addBtn').disabled = true;
    try { setPending(await shrink(f)); $('#newText').focus(); } catch (err) { toast(err.message, 'error', 4000); }
    finally { $('#addBtn').disabled = false; }
  });
  $('#pvRm').addEventListener('click', () => setPending(null));

  /* ---------- 추가 · 체크 · 삭제 ---------- */
  $('#addForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = $('#newText');
    let text = input.value.trim();
    if (!text && !pendingImg) { input.focus(); return; }
    if (!text) text = '(사진)';
    const item = { id: App.uid(), text, done: false };
    if (pendingImg) item.img = pendingImg;
    todos.push(item);
    if (!save()) { todos.pop(); return; }
    render(); input.value = ''; setPending(null); input.focus();
  });
  list.addEventListener('change', e => {
    if (e.target.type !== 'checkbox') return;
    const t = todos.find(x => x.id === e.target.closest('.t-item').dataset.id);
    if (!t) return;
    t.done = e.target.checked;
    if (!save()) t.done = !t.done;
    render();
  });
  list.addEventListener('click', async e => {
    const th = e.target.closest('.thumb');
    if (th) { const t = todos.find(x => x.id === th.closest('.t-item').dataset.id); if (t && t.img) { $('#lbImg').src = t.img; $('#lb').hidden = false; } return; }
    const btn = e.target.closest('.del');
    if (!btn) return;
    const id = btn.closest('.t-item').dataset.id, t = todos.find(x => x.id === id);
    if (t && t.img && !(await App.confirm({ title: '할 일을 삭제할까요?', message: '사진이 첨부된 할 일이에요. 삭제하면 사진도 함께 지워져요.', ok: '삭제', danger: true }))) return;
    todos = todos.filter(x => x.id !== id);
    save(); render(); toast('삭제했어요', 'success', 1400);
  });
  const closeLb = () => { $('#lb').hidden = true; $('#lbImg').removeAttribute('src'); };
  $('#lb').addEventListener('click', closeLb);
  App.handlers.escape = () => { if (!$('#lb').hidden) closeLb(); };

  /* ---------- 못 한 일 다음 날로 ---------- */
  const nextYmd = shift(1);
  const nextLabel = `${+nextYmd.slice(5, 7)}월 ${+nextYmd.slice(8, 10)}일`;
  $('#carryBtn').addEventListener('click', async () => {
    const moving = todos.filter(t => !t.done);
    if (!moving.length) return;
    if (!(await App.confirm({ title: `${nextLabel}로 옮길까요?`, message: `안 한 일 ${moving.length}개를 ${nextLabel}로 옮겨요. 완료한 일은 이 날에 남아요.`, ok: '옮기기' }))) return;
    const tKey = 'memo:' + nextYmd, target = readKey(tKey), ids = new Set(target.map(t => t.id));
    const merged = target.concat(moving.filter(t => !ids.has(t.id)));
    const remain = todos.filter(t => t.done);
    const beforeT = localStorage.getItem(tKey);
    try { localStorage.setItem(tKey, JSON.stringify(merged)); localStorage.setItem(KEY, JSON.stringify(remain)); }
    catch (e) {
      try { beforeT === null ? localStorage.removeItem(tKey) : localStorage.setItem(tKey, beforeT); } catch (_) {}
      toast('저장 공간이 부족해서 옮기지 못했어요.', 'error'); return;
    }
    todos = remain; render(); updateUsage(); scheduleSearch(); App.updateCounts();
    toast(`${moving.length}개를 ${nextLabel}로 옮겼어요`, 'success');
  });

  /* ---------- 검색 (모든 날짜) ---------- */
  let searchTimer = 0;
  function scheduleSearch() { clearTimeout(searchTimer); searchTimer = setTimeout(runSearch, 150); }
  function highlight(text, q) {
    const low = text.toLowerCase(); let out = '', i = 0, j;
    while ((j = low.indexOf(q, i)) !== -1) { out += esc(text.slice(i, j)) + '<mark>' + esc(text.slice(j, j + q.length)) + '</mark>'; i = j + q.length; }
    return out + esc(text.slice(i));
  }
  function runSearch() {
    const raw = $('#q').value.trim(), q = raw.toLowerCase(), box = $('#sres');
    if (!q) { box.hidden = true; box.innerHTML = ''; return; }
    const res = [];
    for (const k of memoKeys().reverse()) for (const t of readKey(k)) if (t.text.toLowerCase().includes(q)) res.push([k.slice(5), t]);
    box.innerHTML = `<p class="sr-n">${res.length ? `검색 결과 ${res.length}개${res.length > 100 ? ' (최근 100개)' : ''}` : `"${esc(raw)}"이(가) 들어간 할 일이 없어요`}</p>` +
      res.slice(0, 100).map(([d, t]) => {
        const [y, m, dd] = d.split('-').map(Number);
        return `<a class="sr${t.done ? ' done' : ''}" href="tasks.html?date=${d}"><span class="sr-d">${y !== now.getFullYear() ? y + '. ' : ''}${m}월 ${dd}일 (${DOW[new Date(y, m - 1, dd).getDay()]})</span><span class="sr-t">${t.done ? '✓ ' : ''}${t.img ? '📷 ' : ''}${highlight(t.text, q)}</span></a>`;
      }).join('');
    box.hidden = false;
  }
  $('#q').addEventListener('input', scheduleSearch);
  $('#q').addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); $('#q').value = ''; runSearch(); } });

  /* ---------- 내보내기 · 가져오기 (예전 하루 메모 백업 파일과 호환) ---------- */
  function updateUsage() {
    let chars = 0;
    for (const k of memoKeys()) chars += k.length + (localStorage.getItem(k) || '').length;
    const mb = chars * 2 / 1024 / 1024, el = $('#usage');
    el.textContent = `${memoKeys().length}일치 · 약 ${mb < 0.1 ? Math.ceil(chars * 2 / 1024) + 'KB' : mb.toFixed(2) + 'MB'} 사용 · 이 기기의 브라우저에만 저장돼요`;
    el.classList.toggle('warn', mb > 4);
  }
  $('#exportBtn').addEventListener('click', () => {
    const data = {}; let n = 0;
    for (const k of memoKeys()) { const v = readKey(k); if (v.length) { data[k] = v; n += v.length; } }
    if (!n) { toast('내보낼 할 일이 없어요'); return; }
    const url = URL.createObjectURL(new Blob([JSON.stringify({ app: 'daily-memo', version: 1, exportedAt: new Date().toISOString(), data })], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = `tasks-backup-${todayYmd}.json`; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    markExported();
    toast(`할 일 ${n}개를 파일로 저장했어요`, 'success');
  });
  $('#importBtn').addEventListener('click', () => $('#importIn').click());
  $('#importIn').addEventListener('change', async e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    let obj;
    try { obj = JSON.parse(await f.text()); } catch (err) { toast('파일을 읽지 못했어요. 내보내기로 만든 .json 파일인지 확인해 주세요.', 'error', 4000); return; }
    const src = obj && obj.app === 'daily-memo' && obj.data && typeof obj.data === 'object' ? obj.data
      : obj && obj.data && obj.data.tasks && typeof obj.data.tasks === 'object' ? obj.data.tasks : null;
    if (!src) { toast('할 일 백업 파일이 아니에요. 전체 백업은 설정에서 불러올 수 있어요.', 'error', 4000); return; }
    const plan = []; let add = 0;
    for (const [k, v] of Object.entries(src)) {
      if (!KEY_RE.test(k) || !Array.isArray(v)) continue;
      const cur = readKey(k), ids = new Set(cur.map(t => t.id)), inc = [];
      for (const t of v.map(clean)) if (t && !ids.has(t.id)) { ids.add(t.id); inc.push(t); }
      if (inc.length) { plan.push([k, cur.concat(inc)]); add += inc.length; }
    }
    if (!add) { toast('새로 가져올 할 일이 없어요 (이미 모두 들어 있어요)'); return; }
    if (!(await App.confirm({ title: '할 일을 가져올까요?', message: `${plan.length}일치, 할 일 ${add}개를 가져와요.\n기존 할 일은 지워지지 않고 합쳐져요.`, ok: '가져오기' }))) return;
    const before = plan.map(([k]) => [k, localStorage.getItem(k)]);
    try { for (const [k, v] of plan) localStorage.setItem(k, JSON.stringify(v)); }
    catch (err) {
      for (const [k, v] of before) { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); }
      toast('저장 공간이 부족해서 가져오기를 취소했어요. 기존 데이터는 그대로예요.', 'error', 4000); return;
    }
    todos = readKey(KEY); refresh(); updateUsage(); App.updateCounts();
    toast(`할 일 ${add}개를 가져왔어요`, 'success');
  });

  /* ---------- 백업 알림 (마지막 내보내기 후 7일, 설정에서 끌 수 있음) ---------- */
  const BK_KEY = 'memo-backup-info';
  const bkGet = () => { const v = Store.get(BK_KEY, {}); return v && typeof v === 'object' ? v : {}; };
  const bkSet = v => { try { localStorage.setItem(BK_KEY, JSON.stringify(v)); } catch (e) {} };
  function checkBackup() {
    const info = bkGet();
    if (!info.since) { info.since = Date.now(); bkSet(info); }
    const base = info.lastExport || info.since, days = Math.floor((Date.now() - base) / 864e5);
    const show = Settings.get().backupReminder && days >= 7 && info.snooze !== todayYmd && memoKeys().some(k => readKey(k).some(t => !App.isSeedTask(t)));
    $('#backupNotice').hidden = !show;
    if (show) {
      const d = new Date(base);
      $('#backupInfo').textContent = info.lastExport ? `마지막 내보내기: ${d.getMonth() + 1}월 ${d.getDate()}일 (${days}일 전) · 다른 기기에 보관해 두세요` : `아직 한 번도 내보내지 않았어요 (${days}일째)`;
    }
  }
  function markExported() { const info = bkGet(); info.lastExport = Date.now(); delete info.snooze; bkSet(info); checkBackup(); }
  $('#backupNow').addEventListener('click', () => $('#exportBtn').click());
  $('#backupLater').addEventListener('click', () => { const info = bkGet(); info.snooze = todayYmd; bkSet(info); checkBackup(); });

  /* ---------- 시작 ---------- */
  function refresh() { isWeek ? renderWeek() : render(); scheduleSearch(); }
  window.addEventListener('storage', e => {
    if (isWeek ? (e.key && KEY_RE.test(e.key)) : e.key === KEY) { todos = readKey(KEY); refresh(); }
    if (e.key && KEY_RE.test(e.key)) updateUsage();
  });
  window.addEventListener('pageshow', e => { if (e.persisted) { todos = readKey(KEY); refresh(); updateUsage(); } });
  refresh(); updateUsage(); checkBackup();
  if (params.get('focus') && !isWeek) setTimeout(() => $('#newText').focus(), 50);
})();
