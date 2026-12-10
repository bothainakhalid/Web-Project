const {db} = require('../db'); 
const bcrypt = require('bcrypt'); 
const { 
    sanitizeInput, 
    validateEmail, 
    validatePassword
} = require('../utils/validators'); 

const retrieveAllUsers = async (req, res) => {
    try { 
        const query = "SELECT ID, USERNAME, EMAIL, ROLE, BANNED FROM USERS";
        const [users] = await db.query(query); 
        return res.status(200).json({ 
            status: "success", 
            results: users.length, 
            data: users
        });
    } catch (error) { 
        return res.status(500).json({ 
            message: "Database error",
        });
    }
};
const updateMe = async (req, res) => {
    const { username, email, password } = req.body; 
    if (!username && !email && !password) { 
        return res.status(400).json({ 
            message: "Please provide at least one field to update."
        });
    }
    try { 
        const selectQuery = `SELECT * FROM USERS WHERE ID = ?`; 
        const [users] = await db.query(selectQuery, [req.user.id]); 
        if (users.length === 0) { 
            return res.status(404).json({ 
                message: "User not found"
            });
        }
        const updatedUsername = username ? sanitizeInput(username) : users[0].USERNAME; 
        const updatedEmail = email ? sanitizeInput(email) : users[0].EMAIL; 
        let updatedPassword = users[0].PASSWORD; 

        if (email) { 
            const emailError = validateEmail(updatedEmail); 
            if (emailError) { 
                return res.status(400).json({ message: emailError });
            }
        }

        if (password) { 
            const passwordError = validatePassword(password); 
            if (passwordError) {
                return res.status(400).json({ message: passwordError }); 
            }
            updatedPassword = await bcrypt.hash(password, 12); 
        }
        const query = `
            UPDATE USERS
            SET USERNAME = ?,
                EMAIL = ?,
                PASSWORD = ?
            WHERE ID = ?
        `;
        await db.query(query, [updatedUsername, updatedEmail, updatedPassword, req.user.id]);

        return res.status(200).json({ 
            message: "Profile updated successfully"
        });
    } catch (error) { 
        if (error.code === 'ER_DUP_ENTRY') { 
            return res.status(409).json({ 
                message: 'Email already exists' 
            });
        }
        return res.status(500).json({ 
            message: "Database error", 
        });
    }
};
const banUser = async (req, res) => {
    const id = Number(req.params.id); 

    try {
        const query = `UPDATE USERS SET BANNED = TRUE WHERE ID = ?`;
        const [result] = await db.query(query, [id]); 
        if (result.affectedRows === 0) { 
            return res.status(404).json({ 
                message: "User not found" 
            });
        }
        return res.status(200).json({
            message: "User banned successfully"
        });
    } catch (error) { 
        return res.status(500).json({ 
            message: "Database error", 
        });
    }
};
const unbanUser = async (req, res) => {
    const id = Number(req.params.id); 

    try { 
        const query = `UPDATE USERS SET BANNED = FALSE WHERE ID = ?`; 
        const [result] = await db.query(query, [id]); 
        if (result.affectedRows === 0) { 
            return res.status(404).json({ 
                message: "User not found" 
            });
        }
        return res.status(200).json({ 
            message: "User unbanned successfully" 
        });
    } catch (error) { 
        return res.status(500).json({ 
            message: "Database error", 
        });
    }
};
module.exports = { 
    retrieveAllUsers,
    updateMe,
    banUser,
    unbanUser
};
