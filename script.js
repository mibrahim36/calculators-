// ── State ──────────────────────────────────────────
let currentVal  = '12';   // matches screenshot default
let prevVal     = '';
let operator    = null;
let shouldReset = false;

const displayEl    = document.getElementById('display');
const expressionEl = document.getElementById('expression');

// ── Display Helpers ────────────────────────────────
function formatNumber(val) {
  const parts = val.toString().split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return parts.join('.');
}

function updateDisplay(val) {
  displayEl.textContent = formatNumber(val);
  // Pop micro-animation
  displayEl.classList.remove('pop');
  void displayEl.offsetWidth; // reflow
  displayEl.classList.add('pop');
}

// ── Input ──────────────────────────────────────────
function inputDigit(d) {
  if (shouldReset) {
    currentVal  = d;
    shouldReset = false;
  } else {
    currentVal = currentVal === '0' ? d : currentVal + d;
  }
  updateDisplay(currentVal);
}

function inputDecimal() {
  if (shouldReset) {
    currentVal  = '0.';
    shouldReset = false;
  } else if (!currentVal.includes('.')) {
    currentVal += '.';
  }
  updateDisplay(currentVal);
}

// ── Operations ─────────────────────────────────────
const opSymbol = { '+': '+', '-': '−', '*': '×', '/': '÷' };

function setOp(op) {
  // Allow chaining: evaluate pending operation first
  if (operator && !shouldReset) calculate(true);

  prevVal     = currentVal;
  operator    = op;
  shouldReset = true;

  expressionEl.textContent = `${prevVal} ${opSymbol[op]}`;
}

function calculate(chain = false) {
  if (!operator || prevVal === '') return;

  const a = parseFloat(prevVal);
  const b = parseFloat(currentVal);
  let result;

  switch (operator) {
    case '+': result = a + b; break;
    case '-': result = a - b; break;
    case '*': result = a * b; break;
    case '/':
      if (b === 0) { showError(); return; }
      result = a / b;
      break;
    default: return;
  }

  // Trim floating point noise
  result = parseFloat(result.toPrecision(12));

  if (!chain) {
    expressionEl.textContent = `${prevVal} ${opSymbol[operator]} ${currentVal} =`;
    operator = null;
    prevVal  = '';
  }

  currentVal  = result.toString();
  shouldReset = !chain;
  updateDisplay(currentVal);
}

// ── Utility ────────────────────────────────────────
function clearAll() {
  currentVal  = '0';
  prevVal     = '';
  operator    = null;
  shouldReset = false;
  expressionEl.textContent = '';
  updateDisplay('0');
}

function backspace() {
  if (shouldReset) return;
  currentVal = currentVal.length > 1 ? currentVal.slice(0, -1) : '0';
  updateDisplay(currentVal);
}

function percent() {
  currentVal = (parseFloat(currentVal) / 100).toString();
  updateDisplay(currentVal);
}

function showError() {
  displayEl.textContent = 'Error';
  document.querySelector('.calculator').classList.add('shake');
  setTimeout(() => {
    document.querySelector('.calculator').classList.remove('shake');
    clearAll();
  }, 500);
}

// ── Keyboard Support ───────────────────────────────
document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9')   inputDigit(e.key);
  else if (e.key === '.')              inputDecimal();
  else if (e.key === '+')              setOp('+');
  else if (e.key === '-')              setOp('-');
  else if (e.key === '*')              setOp('*');
  else if (e.key === '/') { e.preventDefault(); setOp('/'); }
  else if (e.key === 'Enter' || e.key === '=') calculate();
  else if (e.key === 'Backspace')      backspace();
  else if (e.key === 'Escape')         clearAll();
  else if (e.key === '%')              percent();
});

// ── Init ───────────────────────────────────────────
updateDisplay(currentVal);
