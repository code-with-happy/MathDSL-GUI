/* =====================================================
   Integration Module
   
   Performs symbolic integration on AST expressions.
   Uses fundamental calculus rules:
   - Power rule: ∫x^n dx = x^(n+1)/(n+1) + C
   - Sum rule: ∫(f + g) dx = ∫f dx + ∫g dx
   - Trig functions: ∫sin(x) dx = -cos(x) + C, etc.
   
   Note: Only handles polynomial, simple trig, and some special cases.
   Advanced integration techniques (substitution, parts) are not implemented.
   
   Exports:
   - Integrator: Class that performs symbolic integration
   ===================================================== */

/**
 * Integrator Class
 * 
 * Performs symbolic integration on AST nodes.
 * Returns a new AST that represents the indefinite integral.
 * All integrals include the constant of integration: + C
 * 
 * Features:
 * - Power rule for polynomials
 * - Sum rule
 * - Basic trig functions
 * - Constant rule
 */
class Integrator {
    constructor(variable = 'x') {
        this.variable = variable;  // Variable to integrate with respect to
    }

    /**
     * Main integration function
     * Takes an AST and returns the integral AST
     */
    integrate(node) {
        return this.integr(node);
    }

    /**
     * Internal integration dispatch
     */
    integr(node) {
        if (node.constructor.name === 'NumberNode') {
            return this.integrNumber(node);
        } else if (node.constructor.name === 'VariableNode') {
            return this.integrVariable(node);
        } else if (node.constructor.name === 'BinaryOpNode') {
            return this.integrBinaryOp(node);
        } else if (node.constructor.name === 'UnaryOpNode') {
            return this.integrUnaryOp(node);
        } else if (node.constructor.name === 'FunctionCallNode') {
            return this.integrFunctionCall(node);
        }
        throw new Error('Cannot integrate node type: ' + node.constructor.name);
    }

    /**
     * Integrate a constant
     * ∫c dx = c*x + C
     */
    integrNumber(node) {
        // Return constant * x
        const c = node.value;
        if (typeof BinaryOpNode !== 'undefined' && typeof VariableNode !== 'undefined') {
            const cx = new BinaryOpNode(
                new NumberNode(c),
                { type: 'MULTIPLY' },
                new VariableNode(this.variable)
            );
            return {
                type: 'result',
                main: cx,
                constant: true
            };
        }
        return {
            type: 'number',
            value: c,
            times_x: true,
            constant: true
        };
    }

    /**
     * Integrate a variable
     * ∫x dx = x^2/2 + C
     * ∫y dx = y*x + C (y is different variable)
     */
    integrVariable(node) {
        if (node.name === this.variable) {
            // ∫x dx = x^2/2
            if (typeof BinaryOpNode !== 'undefined' && typeof NumberNode !== 'undefined' && typeof VariableNode !== 'undefined') {
                const x_squared = new BinaryOpNode(
                    new VariableNode(this.variable),
                    { type: 'POWER' },
                    new NumberNode(2)
                );
                const result = new BinaryOpNode(
                    x_squared,
                    { type: 'DIVIDE' },
                    new NumberNode(2)
                );
                return {
                    type: 'result',
                    main: result,
                    constant: true
                };
            }
        } else {
            // ∫y dx = y*x (y is treated as constant)
            if (typeof BinaryOpNode !== 'undefined' && typeof VariableNode !== 'undefined') {
                const result = new BinaryOpNode(
                    node,
                    { type: 'MULTIPLY' },
                    new VariableNode(this.variable)
                );
                return {
                    type: 'result',
                    main: result,
                    constant: true
                };
            }
        }
        return {
            type: 'error',
            message: 'Cannot integrate variable'
        };
    }

