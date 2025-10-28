(function(){
  const Y_VALUES = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2];
  const R_VALUES = [1, 1.5, 2, 2.5, 3];

  const yButtons = document.getElementById('y-buttons');
  const rBoxes = document.getElementById('r-checkboxes');
  const yHidden = document.getElementById('y');
  const xInput = document.getElementById('x');
  const form = document.getElementById('mainForm');
  const errorBox = document.getElementById('errorBox');
  const toasts = ensureToastContainer();

  window.__state = window.__state || { selectedY: null, selectedR: null, selectedRs: new Set(), Y_VALUES, R_VALUES };

  Y_VALUES.forEach(v => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.textContent = String(v);
    b.addEventListener('click', () => {
      window.__state.selectedY = v;
      yHidden.value = String(v);
      [...yButtons.children].forEach(c => c.classList.remove('active'));
      b.classList.add('active');
    });
    yButtons.appendChild(b);
  });

  R_VALUES.forEach(v => {
    const label = document.createElement('label');
    label.style.display = 'inline-flex';
    label.style.alignItems = 'center';
    label.style.gap = '6px';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    // Убираем name='r' у чекбоксов, чтобы они не отправлялись автоматически
    cb.value = String(v);
    cb.addEventListener('change', () => {
      if (cb.checked) {
        window.__state.selectedRs.add(v);
        window.__state.selectedR = v;
      } else {
        window.__state.selectedRs.delete(v);
        if (window.__state.selectedR === v) {
          const first = [...window.__state.selectedRs][0];
          window.__state.selectedR = first || null;
        }
      }
      if (window.drawAllAreas) window.drawAllAreas();
      if (window.drawAllPoints) window.drawAllPoints();
    });
    label.appendChild(cb);
    label.appendChild(document.createTextNode(String(v)));
    rBoxes.appendChild(label);
  });

  function isNumber(value) {
    return /^[-+]?\d+(?:[\.,]\d+)?$/.test(value.trim());
  }
  function cmpDecStr(a, b){
    const pa = norm(a), pb = norm(b);
    if (pa.sign !== pb.sign) return pa.sign === '-' ? -1 : 1;
    const sign = pa.sign === '-' ? -1 : 1;
    
    if (pa.int.length !== pb.int.length) return sign * (pa.int.length > pb.int.length ? 1 : -1);
    
    if (pa.int !== pb.int) return sign * (pa.int > pb.int ? 1 : -1);
   
    const maxF = Math.max(pa.frac.length, pb.frac.length);
    const fa = pa.frac.padEnd(maxF, '0');
    const fb = pb.frac.padEnd(maxF, '0');
    if (fa === fb) return 0;
    return sign * (fa > fb ? 1 : -1);
  }
  function norm(s){
    let v = s.trim().replace(',', '.');
    let sign = '';
    if (v[0] === '-' || v[0] === '+') { sign = v[0]; v = v.slice(1); }
    const parts = v.split('.');
    let int = parts[0].replace(/^0+(?=\d)/, '');
    let frac = (parts[1] || '').replace(/0+$/,'');
    if (int === '') int = '0';
    return { sign, int, frac };
  }

  form.addEventListener('submit', async (e) => {
    function showError(msg){ if (errorBox){ errorBox.textContent = msg; } showToast(msg, 'error'); }
    function clearError(){ if (errorBox){ errorBox.textContent = ''; } }
    const xStr = xInput.value.trim();
    if (!isNumber(xStr)) { e.preventDefault(); showError('X должен быть числом (запятая или точка).'); return; }
    if (!(cmpDecStr(xStr, '-3') > 0 && cmpDecStr(xStr, '3') < 0)) { e.preventDefault(); showError('X вне интервала (-3;3)'); return; }
    if (window.__state.selectedY === null) { e.preventDefault(); showError('Выберите Y из списка значений.'); return; }
    const selectedRs = window.__state.selectedRs || new Set();
    if (selectedRs.size === 0) { e.preventDefault(); showError('Выберите хотя бы один R.'); return; }
    
    clearError();
    
    // Сохраняем выбранные R в localStorage перед отправкой
    try {
      localStorage.setItem('selectedRs', JSON.stringify([...selectedRs]));
    } catch(e) {}
    
    // Удаляем все существующие скрытые input'ы с name='r' (если были добавлены ранее)
    form.querySelectorAll('input[name="r"][type="hidden"]').forEach(inp => inp.remove());
    
    // Для каждого выбранного R создаём скрытый input
    [...selectedRs].forEach(r => {
      const inp = document.createElement('input');
      inp.type = 'hidden';
      inp.name = 'r';
      inp.value = String(r);
      form.appendChild(inp);
    });
  });

  function ensureToastContainer(){
    let c = document.querySelector('.toast-container');
    if (!c) {
      c = document.createElement('div');
      c.className = 'toast-container';
      document.body.appendChild(c);
    }
    return c;
  }

  function showToast(message, type){
    const el = document.createElement('div');
    el.className = 'toast' + (type ? ' ' + type : '');
    el.textContent = message;
    toasts.appendChild(el);
    setTimeout(() => { el.classList.add('hide'); }, 2500);
    setTimeout(() => { el.remove(); }, 2800);
  }

  window.prefillFromResults = function(rows){
    if (!rows || rows.length === 0) return;
    
    // Восстанавливаем R из localStorage (последнее сохранённое состояние)
    let restoredRs = new Set();
    try {
      const saved = localStorage.getItem('selectedRs');
      if (saved) {
        restoredRs = new Set(JSON.parse(saved).map(Number));
      } else {
        // Если localStorage пуст (первый запуск), берём уникальные R из таблицы
        restoredRs = new Set(rows.map(r => Number(r.r)));
      }
    } catch(e) {
      // Fallback: берём уникальные R из таблицы
      restoredRs = new Set(rows.map(r => Number(r.r)));
    }
    
    window.__state.selectedRs = restoredRs;
    
    // Отмечаем чекбоксы согласно восстановленным R
    [...rBoxes.querySelectorAll('input[type="checkbox"]')].forEach(cb => {
      const val = Number(cb.value);
      if (restoredRs.has(val)) {
        cb.checked = true;
        window.__state.selectedR = val;
      } else {
        cb.checked = false;
      }
    });
    
    // Восстанавливаем Y из последней записи
    const last = rows[rows.length - 1];
    [...yButtons.children].forEach(btn => {
      if (Number(btn.textContent) === Number(last.y)) { 
        btn.classList.add('active'); 
        window.__state.selectedY = Number(btn.textContent); 
        yHidden.value = btn.textContent; 
      } else {
        btn.classList.remove('active');
      }
    });

    if (window.drawAllAreas) window.drawAllAreas();
    if (window.drawAllPoints) window.drawAllPoints();
  }
})();


