/* =====================================================
   Error Handler Module
   
   Provides comprehensive error detection and reporting
   for the DSL compiler.
   
   Features:
   - Syntax error detection
   - Missing parentheses detection
   - Undefined variable detection
   - Invalid function detection
   - User-friendly error messages with positions
   ===================================================== */

/**
 * Custom error class with position information
 */
class DSLError extends Error {
    constructor(type, message, position, details = '') {
        super(message);
        this.type = type;           // Type of error (SyntaxError, UndefinedVariable, etc.)
        this.position = position;   // Position in input where error occurred
        this.details = details;     // Additional details
        this.name = 'DSLError';
    }

    /**
     * Format error for display
     */
    formatForDisplay() {
        let formatted = `${this.type}: ${this.message}`;
        if (this.position !== null && this.position !== undefined) {
            formatted += ` (at position ${this.position})`;
        }
        if (this.details) {
            formatted += `\n${this.details}`;
        }
        return formatted;
    }
}

/**
 * Error Handler Module
 * Detects and reports various types of errors
 */
const ErrorHandler = {
    /**
     * Check for unmatched parentheses
     * @param {string} input - The input string
     * @returns {Object|null} Error object if found, null otherwise
     */
    checkParentheses(input) {
        let count = 0;
        let lastOpenPos = -1;

        for (let i = 0; i < input.length; i++) {
            if (input[i] === '(') {
                count++;
                lastOpenPos = i;
            } else if (input[i] === ')') {
                count--;
                if (count < 0) {
                    return new DSLError(
                        'Syntax Error',
                        "Unexpected ')' - no matching '('",
                        i,
                        `Character at position ${i}: ${input[i]}`
                    );
                }
            }
        }

        if (count > 0) {
            return new DSLError(
                'Syntax Error',
                "Missing ')' - unmatched '('",
                lastOpenPos,
                `Unmatched '(' at position ${lastOpenPos}`
            );
        }

        return null;
    },

    /**
     * Check for invalid operators (consecutive operators without operands)
     * @param {Array} tokens - Array of tokens from lexer
     * @returns {Object|null} Error object if found, null otherwise
     */
    checkInvalidOperators(tokens) {
        const operators = ['PLUS', 'MINUS', 'MULTIPLY', 'DIVIDE', 'POWER'];
        
        for (let i = 0; i < tokens.length - 1; i++) {
            const current = tokens[i];
            const next = tokens[i + 1];

            // Check for consecutive operators
            if (operators.includes(current.type) && operators.includes(next.type)) {
                // Exception: minus can follow certain operators (unary minus)
                if (!(next.type === 'MINUS' && (current.type === 'MULTIPLY' || 
                      current.type === 'DIVIDE' || current.type === 'POWER'))) {
                    return new DSLError(
                        'Syntax Error',
                        `Unexpected '${next.value}' - expected operand`,
                        next.line,
                        `Consecutive operators: '${current.value}' '${next.value}'`
                    );
                }
            }

            // Check for operator at start (except minus/plus for unary)
            if (i === 0 && operators.includes(current.type) && 
                current.type !== 'MINUS' && current.type !== 'PLUS') {
                return new DSLError(
                    'Syntax Error',
                    `Unexpected '${current.value}' at start`,
                    current.line,
                    `Expression cannot start with '${current.value}'`
                );
            }

            // Check for operator at end
            if (i === tokens.length - 2 && operators.includes(next.type)) {
                return new DSLError(
                    'Syntax Error',
                    `Unexpected '${next.value}' at end`,
                    next.line,
                    `Expression cannot end with '${next.value}'`
                );
            }
        }

        return null;
    },

    /**
     * Check for undefined variables during interpretation
     * @param {string} varName - Variable name
     * @param {Object} variables - Current variable symbol table
     * @returns {Object|null} Error object if undefined, null otherwise
     */
    checkUndefinedVariable(varName, variables) {
        if (!(varName in variables)) {
            return new DSLError(
                'Reference Error',
                `Undefined variable: '${varName}'`,
                null,
                `Variable '${varName}' has not been assigned a value`
            );
        }
        return null;
    },

    /**
     * Check for invalid function call
     * @param {string} funcName - Function name
     * @param {number} argCount - Number of arguments
     * @returns {Object|null} Error object if invalid, null otherwise
     */
    checkInvalidFunction(funcName, argCount) {
        const validFunctions = {
            'sin': 1,
            'cos': 1,
            'log': 1,
            'sqrt': 1,
            'exp': 1,
            'tan': 1,
            'diff': 1,      // New: differentiation
            'integrate': 1  // New: integration
        };

        const normalized = funcName.toLowerCase();
        
        if (!(normalized in validFunctions)) {
            return new DSLError(
                'Name Error',
                `Unknown function: '${funcName}'`,
                null,
                `Available functions: ${Object.keys(validFunctions).join(', ')}`
            );
        }

        const expectedArgs = validFunctions[normalized];
        if (argCount !== expectedArgs) {
            return new DSLError(
                'Argument Error',
                `${funcName}() expects ${expectedArgs} argument(s), got ${argCount}`,
                null,
                `Function call: ${funcName}(${Array(argCount).fill('...').join(', ')})`
            );
        }

        return null;
    },

    /**
     * Check for invalid domain errors (e.g., sqrt of negative, log of zero/negative)
     * @param {string} funcName - Function name
     * @param {number} value - Input value
     * @returns {Object|null} Error object if domain error, null otherwise
     */
    checkDomainError(funcName, value) {
        const normalized = funcName.toLowerCase();

        if (normalized === 'sqrt' && value < 0) {
            return new DSLError(
                'Domain Error',
                `sqrt() requires non-negative argument`,
                null,
                `Got sqrt(${value}) - square root of negative number is undefined in real numbers`
            );
        }

        if (normalized === 'log' && value <= 0) {
            return new DSLError(
                'Domain Error',
                `log() requires positive argument`,
                null,
                `Got log(${value}) - logarithm undefined for non-positive numbers`
            );
        }

        return null;
    },

    /**
     * Check for division by zero
     * @param {number} divisor - The divisor value
     * @returns {Object|null} Error object if division by zero, null otherwise
     */
    checkDivisionByZero(divisor) {
        if (divisor === 0) {
            return new DSLError(
                'Arithmetic Error',
                'Division by zero',
                null,
                'Cannot divide by zero'
            );
        }
        return null;
    },

    /**
     * Comprehensive syntax validation on tokens
     * @param {Array} tokens - Array of tokens
     * @returns {Object|null} First error found, or null
     */
    validateTokens(tokens) {
        // Check for empty input
        if (!tokens || tokens.length === 0) {
            return new DSLError(
                'Syntax Error',
                'Empty input',
                null,
                'Please enter an expression'
            );
        }

        // Check for invalid operator patterns
        const opError = this.checkInvalidOperators(tokens);
        if (opError) return opError;

        return null;
    },

    /**
     * Validate expression syntax at parse time
     * @param {string} input - Original input
     * @returns {Object|null} First error found, or null
     */
    validateSyntax(input) {
        // Check parentheses matching
        const parenError = this.checkParentheses(input);
        if (parenError) return parenError;

        return null;
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ErrorHandler;
}
