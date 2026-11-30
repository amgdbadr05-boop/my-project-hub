/**
 * Standard & Scientific Calculator Engine
 * Modern Obsidian & Cyber Emerald Theme (No Navy/Blue)
 * Fully Responsive with Keyboard Controls, History Log, and Memory.
 */

class CalculatorEngine {
  constructor() {
    this.expression = '';
    this.currentValue = '0';
    this.memoryValue = 0;
    this.isScientific = false;
    this.isRad = false; // false = Degrees, true = Radians
    this.shouldResetInput = false;
    this.history = JSON.parse(localStorage.getItem('calc_history') || '[]');

    this.initUI();
    this.bindEvents();
    this.bindKeyboard();
    this.updateDisplay();
    this.renderHistory();
  }

  initUI() {
    initDarkMode();
  }

  updateDisplay() {
    const primaryDisplay = document.getElementById('primary-display');
    const expressionDisplay = document.getElementById('expression-display');
    const memoryBadge = document.getElementById('memory-badge');
    const angleUnitBtn = document.getElementById('angle-unit-btn');

    if (primaryDisplay) {
      const formatted = this.formatDisplayNumber(this.currentValue);
      primaryDisplay.innerText = formatted;

      // Adjust text size based on length for responsiveness
      if (formatted.length > 12) {
        primaryDisplay.className = 'text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400 truncate text-right w-full pt-1 transition-all';
      } else if (formatted.length > 8) {
        primaryDisplay.className = 'text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400 truncate text-right w-full pt-1 transition-all';
      } else {
        primaryDisplay.className = 'text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400 truncate text-right w-full pt-1 transition-all';
      }
    }

    if (expressionDisplay) {
      expressionDisplay.innerText = this.expression;
    }

    if (memoryBadge) {
      if (this.memoryValue !== 0) {
        memoryBadge.classList.remove('hidden');
        memoryBadge.innerText = 'M (' + this.formatDisplayNumber(this.memoryValue.toString()) + ')';
      } else {
        memoryBadge.classList.add('hidden');
      }
    }

    if (angleUnitBtn) {
      angleUnitBtn.innerText = this.isRad ? 'RAD' : 'DEG';
    }
  }

  formatDisplayNumber(valStr) {
    if (!valStr && valStr !== '0') return '0';
    if (valStr === 'Error' || valStr === 'NaN' || valStr === 'Infinity') return 'خطأ حسابي';

    if (valStr.includes('e') || valStr.includes('E')) return valStr;

    const parts = valStr.split('.');
    let integerPart = parts[0];
    const decimalPart = parts.length > 1 ? '.' + parts[1] : '';

    if (!isNaN(integerPart) && Math.abs(parseFloat(integerPart)) < 1e12) {
      integerPart = new Intl.NumberFormat('en-US').format(parseFloat(integerPart));
    }

    return integerPart + decimalPart;
  }

  appendDigit(digit) {
    if (this.shouldResetInput) {
      this.currentValue = '';
      this.shouldResetInput = false;
    }

    if (this.currentValue === '0' && digit !== '.') {
      this.currentValue = digit;
    } else if (digit === '.') {
      if (!this.currentValue.includes('.')) {
        this.currentValue = this.currentValue === '' ? '0.' : this.currentValue + '.';
      }
    } else {
      if (this.currentValue.length < 16) {
        this.currentValue += digit;
      }
    }
    this.updateDisplay();
  }

  appendOperator(op) {
    if (this.currentValue === 'Error') return;

    if (this.shouldResetInput) {
      this.shouldResetInput = false;
    }

    const lastChar = this.expression.trim().slice(-1);
    const formattedVal = this.currentValue || '0';

    if (['+', '-', '×', '÷', '%', '^'].includes(lastChar) && this.currentValue === '') {
      this.expression = this.expression.trim().slice(0, -1) + ' ' + op + ' ';
    } else {
      this.expression += (this.expression ? ' ' : '') + formattedVal + ' ' + op + ' ';
    }

    this.currentValue = '0';
    this.updateDisplay();
  }

