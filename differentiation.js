/* =====================================================
   Differentiation Module
   
   Performs symbolic differentiation on AST expressions.
   Uses fundamental calculus rules:
   - Power rule: d/dx(x^n) = n*x^(n-1)
   - Sum rule: d/dx(f + g) = df/dx + dg/dx
   - Product rule: d/dx(f*g) = f*dg/dx + g*df/dx
   - Chain rule: d/dx(f(g)) = f'(g)*g'
   - Trig differentiation
   
   Exports:
   - Differentiator: Class that performs symbolic differentiation
   ===================================================== */

/**
 * Differentiator Class
 * 
 * Performs symbolic differentiation on AST nodes.
 * Returns a new AST that represents the derivative.
 * 
 * Features:
 * - Power rule
 * - Sum rule
 * - Trig functions
 * - Variable tracking
 * - Automatic simplification of some cases
 */
class Differentiator {
    constructor(variable = 'x') {
        this.variable = variable;  // Variable to differentiate with respect to
    }

    /**
     * Main differentiation function
     * Takes an AST and returns the derivative AST
     */
    differentiate(node) {
        return this.diff(node);
    }

    /**
     * Internal differentiation dispatch
     */
    diff(node) {
        // Import node types as needed
        if (node.constructor.name === 'NumberNode') {
            return this.diffNumber(node);
        } else if (node.constructor.name === 'VariableNode') {
            return this.diffVariable(node);
        } else if (node.constructor.name === 'BinaryOpNode') {
            return this.diffBinaryOp(node);
        } else if (node.constructor.name === 'UnaryOpNode') {
            return this.diffUnaryOp(node);
        } else if (node.constructor.name === 'FunctionCallNode') {
            return this.diffFunctionCall(node);
        }
        throw new Error('Cannot differentiate node type: ' + node.constructor.name);
    }

    /**
     * Derivative of a constant is 0
     * d/dx(c) = 0
     */
    diffNumber(node) {
        // Return 0
        if (typeof NumberNode !== 'undefined') {
            return new NumberNode(0);
        }
        return { type: 'number', value: 0, astType: 'NumberNode' };
    }

    /**
     * Derivative of variable with respect to itself is 1
     * Derivative of different variable is 0
     * d/dx(x) = 1
     * d/dx(y) = 0
     */
    diffVariable(node) {
        if (node.name === this.variable) {
            // Return 1
            if (typeof NumberNode !== 'undefined') {
                return new NumberNode(1);
            }
            return { type: 'number', value: 1, astType: 'NumberNode' };
        } else {
            // Return 0 (constant with respect to our variable)
            if (typeof NumberNode !== 'undefined') {
                return new NumberNode(0);
            }
            return { type: 'number', value: 0, astType: 'NumberNode' };
        }
    }

