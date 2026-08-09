/* ============================================================
   GOOGLII SCIENTIFIC CALCULATOR - COMPLETE SCRIPT
   ============================================================ */

// ============================================================
// ===== STATE =====
// ============================================================
let currentInput = '0';
let previousInput = '';
let operator = null;
let shouldResetScreen = false;
let history = JSON.parse(localStorage.getItem('sciHistory')) || [];
let memory = 0;
let hasMemory = false;
let isDegree = true;
let currentMode = 'basic';
let expression = '';

// ============================================================
// ===== DOM REFS =====
// ============================================================
const resultDisplay = document.getElementById('result');
const expressionDisplay = document.getElementById('expression');
const historyList = document.getElementById('historyList');
const historyPanel = document.getElementById('historyPanel');
const historyToggle = document.getElementById('historyToggle');
const clearHistoryBtn = document.getElementById('clearHistory');
const memoryDisplay = document.getElementById('memoryDisplay');
const angleDisplay = document.getElementById('angleDisplay');
const angleToggle = document.getElementById('angleToggle');
const modeTitle = document.getElementById('modeTitle');
const scientificButtons = document.getElementById('scientificButtons');
const converterPanel = document.getElementById('converterPanel');
const memoryBtn = document.getElementById('memoryBtn');

// ============================================================
// ===== UPDATE DISPLAY =====
// ============================================================
function updateDisplay() {
    let displayValue = currentInput;
    if (displayValue.length > 14) {
        displayValue = parseFloat(displayValue).toExponential(6);
    }
    resultDisplay.textContent = displayValue;
    resultDisplay.classList.remove('error');
    memoryDisplay.classList.toggle('show', hasMemory);
}

function updateExpression() {
    if (operator && previousInput) {
        const opSymbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
        expressionDisplay.textContent = `${previousInput} ${opSymbols[operator] || operator}`;
    } else {
        expressionDisplay.textContent = expression || '';
    }
}

// ============================================================
// ===== INPUT HANDLING =====
// ============================================================
function inputNumber(value) {
    if (shouldResetScreen) {
        currentInput = '0';
        shouldResetScreen = false;
    }
    if (value === '.' && currentInput.includes('.')) return;
    if (currentInput === '0' && value !== '.') {
        currentInput = value;
    } else {
        currentInput += value;
    }
    updateDisplay();
}

function inputOperator(op) {
    if (operator && !shouldResetScreen) {
        calculate();
    }
    previousInput = currentInput;
    operator = op;
    shouldResetScreen = true;
    updateExpression();
    // Highlight active operator
    document.querySelectorAll('.btn-operator').forEach(btn => {
        btn.style.background = '';
        if (btn.dataset.action === op) {
            btn.style.background = 'rgba(108, 99, 255, 0.3)';
        }
    });
}

function calculate() {
    if (!operator || !previousInput) return;
    const prev = parseFloat(previousInput);
    const curr = parseFloat(currentInput);
    if (isNaN(prev) || isNaN(curr)) return;

    let result;
    const opSymbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };

    switch (operator) {
        case 'add': result = prev + curr; break;
        case 'subtract': result = prev - curr; break;
        case 'multiply': result = prev * curr; break;
        case 'divide':
            if (curr === 0) {
                resultDisplay.textContent = 'Error';
                resultDisplay.classList.add('error');
                resetCalculator();
                return;
            }
            result = prev / curr;
            break;
        default: return;
    }

    result = parseFloat(result.toFixed(10));
    const expr = `${previousInput} ${opSymbols[operator]} ${currentInput}`;
    addHistory(expr, result);
    currentInput = String(result);
    operator = null;
    previousInput = '';
    shouldResetScreen = true;
    updateDisplay();
    updateExpression();
    document.querySelectorAll('.btn-operator').forEach(btn => btn.style.background = '');
}

function calculatePercentage() {
    const num = parseFloat(currentInput);
    if (isNaN(num)) return;
    currentInput = String(num / 100);
    updateDisplay();
}

function backspace() {
    if (shouldResetScreen) return;
    if (currentInput.length <= 1) {
        currentInput = '0';
    } else {
        currentInput = currentInput.slice(0, -1);
    }
    updateDisplay();
}

function clearAll() {
    resetCalculator();
    updateDisplay();
    updateExpression();
}

function resetCalculator() {
    currentInput = '0';
    previousInput = '';
    operator = null;
    shouldResetScreen = false;
    expression = '';
    document.querySelectorAll('.btn-operator').forEach(btn => btn.style.background = '');
}

