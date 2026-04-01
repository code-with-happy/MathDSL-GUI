/* =====================================================
   Parser Module
   
   Builds an Abstract Syntax Tree (AST) from tokens.
   This is the second phase of the compiler (Syntax Analysis).
   
   Exports:
   - AST Node Classes (NumberNode, VariableNode, etc.)
   - Parser: Class that performs parsing
   ===================================================== */

// =====================================================
// AST NODE CLASSES - Structure for Abstract Syntax Tree
// =====================================================

/**
 * Represents a numeric literal in the AST
 * Example: 42 → NumberNode(42)
 */
class NumberNode {
    constructor(value) {
        this.value = value;
    }

    toString() {
        return `Num(${this.value})`;
    }
}

/**
 * Represents a variable reference in the AST
 * Example: x → VariableNode("x")
 */
class VariableNode {
    constructor(name) {
        this.name = name;
    }

    toString() {
        return `Var(${this.name})`;
    }
}

/**
 * Represents a binary operation in the AST
 * Example: 3 + 4 → BinaryOpNode(NumNode(3), PLUS, NumNode(4))
 */
class BinaryOpNode {
    constructor(left, op, right) {
        this.left = left;       // Left operand (AST node)
        this.op = op;           // Operator token
        this.right = right;     // Right operand (AST node)
    }

    toString() {
        return `BinOp(${this.left}, ${this.op.type}, ${this.right})`;
    }
}

/**
 * Represents a unary operation in the AST
 * Example: -5 → UnaryOpNode(MINUS, NumNode(5))
 */
class UnaryOpNode {
    constructor(op, node) {
        this.op = op;           // Operator token
        this.node = node;       // Operand (AST node)
    }

    toString() {
        return `UnaryOp(${this.op.type}, ${this.node})`;
    }
}

/**
 * Represents a function call in the AST
 * Example: sin(x) → FunctionCallNode("sin", [VariableNode("x")])
 */
class FunctionCallNode {
    constructor(name, args) {
        this.name = name;       // Function name
        this.args = args;       // Array of argument nodes
    }

    toString() {
        return `Call(${this.name}, ${this.args.join(', ')})`;
    }
}

/**
 * Represents variable assignment in the AST
 * Example: x = 5 → AssignmentNode("x", NumberNode(5))
 */
class AssignmentNode {
    constructor(variable, value) {
        this.variable = variable;   // Variable name (string)
        this.value = value;         // Value expression (AST node)
    }

    toString() {
        return `Assign(${this.variable}, ${this.value})`;
    }
}

/**
 * Represents the entire program as a sequence of statements
 * Example: "x = 5\n x + 3" → ProgramNode([AssignmentNode(...), BinaryOpNode(...)])
 */
class ProgramNode {
    constructor(statements) {
        this.statements = statements;   // Array of statement nodes
    }

    toString() {
        return `Program(${this.statements.length} statements)`;
    }
}

// =====================================================
// PARSER CLASS - Recursive Descent Parser
// =====================================================

/**
 * Parser Class
 * 
 * Converts a stream of tokens into an Abstract Syntax Tree (AST).
 * Uses recursive descent parsing with proper operator precedence.
 * 
 * Operator Precedence (lowest to highest):
 * 1. Assignment: =
 * 2. Addition/Subtraction: +, -
 * 3. Multiplication/Division: *, /
 * 4. Exponentiation: ^ (right-associative)
 * 5. Unary operators: -, +
 * 6. Function calls and atoms: numbers, variables, parentheses
 * 
 * This precedence is implemented through method call hierarchy.
 */
class Parser {
    constructor(tokens) {
        this.tokens = tokens;
        this.position = 0;
    }

    /**
     * Get current token without advancing
     */
    peek(offset = 0) {
        const pos = this.position + offset;
        if (pos >= this.tokens.length) {
            return this.tokens[this.tokens.length - 1]; // Return EOF
        }
        return this.tokens[pos];
    }

    /**
     * Get current token and advance position
     */
    advance() {
        const token = this.peek();
        if (this.position < this.tokens.length) {
            this.position++;
        }
        return token;
    }

    /**
     * Expect a specific token type, throw error if mismatch
     */
    expect(type) {
        const token = this.peek();
        if (token.type !== type) {
            throw new Error(`Expected ${type}, got ${token.type}`);
        }
        return this.advance();
    }

