/* =====================================================================
   기본 일정 · 할 일: 누가 어느 기기에서 열어도 보이는 내용
   - 항목마다 기기에 한 번만 넣습니다. 넣은 뒤에는 화면에서 고치거나 지워도 되돌아오지 않습니다.
   - 새 항목을 더할 때는 겹치지 않는 id 를 쓰세요 ('sc-' 로 시작).
   - events: { id, title, start, end, time, timeEnd, cal, memo, repeat?, until?, skip? }
   - tasks : { 'YYYY-MM-DD': [{ id, text, done }] }
   ===================================================================== */
window.SCHEDULE = {
  events: [
    { id: 'sc-khistory-79', title: '한국사능력검정시험 (제79회)', start: '2026-08-09', end: '2026-08-09', time: '10:00', timeEnd: '11:50', cal: 'study', memo: '심화 응시 · 1급 취득' },
    { id: 'sc-khistory-79-result', title: '한국사능력검정시험 합격 발표 · 1급', start: '2026-08-21', end: '2026-08-21', time: '10:00', timeEnd: '', cal: 'study', memo: '' },
    { id: 'sc-naver-tour', title: '네이버 사옥 투어', start: '2026-12-23', end: '2026-12-23', time: '08:00', timeEnd: '20:00', cal: 'study', memo: '' }
  ],
  tasks: {
    '2026-08-09': [{ id: 'sc-t-khistory-79', text: '한국사능력검정시험 응시', done: true }],
    '2026-12-23': [{ id: 'sc-t-naver-tour', text: '네이버 사옥 투어 다녀오기', done: true }]
  }
};
