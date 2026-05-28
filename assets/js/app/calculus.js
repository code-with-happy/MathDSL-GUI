requireLogin();

document.addEventListener('DOMContentLoaded', () => {
    const exprInput = document.getElementById('exprInput');
    const varInput = document.getElementById('varInput');
    const diffOut = document.getElementById('diffOut');
    const intOut = document.getElementById('intOut');
    const errOut = document.getElementById('calcErr');

    function parseExpression(source) {
        const lexer = new Lexer(source);
        const tokens = lexer.tokenize();
        const parser = new Parser(tokens);
        const ast = parser.parse();
        if (!ast.statements.length) throw new Error('Expression is empty');
        return ast.statements[0];
    }

    document.getElementById('differentiateBtn').addEventListener('click', () => {
        errOut.innerHTML = '';
        diffOut.innerHTML = '';
        try {
            const variable = (varInput.value || 'x').trim();
            const exprNode = parseExpression(exprInput.value.trim());
            const d = new Differentiator(variable);
            const derivative = d.differentiate(exprNode);
            diffOut.innerHTML = `<div class="item">d/d${variable} ${d.astToString(exprNode)} = ${d.astToString(derivative)}</div>`;
        } catch (e) {
            errOut.innerHTML = `<div class="item error">${e.message || String(e)}</div>`;
        }
    });

    document.getElementById('integrateBtn').addEventListener('click', () => {
        errOut.innerHTML = '';
        intOut.innerHTML = '';
        try {
            const variable = (varInput.value || 'x').trim();
            const exprNode = parseExpression(exprInput.value.trim());
            const integ = new Integrator(variable);
            const integral = integ.integrate(exprNode);
            intOut.innerHTML = `<div class="item">∫ ${integ.astToString(exprNode)} d${variable} = ${integ.astToString(integral)}</div>`;
        } catch (e) {
            errOut.innerHTML = `<div class="item error">${e.message || String(e)}</div>`;
        }
    });

    document.getElementById('logoutBtn').addEventListener('click', logout);
});
