const bcrypt = require('bcrypt');
const { db } = require('../db');
const {
    sanitizeInput,
    validateRequired,
    validateEmail,
    validatePassword,
} = require('../utils/validators');
const signToken = require('../utils/signToken');

const registerUser = async (req, res) => {
    const { username, email, password } = req.body;
    const cleanUsername = sanitizeInput(username);    
    const cleanEmail = sanitizeInput(email);
    const cleanPassword = password;
    const requiredError = validateRequired(
        {
            username: cleanedUsername,
            email: cleanedEmail,
            password: cleanedPassword,
        },
        ['username', 'email', 'password']
    );
    if (requiredError) {
        return res.status(400).json({ 
            message: requiredError
         });
    } 
    const emailError = validateEmail(cleanEmail);
    if (emailError) {
        return res.status(400).json({
            message: emailError
        });
    }   
    const passwordError = validatePassword(cleanPassword);
    if (passwordError) {
        return res.status(400).json({
            message: passwordError
        });
    }
    try {
        const hashedPassword = await bcrypt.hash(cleanPassword, 10);
        const query = `
            INSERT INTO USERS (USERNAME, EMAIL, PASSWORD, ROLE) 
            VALUES (?, ?, ?, ?)
        `;
        const [result] = await db.query(query, [
            cleanUsername, 
            cleanEmail,
            hashedPassword,
            'user'
        ]);
        const token = signToken(result.insertId, 'user');
        res.cookie('jwt', token, {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            maxAge: 60*60*1000
        });
        return res.status(201).json({
            message: 'User registered successfully',
            token: token,
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Email already exists',
            });
        }
        return res.status(500).json({
            message:'Registration error'
        });
    }
}
