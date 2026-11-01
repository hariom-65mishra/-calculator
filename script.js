// ==================== CALCULATOR STATE ====================
class Calculator {
    constructor() {
        this.currentDisplay = '0';
        this.previousDisplay = '';
        this.operation = null;
        this.waitingForOperand = false;
        this.lastAnswer = 0;
        this.shouldResetDisplay = false;
        this.openParentheses = 0;

        // DOM Elements
        this.currentDisplayElement = document.getElementById('currentDisplay');
        this.previousDisplayElement = document.getElementById('previousDisplay');

        this.init();
    }

    // ==================== INITIALIZATION ====================
    init() {
        this.attachEventListeners();
        this.attachKeyboardListeners();
        this.updateDisplay();
    }

    // ==================== EVENT LISTENERS ====================
    attachEventListeners() {
        // Number buttons
        document.querySelectorAll('[data-number]').forEach(button => {
            button.addEventListener('click', (e) => {
                this.handleNumber(e.target.dataset.number || e.target.dataset.action);
                this.animateButton(e.target);
            });
        });

        // Operator buttons
        document.querySelectorAll('[data-operator]').forEach(button => {
            button.addEventListener('click', (e) => {
                this.handleOperator(e.target.dataset.operator);
                this.animateButton(e.target);
            });
        });

        // Action buttons
        document.querySelectorAll('[data-action]').forEach(button => {
            button.addEventListener('click', (e) => {
                this.handleAction(e.target.dataset.action);
                this.animateButton(e.target);
            });
        });
    }