// ============================================================
// ===== SCIENTIFIC FUNCTIONS =====
// ============================================================
function scientificFunction(action) {
    const num = parseFloat(currentInput);
    if (isNaN(num) && action !== 'pi' && action !== 'e') return;

    let result;
    let expr = '';

    const toRad = (deg) => deg * (Math.PI / 180);
    const toDeg = (rad) => rad * (180 / Math.PI);

    switch (action) {
        case 'sin':
            result = isDegree ? Math.sin(toRad(num)) : Math.sin(num);
            expr = `sin(${currentInput})`;
            break;
        case 'cos':
            result = isDegree ? Math.cos(toRad(num)) : Math.cos(num);
            expr = `cos(${currentInput})`;
            break;
        case 'tan':
            result = isDegree ? Math.tan(toRad(num)) : Math.tan(num);
            expr = `tan(${currentInput})`;
            break;
        case 'log':
            if (num <= 0) { showError(); return; }
            result = Math.log10(num);
            expr = `log(${currentInput})`;
            break;
        case 'ln':
            if (num <= 0) { showError(); return; }
            result = Math.log(num);
            expr = `ln(${currentInput})`;
            break;
        case 'sqrt':
            if (num < 0) { showError(); return; }
            result = Math.sqrt(num);
            expr = `√(${currentInput})`;
            break;
        case 'square':
            result = num * num;
            expr = `(${currentInput})²`;
            break;
        case 'cube':
            result = num * num * num;
            expr = `(${currentInput})³`;
            break;
        case 'power':
            // Will be handled differently
            return;
        case 'factorial':
            if (num < 0 || !Number.isInteger(num)) { showError(); return; }
            result = factorial(num);
            expr = `${currentInput}!`;
            break;
        case 'inv':
            if (num === 0) { showError(); return; }
            result = 1 / num;
            expr = `1/(${currentInput})`;
            break;
        case 'pi':
            result = Math.PI;
            expr = 'π';
            break;
        case 'e':
            result = Math.E;
            expr = 'e';
            break;
        case 'exp':
            result = Math.exp(num);
            expr = `e^(${currentInput})`;
            break;
        case 'sinh':
            result = Math.sinh(num);
            expr = `sinh(${currentInput})`;
            break;
        case 'cosh':
            result = Math.cosh(num);
            expr = `cosh(${currentInput})`;
            break;
        case 'tanh':
            result = Math.tanh(num);
            expr = `tanh(${currentInput})`;
            break;
        case 'abs':
            result = Math.abs(num);
            expr = `|${currentInput}|`;
            break;
        default:
            return;
    }

    if (result !== undefined && !isNaN(result)) {
        result = parseFloat(result.toFixed(10));
        addHistory(expr, result);
        currentInput = String(result);
        shouldResetScreen = true;
        updateDisplay();
        updateExpression();
    }
}

function factorial(n) {
    if (n === 0 || n === 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) result *= i;
    return result;
}

function showError() {
    resultDisplay.textContent = 'Error';
    resultDisplay.classList.add('error');
    setTimeout(() => {
        resultDisplay.classList.remove('error');
        updateDisplay();
    }, 1500);
}

// ============================================================
// ===== POWER FUNCTION =====
// ============================================================
let powerMode = false;
let powerBase = '';

function startPower() {
    powerMode = true;
    powerBase = currentInput;
    expression = `${currentInput} ^`;
    shouldResetScreen = true;
    updateExpression();
}

function finishPower() {
    if (!powerMode) return;
    const base = parseFloat(powerBase);
    const exp = parseFloat(currentInput);
    if (isNaN(base) || isNaN(exp)) return;
    const result = Math.pow(base, exp);
    addHistory(`${powerBase} ^ ${currentInput}`, result);
    currentInput = String(parseFloat(result.toFixed(10)));
    powerMode = false;
    powerBase = '';
    shouldResetScreen = true;
    updateDisplay();
    updateExpression();
}

// ============================================================
// ===== HISTORY =====
// ============================================================
function addHistory(expr, result) {
    history.unshift({ expression: expr, result: result });
    if (history.length > 50) history.pop();
    localStorage.setItem('sciHistory', JSON.stringify(history));
    renderHistory();
}