    /**
     * Main parsing function
     * Entry point that parses entire program
     */
    parse() {
        const statements = [];

        while (this.peek().type !== 'EOF') {
            statements.push(this.parseStatement());
        }

        return new ProgramNode(statements);
    }

    /**
     * Parse a single statement (assignment or expression)
     */
    parseStatement() {
        // Look ahead for assignment pattern: identifier = expression
        if (this.peek().type === 'IDENTIFIER' && 
            this.peek(1) && 
            this.peek(1).type === 'EQUALS') {
            return this.parseAssignment();
        }
        return this.parseExpression();
    }

    /**
     * Parse assignment: variable = expression
     */
    parseAssignment() {
        const variable = this.advance().value;
        this.expect('EQUALS');
        const value = this.parseExpression();
        return new AssignmentNode(variable, value);
    }

    /**
     * Parse expression with lowest precedence (addition/subtraction)
     * This is the entry point for expression parsing
     */
    parseExpression() {
        return this.parseAddSubtract();
    }

    /**
     * Parse addition and subtraction (left-to-right associative)
     * Level 1 precedence: handles + and -
     */
    parseAddSubtract() {
        let node = this.parseMultiplyDivide();

        while (this.peek().type === 'PLUS' || this.peek().type === 'MINUS') {
            const op = this.advance();
            const right = this.parseMultiplyDivide();
            node = new BinaryOpNode(node, op, right);
        }

        return node;
    }

    /**
     * Parse multiplication and division (higher precedence than +/-)
     * Level 2 precedence: handles * and /
     */
    parseMultiplyDivide() {
        let node = this.parsePower();

        while (this.peek().type === 'MULTIPLY' || this.peek().type === 'DIVIDE') {
            const op = this.advance();
            const right = this.parsePower();
            node = new BinaryOpNode(node, op, right);
        }

        return node;
    }

    /**
     * Parse exponentiation (right-to-left associative: 2^3^2 = 2^(3^2))
     * Level 3 precedence: handles ^
     * 
     * Right-associative means: 2^3^2 = 2^(3^2) = 512 (not (2^3)^2 = 64)
     */
    parsePower() {
        let node = this.parseUnary();

        if (this.peek().type === 'POWER') {
            const op = this.advance();
            const right = this.parsePower(); // Right-to-left associativity (recursive call)
            node = new BinaryOpNode(node, op, right);
        }

        return node;
    }

    /**
     * Parse unary operators (-, +)
     * Level 4 precedence: handles unary minus and plus
     */
    parseUnary() {
        if (this.peek().type === 'MINUS' || this.peek().type === 'PLUS') {
            const op = this.advance();
            const node = this.parseUnary(); // Allow multiple unary operators: --5
            return new UnaryOpNode(op, node);
        }

        return this.parseAtom();
    }

    /**
     * Parse atomic expressions (highest precedence)
     * Level 5 precedence: numbers, variables, function calls, parentheses
     */
    parseAtom() {
        const token = this.peek();

        // Number literal: 42, 3.14
        if (token.type === 'NUMBER') {
            this.advance();
            return new NumberNode(token.value);
        }

        // Identifier: variable reference or function call
        if (token.type === 'IDENTIFIER') {
            const name = this.advance().value;

            // Check for function call: identifier followed by (
            if (this.peek().type === 'LPAREN') {
                this.advance(); // consume (
                const args = [];

                // Parse function arguments
                if (this.peek().type !== 'RPAREN') {
                    args.push(this.parseExpression());
                    
                    // For now, support single argument
                    // Can be extended for multi-arg functions
                }

                this.expect('RPAREN');
                return new FunctionCallNode(name, args);
            }

            // Just a variable reference
            return new VariableNode(name);
        }

        // Parenthesized expression: (expr)
        if (token.type === 'LPAREN') {
            this.advance(); // consume (
            const node = this.parseExpression();
            this.expect('RPAREN');
            return node;
        }

        throw new Error(`Unexpected token: ${token.type}`);
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        NumberNode,
        VariableNode,
        BinaryOpNode,
        UnaryOpNode,
        FunctionCallNode,
        AssignmentNode,
        ProgramNode,
        Parser
    };
}
