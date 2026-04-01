/* =====================================================
   Main DSL Orchestrator
   
   Coordinates all compiler phases and modules:
   1. Error checking
   2. Lexer (tokenization)
   3. Parser (AST generation)
   4. Interpreter (evaluation)
   5. Differentiation (optional)
   6. Integration (optional)
   
   Entry point for the entire DSL system.
   ===================================================== */

/**
 * Format a value for display
 * Handles rounding, scientific notation, special cases
 */
function formatValue(value) {
    if (typeof value !== 'number') {
        return String(value);
    }

    // Handle special cases
    if (!isFinite(value)) {
        return value.toString();
    }

    // Very small numbers in scientific notation
    if (Math.abs(value) < 0.0001 && value !== 0) {
        return value.toExponential(6);
    }

    // Very large numbers in scientific notation
    if (Math.abs(value) > 1e10) {
        return value.toExponential(6);
    }

    // Round to 10 decimal places
    if (Number.isInteger(value)) {
        return value.toString();
    }

    return parseFloat(value.toFixed(10)).toString();
}

/**
 * Main DSL Compiler Class
 * Orchestrates all compilation phases
 */
class DSLCompiler {
    constructor() {
        this.lastInterpreter = null;
    }

    /**
     * Run the complete compilation and execution pipeline
     */
    compile(input) {
        try {
            // Phase 0: Error checking
            let error = ErrorHandler.validateSyntax(input);
            if (error) throw error;

            // Phase 1: Lexical Analysis (Tokenization)
            const lexer = new Lexer(input);
            let tokens = lexer.tokenize();

            // Check for token-level errors
            error = ErrorHandler.validateTokens(tokens);
            if (error) throw error;

            // Store tokens for display
            this.tokens = tokens.filter(t => t.type !== 'EOF');

            // Phase 2: Syntax Analysis (Parsing)
            const parser = new Parser(tokens);
            const ast = parser.parse();

            // Phase 3: Handle special commands (diff, integrate)
            // Check if first statement is diff() or integrate()
            if (ast.statements.length > 0) {
                const firstStmt = ast.statements[0];
                
                if (firstStmt.constructor.name === 'FunctionCallNode') {
                    if (firstStmt.name.toLowerCase() === 'diff') {
                        return this.handleDifferentiation(firstStmt);
                    }
                    if (firstStmt.name.toLowerCase() === 'integrate') {
                        return this.handleIntegration(firstStmt);
                    }
                }
            }

            // Phase 4: Semantic Analysis & Evaluation (Interpretation)
            const interpreter = new Interpreter();
            const results = interpreter.evaluate(ast);

            this.lastInterpreter = interpreter;

            return {
                type: 'success',
                tokens: this.tokens,
                results: results,
                variables: interpreter.getVariables()
            };

        } catch (error) {
            return {
                type: 'error',
                error: error,
                tokens: this.tokens || []
            };
        }
    }

    /**
     * Handle differentiation
     */
    handleDifferentiation(functionNode) {
        try {
            if (functionNode.args.length !== 1) {
                throw new Error('diff() requires exactly one argument');
            }

            const argNode = functionNode.args[0];
            const differentiator = new Differentiator('x');

            // Get the derivative AST
            const derivativeAST = differentiator.differentiate(argNode);

            // Convert to string for display
            const expressionStr = differentiator.astToString(argNode);
            const derivativeStr = differentiator.astToString(derivativeAST);

            return {
                type: 'success',
                isSpecial: 'differentiation',
                tokens: this.tokens || [],
                expression: expressionStr,
                derivative: derivativeStr,
                results: [{
                    type: 'special',
                    operation: 'differentiation',
                    expression: expressionStr,
                    derivative: derivativeStr
                }],
                variables: {}
            };

        } catch (error) {
            return {
                type: 'error',
                error: error,
                tokens: this.tokens || []
            };
        }
    }

    /**
     * Handle integration
     */
    handleIntegration(functionNode) {
        try {
            if (functionNode.args.length !== 1) {
                throw new Error('integrate() requires exactly one argument');
            }

            const argNode = functionNode.args[0];
            const integrator = new Integrator('x');

            // Get the integral AST
            const integralAST = integrator.integrate(argNode);

            // Convert to string for display
            const expressionStr = integrator.astToString(argNode);
            const integralStr = integrator.astToString(integralAST);

            return {
                type: 'success',
                isSpecial: 'integration',
                tokens: this.tokens || [],
                expression: expressionStr,
                integral: integralStr,
                results: [{
                    type: 'special',
                    operation: 'integration',
                    expression: expressionStr,
                    integral: integralStr
                }],
                variables: {}
            };

        } catch (error) {
            return {
                type: 'error',
                error: error,
                tokens: this.tokens || []
            };
        }
    }

    /**
     * Compile from source code (for testing)
     */
    static compile(sourceCode) {
        const compiler = new DSLCompiler();
        return compiler.compile(sourceCode);
    }
}

// =====================================================
// UI INTEGRATION
// =====================================================

// Initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeUI);
} else {
    initializeUI();
}