function renderHistory() {
    if (history.length === 0) {
        historyList.innerHTML = '<p class="empty-history">No calculations yet</p>';
        return;
    }
    historyList.innerHTML = history.map((item, index) => `
        <div class="history-item" data-index="${index}">
            <span class="h-expr">${item.expression}</span>
            <span class="h-result">= ${item.result}</span>
        </div>
    `).join('');

    document.querySelectorAll('.history-item').forEach(el => {
        el.addEventListener('click', function() {
            const idx = parseInt(this.dataset.index);
            const item = history[idx];
            if (item) {
                currentInput = String(item.result);
                shouldResetScreen = true;
                updateDisplay();
                closeHistory();
            }
        });
    });
}

function clearHistory() {
    history = [];
    localStorage.removeItem('sciHistory');
    renderHistory();
}

function toggleHistory() {
    historyPanel.classList.toggle('open');
    if (historyPanel.classList.contains('open')) renderHistory();
}

function closeHistory() {
    historyPanel.classList.remove('open');
}

// ============================================================
// ===== MEMORY =====
// ============================================================
function memoryAdd() {
    const val = parseFloat(currentInput);
    if (!isNaN(val)) {
        memory += val;
        hasMemory = true;
        memoryDisplay.classList.add('show');
    }
}

function memorySubtract() {
    const val = parseFloat(currentInput);
    if (!isNaN(val)) {
        memory -= val;
        hasMemory = true;
        memoryDisplay.classList.add('show');
    }
}

function memoryRecall() {
    if (hasMemory) {
        currentInput = String(memory);
        shouldResetScreen = true;
        updateDisplay();
    }
}

function memoryClear() {
    memory = 0;
    hasMemory = false;
    memoryDisplay.classList.remove('show');
}

// Memory menu
memoryBtn.addEventListener('click', function() {
    const actions = ['Add (M+)', 'Subtract (M-)', 'Recall (MR)', 'Clear (MC)'];
    const choice = prompt(`Memory: ${memory}\n\n1. Add (M+)\n2. Subtract (M-)\n3. Recall (MR)\n4. Clear (MC)`);
    if (choice === '1') memoryAdd();
    else if (choice === '2') memorySubtract();
    else if (choice === '3') memoryRecall();
    else if (choice === '4') memoryClear();
});

// ============================================================
// ===== MODE SWITCHING =====
// ============================================================
document.querySelectorAll('.sidebar-nav a').forEach(link => {
    link.addEventListener('click', function() {
        document.querySelectorAll('.sidebar-nav a').forEach(l => l.classList.remove('active'));
        this.classList.add('active');

        const mode = this.dataset.mode;
        currentMode = mode;

        // Reset display
        resetCalculator();
        updateDisplay();
        updateExpression();

        // Hide/Show sections
        scientificButtons.classList.toggle('active', mode === 'scientific');
        converterPanel.classList.toggle('active', mode === 'converter');

        // Update title
        const titles = {
            basic: 'Basic Calculator',
            scientific: 'Scientific Calculator',
            programmer: 'Programmer Calculator',
            converter: 'Unit Converter'
        };
        modeTitle.textContent = titles[mode] || 'Calculator';

        // Show/hide scientific buttons in basic mode
        if (mode === 'basic') {
            scientificButtons.classList.remove('active');
            converterPanel.classList.remove('active');
        }
    });
});

// ============================================================
// ===== ANGLE TOGGLE =====
// ============================================================
angleToggle.addEventListener('click', function() {
    isDegree = !isDegree;
    this.textContent = isDegree ? 'DEG' : 'RAD';
    angleDisplay.textContent = isDegree ? 'DEG' : 'RAD';
    this.classList.toggle('active', !isDegree);
});

// ============================================================
// ===== CONVERTER =====
// ============================================================
const conversionRates = {
    cm: 1,
    m: 100,
    km: 100000,
    in: 2.54,
    ft: 30.48,
    yd: 91.44,
    mi: 160934.4
};

document.getElementById('convertBtn').addEventListener('click', function() {
    const from = document.getElementById('convertFrom').value;
    const to = document.getElementById('convertTo').value;
    const value = parseFloat(document.getElementById('convertInput').value);

    if (isNaN(value)) {
        document.getElementById('convertResult').textContent = 'Enter a valid number';
        return;
    }

    const result = (value * conversionRates[from]) / conversionRates[to];
    document.getElementById('convertResult').textContent = `${value} ${from} = ${result.toFixed(6)} ${to}`;
});

document.getElementById('convertInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') document.getElementById('convertBtn').click();
});

