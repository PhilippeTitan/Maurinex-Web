// netlify/functions/login.js

const jwt = require('jsonwebtoken');

exports.handler = async (event) => {
    // Ensure ADMIN_PASSWORD and FIXED_JWT_SECRET_MAURINEX_PROD environment variables are set
    const { ADMIN_PASSWORD, FIXED_JWT_SECRET_MAURINEX_PROD } = process.env;
    if (!ADMIN_PASSWORD) {
        return {
            statusCode: 500,
            body: JSON.stringify({ message: 'Server configuration error: ADMIN_PASSWORD environment variable is not set.' }),
        };
    }
    if (!FIXED_JWT_SECRET_MAURINEX_PROD) { // Guard for FIXED_JWT_SECRET_MAURINEX_PROD
        return {
            statusCode: 500,
            body: JSON.stringify({ message: 'Server configuration error: FIXED_JWT_SECRET_MAURINEX_PROD environment variable is not set.' }),
        };
    }

    // Ensure it's a POST request
    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            body: JSON.stringify({ message: 'Method Not Allowed' }),
        };
    }

    try {
        // Parse the incoming data
        const { password } = JSON.parse(event.body);

        // Validate the password
        if (password === ADMIN_PASSWORD) {
            // Generate a JWT token
            const token = jwt.sign({ user: 'admin' }, FIXED_JWT_SECRET_MAURINEX_PROD, { expiresIn: '1h' }); // Token expires in 1 hour
            
            return {
                statusCode: 200,
                body: JSON.stringify({ success: true, message: 'Login successful.', token: token }),
            };
        } else {
            return {
                statusCode: 401,
                body: JSON.stringify({ success: false, message: 'Unauthorized: Invalid password.' }),
            };
        }
    } catch (error) {
        console.error('An error occurred in the login Netlify function:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({ success: false, message: `An internal server error occurred: ${error.message}` }),
        };
    }
};