  appendFunction(funcName) {
    if (this.currentValue === 'Error') return;

    const val = parseFloat(this.currentValue) || 0;
    let res = 0;

    switch (funcName) {
      case 'sqrt':
        if (val < 0) return this.setError();
        res = Math.sqrt(val);
        this.expression = `√(${this.currentValue})`;
        break;
      case 'square':
        res = Math.pow(val, 2);
        this.expression = `(${this.currentValue})²`;
        break;
      case 'reciprocal':
        if (val === 0) return this.setError();
        res = 1 / val;
        this.expression = `1/(${this.currentValue})`;
        break;
      case 'sin':
        res = this.isRad ? Math.sin(val) : Math.sin(val * (Math.PI / 180));
        this.expression = `sin(${this.currentValue})`;
        break;
      case 'cos':
        res = this.isRad ? Math.cos(val) : Math.cos(val * (Math.PI / 180));
        this.expression = `cos(${this.currentValue})`;
        break;
      case 'tan':
        res = this.isRad ? Math.tan(val) : Math.tan(val * (Math.PI / 180));
        this.expression = `tan(${this.currentValue})`;
        break;
      case 'log':
        if (val <= 0) return this.setError();
        res = Math.log10(val);
        this.expression = `log(${this.currentValue})`;
        break;
      case 'ln':
        if (val <= 0) return this.setError();
        res = Math.log(val);
        this.expression = `ln(${this.currentValue})`;
        break;
      case 'pi':
        this.currentValue = Math.PI.toString();
        this.updateDisplay();
        return;
      case 'e':
        this.currentValue = Math.E.toString();
        this.updateDisplay();
        return;
      case 'factorial':
        if (val < 0 || !Number.isInteger(val)) return this.setError();
        res = this.factorial(val);
        this.expression = `${val}!`;
        break;
      default:
        return;
    }

    res = Number(res.toFixed(10));
    this.currentValue = res.toString();
    this.shouldResetInput = true;
    this.updateDisplay();
  }

  setError() {
    this.currentValue = 'Error';
    this.updateDisplay();
  }

  factorial(n) {
    if (n === 0 || n === 1) return 1;
    let acc = 1;
    for (let i = 2; i <= n; i++) acc *= i;
    return acc;
  }

  toggleSign() {
    if (this.currentValue === '0' || this.currentValue === 'Error') return;
    if (this.currentValue.startsWith('-')) {
      this.currentValue = this.currentValue.substring(1);
    } else {
      this.currentValue = '-' + this.currentValue;
    }
    this.updateDisplay();
  }

  calculatePercentage() {
    if (this.currentValue === 'Error') return;
    const val = parseFloat(this.currentValue) || 0;
    this.currentValue = (val / 100).toString();
    this.updateDisplay();
  }

  backspace() {
    if (this.shouldResetInput || this.currentValue === 'Error') {
      this.currentValue = '0';
      this.shouldResetInput = false;
      this.updateDisplay();
      return;
    }

    if (this.currentValue.length > 1) {
      this.currentValue = this.currentValue.slice(0, -1);
      if (this.currentValue === '-') this.currentValue = '0';
    } else {
      this.currentValue = '0';
    }
    this.updateDisplay();
  }

  clearAll() {
    this.expression = '';
    this.currentValue = '0';
    this.shouldResetInput = false;
    this.updateDisplay();
  }

  clearEntry() {
    this.currentValue = '0';
    this.updateDisplay();
  }

  calculateResult() {
    if (this.currentValue === 'Error') return;

    let fullExpr = this.expression + (this.shouldResetInput ? '' : this.currentValue);
    if (!fullExpr.trim()) return;

    try {
      let evalExpr = fullExpr
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/%/g, '/100')
        .replace(/\^/g, '**');

      if (/[^0-9\+\-\*\/\%\.\(\)\s\*\*\^]/.test(evalExpr)) {
        throw new Error('Invalid Expression');
      }

      let rawResult = Function(`'use strict'; return (${evalExpr})`)();

      if (!isFinite(rawResult) || isNaN(rawResult)) {
        this.currentValue = 'Error';
      } else {
        let resNum = Number(parseFloat(rawResult).toFixed(10));
        let finalResultStr = resNum.toString();

        this.addHistory(fullExpr, finalResultStr);

        this.expression = fullExpr + ' =';
        this.currentValue = finalResultStr;
        this.shouldResetInput = true;
      }
    } catch (e) {
      this.currentValue = 'Error';
    }

