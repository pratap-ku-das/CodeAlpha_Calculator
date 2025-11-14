class Calculator {
    constructor() {
        this.display = document.getElementById('display');
        this.currentInput = '0';
        this.previousInput = '';
        this.operator = null;
        this.shouldResetDisplay = false;
        
        this.initializeButtons();
        this.initializeKeyboard();
    }
    
    initializeButtons() {
        // Number buttons
        document.querySelectorAll('.btn-number').forEach(button => {
            button.addEventListener('click', () => {
                const number = button.getAttribute('data-number');
                this.handleNumber(number);
            });
        });
        
        // Operator buttons
        document.querySelectorAll('.btn-operator').forEach(button => {
            button.addEventListener('click', () => {
                const operator = button.getAttribute('data-operator');
                this.handleOperator(operator);
            });
        });
        
        // Action buttons
        document.querySelectorAll('.btn[data-action]').forEach(button => {
            button.addEventListener('click', () => {
                const action = button.getAttribute('data-action');
                this.handleAction(action);
            });
        });
    }
    
    initializeKeyboard() {
        document.addEventListener('keydown', (e) => {
            // Prevent default for calculator keys
            if (this.isCalculatorKey(e.key)) {
                e.preventDefault();
            }
            
            // Number keys (0-9)
            if (e.key >= '0' && e.key <= '9') {
                this.handleNumber(e.key);
            }
            
            // Decimal point
            else if (e.key === '.' || e.key === ',') {
                this.handleNumber('.');
            }
            
            // Operators
            else if (e.key === '+') {
                this.handleOperator('+');
            }
            else if (e.key === '-') {
                this.handleOperator('−');
            }
            else if (e.key === '*') {
                this.handleOperator('×');
            }
            else if (e.key === '/') {
                this.handleOperator('÷');
            }
            else if (e.key === '%') {
                this.handleOperator('%');
            }
            
            // Equals
            else if (e.key === 'Enter' || e.key === '=') {
                this.handleAction('equals');
            }
            
            // Clear
            else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') {
                this.handleAction('clear');
            }
            
            // Backspace
            else if (e.key === 'Backspace') {
                this.handleBackspace();
            }
        });
    }
    
    isCalculatorKey(key) {
        const calculatorKeys = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 
                               '.', ',', '+', '-', '*', '/', '%', '=', 'Enter', 
                               'Escape', 'c', 'C', 'Backspace'];
        return calculatorKeys.includes(key);
    }
    
    handleNumber(number) {
        if (this.shouldResetDisplay) {
            this.currentInput = '0';
            this.shouldResetDisplay = false;
        }
        
        if (number === '.') {
            if (this.currentInput.includes('.')) {
                return; // Prevent multiple decimal points
            }
            if (this.currentInput === '0' || this.currentInput === '') {
                this.currentInput = '0.';
            } else {
                this.currentInput += '.';
            }
        } else {
            if (this.currentInput === '0') {
                this.currentInput = number;
            } else {
                this.currentInput += number;
            }
        }
        
        this.updateDisplay();
    }
    
    handleOperator(op) {
        const inputValue = parseFloat(this.currentInput);
        
        if (this.previousInput === '') {
            this.previousInput = this.currentInput;
        } else if (this.operator && !this.shouldResetDisplay) {
            const result = this.calculate();
            this.currentInput = String(result);
            this.previousInput = this.currentInput;
            this.updateDisplay();
        }
        
        this.shouldResetDisplay = true;
        this.operator = op;
    }
    
    handleAction(action) {
        switch(action) {
            case 'clear':
                this.clear();
                break;
            case 'clear-entry':
                this.clearEntry();
                break;
            case 'equals':
                this.calculate();
                break;
        }
    }
    
    calculate() {
        if (this.operator === null || this.previousInput === '') {
            return;
        }
        
        const prev = parseFloat(this.previousInput);
        const current = parseFloat(this.currentInput);
        let result;
        
        try {
            switch(this.operator) {
                case '+':
                    result = prev + current;
                    break;
                case '−':
                    result = prev - current;
                    break;
                case '×':
                    result = prev * current;
                    break;
                case '÷':
                    if (current === 0) {
                        throw new Error('Division by zero');
                    }
                    result = prev / current;
                    break;
                case '%':
                    result = prev % current;
                    break;
                default:
                    return;
            }
            
            // Round to avoid floating point precision issues
            result = Math.round(result * 100000000) / 100000000;
            
            this.currentInput = String(result);
            this.previousInput = '';
            this.operator = null;
            this.shouldResetDisplay = true;
            this.updateDisplay();
            
            return result;
        } catch (error) {
            this.displayError();
            return 0;
        }
    }
    
    clear() {
        this.currentInput = '0';
        this.previousInput = '';
        this.operator = null;
        this.shouldResetDisplay = false;
        this.updateDisplay();
        this.display.classList.remove('error');
    }
    
    clearEntry() {
        this.currentInput = '0';
        this.shouldResetDisplay = false;
        this.updateDisplay();
        this.display.classList.remove('error');
    }
    
    handleBackspace() {
        if (this.currentInput.length > 1) {
            this.currentInput = this.currentInput.slice(0, -1);
        } else {
            this.currentInput = '0';
        }
        this.updateDisplay();
    }
    
    updateDisplay() {
        // Format the display value
        let displayValue = this.currentInput;
        
        // Add thousand separators for large numbers
        if (displayValue.includes('.')) {
            const parts = displayValue.split('.');
            parts[0] = this.formatNumber(parts[0]);
            displayValue = parts.join('.');
        } else {
            displayValue = this.formatNumber(displayValue);
        }
        
        // Limit display length
        if (displayValue.length > 15) {
            displayValue = parseFloat(this.currentInput).toExponential(8);
        }
        
        this.display.textContent = displayValue;
    }
    
    formatNumber(num) {
        return num.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    
    displayError() {
        this.display.textContent = 'Error';
        this.display.classList.add('error');
        this.currentInput = '0';
        this.previousInput = '';
        this.operator = null;
        this.shouldResetDisplay = false;
        
        // Remove error class after 2 seconds
        setTimeout(() => {
            this.display.classList.remove('error');
        }, 2000);
    }
}

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new Calculator();
});

