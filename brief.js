/* 대표 한눈 요약: 채널 상태 · 결재함 · 대표 몫 · 오늘 한 일/막힌 일. 보기 전용(버튼 없음). 데이터: brief.json */
(function () {
  var css = '' +
  '#brief{max-width:860px;margin:8px auto;font-size:15px;line-height:1.45;color:#e8eef8}' +
  '#brief *{box-sizing:border-box}' +
  '#brief .bh{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline;margin:2px 4px 8px}' +
  '#brief .bh b{font-size:17px}#brief .bh span{font-size:12px;color:#93a4c0}' +
  '#brief .sum{margin:0 4px 10px;padding:8px 10px;border-radius:10px;background:#0c1424;border:1px solid #1d2b45;font-size:14px}' +
  '#brief .bx{margin:0 0 12px;padding:10px;border-radius:14px;background:#0a1120;border:1px solid #1d2b45}' +
  '#brief .bx>h2{margin:0 0 8px;font-size:16px;display:flex;justify-content:space-between;gap:8px;align-items:center}' +
  '#brief .bx>h2 em{font-style:normal;font-size:12px;color:#93a4c0;font-weight:400}' +
  '#brief .ch{display:grid;grid-template-columns:22px 1fr;gap:2px 8px;padding:8px 2px;border-top:1px solid #16233b}' +
  '#brief .ch:first-of-type{border-top:0}' +
  '#brief .dot{width:16px;height:16px;border-radius:50%;margin-top:3px;border:2px solid rgba(255,255,255,.25)}' +
  '#brief .dot.g{background:#22c55e}#brief .dot.y{background:#f5b301}#brief .dot.r{background:#ef4444}#brief .dot.g0{background:#64748b}' +
  '#brief .ch b{font-size:15px}#brief .ch .l{font-size:14px;color:#cdd8ea}' +
  '#brief .ch .m{font-size:12.5px;color:#93a4c0}' +
  '#brief .tg{display:inline-block;margin-left:6px;padding:0 6px;border-radius:8px;font-size:11px;border:1px solid #334766;color:#b9c6dc;vertical-align:1px}' +
  '#brief .tg.t0{border-color:#16a34a;color:#86efac}#brief .tg.t1{border-color:#b45309;color:#fcd34d}#brief .tg.t2{border-color:#64748b;color:#cbd5e1}' +
  '#brief .cards{display:grid;grid-template-columns:1fr;gap:8px}' +
  '#brief .cd{padding:10px;border-radius:12px;background:#0d1730;border:1px solid #25365a}' +
  '#brief .cd .t{font-size:15px;font-weight:700}#brief .cd .t i{font-style:normal;color:#7dd3fc;margin-right:6px}' +
  '#brief .cd .o{font-size:13.5px;color:#cdd8ea;margin:2px 0 6px}' +
  '#brief .cd .r{font-size:14px;padding:6px 8px;border-radius:8px;background:#0b2a22;border:1px solid #14532d;margin-bottom:6px}' +
  '#brief .cd .r b{color:#86efac}' +
  '#brief .cd .f{display:flex;flex-wrap:wrap;gap:6px;font-size:12.5px}' +
  '#brief .cd .f span{padding:2px 8px;border-radius:999px;border:1px solid #334766;color:#cdd8ea}' +
  '#brief .cd .f .rk{border-color:#92400e;color:#fcd34d}#brief .cd .f .ow{border-color:#7f1d1d;color:#fecaca}' +
  '#brief .note{margin:8px 2px 0;font-size:12.5px;color:#93a4c0}' +
  '#brief .note a,#brief .note button{color:#7dd3fc;background:none;border:0;padding:0;font:inherit;text-decoration:underline;cursor:pointer}' +
  '#brief .own{border-color:#7f1d1d;background:#170c10}' +
  '#brief .own ul{list-style:none;margin:0;padding:0}' +
  '#brief .own li{padding:6px 0;border-top:1px solid #3a1a22;font-size:14px}#brief .own li:first-child{border-top:0}' +
  '#brief .own li b{color:#fecaca;margin-right:8px}' +
  '#brief .two{display:grid;grid-template-columns:1fr;gap:10px}' +
  '#brief .two h3{margin:0 0 4px;font-size:14px}#brief .two ul{margin:0;padding-left:18px;font-size:13.5px;color:#cdd8ea}#brief .two li{margin:3px 0}' +
  '#brief .lg{font-size:12px;color:#93a4c0;margin:4px 4px 0}' +
  '#legacy{max-width:860px;margin:6px auto 10px;border:1px solid #1d2b45;border-radius:12px;background:#080d18}' +
  '#legacy>summary{cursor:pointer;padding:12px;font-size:14px;color:#cdd8ea;list-style:none}' +
  '#legacy>summary::-webkit-details-marker{display:none}#legacy>summary b{color:#7dd3fc}' +
  '@media(min-width:760px){#brief .cards{grid-template-columns:1fr 1fr}#brief .two{grid-template-columns:1fr 1fr}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function tagCls(t) { return t === '사실' ? 't0' : (t === '추정' ? 't1' : 't2'); }

  function legacyNote(box) {
    var n = el('p', 'note');
    n.appendChild(document.createTextNode('이전 방식 결재 안건(유입 전략 보고서 ①~④)은 '));
    var b = el('button', null, '상세·기록');
    b.type = 'button';
    b.onclick = function () { var d = document.getElementById('legacy'); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };
    n.appendChild(b);
    n.appendChild(document.createTextNode('의 승인 창구에 그대로 있습니다. '));
    var c = el('span', null, ''); c.id = 'brief-legacy-n'; n.appendChild(c);
    box.appendChild(n);
  }

  function render(d) {
    var root = document.getElementById('brief'); if (!root) return;
    root.textContent = '';
    var h = el('div', 'bh'); h.appendChild(el('b', null, '📌 오늘 한눈에')); h.appendChild(el('span', null, d.asof + ' 기준')); root.appendChild(h);
    root.appendChild(el('div', 'sum', d.summary));

    var b1 = el('section', 'bx'); b1.setAttribute('aria-label', '채널 7개 상태');
    var h1 = el('h2', null, '🚦 채널 7개'); h1.appendChild(el('em', null, '🟢 정상 🟡 진행·대기 🔴 막힘 ⚪ 미확인')); b1.appendChild(h1);
    d.channels.forEach(function (c) {
      var r = el('div', 'ch'); var dot = el('span', 'dot ' + c.light); dot.setAttribute('aria-hidden', 'true'); r.appendChild(dot);
      var w = el('div'); w.appendChild(el('b', null, c.name)); w.appendChild(el('div', 'l', c.line));
      var m = el('div', 'm', c.metric); m.appendChild(el('span', 'tg ' + tagCls(c.tag), c.tag)); w.appendChild(m);
      r.appendChild(w); b1.appendChild(r);
    });
    b1.appendChild(el('p', 'note', '방문·클릭 실측값은 상세·기록의 "채널별 일일 방문·클릭" 전광판에 들어옵니다. 값 옆 표시: 사실 = 문서·화면으로 확인, 추정 = 짐작, 미확인 = 확인 안 됨.'));
    root.appendChild(b1);

    var b2 = el('section', 'bx'); b2.setAttribute('aria-label', '결재함');
    var h2 = el('h2', null, '🗂️ 결재함 · 대표 승인 대기 ' + d.decisions.length + '건'); h2.appendChild(el('em', null, 'Slack 답변으로 결재')); b2.appendChild(h2);
    var cs = el('div', 'cards');
    d.decisions.forEach(function (x) {
      var c = el('div', 'cd'); var t = el('div', 't'); t.appendChild(el('i', null, x.id)); t.appendChild(document.createTextNode(x.title)); c.appendChild(t);
      c.appendChild(el('div', 'o', x.one));
      var r = el('div', 'r'); r.appendChild(el('b', null, '팀 추천 ')); r.appendChild(document.createTextNode(x.rec)); c.appendChild(r);
      var f = el('div', 'f'); f.appendChild(el('span', 'rk', '위험 ' + x.risk)); f.appendChild(el('span', 'ow', '대표 몫: ' + x.own)); c.appendChild(f);
      cs.appendChild(c);
    });
    b2.appendChild(cs);
    b2.appendChild(el('p', 'note', '보류: ' + d.hold + '. 이 화면에서는 승인·결제·발행·삭제를 실행하지 않습니다. 위험·대표 몫 표시는 계획서 기준입니다.'));
    legacyNote(b2);
    root.appendChild(b2);

    var b3 = el('section', 'bx own'); b3.setAttribute('aria-label', '대표 몫');
    var h3 = el('h2', null, '🙋 대표 몫 · 사람이 직접'); h3.appendChild(el('em', null, 'AI는 대신 하지 않음')); b3.appendChild(h3);
    var ul = el('ul'); d.chiefOnly.forEach(function (o) { var li = el('li'); li.appendChild(el('b', null, o.k)); li.appendChild(document.createTextNode(o.v)); ul.appendChild(li); });
    b3.appendChild(ul); root.appendChild(b3);

    var b4 = el('section', 'bx'); b4.setAttribute('aria-label', '오늘 한 일과 막힌 일');
    b4.appendChild(el('h2', null, '📋 오늘 한 일 / 막힌 일'));
    var tw = el('div', 'two');
    [['✅ 한 일', d.done], ['⛔ 막힌 일', d.blocked]].forEach(function (p) {
      var s = el('div'); s.appendChild(el('h3', null, p[0])); var u = el('ul'); p[1].forEach(function (x) { u.appendChild(el('li', null, x)); }); s.appendChild(u); tw.appendChild(s);
    });
    b4.appendChild(tw); b4.appendChild(el('p', 'note', d.source)); root.appendChild(b4);
    tickLegacy();
  }

  function tickLegacy() {
    var n = document.getElementById('ctab-live-n'), t = document.getElementById('brief-legacy-n'), s = document.getElementById('legacy-count');
    var v = n ? (n.textContent || '').trim() : '';
    if (t) t.textContent = v ? '(현재 ' + v + '건)' : '';
    if (s) s.textContent = v ? ' · 이전 승인 대기 ' + v + '건' : '';
  }

  function load() {
    fetch('brief.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(render).catch(function () {
      var root = document.getElementById('brief'); if (root) root.textContent = '요약을 불러오지 못했습니다. 아래 상세·기록을 확인하세요.';
    });
  }
  load();
  setInterval(tickLegacy, 5000);
  setInterval(load, 300000);
})();
