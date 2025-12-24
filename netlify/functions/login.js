// netlify/functions/login.js

const jwt = require('jsonwebtoken');

exports.handler = async (event) => {
    // Ensure ADMIN_PASSWORD and JWT_SECRET_Maurinex environment variables are set
    const { ADMIN_PASSWORD, JWT_SECRET_Maurinex } = process.env;
    console.log('Login function received environment variables:', process.env); // DIAGNOSTIC LOG
    if (!ADMIN_PASSWORD) {
        return {
            statusCode: 500,
            body: JSON.stringify({ message: 'Server configuration error: ADMIN_PASSWORD environment variable is not set.' }),
        };
    }
    if (!JWT_SECRET_Maurinex) {
        return {
            statusCode: 500,
            body: JSON.stringify({ message: 'Server configuration error: JWT_SECRET_Maurinex environment variable is not set.' }),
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
            const token = jwt.sign({ user: 'admin' }, JWT_SECRET_Maurinex, { expiresIn: '1h' }); // Token expires in 1 hour
            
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
