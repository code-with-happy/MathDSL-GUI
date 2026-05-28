/* =====================================================
   Integration Module
   
   Performs symbolic integration on AST expressions.
   This version supports:
   - Polynomials and rational forms like 1/x
   - sin/cos/exp with linear arguments (u = a*x + b)
   - Power rule with linear base: (a*x+b)^n
   - Common u-substitution patterns: f'(x) * g(f(x))
   - A few integration-by-parts patterns: x*sin(x), x*cos(x), x*exp(x)
   
   Note: This is still a symbolic integrator with limited scope,
   but it no longer returns "Integration by substitution not supported"
   for many common textbook cases.
   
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

    // -----------------------------
    // Node helpers
    // -----------------------------

    isNumber(node, v = null) {
        if (!node || node.constructor?.name !== 'NumberNode') return false;
        return v === null ? true : node.value === v;
    }

    isVariable(node, name = null) {
        if (!node || node.constructor?.name !== 'VariableNode') return false;
        return name === null ? true : node.name === name;
    }

    isUnary(node, op = null) {
        if (!node || node.constructor?.name !== 'UnaryOpNode') return false;
        return op === null ? true : node.op.type === op;
    }

    isBinary(node, op = null) {
        if (!node || node.constructor?.name !== 'BinaryOpNode') return false;
        return op === null ? true : node.op.type === op;
    }

    isCall(node, name = null) {
        if (!node || node.constructor?.name !== 'FunctionCallNode') return false;
        return name === null ? true : node.name.toLowerCase() === name.toLowerCase();
    }

    createNumber(value) {
        if (typeof NumberNode !== 'undefined') return new NumberNode(value);
        return { constructor: { name: 'NumberNode' }, value };
    }

    createVariable(name) {
        if (typeof VariableNode !== 'undefined') return new VariableNode(name);
        return { constructor: { name: 'VariableNode' }, name };
    }

    createUnary(op, node) {
        if (typeof UnaryOpNode !== 'undefined') return new UnaryOpNode({ type: op }, node);
        return { constructor: { name: 'UnaryOpNode' }, op: { type: op }, node };
    }

    createBinary(left, op, right) {
        if (typeof BinaryOpNode !== 'undefined') return new BinaryOpNode(left, { type: op }, right);
        return { constructor: { name: 'BinaryOpNode' }, left, op: { type: op }, right };
    }

    createCall(name, arg) {
        if (typeof FunctionCallNode !== 'undefined') return new FunctionCallNode(name, [arg]);
        return { constructor: { name: 'FunctionCallNode' }, name, args: [arg] };
    }

    // -----------------------------
    // Simplification + equality
    // -----------------------------

    simplify(node) {
        if (!node) return node;

        if (node.type === 'result') {
            return { ...node, main: this.simplify(node.main) };
        }

        if (this.isNumber(node) || this.isVariable(node)) return node;

        if (this.isUnary(node)) {
            const inner = this.simplify(node.node);
            if (node.op.type === 'PLUS') return inner;
            if (node.op.type === 'MINUS' && this.isNumber(inner)) return this.createNumber(-inner.value);
            if (node.op.type === 'MINUS' && this.isUnary(inner, 'MINUS')) return this.simplify(inner.node);
            return new UnaryOpNode(node.op, inner);
        }

        if (this.isCall(node)) {
            return new FunctionCallNode(node.name, node.args.map(a => this.simplify(a)));
        }

        if (this.isBinary(node)) {
            const op = node.op.type;
            const left = this.simplify(node.left);
            const right = this.simplify(node.right);

            // Constant folding
            if (this.isNumber(left) && this.isNumber(right)) {
                if (op === 'PLUS') return this.createNumber(left.value + right.value);
                if (op === 'MINUS') return this.createNumber(left.value - right.value);
                if (op === 'MULTIPLY') return this.createNumber(left.value * right.value);
                if (op === 'DIVIDE') return this.createNumber(left.value / right.value);
                if (op === 'POWER') return this.createNumber(Math.pow(left.value, right.value));
            }

            // Identities
            if (op === 'PLUS') {
                if (this.isNumber(left, 0)) return right;
                if (this.isNumber(right, 0)) return left;
            }
            if (op === 'MINUS') {
                if (this.isNumber(right, 0)) return left;
            }
            if (op === 'MULTIPLY') {
                if (this.isNumber(left, 0) || this.isNumber(right, 0)) return this.createNumber(0);
                if (this.isNumber(left, 1)) return right;
                if (this.isNumber(right, 1)) return left;
            }
            if (op === 'DIVIDE') {
                if (this.isNumber(left, 0)) return this.createNumber(0);
                if (this.isNumber(right, 1)) return left;
            }
            if (op === 'POWER') {
                if (this.isNumber(right, 1)) return left;
                if (this.isNumber(right, 0)) return this.createNumber(1);
            }

            return new BinaryOpNode(left, node.op, right);
        }

        return node;
    }

    structuralEquals(a, b) {
        a = this.simplify(a);
        b = this.simplify(b);

        if (!a || !b) return false;
        if (a.constructor?.name !== b.constructor?.name) return false;

        if (this.isNumber(a)) return a.value === b.value;
        if (this.isVariable(a)) return a.name === b.name;
        if (this.isUnary(a)) return a.op.type === b.op.type && this.structuralEquals(a.node, b.node);
        if (this.isCall(a)) {
            if (a.name.toLowerCase() !== b.name.toLowerCase()) return false;
            if (a.args.length !== b.args.length) return false;
            return a.args.every((x, i) => this.structuralEquals(x, b.args[i]));
        }
        if (this.isBinary(a)) {
            return a.op.type === b.op.type &&
                this.structuralEquals(a.left, b.left) &&
                this.structuralEquals(a.right, b.right);
        }

        return false;
    }

    // -----------------------------
    // Pattern detection
    // -----------------------------

    /**
     * Detect u = a*x + b (or u = a*x) forms.
     * Returns { a, b, uNode } or null.
     */
    matchLinear(node) {
        node = this.simplify(node);

        // a*x
        if (this.isBinary(node, 'MULTIPLY')) {
            const [l, r] = [node.left, node.right];
            if (this.isNumber(l) && this.isVariable(r, this.variable)) return { a: l.value, b: 0, uNode: node };
            if (this.isNumber(r) && this.isVariable(l, this.variable)) return { a: r.value, b: 0, uNode: node };
        }

        // x
        if (this.isVariable(node, this.variable)) return { a: 1, b: 0, uNode: node };

        // a*x + b  OR a*x - b
        if (this.isBinary(node, 'PLUS') || this.isBinary(node, 'MINUS')) {
            const op = node.op.type;
            const left = node.left;
            const right = node.right;

            const leftLin = this.matchLinear(left);
            if (leftLin && this.isNumber(right)) {
                const b = op === 'PLUS' ? right.value : -right.value;
                return { a: leftLin.a, b, uNode: node };
            }
        }

        return null;
    }

    /**
     * Try to factor a numeric constant out of a multiplicative expression.
     * Returns { k, rest } where expr = k * rest
     */
    pullOutConstant(node) {
        node = this.simplify(node);

        if (this.isNumber(node)) return { k: node.value, rest: this.createNumber(1) };

        if (this.isUnary(node, 'MINUS')) {
            const inner = this.pullOutConstant(node.node);
            return { k: -inner.k, rest: inner.rest };
        }

        if (this.isBinary(node, 'MULTIPLY')) {
            const left = node.left;
            const right = node.right;
            if (this.isNumber(left)) return { k: left.value, rest: right };
            if (this.isNumber(right)) return { k: right.value, rest: left };
        }

        return { k: 1, rest: node };
    }

    // -----------------------------
    // Integration rules
    // -----------------------------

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
                // u-substitution patterns: f'(x) * g(f(x))
                const sub = this.tryUSubstitutionProduct(left, right) || this.tryUSubstitutionProduct(right, left);
                if (sub) {
                    return { type: 'result', main: this.simplify(sub), constant: true };
                }

                // Integration by parts for x * sin(x), x * cos(x), x * exp(x)
                const parts = this.tryIntegrationByParts(left, right) || this.tryIntegrationByParts(right, left);
                if (parts) {
                    return { type: 'result', main: this.simplify(parts), constant: true };
                }

                return {
                    type: 'error',
                    message: 'Unsupported product integral (try simpler form)'
                };
            }
        }

        if (op === 'POWER') {
            // Power rule for x^n and (a*x+b)^n
            if (this.isNumber(right)) {
                const n = right.value;

                // x^(-1) -> log(x)
                if (n === -1 && this.isVariable(left, this.variable)) {
                    return { type: 'result', main: this.createCall('log', left), constant: true };
                }

                // x^n
                if (this.isVariable(left, this.variable)) {
                    const np1 = n + 1;
                    const xpow = this.createBinary(left, 'POWER', this.createNumber(np1));
                    const res = this.createBinary(xpow, 'DIVIDE', this.createNumber(np1));
                    return { type: 'result', main: this.simplify(res), constant: true };
                }

                // (a*x+b)^n
                const lin = this.matchLinear(left);
                if (lin) {
                    const a = lin.a;
                    const np1 = n + 1;
                    if (np1 === 0) {
                        // ∫ (u)^(-1) dx = (1/a) * log(u)
                        const res = this.createBinary(this.createCall('log', left), 'DIVIDE', this.createNumber(a));
                        return { type: 'result', main: this.simplify(res), constant: true };
                    }
                    const upow = this.createBinary(left, 'POWER', this.createNumber(np1));
                    const denom = this.createBinary(this.createNumber(a), 'MULTIPLY', this.createNumber(np1));
                    const res = this.createBinary(upow, 'DIVIDE', denom);
                    return { type: 'result', main: this.simplify(res), constant: true };
                }
            }

            return { type: 'error', message: 'Unsupported power integral' };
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

            // Handle 1/(a*x+b) -> (1/a) * log(a*x+b)
            if (this.isNumber(left, 1)) {
                const lin = this.matchLinear(right);
                if (lin) {
                    const res = this.createBinary(this.createCall('log', right), 'DIVIDE', this.createNumber(lin.a));
                    return { type: 'result', main: this.simplify(res), constant: true };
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

        // If argument is linear (a*x+b), integrate by substitution (1/a factor)
        const lin = this.matchLinear(arg);
        const a = lin ? lin.a : null;
        const isSimpleVariable = this.isVariable(arg, this.variable);

        // ∫sin(x) dx = -cos(x) + C
        if (func === 'sin') {
            const cos_u = this.createCall('cos', arg);
            const core = this.createUnary('MINUS', cos_u);
            const res = lin ? this.createBinary(core, 'DIVIDE', this.createNumber(a)) : core;
            return { type: 'result', main: this.simplify(res), constant: true };
        }

        // ∫cos(x) dx = sin(x) + C
        if (func === 'cos') {
            const core = this.createCall('sin', arg);
            const res = lin ? this.createBinary(core, 'DIVIDE', this.createNumber(a)) : core;
            return { type: 'result', main: this.simplify(res), constant: true };
        }

        // ∫exp(u) dx = exp(u)/a for linear u
        if (func === 'exp') {
            if (!lin) {
                return { type: 'error', message: `Integration of exp(u) requires u = a*${this.variable}+b` };
            }
            const core = this.createCall('exp', arg);
            const res = this.createBinary(core, 'DIVIDE', this.createNumber(a));
            return { type: 'result', main: this.simplify(res), constant: true };
        }

        // ∫tan(x) dx = -log(cos(x)) + C (only for simple x)
        if (func === 'tan') {
            if (!isSimpleVariable) {
                return { type: 'error', message: `Integration of tan(u) not supported for non-linear u` };
            }
            const cosx = this.createCall('cos', arg);
            const res = this.createUnary('MINUS', this.createCall('log', cosx));
            return { type: 'result', main: this.simplify(res), constant: true };
        }

        // ∫log(x) dx = x*log(x) - x + C  (simple x only)
        if (func === 'log') {
            if (!isSimpleVariable) {
                return { type: 'error', message: `Integration of log(u) not supported for non-linear u` };
            }
            const x_logx = this.createBinary(arg, 'MULTIPLY', this.createCall('log', arg));
            const res = this.createBinary(x_logx, 'MINUS', arg);
            return { type: 'result', main: this.simplify(res), constant: true };
        }

        // ∫sqrt(x) dx = (2/3)*x^(3/2) + C (simple x only)
        if (func === 'sqrt') {
            if (!isSimpleVariable) {
                return { type: 'error', message: `Integration of sqrt(u) not supported for non-linear u` };
            }
            const x_power_3_2 = this.createBinary(arg, 'POWER', this.createNumber(1.5));
            const res = this.createBinary(this.createNumber(2 / 3), 'MULTIPLY', x_power_3_2);
            return { type: 'result', main: this.simplify(res), constant: true };
        }

        throw new Error(`Cannot integrate function: ${func}`);
    }

    /**
     * u-substitution for products: f'(x) * g(f(x))
     * @param {Node} fPrimeCandidate
     * @param {Node} gOfF
     * @returns {Node|null} integral AST (without +C)
     */
    tryUSubstitutionProduct(fPrimeCandidate, gOfF) {
        if (typeof Differentiator === 'undefined') return null;

        // Identify inner u from g(f(x))
        let inner = null;

        if (this.isCall(gOfF)) {
            inner = gOfF.args[0];
        } else if (this.isBinary(gOfF, 'POWER')) {
            inner = gOfF.left;
        } else if (this.isBinary(gOfF, 'DIVIDE') && this.isNumber(gOfF.left, 1)) {
            inner = gOfF.right; // 1/u pattern
        } else {
            return null;
        }

        const d = new Differentiator(this.variable);
        const innerPrime = this.simplify(d.differentiate(inner));

        // Allow constant multiple: fPrimeCandidate = k * inner'
        // We do: fPrimeCandidate = k1 * r1, inner' = k2 * r2 and require r1 == r2
        const pulled1 = this.pullOutConstant(fPrimeCandidate);
        const pulled2 = this.pullOutConstant(innerPrime);
        const r1 = this.simplify(pulled1.rest);
        const r2 = this.simplify(pulled2.rest);
        if (!this.structuralEquals(r1, r2)) return null;
        const k = pulled1.k / pulled2.k;

        const G = this.antiderivativeInU(gOfF, inner);
        if (!G) return null;

        if (k === 1) return G;
        return this.simplify(this.createBinary(this.createNumber(k), 'MULTIPLY', G));
    }

    /**
     * Antiderivative of g(inner) with respect to inner (u),
     * returned as an AST in terms of inner.
     */
    antiderivativeInU(gOfF, inner) {
        // sin(u) -> -cos(u)
        if (this.isCall(gOfF, 'sin') && this.structuralEquals(gOfF.args[0], inner)) {
            return this.createUnary('MINUS', this.createCall('cos', inner));
        }
        // cos(u) -> sin(u)
        if (this.isCall(gOfF, 'cos') && this.structuralEquals(gOfF.args[0], inner)) {
            return this.createCall('sin', inner);
        }
        // exp(u) -> exp(u)
        if (this.isCall(gOfF, 'exp') && this.structuralEquals(gOfF.args[0], inner)) {
            return this.createCall('exp', inner);
        }
        // u^n -> u^(n+1)/(n+1)
        if (this.isBinary(gOfF, 'POWER') && this.structuralEquals(gOfF.left, inner) && this.isNumber(gOfF.right)) {
            const n = gOfF.right.value;
            if (n === -1) return this.createCall('log', inner);
            const np1 = n + 1;
            const upow = this.createBinary(inner, 'POWER', this.createNumber(np1));
            return this.createBinary(upow, 'DIVIDE', this.createNumber(np1));
        }
        // 1/u -> log(u)
        if (this.isBinary(gOfF, 'DIVIDE') && this.isNumber(gOfF.left, 1) && this.structuralEquals(gOfF.right, inner)) {
            return this.createCall('log', inner);
        }

        return null;
    }

    /**
     * Integration by parts for:
     * - x*sin(x) -> -x*cos(x) + sin(x)
     * - x*cos(x) -> x*sin(x) + cos(x)
     * - x*exp(x) -> x*exp(x) - exp(x)
     *
     * @param {Node} maybeX
     * @param {Node} maybeFunc
     * @returns {Node|null}
     */
    tryIntegrationByParts(maybeX, maybeFunc) {
        if (!this.isVariable(maybeX, this.variable)) return null;
        if (!this.isCall(maybeFunc)) return null;
        if (!this.isVariable(maybeFunc.args[0], this.variable)) return null;

        const f = maybeFunc.name.toLowerCase();
        if (f === 'sin') {
            const term1 = this.createUnary('MINUS', this.createBinary(this.createVariable(this.variable), 'MULTIPLY', this.createCall('cos', this.createVariable(this.variable))));
            const term2 = this.createCall('sin', this.createVariable(this.variable));
            return this.createBinary(term1, 'PLUS', term2);
        }
        if (f === 'cos') {
            const term1 = this.createBinary(this.createVariable(this.variable), 'MULTIPLY', this.createCall('sin', this.createVariable(this.variable)));
            const term2 = this.createCall('cos', this.createVariable(this.variable));
            return this.createBinary(term1, 'PLUS', term2);
        }
        if (f === 'exp') {
            const xexp = this.createBinary(this.createVariable(this.variable), 'MULTIPLY', this.createCall('exp', this.createVariable(this.variable)));
            return this.createBinary(xexp, 'MINUS', this.createCall('exp', this.createVariable(this.variable)));
        }

        return null;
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
