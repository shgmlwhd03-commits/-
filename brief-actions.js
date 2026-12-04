/* 피클 결재 버튼: 화면 클릭 기록 전용 (실행 아님). 기록은 피클 사무실 앱(pickle-brown.vercel.app)에 저장됨. */
(function () {
  var API = 'https://pickle-brown.vercel.app';
  var KEY = 'pickleOfficePin';
  var busy = false;
  function pin() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function ask() {
    var p = window.prompt('대표 PIN (이 기기에만 저장됩니다)');
    if (!p) return '';
    try { localStorage.setItem(KEY, p); } catch (e) {}
    return p;
  }
  function call(path, body) {
    return fetch(API + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', 'X-Office-Pin': pin() },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) { if (!r.ok) throw r.status; return r.json(); });
  }
  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function fmt(ts) { try { return new Date(ts).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }

  function decide(id, state) {
    if (busy) return;
    var reason = '';
    if (state === 'rejected' || state === 'review') {
      reason = window.prompt((state === 'review' ? '재심의 요청 사유' : '반려 사유') + ' (선택, 비워도 됩니다)', '');
      if (reason === null) return;
    } else if (!window.confirm(id + ' 안건 "승인"을 화면 클릭으로 기록할까요?\n(기록만 됩니다. 실행은 Slack 확인 후)')) return;
    if (!pin() && !ask()) return;
    busy = true;
    call('/api/approvals/' + encodeURIComponent(id), { state: state, reason: reason }).then(refresh).catch(function (e) {
      if (e === 401) { try { localStorage.removeItem(KEY); } catch (x) {} window.alert('PIN이 맞지 않거나 로그인이 필요합니다. 다시 눌러 PIN을 입력하세요.'); }
      else window.alert('저장하지 못했습니다. 잠시 뒤 다시 눌러 주세요.');
    }).then(function () { busy = false; });
  }

  function inject() {
    document.querySelectorAll('#brief [data-brief-slot]').forEach(function (s) {
      if (s.dataset.pk) return; s.dataset.pk = '1'; s.textContent = '';
      var id = s.getAttribute('data-brief-slot');
      var row = mk('div', 'pk-row');
      var ok = mk('button', 'pk-ok', '승인 기록'); ok.type = 'button'; ok.onclick = function () { decide(id, 'approved'); };
      var no = mk('button', 'pk-no', '반려 기록'); no.type = 'button'; no.onclick = function () { decide(id, 'rejected'); };
      var re = mk('button', 'pk-re', '재심의 요청'); re.type = 'button'; re.onclick = function () { decide(id, 'review'); };
      row.appendChild(ok); row.appendChild(no); row.appendChild(re); s.appendChild(row);
      s.appendChild(mk('div', 'pk-note', '화면 클릭 기록 · 실행 아님 · Slack 확인 후'));
    });
    window.BriefUI.handled = true;
  }

  function refresh() {
    return call('/api/approvals').then(function (d) {
      var pending = 0;
      d.items.forEach(function (c) {
        var x = c.decision;
        if (!x) { pending++; window.BriefUI.setStatus(c.id, '', ''); return; }
        var who = (x.by || '') + ' · ' + fmt(x.ts);
        if (x.state === 'approved') window.BriefUI.setStatus(c.id, 'ok', '✅ 승인됨 (화면 기록) · ' + who);
        else if (x.state === 'review') window.BriefUI.setStatus(c.id, 're', '🔁 재심의 요청 · 재심의 대기' + (x.reason ? ' · 사유: ' + x.reason : '') + ' · ' + who);
        else window.BriefUI.setStatus(c.id, 'no', '🚫 반려됨 · 재심의 대기' + (x.reason ? ' · 사유: ' + x.reason : '') + ' · ' + who);
      });
      window.BriefUI.setPending(pending);
    }).catch(function () {});
  }

  var css = document.createElement('style');
  css.textContent = '#brief .pk-row{display:flex;flex-wrap:wrap;gap:8px}#brief .pk-row button{flex:1;min-height:44px;font-size:15px;font-weight:800;border-radius:10px;border:1px solid #475569;color:#e2e8f0;background:#1e293b;cursor:pointer}' +
    '#brief .pk-row .pk-ok{background:#166534;border-color:#16a34a}#brief .pk-row .pk-no{background:#7f1d1d;border-color:#dc2626}#brief .pk-row .pk-re{background:#78350f;border-color:#f59e0b;flex-basis:100%}' +
    '#brief .pk-note{margin-top:4px;font-size:11.5px;color:#93a4c0}#brief .cd[data-st=re]{border-color:#f59e0b}';
  document.head.appendChild(css);

  window.BriefUI = window.BriefUI || { handled: false, pending: null };
  function start() { inject(); refresh(); }
  document.addEventListener('brief:cards-ready', start);
  if (document.querySelector('#brief [data-brief-slot]')) start();
  setInterval(function () { if (!document.hidden) { inject(); refresh(); } }, 20000);
})();
