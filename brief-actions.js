/* 피클 결재 버튼: 화면 클릭 기록 전용 (실행 아님). 기록은 피클 사무실 앱(pickle-brown.vercel.app)에 저장됨.
   prompt/confirm을 쓰지 않고 카드 안 입력칸으로 처리(앱 내 브라우저에서도 동작). */
(function () {
  var API = 'https://pickle-brown.vercel.app';
  var KEY = 'pickleOfficePin';
  var busy = false;
  var LABEL = { approved: '승인 기록', rejected: '반려 기록', review: '재심의 요청' };
  function pin() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function savePin(p) { try { localStorage.setItem(KEY, p); } catch (e) {} }
  function clearPin() { try { localStorage.removeItem(KEY); } catch (e) {} }
  function call(path, body, p) {
    return fetch(API + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', 'X-Office-Pin': p || pin() },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) { if (!r.ok) { var e = new Error('http'); e.status = r.status; throw e; } return r.json(); });
  }
  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function fmt(ts) { try { return new Date(ts).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  function why(e) {
    if (e && e.status === 401) return '저장 안 됨: PIN이 맞지 않거나 PIN이 아직 설정되지 않았어요. 피클 앱 보조 탭에서 PIN을 확인하세요.';
    if (e && e.status) return '저장 안 됨: 서버 오류(' + e.status + '). 잠시 뒤 다시 눌러 주세요.';
    return '저장 안 됨: 연결에 실패했어요. 인터넷을 확인하고 다시 눌러 주세요.';
  }

  function openForm(slot, id, state) {
    var f = slot.querySelector('.pk-form'); if (f) f.remove();
    f = mk('div', 'pk-form');
    f.appendChild(mk('div', 'pk-ft', id + ' 안건 · ' + LABEL[state] + (state === 'approved' ? ' (기록만, 실행 아님)' : '')));
    var pi = null, ri = null;
    if (!pin()) { pi = mk('input', 'pk-in'); pi.type = 'password'; pi.placeholder = '대표 PIN'; pi.autocomplete = 'off'; f.appendChild(pi); }
    if (state !== 'approved') { ri = mk('input', 'pk-in'); ri.type = 'text'; ri.placeholder = '사유 (선택)'; ri.maxLength = 200; f.appendChild(ri); }
    var msg = mk('div', 'pk-msg'); f.appendChild(msg);
    var row = mk('div', 'pk-frow');
    var go = mk('button', 'pk-go', '기록하기'); go.type = 'button';
    var cx = mk('button', 'pk-cx', '취소'); cx.type = 'button';
    cx.onclick = function () { f.remove(); };
    go.onclick = function () {
      if (busy) return;
      var p = pi ? pi.value.trim() : pin();
      if (!p) { msg.textContent = 'PIN을 입력해 주세요.'; return; }
      busy = true; go.disabled = true; msg.textContent = '저장 중…';
      call('/api/approvals/' + encodeURIComponent(id), { state: state, reason: ri ? ri.value.trim() : '' }, p).then(function () {
        savePin(p); f.remove(); return refresh();
      }).catch(function (e) {
        if (e && e.status === 401) clearPin();
        msg.textContent = why(e); go.disabled = false;
      }).then(function () { busy = false; });
    };
    row.appendChild(go); row.appendChild(cx); f.appendChild(row);
    slot.appendChild(f);
    var first = pi || ri; if (first) { try { first.focus(); } catch (e) {} }
  }

  function inject() {
    document.querySelectorAll('#brief [data-brief-slot]').forEach(function (s) {
      if (s.dataset.pk) return; s.dataset.pk = '1'; s.textContent = '';
      var id = s.getAttribute('data-brief-slot');
      var row = mk('div', 'pk-row');
      [['approved', 'pk-ok'], ['rejected', 'pk-no'], ['review', 'pk-re']].forEach(function (a) {
        var b = mk('button', a[1], LABEL[a[0]]); b.type = 'button'; b.onclick = function () { openForm(s, id, a[0]); }; row.appendChild(b);
      });
      s.appendChild(row);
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
    '#brief .pk-note{margin-top:4px;font-size:11.5px;color:#93a4c0}#brief .cd[data-st=re]{border-color:#f59e0b}' +
    '#brief .pk-form{margin-top:8px;padding:10px;border:1px solid #475569;border-radius:10px;background:#0b1220}#brief .pk-ft{font-size:13.5px;font-weight:800;margin-bottom:6px;color:#e2e8f0}' +
    '#brief .pk-in{display:block;width:100%;box-sizing:border-box;min-height:44px;margin:6px 0;padding:8px 10px;font-size:16px;border-radius:8px;border:1px solid #475569;background:#111827;color:#f1f5f9}' +
    '#brief .pk-msg{min-height:18px;margin:4px 0;font-size:13px;font-weight:700;color:#fca5a5}#brief .pk-frow{display:flex;gap:8px}' +
    '#brief .pk-frow button{flex:1;min-height:44px;font-size:15px;font-weight:800;border-radius:10px;border:1px solid #475569;color:#e2e8f0;background:#1e293b;cursor:pointer}#brief .pk-frow .pk-go{background:#1d4ed8;border-color:#60a5fa}';
  document.head.appendChild(css);

  window.BriefUI = window.BriefUI || { handled: false, pending: null };
  function start() { inject(); refresh(); }
  document.addEventListener('brief:cards-ready', start);
  if (document.querySelector('#brief [data-brief-slot]')) start();
  setInterval(function () { if (!document.hidden && !busy) { inject(); refresh(); } }, 20000);
})();
