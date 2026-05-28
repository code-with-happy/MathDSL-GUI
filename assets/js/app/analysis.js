requireLogin();

document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('analysisInput');
    const tokensEl = document.getElementById('tokens');
    const astTextEl = document.getElementById('astText');
    const astTreeEl = document.getElementById('astTree');
    const errEl = document.getElementById('analysisError');

    document.getElementById('analyzeBtn').addEventListener('click', () => {
        tokensEl.innerHTML = '';
        astTextEl.innerHTML = '';
        astTreeEl.innerHTML = '';
        errEl.innerHTML = '';
        const source = input.value.trim();
        if (!source) return;

        try {
            const lexer = new Lexer(source);
            const tokens = lexer.tokenize().filter(t => t.type !== 'EOF');
            const parser = new Parser([...tokens, { type: 'EOF', value: null }]);
            const ast = parser.parse();

            tokensEl.innerHTML = tokens.map((token) => (
                `<span class="token">${token.type}: ${token.value ?? ''}</span>`
            )).join('');
            astTextEl.innerHTML = `<div class="item">${ast.toString()}</div>`;
            astTreeEl.innerHTML = `<div class="tree"><ul>${astToTreeHTML(ast)}</ul></div>`;
        } catch (e) {
            errEl.innerHTML = `<div class="item error">${e.message || String(e)}</div>`;
        }
    });

    document.getElementById('logoutBtn').addEventListener('click', logout);
});
