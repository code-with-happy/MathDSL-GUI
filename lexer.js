/* =====================================================
   Lexer Module
   
   Tokenizes input string into meaningful tokens.
   This is the first phase of the compiler (Lexical Analysis).
   
   Exports:
   - TokenType: Dictionary of valid token types
   - Lexer: Class that performs tokenization
   ===================================================== */

// Token type enumeration
const TokenType = {
    // Literals
    NUMBER: 'NUMBER',
    IDENTIFIER: 'IDENTIFIER',
    
    // Operators
    PLUS: 'PLUS',
    MINUS: 'MINUS',
    MULTIPLY: 'MULTIPLY',
    DIVIDE: 'DIVIDE',
    POWER: 'POWER',
    
    // Delimiters
    LPAREN: 'LPAREN',
    RPAREN: 'RPAREN',
    EQUALS: 'EQUALS',
    
    // Special
    NEWLINE: 'NEWLINE',
    EOF: 'EOF'
};

/**
 * Lexer Class
 * 
 * Breaks down the input string into tokens.
 * Each token represents a meaningful unit: number, operator, variable, etc.
 * 
 * The lexer:
 * 1. Handles whitespace and comments
 * 2. Recognizes numbers (integers and decimals)
 * 3. Recognizes identifiers (variable names, function names)
 * 4. Recognizes operators and delimiters
 * 5. Returns array of tokens for the parser to consume
 */
class Lexer {
    constructor(input) {
        this.input = input;
        this.position = 0;
        this.tokens = [];
    }

    /**
     * Get the current character without advancing position
     */
    peek(offset = 0) {
        const pos = this.position + offset;
        if (pos >= this.input.length) {
            return null;
        }
        return this.input[pos];
    }

    /**
     * Get the next character and advance position
     */
    advance() {
        const char = this.peek();
        this.position++;
        return char;
    }

    /**
     * Skip whitespace characters (but not newlines, which are significant)
     */
    skipWhitespace() {
        while (this.peek() && /[ \t]/.test(this.peek())) {
            this.advance();
        }
    }

    /**
     * Skip comments (everything after # until end of line)
     */
    skipComment() {
        if (this.peek() === '#') {
            while (this.peek() && this.peek() !== '\n') {
                this.advance();
            }
        }
    }

    /**
     * Read a number (integer or decimal)
     * Examples: 42, 3.14, 2.5e10
     */
    readNumber() {
        let numStr = '';
        while (this.peek() && /[0-9.]/.test(this.peek())) {
            numStr += this.advance();
        }
        return parseFloat(numStr);
    }

    /**
     * Read an identifier or keyword
     * Examples: x, sin, myVar, sqrt
     * Can contain letters, numbers, and underscores after first character
     */
    readIdentifier() {
        let ident = '';
        while (this.peek() && /[a-zA-Z0-9_]/.test(this.peek())) {
            ident += this.advance();
        }
        return ident;
    }

    /**
     * Main tokenization function
     * Breaks input into tokens and returns array of Token objects
     * 
     * Returns: Array of token objects
     * Each token has: { type, value, line }
     */
    tokenize() {
        while (this.position < this.input.length) {
            this.skipWhitespace();

            // Check for comments
            if (this.peek() === '#') {
                this.skipComment();
                continue;
            }

            // Newline - significant for separating statements
            if (this.peek() === '\n') {
                this.tokens.push({
                    type: TokenType.NEWLINE,
                    value: '\n',
                    line: this.position
                });
                this.advance();
                continue;
            }

            // Numbers (integers and decimals)
            if (/[0-9]/.test(this.peek())) {
                const num = this.readNumber();
                this.tokens.push({
                    type: TokenType.NUMBER,
                    value: num,
                    line: this.position
                });
                continue;
            }

            // Identifiers and keywords
            if (/[a-zA-Z_]/.test(this.peek())) {
                const ident = this.readIdentifier();
                this.tokens.push({
                    type: TokenType.IDENTIFIER,
                    value: ident,
                    line: this.position
                });
                continue;
            }

            // Single-character operators and delimiters
            const char = this.peek();
            if (char === '+') {
                this.tokens.push({ type: TokenType.PLUS, value: '+', line: this.position });
                this.advance();
            } else if (char === '-') {
                this.tokens.push({ type: TokenType.MINUS, value: '-', line: this.position });
                this.advance();
            } else if (char === '*') {
                this.tokens.push({ type: TokenType.MULTIPLY, value: '*', line: this.position });
                this.advance();
            } else if (char === '/') {
                this.tokens.push({ type: TokenType.DIVIDE, value: '/', line: this.position });
                this.advance();
            } else if (char === '^') {
                this.tokens.push({ type: TokenType.POWER, value: '^', line: this.position });
                this.advance();
            } else if (char === '(') {
                this.tokens.push({ type: TokenType.LPAREN, value: '(', line: this.position });
                this.advance();
            } else if (char === ')') {
                this.tokens.push({ type: TokenType.RPAREN, value: ')', line: this.position });
                this.advance();
            } else if (char === '=') {
                this.tokens.push({ type: TokenType.EQUALS, value: '=', line: this.position });
                this.advance();
            } else {
                throw new Error(`Unknown character: '${char}' at position ${this.position}`);
            }
        }

        // Add end-of-file marker
        this.tokens.push({ type: TokenType.EOF, value: null, line: this.position });
        
        // Remove newlines before returning (they're used for statement separation in parsing)
        return this.tokens.filter(t => t.type !== TokenType.NEWLINE);
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TokenType, Lexer };
}
