// Canvas drawing and interaction
(function(){
  const canvas = document.getElementById('plot');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const cssSize = 400;
  const ratio = Math.max(1, Math.floor(window.devicePixelRatio || 1));
  canvas.width = cssSize * ratio;
  canvas.height = cssSize * ratio;
  canvas.style.width = cssSize + 'px';
  canvas.style.height = cssSize + 'px';
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const size = cssSize, half = size / 2;
  const R_LIST = [1, 1.5, 2, 2.5, 3];
  const SCALE_FACTOR = 1.5; // Масштабируем так, чтобы видеть область шире (до ±4-5)

  function unit(r) { return (half / r) / SCALE_FACTOR; }
  function getSelectedRs(){ return (window.__state && window.__state.selectedRs) ? [...window.__state.selectedRs] : []; }
  function getBaseR(){ const rs = getSelectedRs(); if (rs.length === 0) return (window.__state && window.__state.selectedR) || 3; return Math.max(...rs.map(Number)); }

  // Toast notification helper
  function ensureToastContainer() {
    let c = document.querySelector('.toast-container');
    if (!c) {
      c = document.createElement('div');
      c.className = 'toast-container';
      document.body.appendChild(c);
    }
    return c;
  }

  function showToast(message, type) {
    const toasts = ensureToastContainer();
    const el = document.createElement('div');
    el.className = 'toast' + (type ? ' ' + type : '');
    el.textContent = message;
    toasts.appendChild(el);
    setTimeout(() => { el.classList.add('hide'); }, 2500);
    setTimeout(() => { el.remove(); }, 2800);
  }

  window.drawAxes = function(rVal) {
    ctx.clearRect(0,0,size,size);
    ctx.save();
    ctx.translate(half, half);
    const axisColor = getComputedStyle(document.documentElement).getPropertyValue('--axis').trim() || '#8aa4ff';
    ctx.strokeStyle = axisColor;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.95;
    ctx.beginPath();
    ctx.moveTo(-half, 0); ctx.lineTo(half, 0);
    ctx.moveTo(0, -half); ctx.lineTo(0, half);
    ctx.stroke();

    ctx.fillStyle = 'rgba(138,164,255,0.9)';
    ctx.font = '13px ui-sans-serif, system-ui';
    function tick(x, y, label) {
      ctx.beginPath();
      ctx.moveTo(x-3, y); ctx.lineTo(x+3, y);
      ctx.moveTo(x, y-3); ctx.lineTo(x, y+3);
      ctx.stroke();
      if (label != null) ctx.fillText(label, x+6, y-6);
    }
    if (rVal != null) {
      const u = unit(rVal);
      tick(u * (rVal/2), 0, 'R/2');
      tick(u * rVal, 0, 'R');
      tick(-u * (rVal/2), 0, '-R/2');
      tick(-u * rVal, 0, '-R');
      tick(0, -u * (rVal/2), 'R/2');
      tick(0, -u * rVal, 'R');
      tick(0, u * (rVal/2), '-R/2');
      tick(0, u * rVal, '-R');
    }

    if (rVal != null) drawArea(rVal, colorForR(rVal));
    ctx.restore();
  }

  function drawBaseAxes() {
    ctx.clearRect(0,0,size,size);
    ctx.save();
    ctx.translate(half, half);
    const axisColor = getComputedStyle(document.documentElement).getPropertyValue('--axis').trim() || '#8aa4ff';
    ctx.strokeStyle = axisColor;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.95;
    ctx.beginPath();
    ctx.moveTo(-half, 0); ctx.lineTo(half, 0);
    ctx.moveTo(0, -half); ctx.lineTo(0, half);
    ctx.stroke();
    ctx.fillStyle = 'rgba(138,164,255,0.9)';
    ctx.font = '13px ui-sans-serif, system-ui';
    function tick(x, y, label) {
      ctx.beginPath();
      ctx.moveTo(x-3, y); ctx.lineTo(x+3, y);
      ctx.moveTo(x, y-3); ctx.lineTo(x, y+3);
      ctx.stroke();
      if (label != null) ctx.fillText(label, x+6, y-6);
    }
    const baseR = getBaseR();
    const u = unit(baseR);
    tick(u * (baseR/2), 0, 'R/2');
    tick(u * baseR, 0, 'R');
    tick(-u * (baseR/2), 0, '-R/2');
    tick(-u * baseR, 0, '-R');
    tick(0, -u * (baseR/2), 'R/2');
    tick(0, -u * baseR, 'R');
    tick(0, u * (baseR/2), '-R/2');
    tick(0, u * baseR, '-R');
    ctx.restore();
  }

  function colorForR(r) {
    const idx = R_LIST.indexOf(Number(r));
    const palette = ['#2196f3', '#66bb6a', '#ffa726', '#ab47bc', '#26c6da'];
    return palette[idx >= 0 ? idx : 0];
  }

  function drawArea(rVal, color) {
    const baseR = getBaseR();
    const u = unit(baseR);
    ctx.save();
    ctx.translate(half, half);
    ctx.fillStyle = color + '55';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.rect(0, -u * (rVal/2), u * rVal, u * (rVal/2));
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.lineTo(-u*rVal,0);
    ctx.lineTo(0,u*(rVal/2));
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.arc(0,0,u*rVal, 0, Math.PI/2, false);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  window.drawPoints = function(points, rVal) {
    if (!rVal) return;
    const u = unit(rVal);
    ctx.save();
    ctx.translate(half, half);
    points.forEach(p => {
      const hit = p.hit === true || p.hit === 'true' || p.hit === 'Да';
      const px = p.x * u;
      const py = -p.y * u;
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI*2);
      ctx.fillStyle = hit ? '#2ecc71' : '#ff5252';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.stroke();
    });
    ctx.restore();
  }

  window.drawAllAreas = function() {
    drawBaseAxes();
    const selectedRs = (window.__state && window.__state.selectedRs) || new Set();
    [...selectedRs].sort((a,b)=>Number(a)-Number(b)).forEach(r => drawArea(Number(r), colorForR(r)));
  }

  window.drawAllPoints = function() {
    const selectedRs = (window.__state && window.__state.selectedRs) || new Set();
    if (!selectedRs || selectedRs.size === 0) { drawBaseAxes(); return; }
    window.drawAllAreas();
    ctx.save();
    ctx.translate(half, half);
    const all = (window.__rows || []);
    
    // Собираем все R из данных для определения цветов
    const allRsInData = new Set(all.map(p => Number(p.r)));
    const colors = {};
    [...allRsInData].forEach(r => colors[r] = colorForR(r));
    
    const baseR = getBaseR();
    
    // Группируем точки по координатам (x, y)
    const pointsByCoords = new Map();
    all.filter(p => selectedRs.has(Number(p.r))).forEach(p => {
      const key = `${p.x},${p.y}`;
      if (!pointsByCoords.has(key)) {
        pointsByCoords.set(key, []);
      }
      pointsByCoords.get(key).push(p);
    });
    
    // Рисуем каждую группу точек с небольшим смещением
    pointsByCoords.forEach((points, coordKey) => {
      const sortedPoints = points.sort((a, b) => Number(a.r) - Number(b.r));
      
      const uBase = unit(baseR); // Единый масштаб для всех точек
      
      sortedPoints.forEach((p, index) => {
        const pointR = Number(p.r);
        
        // Базовые координаты точки с единым масштабом
        let px = p.x * uBase;
        let py = -p.y * uBase;
        
        // Если несколько точек в одном месте, добавляем небольшое смещение
        if (sortedPoints.length > 1) {
          const offsetAngle = (index * 2 * Math.PI) / sortedPoints.length;
          const offsetDist = 8; // Радиус смещения в пикселях
          px += Math.cos(offsetAngle) * offsetDist;
          py += Math.sin(offsetAngle) * offsetDist;
        }
        
        const hit = p.hit === true || p.hit === 'true' || p.hit === 'Да';
        
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI*2);
        ctx.fillStyle = hit ? (colors[pointR] || '#2ecc71') : '#ff5252';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = colors[pointR] || 'rgba(255,255,255,0.8)';
        ctx.stroke();
      });
    });
    ctx.restore();
  }

  canvas.addEventListener('click', async (e) => {
    const state = window.__state || {};
    const selectedRs = state.selectedRs || new Set();
    if (!selectedRs || selectedRs.size === 0) {
      const errorBox = document.getElementById('errorBox');
      if (errorBox) errorBox.textContent = 'Сначала выберите R';
      try {
        const toasts = document.querySelector('.toast-container') || (function(){ const d=document.createElement('div'); d.className='toast-container'; document.body.appendChild(d); return d; })();
        const t = document.createElement('div'); t.className='toast error'; t.textContent='Сначала выберите R'; toasts.appendChild(t);
        setTimeout(()=>{ t.classList.add('hide'); }, 2500);
        setTimeout(()=>{ t.remove(); }, 2800);
      } catch(e) {}
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    const u = unit(getBaseR());
    const x = (cx - half) / u;
    const y = (half - cy) / u;

    const errorBox = document.getElementById('errorBox'); if (errorBox) errorBox.textContent = '';

    // Сохраняем выбранные R в localStorage перед отправкой
    try {
      localStorage.setItem('selectedRs', JSON.stringify([...selectedRs]));
    } catch(e) {}

    // Создаём временную форму для отправки (чтобы избежать дублирования параметра r из чекбоксов)
    const f = document.createElement('form');
    f.method = 'post';
    f.action = 'controller';
    
    const ix = document.createElement('input'); ix.type='hidden'; ix.name='x'; ix.value=String(x); f.appendChild(ix);
    const iy = document.createElement('input'); iy.type='hidden'; iy.name='y'; iy.value=String(y); f.appendChild(iy);
    const ic = document.createElement('input'); ic.type='hidden'; ic.name='fromCanvas'; ic.value='1'; f.appendChild(ic);
    
    // Добавляем все выбранные R
    [...selectedRs].forEach(r => { 
      const ir = document.createElement('input'); 
      ir.type='hidden'; 
      ir.name='r'; 
      ir.value=String(r); 
      f.appendChild(ir); 
    });
    
    document.body.appendChild(f);
    f.submit();
  });
})();