// ============================================================
// ===== KEYBOARD SUPPORT =====
// ============================================================
document.addEventListener('keydown', function(e) {
    const key = e.key;

    // Don't interfere with converter inputs
    if (e.target.tagName === 'INPUT' && e.target.id === 'convertInput') return;

    if (key >= '0' && key <= '9') { e.preventDefault(); inputNumber(key); }
    else if (key === '.') { e.preventDefault(); inputNumber('.'); }
    else if (key === '+') { e.preventDefault(); inputOperator('add'); }
    else if (key === '-') { e.preventDefault(); inputOperator('subtract'); }
    else if (key === '*') { e.preventDefault(); inputOperator('multiply'); }
    else if (key === '/') { e.preventDefault(); inputOperator('divide'); }
    else if (key === 'Enter' || key === '=') { e.preventDefault(); calculate(); }
    else if (key === 'Backspace') { e.preventDefault(); backspace(); }
    else if (key === 'Escape') { e.preventDefault(); clearAll(); }
    else if (key === '%') { e.preventDefault(); calculatePercentage(); }
    else if (key === 'p' || key === 'P') { e.preventDefault(); scientificFunction('pi'); }
    else if (key === 'e') { e.preventDefault(); scientificFunction('e'); }
});

// ============================================================
// ===== BUTTON EVENTS =====
// ============================================================
document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function() {
        if (this.classList.contains('btn-number')) {
            inputNumber(this.dataset.value);
        } else if (this.classList.contains('btn-operator')) {
            const action = this.dataset.action;
            if (action === 'calculate') {
                calculate();
            } else {
                inputOperator(action);
            }
        } else if (this.classList.contains('btn-function')) {
            const action = this.dataset.action;
            if (action === 'clear') clearAll();
            else if (action === 'backspace') backspace();
            else if (action === 'percent') calculatePercentage();
        }
    });
});

// Scientific buttons
document.querySelectorAll('.sci-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const action = this.dataset.action;
        if (action === 'power') {
            startPower();
        } else if (action === 'calculate') {
            if (powerMode) finishPower();
        } else {
            scientificFunction(action);
        }
    });
});

// ============================================================
// ===== TOAST =====
// ============================================================
function showToast(message) {
    const existing = document.querySelector('.calc-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'calc-toast';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
        background: var(--primary); color: white; padding: 12px 28px;
        border-radius: 12px; font-size: 14px; font-weight: 500;
        z-index: 9999; animation: toastIn 0.3s ease;
        box-shadow: 0 8px 30px rgba(0,0,0,0.4);
    `;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = '0.3s';
        setTimeout(() => toast.remove(), 300);
    }, 2000);
}

// Toast animation
const styleEl = document.createElement('style');
styleEl.textContent = `
    @keyframes toastIn {
        from { opacity: 0; transform: translateX(-50%) translateY(20px); }
        to { opacity: 1; transform: translateX(-50%) translateY(0); }
    }
`;
document.head.appendChild(styleEl);

// ============================================================
// ===== THEME TOGGLE =====
// ============================================================
document.getElementById('themeToggle').addEventListener('click', function() {
    document.body.classList.toggle('light-mode');
    const icon = this.querySelector('i');
    icon.classList.toggle('fa-moon');
    icon.classList.toggle('fa-sun');
    showToast(document.body.classList.contains('light-mode') ? '☀️ Light mode' : '🌙 Dark mode');
});

// ============================================================
// ===== HISTORY EVENTS =====
// ============================================================
historyToggle.addEventListener('click', toggleHistory);
clearHistoryBtn.addEventListener('click', clearHistory);

document.addEventListener('click', function(e) {
    if (!e.target.closest('.history-panel') &&
        !e.target.closest('#historyToggle') &&
        historyPanel.classList.contains('open')) {
        closeHistory();
    }
});

// ============================================================
// ===== INIT =====
// ============================================================
renderHistory();
updateDisplay();
updateExpression();

console.log('%c🧮 Googlii Scientific Calculator', 'color:#6C63FF;font-size:24px;font-weight:bold;');
console.log('%c✅ Premium Scientific Calculator Loaded', 'color:#8B83FF;font-size:14px;');
console.log('%c📌 Modes: Basic | Scientific | Programmer | Converter', 'color:#b3b3b3;font-size:12px;');
console.log('%c🔢 Shortcuts: 0-9, + - * /, Enter=Calculate, Backspace, Escape=Clear', 'color:#b3b3b3;font-size:12px;');