    /**
     * Differentiate binary operations
     * Uses sum rule, product rule, etc.
     */
    diffBinaryOp(node) {
        const left = node.left;
        const right = node.right;
        const op = node.op.type;

        if (op === 'PLUS') {
            // Sum rule: d/dx(f + g) = df/dx + dg/dx
            const dleft = this.diff(left);
            const dright = this.diff(right);
            return this.createBinaryOp(dleft, 'PLUS', dright);
        }

        if (op === 'MINUS') {
            // Difference rule: d/dx(f - g) = df/dx - dg/dx
            const dleft = this.diff(left);
            const dright = this.diff(right);
            return this.createBinaryOp(dleft, 'MINUS', dright);
        }

        if (op === 'MULTIPLY') {
            // Product rule: d/dx(f*g) = f*dg/dx + g*df/dx
            const dleft = this.diff(left);
            const dright = this.diff(right);
            
            // f * dg/dx
            const term1 = this.createBinaryOp(left, 'MULTIPLY', dright);
            // g * df/dx
            const term2 = this.createBinaryOp(right, 'MULTIPLY', dleft);
            
            return this.createBinaryOp(term1, 'PLUS', term2);
        }

        if (op === 'DIVIDE') {
            // Quotient rule: d/dx(f/g) = (g*df/dx - f*dg/dx) / g^2
            const dleft = this.diff(left);
            const dright = this.diff(right);
            
            // g * df/dx
            const numerLeft = this.createBinaryOp(right, 'MULTIPLY', dleft);
            // f * dg/dx
            const numerRight = this.createBinaryOp(left, 'MULTIPLY', dright);
            // g * df/dx - f * dg/dx
            const numerator = this.createBinaryOp(numerLeft, 'MINUS', numerRight);
            
            // g^2
            const denominator = this.createBinaryOp(right, 'POWER', this.createNumber(2));
            
            return this.createBinaryOp(numerator, 'DIVIDE', denominator);
        }

        if (op === 'POWER') {
            // Power rule: d/dx(x^n) = n*x^(n-1)
            // Assumes right is constant (simple case)
            
            // Check if left contains variable
            if (this.containsVariable(left)) {
                if (this.containsVariable(right)) {
                    // General case: x^x - use logarithmic differentiation
                    // This is complex, so we'll use chain rule with ln
                    const dleft = this.diff(left);
                    const dright = this.diff(right);
                    
                    // Simplified: d/dx(f^g) ≈ f^g * (g' * ln(f) + g * f' / f)
                    // For now, return a simplified version
                    const term1 = this.createBinaryOp(dright, 'MULTIPLY', this.createFunctionCall('log', left));
                    const term2 = this.createBinaryOp(
                        this.createBinaryOp(right, 'MULTIPLY', dleft),
                        'DIVIDE',
                        left
                    );
                    const inner = this.createBinaryOp(term1, 'PLUS', term2);
                    return this.createBinaryOp(node, 'MULTIPLY', inner);
                } else {
                    // Power rule: f(x)^n
                    // d/dx(f^n) = n * f^(n-1) * df/dx
                    const n = right;
                    const n_minus_1 = this.createBinaryOp(n, 'MINUS', this.createNumber(1));
                    const f_power = this.createBinaryOp(left, 'POWER', n_minus_1);
                    const df = this.diff(left);
                    
                    const result1 = this.createBinaryOp(n, 'MULTIPLY', f_power);
                    return this.createBinaryOp(result1, 'MULTIPLY', df);
                }
            } else {
                // a^g(x) where a is constant
                // d/dx(a^g) = a^g * ln(a) * dg/dx
                const dright = this.diff(right);
                const ln_a = this.createFunctionCall('log', left);
                const result1 = this.createBinaryOp(node, 'MULTIPLY', ln_a);
                return this.createBinaryOp(result1, 'MULTIPLY', dright);
            }
        }

        throw new Error(`Cannot differentiate binary operator: ${op}`);
    }

    /**
     * Differentiate unary operations
     * d/dx(-f) = -df/dx
     */
    diffUnaryOp(node) {
        const df = this.diff(node.node);
        return this.createUnaryOp(node.op.type, df);
    }

    /**
     * Differentiate function calls (chain rule)
     * d/dx(f(g)) = f'(g) * dg/dx
     */
    diffFunctionCall(node) {
        const func = node.name.toLowerCase();
        const arg = node.args[0];
        const darg = this.diff(arg);

        // Sine: d/dx(sin(u)) = cos(u) * du/dx
        if (func === 'sin') {
            const cos_u = this.createFunctionCall('cos', arg);
            return this.createBinaryOp(cos_u, 'MULTIPLY', darg);
        }

        // Cosine: d/dx(cos(u)) = -sin(u) * du/dx
        if (func === 'cos') {
            const sin_u = this.createFunctionCall('sin', arg);
            const neg_sin_u = this.createUnaryOp('MINUS', sin_u);
            return this.createBinaryOp(neg_sin_u, 'MULTIPLY', darg);
        }

        // Natural log: d/dx(log(u)) = 1/u * du/dx
        if (func === 'log') {
            const one_over_u = this.createBinaryOp(this.createNumber(1), 'DIVIDE', arg);
            return this.createBinaryOp(one_over_u, 'MULTIPLY', darg);
        }

        // Square root: d/dx(sqrt(u)) = 1/(2*sqrt(u)) * du/dx
        if (func === 'sqrt') {
            const sqrt_u = this.createFunctionCall('sqrt', arg);
            const two_sqrt_u = this.createBinaryOp(this.createNumber(2), 'MULTIPLY', sqrt_u);
            const inner = this.createBinaryOp(this.createNumber(1), 'DIVIDE', two_sqrt_u);
            return this.createBinaryOp(inner, 'MULTIPLY', darg);
        }

        // Exponential: d/dx(exp(u)) = exp(u) * du/dx
        if (func === 'exp') {
            const exp_u = this.createFunctionCall('exp', arg);
            return this.createBinaryOp(exp_u, 'MULTIPLY', darg);
        }

        // Tangent: d/dx(tan(u)) = (1 / cos(u)^2) * du/dx
        if (func === 'tan') {
            const cos_u = this.createFunctionCall('cos', arg);
            const cos2 = this.createBinaryOp(cos_u, 'POWER', this.createNumber(2));
            const sec2 = this.createBinaryOp(this.createNumber(1), 'DIVIDE', cos2);
            return this.createBinaryOp(sec2, 'MULTIPLY', darg);
        }

        throw new Error(`Cannot differentiate function: ${func}`);
    }