    this.updateDisplay();
  }

  // Memory Functions
  memoryClear() {
    this.memoryValue = 0;
    this.updateDisplay();
    showToast('تم مسح الذاكرة (MC)', 'info');
  }

  memoryRecall() {
    this.currentValue = this.memoryValue.toString();
    this.shouldResetInput = true;
    this.updateDisplay();
  }

  memoryAdd() {
    const val = parseFloat(this.currentValue) || 0;
    this.memoryValue += val;
    this.shouldResetInput = true;
    this.updateDisplay();
    showToast('تمت الإضافة للذاكرة (M+)', 'success');
  }

  memorySubtract() {
    const val = parseFloat(this.currentValue) || 0;
    this.memoryValue -= val;
    this.shouldResetInput = true;
    this.updateDisplay();
    showToast('تم الخصم من الذاكرة (M-)', 'info');
  }

  // History Log
  addHistory(expr, result) {
    const item = {
      id: Date.now(),
      expression: expr,
      result: result,
      time: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })
    };

    this.history.unshift(item);
    if (this.history.length > 20) this.history.pop();

    localStorage.setItem('calc_history', JSON.stringify(this.history));
    this.renderHistory();
  }

  renderHistory() {
    const historyList = document.getElementById('history-list');
    const emptyState = document.getElementById('history-empty');
    if (!historyList) return;

    if (this.history.length === 0) {
      if (emptyState) emptyState.classList.remove('hidden');
      historyList.innerHTML = '';
      return;
    }

    if (emptyState) emptyState.classList.add('hidden');

    historyList.innerHTML = this.history.map(item => `
      <div data-res="${item.result}" class="history-item p-3 rounded-2xl bg-zinc-100/90 dark:bg-zinc-900/90 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-zinc-200/60 dark:border-zinc-800/60 cursor-pointer transition-all">
        <div class="text-xs text-zinc-400 dark:text-zinc-500 font-mono text-left" dir="ltr">${item.expression} =</div>
        <div class="text-base font-bold text-zinc-800 dark:text-zinc-100 text-left font-mono text-emerald-600 dark:text-emerald-400" dir="ltr">${item.result}</div>
      </div>
    `).join('');

    const historyItems = historyList.querySelectorAll('.history-item');
    historyItems.forEach(elem => {
      elem.addEventListener('click', () => {
        const restoredRes = elem.getAttribute('data-res');
        this.currentValue = restoredRes;
        this.shouldResetInput = true;
        this.updateDisplay();
        showToast('تم استعادة النتيجة للحاسبة', 'success');
      });
    });
  }

  clearHistory() {
    this.history = [];
    localStorage.removeItem('calc_history');
    this.renderHistory();
    showToast('تم مسح سجل الحسابات', 'info');
  }

  bindKeyboard() {
    document.addEventListener('keydown', (e) => {
      if (['0','1','2','3','4','5','6','7','8','9','.','+','-','*','/','%','=','Enter','Backspace','Escape'].includes(e.key)) {
        if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      }

      if (e.key >= '0' && e.key <= '9') {
        this.appendDigit(e.key);
      } else if (e.key === '.') {
        this.appendDigit('.');
      } else if (e.key === '+') {
        this.appendOperator('+');
      } else if (e.key === '-') {
        this.appendOperator('-');
      } else if (e.key === '*') {
        this.appendOperator('×');
      } else if (e.key === '/') {
        e.preventDefault();
        this.appendOperator('÷');
      } else if (e.key === '%') {
        this.calculatePercentage();
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        this.calculateResult();
      } else if (e.key === 'Backspace') {
        this.backspace();
      } else if (e.key === 'Escape') {
        this.clearAll();
      }
    });
  }

  bindEvents() {
    const btnStandard = document.getElementById('mode-standard');
    const btnScientific = document.getElementById('mode-scientific');
    const scientificPanel = document.getElementById('scientific-panel');

    if (btnStandard && btnScientific) {
      btnStandard.addEventListener('click', () => {
        this.isScientific = false;
        btnStandard.classList.add('bg-emerald-600', 'text-white');
        btnStandard.classList.remove('text-zinc-600', 'dark:text-zinc-400');
        btnScientific.classList.remove('bg-emerald-600', 'text-white');
        btnScientific.classList.add('text-zinc-600', 'dark:text-zinc-400');
        if (scientificPanel) scientificPanel.classList.add('hidden');
      });

      btnScientific.addEventListener('click', () => {
        this.isScientific = true;
        btnScientific.classList.add('bg-emerald-600', 'text-white');
        btnScientific.classList.remove('text-zinc-600', 'dark:text-zinc-400');
        btnStandard.classList.remove('bg-emerald-600', 'text-white');
        btnStandard.classList.add('text-zinc-600', 'dark:text-zinc-400');
        if (scientificPanel) {
          scientificPanel.classList.remove('hidden');
          scientificPanel.classList.add('animate-fade-in');
        }
      });
    }

    const angleBtn = document.getElementById('angle-unit-btn');
    if (angleBtn) {
      angleBtn.addEventListener('click', () => {
        this.isRad = !this.isRad;
        this.updateDisplay();
        showToast(this.isRad ? 'الوضع الزاوي: الراديان (RAD)' : 'الوضع الزاوي: الدرجات (DEG)', 'info');
      });
    }

    const historyToggleBtn = document.getElementById('history-toggle-btn');
    const historyDrawer = document.getElementById('history-drawer');
    const closeHistoryBtn = document.getElementById('close-history-btn');
    const clearHistoryBtn = document.getElementById('clear-history-btn');

    if (historyToggleBtn && historyDrawer) {
      historyToggleBtn.addEventListener('click', () => {
        historyDrawer.classList.toggle('hidden');
      });
    }
    if (closeHistoryBtn && historyDrawer) {
      closeHistoryBtn.addEventListener('click', () => {
        historyDrawer.classList.add('hidden');
      });
    }
    if (clearHistoryBtn) {
      clearHistoryBtn.addEventListener('click', () => this.clearHistory());
    }

    const keypad = document.getElementById('keypad-matrix');
    if (keypad) {
      keypad.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;

        const action = btn.getAttribute('data-action');
        const val = btn.getAttribute('data-val');

        btn.classList.add('btn-active');
        setTimeout(() => btn.classList.remove('btn-active'), 150);

        switch (action) {
          case 'digit': this.appendDigit(val); break;
          case 'operator': this.appendOperator(val); break;
          case 'func': this.appendFunction(val); break;
          case 'equals': this.calculateResult(); break;
          case 'clear': this.clearAll(); break;
          case 'clear-entry': this.clearEntry(); break;
          case 'backspace': this.backspace(); break;
          case 'toggle-sign': this.toggleSign(); break;
          case 'percent': this.calculatePercentage(); break;
          case 'mc': this.memoryClear(); break;
          case 'mr': this.memoryRecall(); break;
          case 'm-plus': this.memoryAdd(); break;
          case 'm-minus': this.memorySubtract(); break;
        }
      });
    }
  }
}