function initializeUI() {
    // Get DOM elements
    const inputEditor = document.getElementById('inputEditor');
    const runButton = document.getElementById('runButton');
    const clearButton = document.getElementById('clearButton');
    const tokensList = document.getElementById('tokensList');
    const outputContainer = document.getElementById('outputContainer');
    const errorSection = document.getElementById('errorSection');
    const errorContainer = document.getElementById('errorContainer');

    if (!inputEditor || !runButton) return; // Exit if elements not found

    /**
     * Handle "Run Code" button click
     */
    runButton.addEventListener('click', () => {
        executeCode();
    });

    /**
     * Execute the DSL code
     */
    function executeCode() {
        // Clear previous results
        tokensList.innerHTML = '';
        outputContainer.innerHTML = '';
        errorSection.style.display = 'none';
        errorContainer.innerHTML = '';

        const input = inputEditor.value.trim();
        if (!input) {
            outputContainer.innerHTML = '<p class="empty-message">Please enter some code</p>';
            return;
        }

        // Compile and execute
        const compiler = new DSLCompiler();
        const result = compiler.compile(input);

        if (result.type === 'error') {
            displayError(result.error);
            displayTokens(result.tokens);
        } else {
            displayTokens(result.tokens);
            
            if (result.isSpecial === 'differentiation') {
                displayDifferentiationResult(result);
            } else if (result.isSpecial === 'integration') {
                displayIntegrationResult(result);
            } else {
                displayResults(result.results, result.variables);
            }
        }
    }

    /**
     * Handle "Clear All" button click
     */
    clearButton.addEventListener('click', () => {
        inputEditor.value = '';
        tokensList.innerHTML = '<p class="empty-message">Tokens will appear here after running code</p>';
        outputContainer.innerHTML = '<p class="empty-message">Results will appear here after running code</p>';
        errorSection.style.display = 'none';
        errorContainer.innerHTML = '';
        inputEditor.focus();
    });

    /**
     * Display tokens in the UI
     */
    function displayTokens(tokens) {
        if (tokens.length === 0) {
            tokensList.innerHTML = '<p class="empty-message">No tokens</p>';
            return;
        }

        tokensList.innerHTML = tokens.map(token => `
            <div class="token">
                <span class="token-type">${token.type}</span>
                <span class="token-value">${token.value !== null ? formatValue(token.value) : '-'}</span>
            </div>
        `).join('');
    }

    /**
     * Display evaluation results in the UI
     */
    function displayResults(results, variables) {
        if (results.length === 0) {
            outputContainer.innerHTML = '<p class="empty-message">No results</p>';
            return;
        }

        let html = '';

        for (const result of results) {
            if (result.type === 'assignment') {
                html += `
                    <div class="output-line">
                        <div class="output-label">Variable Assignment</div>
                        <div class="output-value">${result.variable} = ${formatValue(result.value)}</div>
                    </div>
                `;
            } else if (result.type === 'number') {
                html += `
                    <div class="output-line">
                        <div class="output-label">Expression Result</div>
                        <div class="output-value">${formatValue(result.value)}</div>
                    </div>
                `;
            }
        }

        // Add variables display
        if (Object.keys(variables).length > 0) {
            html += '<div style="margin-top: 1.5rem;"><div class="output-label" style="margin-bottom: 0.5rem;">Active Variables</div><div class="variable-display">';
            for (const [name, value] of Object.entries(variables)) {
                html += `
                    <div class="variable-item">
                        <div class="variable-name">${name}</div>
                        <div class="variable-value">${formatValue(value)}</div>
                    </div>
                `;
            }
            html += '</div></div>';
        }

        outputContainer.innerHTML = html;
    }

    /**
     * Display differentiation result
     */
    function displayDifferentiationResult(result) {
        const html = `
            <div class="output-section-special">
                <div class="special-label">Differentiation Result</div>
                <div class="output-line">
                    <div class="output-label">Expression</div>
                    <div class="output-value" style="font-family: monospace;">${result.expression}</div>
                </div>
                <div class="output-line">
                    <div class="output-label">Derivative (d/dx)</div>
                    <div class="output-value" style="font-family: monospace; color: #10b981;">${result.derivative}</div>
                </div>
            </div>
        `;
        outputContainer.innerHTML = html;
    }

    /**
     * Display integration result
     */
    function displayIntegrationResult(result) {
        const html = `
            <div class="output-section-special">
                <div class="special-label">Integration Result</div>
                <div class="output-line">
                    <div class="output-label">Expression</div>
                    <div class="output-value" style="font-family: monospace;">${result.expression}</div>
                </div>
                <div class="output-line">
                    <div class="output-label">Integral (∫ dx)</div>
                    <div class="output-value" style="font-family: monospace; color: #10b981;">${result.integral}</div>
                </div>
                <div class="output-note">Note: + C is included (constant of integration)</div>
            </div>
        `;
        outputContainer.innerHTML = html;
    }

    /**
     * Display error in the UI
     */
    function displayError(error) {
        errorSection.style.display = 'block';
        
        let errorHTML = '';
        if (error instanceof DSLError) {
            errorHTML = `
                <div class="error-message">
                    <div class="error-type">${error.type}</div>
                    <div class="error-details">${error.message}</div>
                    ${error.details ? `<div class="error-details" style="margin-top: 0.5rem; font-size: 0.85rem; color: var(--text-muted);">${error.details}</div>` : ''}
                </div>
            `;
        } else {
            errorHTML = `
                <div class="error-message">
                    <div class="error-type">Error</div>
                    <div class="error-details">${error.message || String(error)}</div>
                </div>
            `;
        }
        
        errorContainer.innerHTML = errorHTML;
    }

    // Auto-focus input on page load
    inputEditor.focus();

    // Allow keyboard shortcut: Ctrl/Cmd+Enter to run
    inputEditor.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            executeCode();
            e.preventDefault();
        }
    });
}
