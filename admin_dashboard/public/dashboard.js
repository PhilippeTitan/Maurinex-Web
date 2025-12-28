document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const loginOverlay = document.getElementById('login-overlay');
    const passwordInput = document.getElementById('password-input');
    const loginButton = document.getElementById('login-button');
    const loginError = document.getElementById('login-error');
    const dashboard = document.getElementById('dashboard');
    
    const startDockerButton = document.getElementById('start-docker-button');
    const dockerStatus = document.getElementById('docker-status');
    const dockerCommandOutput = document.getElementById('docker-command-output');

    /**
     * Handles the login attempt by sending the password to the backend.
     */
    async function handleLogin() {
        const enteredPassword = passwordInput.value;
        loginError.textContent = '';

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ password: enteredPassword }),
            });

            const result = await response.json();

            if (result.success) {
                // Success: hide overlay, show dashboard
                loginOverlay.classList.add('hidden');
                dashboard.classList.remove('hidden');
            } else {
                // Failure: show error
                loginError.textContent = result.message || 'Incorrect password.';
                passwordInput.value = '';
            }
        } catch (error) {
            console.error('Login fetch error:', error);
            loginError.textContent = 'Error communicating with the server.';
        }
    }

    /**
     * Handles the click on the "Start LibreTranslate" button.
     */
    async function handleStartDocker() {
        // Provide immediate feedback to the user
        dockerStatus.textContent = 'Executing...';
        dockerStatus.style.color = '#f0f0f0';
        dockerCommandOutput.textContent = 'Sending command to server...';
        startDockerButton.disabled = true;

        try {
            const response = await fetch('/api/start-libretranslate', {
                method: 'POST',
            });

            const result = await response.json();

            // Display the server's response
            dockerCommandOutput.textContent = result.output || result.message;
            
            if (!response.ok) {
                dockerStatus.textContent = 'Error';
                dockerStatus.style.color = 'var(--error-color)';
                // More detailed error is in the JSON response
                dockerCommandOutput.textContent += `\n\nERROR: ${result.stderr || result.error}`;
            } else {
                dockerStatus.textContent = 'Started';
                dockerStatus.style.color = 'var(--success-color)';
            }

        } catch (error) {
            console.error('Fetch error:', error);
            dockerStatus.textContent = 'Failed';
            dockerStatus.style.color = 'var(--error-color)';
            dockerCommandOutput.textContent = `A network error occurred. Is the server running?\n\n${error.message}`;
        } finally {
            // Re-enable the button after the operation is complete
            startDockerButton.disabled = false;
        }
    }

});
