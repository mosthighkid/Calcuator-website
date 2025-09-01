(function(){
  const screen = document.getElementById('screen');
  const keys = document.getElementById('keys');
  const themeSwitch = document.getElementById('themeSwitch');
  const THEME_KEY = 'theme';

  // restore theme
  const saved = localStorage.getItem(THEME_KEY);
  if(saved === 'dark'){ document.body.setAttribute('data-theme','dark'); themeSwitch.setAttribute('aria-checked','true'); }

  themeSwitch.addEventListener('click', () => {
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    document.body.setAttribute('data-theme', isDark ? 'light' : 'dark');
    themeSwitch.setAttribute('aria-checked', (!isDark).toString());
    localStorage.setItem(THEME_KEY, isDark ? 'light' : 'dark');
  });

  let expr = '0';
  const operators = new Set(['+','-','*','/']);

  function updateScreen(){ screen.textContent = expr; }

  function append(value){
    // prevent starting with multiple zeros
    if(expr === '0' && /\d/.test(value)){ expr = value; updateScreen(); return; }

    const last = expr.slice(-1);
    if(operators.has(last) && operators.has(value)){
      // replace last operator with new one
      expr = expr.slice(0,-1) + value;
    } else {
      if(value === '.'){
        // allow only one decimal in current number
        const parts = expr.split(/([+\-*/])/);
        const lastPart = parts[parts.length-1];
        if(lastPart.includes('.')) return;
      }
      expr += value;
    }
    updateScreen();
  }

  function clearAll(){ expr = '0'; updateScreen(); }
  function delOne(){ expr = expr.length <= 1 ? '0' : expr.slice(0,-1); updateScreen(); }

  function applyPercent(){
    // find last number and convert to percentage (divide by 100)
    const m = expr.match(/^(.?)(\d\.?\d+)\s*$/);
    if(!m) return;
    const head = m[1];
    const num = parseFloat(m[2]);
    if(isNaN(num)) return;
    const pct = (num / 100).toString();
    expr = (head || '') + pct;
    updateScreen();
  }

  function evaluate(){
    // sanitize using RegExp constructor to avoid slash escaping problems
    const safe = expr.replace(new RegExp('[^0-9+\\-*/.]','g'), '');
    if(!safe) return;

    let toEval = safe;
    // drop trailing operator if any
    if(operators.has(toEval.slice(-1))) toEval = toEval.slice(0,-1);
    if(!toEval) return;

    try{
      const result = Function('"use strict"; return (' + toEval + ')')();
      expr = (Number.isFinite(result) ? result.toString() : '0');
    }catch(err){
      expr = 'Error';
      updateScreen();
      setTimeout(()=>{ expr = '0'; updateScreen(); }, 900);
      return;
    }
    updateScreen();
  }

  function pressFX(btn){
    btn.classList.add('is-pressing');
    setTimeout(()=>btn.classList.remove('is-pressing'), 110);
  }

  keys.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if(!btn) return;
    pressFX(btn);

    const value = btn.dataset.value;
    const action = btn.dataset.action;

    if(action === 'clear'){ clearAll(); return; }
    if(action === 'del'){ delOne(); return; }
    if(action === 'percent'){ applyPercent(); return; }
    if(action === 'equals'){ evaluate(); return; }

    if(value){ append(value); }
  });

  // fit long results
  const resizeObserver = new ResizeObserver(() => {
    const len = screen.textContent.length;
    const base = (document.body.clientWidth < 360) ? 36 : 44;
    const size = Math.max(22, base - Math.max(0, len - 10));
    screen.style.fontSize = size + 'px';
  });
  resizeObserver.observe(screen);

  updateScreen();
})();