function initDarkMode() {
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');

  const isDark = localStorage.getItem('color-theme') === 'dark' || 
    (!('color-theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);

  if (isDark) {
    document.documentElement.classList.add('dark');
    if (themeIcon) themeIcon.setAttribute('data-lucide', 'sun');
  } else {
    document.documentElement.classList.remove('dark');
    if (themeIcon) themeIcon.setAttribute('data-lucide', 'moon');
  }
  if (window.lucide) lucide.createIcons();

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      if (document.documentElement.classList.contains('dark')) {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('color-theme', 'light');
        if (themeIcon) themeIcon.setAttribute('data-lucide', 'moon');
      } else {
        document.documentElement.classList.add('dark');
        localStorage.setItem('color-theme', 'dark');
        if (themeIcon) themeIcon.setAttribute('data-lucide', 'sun');
      }
      if (window.lucide) lucide.createIcons();
    });
  }
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  const bgClass = type === 'error' ? 'bg-rose-600' : type === 'success' ? 'bg-emerald-600' : 'bg-teal-600';

  toast.className = `${bgClass} text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 transition-all duration-300 animate-fade-in text-xs font-bold`;
  toast.innerHTML = `<span>${message}</span>`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('opacity-0');
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

let calcApp = null;
document.addEventListener('DOMContentLoaded', () => {
  calcApp = new CalculatorEngine();
});
