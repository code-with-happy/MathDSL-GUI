requireLogin();

document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('codeInput');
    const output = document.getElementById('output');
    const error = document.getElementById('error');

    document.getElementById('runBtn').addEventListener('click', () => {
        output.innerHTML = '';
        error.innerHTML = '';
        const source = input.value.trim();
        if (!source) {
            output.innerHTML = '<div class="item">Please write some code first.</div>';
            return;
        }

        try {
            const syntaxError = ErrorHandler.validateSyntax(source);
            if (syntaxError) throw syntaxError;

            const lexer = new Lexer(source);
            const tokens = lexer.tokenize();
            const tokenError = ErrorHandler.validateTokens(tokens);
            if (tokenError) throw tokenError;

            const parser = new Parser(tokens);
            const ast = parser.parse();
            const interpreter = new Interpreter();
            const results = interpreter.evaluate(ast);

            if (!results.length) {
                output.innerHTML = '<div class="item">No output produced.</div>';
                return;
            }

            output.innerHTML = results.map((result) => {
                if (result.type === 'assignment') {
                    return `<div class="item">${result.variable} = ${formatValue(result.value)}</div>`;
                }
                return `<div class="item">${formatValue(result.value)}</div>`;
            }).join('');
        } catch (e) {
            error.innerHTML = `<div class="item error">${e.message || String(e)}</div>`;
        }
    });

    document.getElementById('clearBtn').addEventListener('click', () => {
        input.value = '';
        output.innerHTML = '<p class="muted">Output appears here.</p>';
        error.innerHTML = '<p class="muted">Errors appear here.</p>';
    });

    document.getElementById('logoutBtn').addEventListener('click', logout);
});