    /**
     * Integrate binary operations
     * Uses sum rule, etc.
     */
    integrBinaryOp(node) {
        const left = node.left;
        const right = node.right;
        const op = node.op.type;

        if (op === 'PLUS') {
            // Sum rule: ∫(f + g) dx = ∫f dx + ∫g dx
            const ileft = this.integr(left);
            const iright = this.integr(right);
            
            const result = new BinaryOpNode(
                ileft.main || ileft,
                { type: 'PLUS' },
                iright.main || iright
            );
            return {
                type: 'result',
                main: result,
                constant: true
            };
        }

        if (op === 'MINUS') {
            // ∫(f - g) dx = ∫f dx - ∫g dx
            const ileft = this.integr(left);
            const iright = this.integr(right);
            
            const result = new BinaryOpNode(
                ileft.main || ileft,
                { type: 'MINUS' },
                iright.main || iright
            );
            return {
                type: 'result',
                main: result,
                constant: true
            };
        }

        if (op === 'MULTIPLY') {
            // Check if one side is a constant (doesn't contain variable)
            const leftConstant = !this.containsVariable(left);
            const rightConstant = !this.containsVariable(right);

            if (leftConstant) {
                // ∫c*f dx = c*∫f dx
                const ifright = this.integr(right);
                const result = new BinaryOpNode(
                    left,
                    { type: 'MULTIPLY' },
                    ifright.main || ifright
                );
                return {
                    type: 'result',
                    main: result,
                    constant: true
                };
            } else if (rightConstant) {
                // ∫f*c dx = c*∫f dx
                const ifleft = this.integr(left);
                const result = new BinaryOpNode(
                    ifleft.main || ifleft,
                    { type: 'MULTIPLY' },
                    right
                );
                return {
                    type: 'result',
                    main: result,
                    constant: true
                };
            } else {
                // Both contain variable - use substitution (not implemented)
                return {
                    type: 'error',
                    message: 'Integration by substitution not supported'
                };
            }
        }

        if (op === 'POWER') {
            // Power rule: ∫x^n dx = x^(n+1)/(n+1) + C
            // Only if base is variable and exponent is constant
            if (left.constructor.name === 'VariableNode' && left.name === this.variable &&
                right.constructor.name === 'NumberNode') {
                const n = right.value;
                
                if (n === -1) {
                    // ∫x^(-1) dx = ∫(1/x) dx = ln|x| + C
                    if (typeof FunctionCallNode !== 'undefined') {
                        const result = new FunctionCallNode('log', [left]);
                        return {
                            type: 'result',
                            main: result,
                            constant: true
                        };
                    }
                }
                
                const n_plus_1 = n + 1;
                if (typeof BinaryOpNode !== 'undefined' && typeof NumberNode !== 'undefined') {
                    const x_power = new BinaryOpNode(
                        left,
                        { type: 'POWER' },
                        new NumberNode(n_plus_1)
                    );
                    const result = new BinaryOpNode(
                        x_power,
                        { type: 'DIVIDE' },
                        new NumberNode(n_plus_1)
                    );
                    return {
                        type: 'result',
                        main: result,
                        constant: true
                    };
                }
            }
            
            return {
                type: 'error',
                message: 'Unsupported integration pattern'
            };
        }

        if (op === 'DIVIDE') {
            // Handle 1/x specially
            if (left.constructor.name === 'NumberNode' && left.value === 1 &&
                right.constructor.name === 'VariableNode' && right.name === this.variable) {
                // ∫(1/x) dx = log(x) + C
                if (typeof FunctionCallNode !== 'undefined') {
                    const result = new FunctionCallNode('log', [right]);
                    return {
                        type: 'result',
                        main: result,
                        constant: true
                    };
                }
            }
            
            // General division - check if denominator is constant
            if (!this.containsVariable(right)) {
                // ∫(f/c) dx = (1/c)*∫f dx
                const ifleft = this.integr(left);
                const oneOverC = new BinaryOpNode(
                    new NumberNode(1),
                    { type: 'DIVIDE' },
                    right
                );
                const result = new BinaryOpNode(
                    oneOverC,
                    { type: 'MULTIPLY' },
                    ifleft.main || ifleft
                );
                return {
                    type: 'result',
                    main: result,
                    constant: true
                };
            }
            
            return {
                type: 'error',
                message: 'Division integration not supported for variable denominators'
            };
        }

        throw new Error(`Cannot integrate binary operator: ${op}`);
    }

    /**
     * Integrate unary operations
     * ∫-f dx = -∫f dx
     */
    integrUnaryOp(node) {
        const if_result = this.integr(node.node);
        const result = new UnaryOpNode(node.op, if_result.main || if_result);
        return {
            type: 'result',
            main: result,
            constant: true
        };
    }

    /**
     * Integrate function calls
     * Special cases: sin, cos, log, sqrt
     */
    integrFunctionCall(node) {
        const func = node.name.toLowerCase();
        const arg = node.args[0];

        // Check if argument is just the variable
        const isSimpleVariable = arg.constructor.name === 'VariableNode' && 
                                arg.name === this.variable;

        if (!isSimpleVariable) {
            return {
                type: 'error',
                message: `Integration of ${func}(u) where u≠${this.variable} requires substitution`
            };
        }

        // ∫sin(x) dx = -cos(x) + C
        if (func === 'sin') {
            if (typeof FunctionCallNode !== 'undefined' && typeof UnaryOpNode !== 'undefined') {
                const cos_x = new FunctionCallNode('cos', [arg]);
                const result = new UnaryOpNode({ type: 'MINUS' }, cos_x);
                return {
                    type: 'result',
                    main: result,
                    constant: true
                };
            }
        }

        // ∫cos(x) dx = sin(x) + C
        if (func === 'cos') {
            if (typeof FunctionCallNode !== 'undefined') {
                const result = new FunctionCallNode('sin', [arg]);
                return {
                    type: 'result',
                    main: result,
                    constant: true
                };
            }
        }

        // ∫log(x) dx = x*log(x) - x + C
        if (func === 'log') {
            if (typeof BinaryOpNode !== 'undefined' && typeof FunctionCallNode !== 'undefined') {
                const x_logx = new BinaryOpNode(
                    arg,
                    { type: 'MULTIPLY' },
                    new FunctionCallNode('log', [arg])
                );
                const result = new BinaryOpNode(
                    x_logx,
                    { type: 'MINUS' },
                    arg
                );
                return {
                    type: 'result',
                    main: result,
                    constant: true
                };
            }
        }

        // ∫sqrt(x) dx = (2/3)*x^(3/2) + C
        if (func === 'sqrt') {
            if (typeof BinaryOpNode !== 'undefined' && typeof NumberNode !== 'undefined') {
                const x_power_3_2 = new BinaryOpNode(
                    arg,
                    { type: 'POWER' },
                    new NumberNode(1.5)
                );
                const result = new BinaryOpNode(
                    new NumberNode(2/3),
                    { type: 'MULTIPLY' },
                    x_power_3_2
                );
                return {
                    type: 'result',
                    main: result,
                    constant: true
                };
            }
        }

        throw new Error(`Cannot integrate function: ${func}`);
    }

    /**
     * Check if a node contains the variable we're integrating with respect to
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
     * Convert AST to human-readable string format
     */
    astToString(node) {
        if (!node) return '';
        
        if (node.type === 'error') {
            return node.message;
        }
        
        if (node.type === 'result') {
            const main = this.astToString(node.main);
            return node.constant ? `${main} + C` : main;
        }
        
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
    module.exports = { Integrator };
}