    /**
     * Check if a node contains the variable we're differentiating with respect to
     */
    containsVariable(node) {
        if (node.constructor.name === 'NumberNode') {
            return false;
        }
        if (node.constructor.name === 'VariableNode') {
            return node.name === this.variable;
        }
        if (node.constructor.name === 'BinaryOpNode') {
            return this.containsVariable(node.left) || this.containsVariable(node.right);
        }
        if (node.constructor.name === 'UnaryOpNode') {
            return this.containsVariable(node.node);
        }
        if (node.constructor.name === 'FunctionCallNode') {
            return node.args.some(arg => this.containsVariable(arg));
        }
        return false;
    }

    /**
     * Helper: Create a number node
     */
    createNumber(value) {
        if (typeof NumberNode !== 'undefined') {
            return new NumberNode(value);
        }
        return { constructor: { name: 'NumberNode' }, value };
    }

    /**
     * Helper: Create a variable node
     */
    createVariable(name) {
        if (typeof VariableNode !== 'undefined') {
            return new VariableNode(name);
        }
        return { constructor: { name: 'VariableNode' }, name };
    }

    /**
     * Helper: Create a binary operation node
     */
    createBinaryOp(left, op, right) {
        if (typeof BinaryOpNode !== 'undefined') {
            return new BinaryOpNode(left, { type: op }, right);
        }
        return {
            constructor: { name: 'BinaryOpNode' },
            left,
            op: { type: op },
            right
        };
    }

    /**
     * Helper: Create a unary operation node
     */
    createUnaryOp(op, node) {
        if (typeof UnaryOpNode !== 'undefined') {
            return new UnaryOpNode({ type: op }, node);
        }
        return {
            constructor: { name: 'UnaryOpNode' },
            op: { type: op },
            node
        };
    }

    /**
     * Helper: Create a function call node
     */
    createFunctionCall(name, arg) {
        if (typeof FunctionCallNode !== 'undefined') {
            return new FunctionCallNode(name, [arg]);
        }
        return {
            constructor: { name: 'FunctionCallNode' },
            name,
            args: [arg]
        };
    }

    /**
     * Convert AST to human-readable string format
     */
    astToString(node) {
        if (node.constructor.name === 'NumberNode') {
            return node.value.toString();
        }
        if (node.constructor.name === 'VariableNode') {
            return node.name;
        }
        if (node.constructor.name === 'BinaryOpNode') {
            const left = this.astToString(node.left);
            const right = this.astToString(node.right);
            const op = this.opToSymbol(node.op.type);
            return `(${left} ${op} ${right})`;
        }
        if (node.constructor.name === 'UnaryOpNode') {
            const operand = this.astToString(node.node);
            const op = node.op.type === 'MINUS' ? '-' : '+';
            return `${op}${operand}`;
        }
        if (node.constructor.name === 'FunctionCallNode') {
            const args = node.args.map(a => this.astToString(a)).join(', ');
            return `${node.name}(${args})`;
        }
        return 'unknown';
    }

    /**
     * Convert operator type to symbol
     */
    opToSymbol(type) {
        const map = {
            'PLUS': '+',
            'MINUS': '-',
            'MULTIPLY': '*',
            'DIVIDE': '/',
            'POWER': '^'
        };
        return map[type] || type;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Differentiator };
}
