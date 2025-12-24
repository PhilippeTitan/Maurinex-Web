// netlify/functions/login.js

exports.handler = async (event) => {
    // Ensure ADMIN_PASSWORD environment variable is set
    const { ADMIN_PASSWORD } = process.env;
    if (!ADMIN_PASSWORD) {
        return {
            statusCode: 500,
            body: JSON.stringify({ message: 'Server configuration error: ADMIN_PASSWORD environment variable is not set.' }),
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
            return {
                statusCode: 200,
                body: JSON.stringify({ success: true, message: 'Login successful.' }),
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
