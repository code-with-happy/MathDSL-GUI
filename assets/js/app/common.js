function requireLogin() {
    const isLoggedIn = localStorage.getItem('dsl_logged_in') === 'true';
    if (!isLoggedIn) {
        window.location.href = '../index.html';
    }
}

function logout() {
    localStorage.removeItem('dsl_logged_in');
    localStorage.removeItem('dsl_user');
    window.location.href = '../index.html';
}

function formatValue(value) {
    if (typeof value !== 'number') return String(value);
    if (!isFinite(value)) return value.toString();
    if (Math.abs(value) < 0.0001 && value !== 0) return value.toExponential(6);
    if (Math.abs(value) > 1e10) return value.toExponential(6);
    if (Number.isInteger(value)) return value.toString();
    return parseFloat(value.toFixed(10)).toString();
}

function astToTreeHTML(node) {
    if (!node) return '<li>empty</li>';
    const type = node.constructor?.name || node.type || 'Unknown';

    if (type === 'ProgramNode') {
        return `<li>ProgramNode<ul>${node.statements.map(astToTreeHTML).join('')}</ul></li>`;
    }
    if (type === 'NumberNode') return `<li>NumberNode: ${node.value}</li>`;
    if (type === 'VariableNode') return `<li>VariableNode: ${node.name}</li>`;
    if (type === 'AssignmentNode') {
        return `<li>AssignmentNode (${node.variable})<ul>${astToTreeHTML(node.value)}</ul></li>`;
    }
    if (type === 'UnaryOpNode') {
        return `<li>UnaryOpNode (${node.op.type})<ul>${astToTreeHTML(node.node)}</ul></li>`;
    }
    if (type === 'FunctionCallNode') {
        return `<li>FunctionCallNode (${node.name})<ul>${node.args.map(astToTreeHTML).join('')}</ul></li>`;
    }
    if (type === 'BinaryOpNode') {
        return `<li>BinaryOpNode (${node.op.type})<ul>${astToTreeHTML(node.left)}${astToTreeHTML(node.right)}</ul></li>`;
    }

    if (node.main) {
        return `<li>${type}<ul>${astToTreeHTML(node.main)}</ul></li>`;
    }

    return `<li>${type}</li>`;
}
