// Simple calculator logic
(() => {
  const displayEl = document.getElementById('display');
  const keys = document.querySelectorAll('.key');
  let expression = '';
  let lastWasEquals = false;

  const isOperator = ch => ['+', '-', '×', '÷', '−'].includes(ch);
  const sanitizeForEval = expr => expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');

  function updateDisplay() {
    displayEl.textContent = expression === '' ? '0' : expression;
  }

  function clearAll() {
    expression = '';
    lastWasEquals = false;
    updateDisplay();
  }

  function backspace() {
    if (lastWasEquals) {
      expression = '';
      lastWasEquals = false;
    } else {
      expression = expression.slice(0, -1);
    }
    updateDisplay();
  }

  function appendDigit(d) {
    if (lastWasEquals) {
      // start new expression after equals when a digit is pressed
      expression = '';
      lastWasEquals = false;
    }

    // prevent multiple leading zeros
    const parts = splitExpression(expression);
    const last = parts.length ? parts[parts.length - 1] : '';
    if (d === '.' && last.includes('.')) return; // single decimal per number

    // prevent number from starting with many zeros like "00"
    if (last === '0' && d === '0') return;
    if (last === '0' && d !== '.' && !isOperator(last)) {
      // replace leading zero with digit (unless decimal)
      expression = expression.slice(0, -1) + d;
    } else {
      expression += d;
    }
    updateDisplay();
  }

  function appendOperator(op) {
    if (expression === '' && op === '-') {
      // allow starting negative numbers
      expression = '−';
      updateDisplay();
      return;
    }
    if (expression === '') return;

    const lastChar = expression.slice(-1);
    if (isOperator(lastChar)) {
      // replace operator
      expression = expression.slice(0, -1) + op;
    } else {
      expression += op;
    }
    lastWasEquals = false;
    updateDisplay();
  }

  function compute() {
    if (expression === '') return;
    // Prevent ending with operator
    let expr = expression;
    if (isOperator(expr.slice(-1))) expr = expr.slice(0, -1);

    const sanitized = sanitizeForEval(expr).replace(/−/g, '-');

    try {
      // Evaluate safely enough for simple calculator use
      // eslint-disable-next-line no-new-func
      const result = Function('"use strict";return (' + sanitized + ')')();
      expression = String(result);
      lastWasEquals = true;
      updateDisplay();
    } catch (e) {
      expression = 'Error';
      lastWasEquals = true;
      updateDisplay();
      setTimeout(() => { expression = ''; updateDisplay(); }, 1200);
    }
  }

  function splitExpression(expr) {
    // split by operators (including our special minus symbol)
    return expr.split(/(?=[+\-×÷−])|(?<=[+\-×÷−])/).filter(Boolean).reduce((acc, token) => {
      if (isOperator(token)) {
        acc.push(token);
      } else {
        // merge consecutive numeric tokens
        if (!acc.length || isOperator(acc[acc.length - 1])) acc.push(token);
        else acc[acc.length - 1] += token;
      }
      return acc;
    }, []);
  }

  // Button clicks
  keys.forEach(key => {
    key.addEventListener('click', () => {
      const action = key.dataset.action;
      const value = key.dataset.value;

      if (action === 'clear') clearAll();
      else if (action === 'backspace') backspace();
      else if (action === 'equals') compute();
      else if (key.classList.contains('digit')) appendDigit(value);
      else if (key.classList.contains('operator')) appendOperator(value);
    });
  });

  // Keyboard support
  window.addEventListener('keydown', (ev) => {
    const key = ev.key;
    if ((key >= '0' && key <= '9')) {
      appendDigit(key);
      ev.preventDefault();
    } else if (key === '.' || key === ',') {
      appendDigit('.');
      ev.preventDefault();
    } else if (key === '+' || key === '-') {
      appendOperator(key === '-' ? '−' : '+');
      ev.preventDefault();
    } else if (key === '*' || key === 'x' || key === 'X') {
      appendOperator('×');
      ev.preventDefault();
    } else if (key === '/') {
      appendOperator('÷');
      ev.preventDefault();
    } else if (key === 'Enter' || key === '=') {
      compute();
      ev.preventDefault();
    } else if (key === 'Backspace') {
      backspace();
      ev.preventDefault();
    } else if (key === 'Escape') {
      clearAll();
      ev.preventDefault();
    }
  });

  // initialize
  updateDisplay();
})();
