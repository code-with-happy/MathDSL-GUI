/* =====================================================
   Interpreter Module
   
   Evaluates an Abstract Syntax Tree (AST).
   This is the third phase of the compiler (Semantic Analysis/Evaluation).
   
   Exports:
   - Interpreter: Class that performs AST evaluation
   ===================================================== */

/**
 * Interpreter Class
 * 
 * Evaluates the AST to compute results.
 * Maintains a symbol table for variable storage.
 * Implements all built-in mathematical functions.
 * 
 * Features:
 * - Tree-walking interpretation
 * - Variable storage (symbol table)
 * - Built-in function implementations
 * - Result tracking for multiple statements
 */
class Interpreter {
    constructor() {
        // Symbol table: stores variable names and their values
        this.variables = {};
        
        // Track all results for output
        this.results = [];
    }

    /**
     * Evaluate the entire AST (program)
     * 
     * @param {ProgramNode} ast - The abstract syntax tree
     * @returns {Array} Array of result objects
     */
    evaluate(ast) {
        this.results = [];
        
        // Evaluate each statement in the program
        for (const statement of ast.statements) {
            const result = this.evaluateNode(statement);
            if (result !== null) {
                this.results.push(result);
            }
        }
        
        return this.results;
    }

    /**
     * Dispatch to appropriate evaluation function based on node type
     * 
     * @param {Node} node - An AST node
     * @returns {Object} Result object with type and value
     */
    evaluateNode(node) {
        if (node.constructor.name === 'NumberNode') {
            return this.evaluateNumber(node);
        } else if (node.constructor.name === 'VariableNode') {
            return this.evaluateVariable(node);
        } else if (node.constructor.name === 'BinaryOpNode') {
            return this.evaluateBinaryOp(node);
        } else if (node.constructor.name === 'UnaryOpNode') {
            return this.evaluateUnaryOp(node);
        } else if (node.constructor.name === 'FunctionCallNode') {
            return this.evaluateFunctionCall(node);
        } else if (node.constructor.name === 'AssignmentNode') {
            return this.evaluateAssignment(node);
        }
        throw new Error('Unknown node type: ' + node.constructor.name);
    }

    /**
     * Evaluate number literal
     */
    evaluateNumber(node) {
        return {
            type: 'number',
            value: node.value
        };
    }

    /**
     * Evaluate variable reference
     */
    evaluateVariable(node) {
        if (!(node.name in this.variables)) {
            throw new Error(`Undefined variable: '${node.name}'`);
        }
        return {
            type: 'number',
            value: this.variables[node.name]
        };
    }

    /**
     * Evaluate binary operations (+, -, *, /, ^)
     */
    evaluateBinaryOp(node) {
        const left = this.evaluateNode(node.left);
        const right = this.evaluateNode(node.right);

        if (!left || !right) {
            throw new Error('Invalid operands for binary operation');
        }

        const leftVal = left.value;
        const rightVal = right.value;

        // Dispatch based on operator type
        switch (node.op.type) {
            case 'PLUS':
                return { type: 'number', value: leftVal + rightVal };
            case 'MINUS':
                return { type: 'number', value: leftVal - rightVal };
            case 'MULTIPLY':
                return { type: 'number', value: leftVal * rightVal };
            case 'DIVIDE':
                if (rightVal === 0) {
                    throw new Error('Division by zero');
                }
                return { type: 'number', value: leftVal / rightVal };
            case 'POWER':
                return { type: 'number', value: Math.pow(leftVal, rightVal) };
            default:
                throw new Error(`Unknown binary operator: ${node.op.type}`);
        }
    }

    /**
     * Evaluate unary operations (-, +)
     */
    evaluateUnaryOp(node) {
        const operand = this.evaluateNode(node.node);

        switch (node.op.type) {
            case 'MINUS':
                return { type: 'number', value: -operand.value };
            case 'PLUS':
                return { type: 'number', value: operand.value };
            default:
                throw new Error(`Unknown unary operator: ${node.op.type}`);
        }
    }

    /**
     * Evaluate function calls
     * Supported functions: sin, cos, tan, log, sqrt, exp
     * 
     * @param {FunctionCallNode} node - Function call node
     * @returns {Object} Result object
     */
    evaluateFunctionCall(node) {
        const func = node.name.toLowerCase();
        
        // All supported functions take exactly 1 argument
        if (node.args.length !== 1) {
            throw new Error(`${func}() expects 1 argument, got ${node.args.length}`);
        }

        const arg = this.evaluateNode(node.args[0]);
        const argValue = arg.value;

        // Sine function
        if (func === 'sin') {
            return { type: 'number', value: Math.sin(argValue) };
        }

        // Cosine function
        if (func === 'cos') {
            return { type: 'number', value: Math.cos(argValue) };
        }

        // Natural logarithm
        if (func === 'log') {
            if (argValue <= 0) {
                throw new Error('log() argument must be positive');
            }
            return { type: 'number', value: Math.log(argValue) };
        }

        // Square root
        if (func === 'sqrt') {
            if (argValue < 0) {
                throw new Error('sqrt() argument must be non-negative');
            }
            return { type: 'number', value: Math.sqrt(argValue) };
        }

        // Exponential
        if (func === 'exp') {
            return { type: 'number', value: Math.exp(argValue) };
        }

        // Tangent
        if (func === 'tan') {
            return { type: 'number', value: Math.tan(argValue) };
        }

        // Differentiation
        if (func === 'diff') {
            // Will be handled by the special case in dsl.js
            // But for completeness in the interpreter:
            throw new Error('Use diff() as a top-level function, not within expressions');
        }

        // Integration
        if (func === 'integrate') {
            // Will be handled by the special case in dsl.js
            throw new Error('Use integrate() as a top-level function, not within expressions');
        }

        throw new Error(`Unknown function: ${func}`);
    }

    /**
     * Evaluate variable assignment
     * Stores the value in the symbol table and returns assignment result
     */
    evaluateAssignment(node) {
        const value = this.evaluateNode(node.value);
        this.variables[node.variable] = value.value;
        return {
            type: 'assignment',
            variable: node.variable,
            value: value.value
        };
    }

    /**
     * Get all current variables in the symbol table
     */
    getVariables() {
        return { ...this.variables };
    }

    /**
     * Clear all variables (for testing or resetting)
     */
    clearVariables() {
        this.variables = {};
    }

    /**
     * Get current state for debugging
     */
    getState() {
        return {
            variables: this.getVariables(),
            results: this.results
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Interpreter };
}