    attachKeyboardListeners() {
        document.addEventListener('keydown', (e) => {
            e.preventDefault();

            // Numbers and decimal
            if (/^[0-9.]$/.test(e.key)) {
                this.handleNumber(e.key);
            }

            // Operators
            if (['+', '-', '*', '/', '%'].includes(e.key)) {
                this.handleOperator(e.key);
            }

            // Special keys
            if (e.key === 'Enter' || e.key === '=') {
                this.handleAction('equals');
            }

            if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') {
                this.handleAction('clear');
            }

            if (e.key === 'Backspace') {
                this.handleAction('backspace');
            }

            if (e.key === '(' || e.key === ')') {
                this.handleAction(e.key);
            }
        });
    }

    // ==================== BUTTON ANIMATION ====================
    animateButton(button) {
        button.classList.add('pressed');
        setTimeout(() => button.classList.remove('pressed'), 200);
    }

    // ==================== DISPLAY UPDATE ====================
    updateDisplay() {
        this.currentDisplayElement.textContent = this.currentDisplay;
        this.previousDisplayElement.textContent = this.previousDisplay;
    }

    // ==================== NUMBER HANDLING ====================
    handleNumber(num) {
        if (num === 'ans') {
            this.currentDisplay = this.lastAnswer.toString();
            this.updateDisplay();
            return;
        }

        if (this.shouldResetDisplay) {
            this.currentDisplay = '';
            this.shouldResetDisplay = false;
        }

        if (this.currentDisplay === '0' && num !== '.') {
            this.currentDisplay = num;
        } else if (num === '.' && this.currentDisplay.includes('.')) {
            // Prevent multiple decimals in the last number
            const lastNumber = this.getLastNumber();
            if (lastNumber.includes('.')) return;
            this.currentDisplay += num;
        } else {
            this.currentDisplay += num;
        }

        this.updateDisplay();
    }

    getLastNumber() {
        const matches = this.currentDisplay.match(/[\d.]+$/);
        return matches ? matches[0] : '';
    }

    // ==================== OPERATOR HANDLING ====================
    handleOperator(operator) {
        if (this.shouldResetDisplay) {
            this.shouldResetDisplay = false;
        }

        const lastChar = this.currentDisplay.slice(-1);

        // Replace operator if last character is an operator
        if (['+', '-', '*', '/', '%'].includes(lastChar)) {
            this.currentDisplay = this.currentDisplay.slice(0, -1) + operator;
        } else {
            this.currentDisplay += operator;
        }

        this.updateDisplay();
    }

    // ==================== ACTION HANDLING ====================
    handleAction(action) {
        switch (action) {
            case 'clear':
                this.clear();
                break;
            case 'backspace':
                this.backspace();
                break;
            case 'equals':
                this.calculate();
                break;
            case '(':
            case ')':
                this.handleParentheses(action);
                break;
            case 'sin':
            case 'cos':
            case 'tan':
                this.handleTrigFunction(action);
                break;
            case 'log':
            case 'ln':
                this.handleLogFunction(action);
                break;
            case 'sqrt':
            case 'cbrt':
                this.handleRootFunction(action);
                break;
            case 'square':
            case 'cube':
            case 'power':
                this.handlePowerFunction(action);
                break;
            case 'pi':
                this.handleConstant('pi');
                break;
            case 'e':
                this.handleConstant('e');
                break;
            case 'negate':
                this.negate();
                break;
        }
    }

    // ==================== CALCULATOR OPERATIONS ====================
    clear() {
        this.currentDisplay = '0';
        this.previousDisplay = '';
        this.operation = null;
        this.waitingForOperand = false;
        this.shouldResetDisplay = false;
        this.openParentheses = 0;
        this.updateDisplay();
    }

    backspace() {
        if (this.shouldResetDisplay) {
            this.clear();
            return;
        }

        if (this.currentDisplay.length > 1) {
            this.currentDisplay = this.currentDisplay.slice(0, -1);
        } else {
            this.currentDisplay = '0';
        }
        this.updateDisplay();
    }

    handleParentheses(paren) {
        if (paren === '(') {
            const lastChar = this.currentDisplay.slice(-1);
            if (this.currentDisplay === '0') {
                this.currentDisplay = '(';
            } else if (['+', '-', '*', '/', '('].includes(lastChar)) {
                this.currentDisplay += '(';
            } else {
                this.currentDisplay += '*(';
            }
            this.openParentheses++;
        } else if (paren === ')') {
            if (this.openParentheses > 0) {
                this.currentDisplay += ')';
                this.openParentheses--;
            }
        }
        this.updateDisplay();
    }

    handleTrigFunction(func) {
        const lastNumber = this.getLastNumber();
        if (lastNumber) {
            const value = parseFloat(lastNumber);
            let result;

            // Convert to radians
            const radians = value * (Math.PI / 180);

            switch (func) {
                case 'sin':
                    result = Math.sin(radians);
                    break;
                case 'cos':
                    result = Math.cos(radians);
                    break;
                case 'tan':
                    result = Math.tan(radians);
                    break;
            }

            result = this.formatResult(result);
            this.currentDisplay = this.currentDisplay.slice(0, -lastNumber.length) + result;
        } else {
            this.currentDisplay += `${func}(`;
            this.openParentheses++;
        }
        this.updateDisplay();
    }

    handleLogFunction(func) {
        const lastNumber = this.getLastNumber();
        if (lastNumber) {
            const value = parseFloat(lastNumber);
            let result;

            if (value <= 0) {
                this.showError('Invalid input');
                return;
            }

            switch (func) {
                case 'log':
                    result = Math.log10(value);
                    break;
                case 'ln':
                    result = Math.log(value);
                    break;
            }

            result = this.formatResult(result);
            this.currentDisplay = this.currentDisplay.slice(0, -lastNumber.length) + result;
        } else {
            this.currentDisplay += `${func}(`;
            this.openParentheses++;
        }
        this.updateDisplay();
    }

    handleRootFunction(func) {
        const lastNumber = this.getLastNumber();
        if (lastNumber) {
            const value = parseFloat(lastNumber);
            let result;

            switch (func) {
                case 'sqrt':
                    if (value < 0) {
                        this.showError('Invalid input');
                        return;
                    }
                    result = Math.sqrt(value);
                    break;
                case 'cbrt':
                    result = Math.cbrt(value);
                    break;
            }

            result = this.formatResult(result);
            this.currentDisplay = this.currentDisplay.slice(0, -lastNumber.length) + result;
            this.updateDisplay();
        }
    }

    handlePowerFunction(func) {
        const lastNumber = this.getLastNumber();
        if (lastNumber) {
            const value = parseFloat(lastNumber);
            let result;

            switch (func) {
                case 'square':
                    result = Math.pow(value, 2);
                    break;
                case 'cube':
                    result = Math.pow(value, 3);
                    break;
                case 'power':
                    this.currentDisplay += '^';
                    this.updateDisplay();
                    return;
            }

            result = this.formatResult(result);
            this.currentDisplay = this.currentDisplay.slice(0, -lastNumber.length) + result;
            this.updateDisplay();
        }
    }

    handleConstant(constant) {
        if (this.shouldResetDisplay) {
            this.currentDisplay = '';
            this.shouldResetDisplay = false;
        }

        let value;
        switch (constant) {
            case 'pi':
                value = Math.PI;
                break;
            case 'e':
                value = Math.E;
                break;
        }

        if (this.currentDisplay === '0') {
            this.currentDisplay = value.toString();
        } else {
            const lastChar = this.currentDisplay.slice(-1);
            if (['+', '-', '*', '/', '(', '^'].includes(lastChar)) {
                this.currentDisplay += value;
            } else {
                this.currentDisplay += '*' + value;
            }
        }
        this.updateDisplay();
    }

    negate() {
        const lastNumber = this.getLastNumber();
        if (lastNumber) {
            const value = parseFloat(lastNumber);
            const negated = -value;
            this.currentDisplay = this.currentDisplay.slice(0, -lastNumber.length) + negated;
            this.updateDisplay();
        }
    }

    // ==================== CALCULATION ====================
    calculate() {
        try {
            this.previousDisplay = this.currentDisplay;

            // Close any open parentheses
            while (this.openParentheses > 0) {
                this.currentDisplay += ')';
                this.openParentheses--;
            }

            // Prepare expression for evaluation
            let expression = this.currentDisplay;

            // Replace mathematical symbols with JavaScript operators
            expression = expression.replace(/×/g, '*');
            expression = expression.replace(/÷/g, '/');
            expression = expression.replace(/−/g, '-');
            expression = expression.replace(/\^/g, '**');

            // Handle trigonometric functions
            expression = expression.replace(/sin\(/g, 'Math.sin(');
            expression = expression.replace(/cos\(/g, 'Math.cos(');
            expression = expression.replace(/tan\(/g, 'Math.tan(');
            expression = expression.replace(/log\(/g, 'Math.log10(');
            expression = expression.replace(/ln\(/g, 'Math.log(');

            // Convert degrees to radians for trig functions in expression
            expression = this.convertDegreesToRadians(expression);

            // Evaluate the expression
            const result = this.evaluateExpression(expression);

            if (!isFinite(result)) {
                this.showError('Math Error');
                return;
            }

            this.lastAnswer = result;
            this.currentDisplay = this.formatResult(result);
            this.shouldResetDisplay = true;
            this.updateDisplay();

        } catch (error) {
            this.showError('Syntax Error');
        }
    }

    evaluateExpression(expression) {
        // Safe evaluation using Function constructor
        // Note: In production, consider using a proper math expression parser
        try {
            const func = new Function('return ' + expression);
            return func();
        } catch (error) {
            throw new Error('Invalid expression');
        }
    }

    convertDegreesToRadians(expression) {
        // This is a simplified version - a more robust parser would be better
        return expression;
    }

    formatResult(result) {
        // Format result to reasonable precision
        if (Number.isInteger(result)) {
            return result.toString();
        }

        // Limit decimal places
        const formatted = parseFloat(result.toPrecision(12));

        // Remove trailing zeros
        return formatted.toString();
    }

    // ==================== ERROR HANDLING ====================
    showError(message) {
        this.previousDisplay = this.currentDisplay;
        this.currentDisplay = message;
        this.updateDisplay();

        // Shake animation
        this.currentDisplayElement.parentElement.classList.add('error-shake');
        setTimeout(() => {
            this.currentDisplayElement.parentElement.classList.remove('error-shake');
            this.clear();
        }, 1500);
    }
}

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    const calculator = new Calculator();

    // Add visual feedback for loaded state
    setTimeout(() => {
        document.querySelector('.calculator').style.opacity = '1';
    }, 100);
});

// ==================== UTILITY FUNCTIONS ====================
// Prevent context menu on calculator
document.addEventListener('contextmenu', (e) => {
    if (e.target.closest('.calculator')) {
        e.preventDefault();
    }
});

// Prevent text selection on buttons
document.addEventListener('selectstart', (e) => {
    if (e.target.closest('.btn')) {
        e.preventDefault();
    }
});
