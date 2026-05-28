document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('loginForm');
    const err = document.getElementById('loginError');

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        err.textContent = '';

        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();

        if (!username || !password) {
            err.textContent = 'Please enter both username and password.';
            return;
        }

        if (password.length < 4) {
            err.textContent = 'Password must be at least 4 characters.';
            return;
        }

        localStorage.setItem('dsl_logged_in', 'true');
        localStorage.setItem('dsl_user', username);
        window.location.href = './pages/workbench.html';
    });
});
