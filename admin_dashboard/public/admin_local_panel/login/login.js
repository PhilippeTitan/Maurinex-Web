document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const loginError = document.getElementById('login-error');
    const LOGIN_API_ENDPOINT = '/api/login';

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const enteredPassword = e.target.password.value;
        loginError.textContent = '';

        try {
            const response = await fetch(LOGIN_API_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password: enteredPassword }),
            });

            const result = await response.json();

            if (response.ok && result.success) {
                // Redirect to new admin panel location
                window.location.href = '/admin_local_panel/admin_panel/admin.html';
            } else {
                loginError.textContent = result.message || `Login failed. Status: ${response.status}. Please try again.`;
            }
        } catch (error) {
            console.error('Error during login fetch:', error);
            loginError.textContent = 'Network error or server unavailable. Is the local server running?';
        }
    });
});
