/* 홈(대시보드): 프로필 요약 · 오늘 일정 · 할 일 · 최근 메모 · 월간 캘린더 · 경력/역량/자격증 요약 */
(function () {
  'use strict';
  const { $, esc, icon, ymd, fmtDay, relTime, DOW, Notes, Tasks, Events, Store, toast } = App;
  const P = window.PROFILE;
  const now = new Date();
  const todayK = ymd(now);

  /* 인사말 · 날짜 */
  const h = now.getHours();
  $('#greeting').textContent = h < 5 ? '편안한 밤 보내세요' : h < 11 ? '좋은 아침이에요' : h < 17 ? '좋은 오후예요' : h < 22 ? '좋은 저녁이에요' : '편안한 밤 보내세요';
  $('#todayLabel').textContent = App.fmtFull(now);
  $('#todayNum').textContent = now.getDate();
  $('#todayDow').innerHTML = `${now.getFullYear()}년 ${now.getMonth() + 1}월<br>${DOW[now.getDay()]}요일${window.holidayOf(now) ? ' · ' + esc(window.holidayOf(now)) : ''}`;

  /* 프로필 카드 */
  $('#pcRole').textContent = `${P.role} · ${P.location}`;
  $('#pcHeadline').textContent = `안녕하세요. ${P.headline} 박재호입니다. 인사·총무·회계와 병원 평가 대응 경험을 바탕으로 조직 운영을 꼼꼼하게 뒷받침합니다.`;
  $('#pcStats').innerHTML = P.stats.map(s => `<div class="stat"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('');
  $('#pcMail').href = 'mailto:' + P.email;

  /* 오늘의 일정 */
  function renderToday() {
    const all = Events.all();
    const evs = Events.on(todayK, all);
    $('#todayEvents').innerHTML = evs.length
      ? evs.map(e => `<a class="ev-row" href="calendar.html?date=${todayK}" style="--c:${Events.cat(e.cal).c}"><i class="bar"></i><span class="time">${e.time || '종일'}</span><span class="ttl">${esc(e.title)}</span><small>${esc(Events.cat(e.cal).name)}</small></a>`).join('')
      : `<div class="empty" style="padding:18px 8px"><div class="empty-ico">${icon('calendar')}</div><b>오늘 일정이 없어요</b><p>여유 있는 하루를 보내세요.</p><a class="btn btn-secondary btn-sm" href="calendar.html?new=1&date=${todayK}">${icon('plus', 'ico-sm')}일정 추가</a></div>`;
    // 다가오는 일정 (7일 이내)
    const lim = ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7));
    const next = all.filter(e => e.start > todayK && e.start <= lim).sort((a, b) => (a.start + (a.time || '')).localeCompare(b.start + (b.time || '')))[0];
    const box = $('#nextUp');
    box.hidden = !next;
    if (next) {
      const d = App.parseYmd(next.start);
      box.innerHTML = `${icon('arrowRight', 'ico-sm')}<span>다음 일정 · <b>${esc(next.title)}</b> ${fmtDay(d)}${next.time ? ' ' + next.time : ''}</span>`;
    }
  }

  /* 오늘 할 일 */
  function renderTasks() {
    const list = Tasks.read(todayK);
    const ordered = list.filter(t => !t.done).concat(list.filter(t => t.done)).slice(0, 6);
    const done = list.filter(t => t.done).length;
    $('#taskProg').hidden = !list.length;
    $('#taskProg i').style.width = (list.length ? Math.round(done / list.length * 100) : 0) + '%';
    $('#taskList').innerHTML = ordered.length
      ? ordered.map(t => `<li class="task-row${t.done ? ' done' : ''}" data-id="${esc(t.id)}"><label class="check"><input type="checkbox" ${t.done ? 'checked' : ''} aria-label="완료: ${esc(t.text)}"><span></span></label><span class="txt">${t.img ? '📷 ' : ''}${esc(t.text)}</span></li>`).join('') +
        (list.length > 6 ? `<li class="task-row"><a class="card-link" href="tasks.html">+ ${list.length - 6}개 더 보기</a></li>` : '')
      : `<li class="empty" style="padding:14px 8px"><b>오늘 할 일이 없어요</b><p>아래에 바로 적어 보세요.</p></li>`;
    App.updateCounts();
  }
  $('#taskList').addEventListener('change', e => {
    if (e.target.type !== 'checkbox') return;
    const id = e.target.closest('[data-id]').dataset.id;
    const list = Tasks.read(todayK);
    const t = list.find(x => String(x.id) === id);
    if (!t) return;
    t.done = e.target.checked;
    if (Tasks.write(todayK, list)) { renderTasks(); if (t.done) toast('완료했어요', 'success', 1400); }
  });
  $('#taskForm').addEventListener('submit', e => {
    e.preventDefault();
    const inp = $('#taskInput'), text = inp.value.trim();
    if (!text) { inp.focus(); return; }
    const list = Tasks.read(todayK);
    list.push({ id: App.uid(), text: text.slice(0, 200), done: false });
    if (Tasks.write(todayK, list)) { inp.value = ''; renderTasks(); toast('할 일을 추가했어요', 'success', 1400); }
  });

  /* 최근 메모 */
  function renderNotes() {
    const notes = Notes.sort(Notes.all()).slice(0, 4);
    $('#noteList').innerHTML = notes.length
      ? notes.map(n => `<a class="note-row" href="memo.html?id=${encodeURIComponent(n.id)}"><b>${n.pinned ? icon('pin') : ''}${esc(Notes.titleOf(n))}</b><p>${esc(Notes.preview(n)) || '&nbsp;'}</p><small>${esc(Notes.cat(n.cat).name)} · ${relTime(n.updated)}</small></a>`).join('')
      : `<div class="empty" style="padding:18px 8px"><div class="empty-ico">${icon('note')}</div><b>아직 메모가 없어요</b><p>떠오른 생각을 바로 적어 두세요.</p><button class="btn btn-secondary btn-sm" type="button" data-new-note>${icon('plus', 'ico-sm')}새 메모</button></div>`;
  }

  /* 월간 캘린더 */
  let cur = new Date(now.getFullYear(), now.getMonth(), 1);
  function renderMonth() {
    const y = cur.getFullYear(), m = cur.getMonth();
    $('#mTitle').textContent = `${y}년 ${m + 1}월`;
    $('#mOpen').href = `calendar.html?date=${ymd(cur)}`;
    const start = new Date(y, m, 1 - cur.getDay());
    const rows = Math.ceil((cur.getDay() + new Date(y, m + 1, 0).getDate()) / 7);
    const evs = Events.all();
    let html = DOW.map((d, i) => `<span class="dw${i === 0 ? ' sun' : ''}">${d}</span>`).join('');
    for (let i = 0; i < rows * 7; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const k = ymd(d), hol = window.holidayOf(d);
      const has = evs.some(e => e.start <= k && k <= (e.end || e.start)) || Tasks.read(k).length;
      const cls = [d.getMonth() !== m ? 'other' : '', d.getDay() === 0 ? 'sun' : '', hol ? 'hol' : '', k === todayK ? 'today' : ''].join(' ');
      html += `<a class="${cls}" href="calendar.html?date=${k}" title="${fmtDay(d)}${hol ? ' · ' + hol : ''}" aria-label="${fmtDay(d)}${hol ? ' ' + hol : ''}${has ? ', 일정 있음' : ''}">${d.getDate()}${has ? '<i></i>' : ''}</a>`;
    }
    $('#mcal').innerHTML = html;
  }
  $('#mPrev').addEventListener('click', () => { cur = new Date(cur.getFullYear(), cur.getMonth() - 1, 1); renderMonth(); });
  $('#mNext').addEventListener('click', () => { cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1); renderMonth(); });

  /* 경력 · 역량 · 자격증 요약 */
  $('#crTotal').textContent = '총 ' + P.totalCareer;
  $('#careerMini').innerHTML = P.careers.filter(c => c.featured).map(c =>
    `<div class="cm-item"><b>${esc(c.org)}</b><span>${esc(c.dept)} · ${esc(c.title)}</span><small>${c.start} – ${c.end} · ${c.duration}</small></div>`).join('');
  $('#compMini').innerHTML = P.competencies.slice(0, 4).map(c =>
    `<li><span class="ibox">${icon(c.icon)}</span><div><b>${esc(c.title)}</b><span>${esc(c.desc)}</span></div></li>`).join('');
  $('#certMini').innerHTML = P.certs.filter(c => c.status === '취득').map(c =>
    `<li><span>${esc(c.name)}</span><small>${c.date}</small></li>`).join('');

  /* 새 메모 버튼 */
  document.addEventListener('click', e => { if (e.target.closest('[data-new-note]')) App.newNote(); });

  function renderAll() { renderToday(); renderTasks(); renderNotes(); renderMonth(); }
  renderAll();
  window.addEventListener('storage', e => { if (e.key && (e.key.startsWith('memo:') || e.key === 'notes:v1' || e.key === 'ncal-events')) renderAll(); });
  window.addEventListener('pageshow', e => { if (e.persisted) renderAll(); });
})();
