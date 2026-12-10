const jwt = require('jsonwebtoken');
const { db } = require('../db');
const verifyToken = async (req, res, next) => {
    const token = req.cookies.jwt;
    if (!token) {
        return res.status(401).json({ 
            message: "Unauthorized: No token provided"
         });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const [rows] = await db.query("SELECT BANNED FROM USERS WHERE ID = ?", [decoded.id]);
        if (rows.length === 0 || rows[0].BANNED) {
            return res.status(403).json({
                message: "Account not allowed"
            });
        }
        req.user = { 
            id: decoded.id, 
            role: decoded.role 
        };

     } catch (error) {
        return res.status(401).json({
            message:"Invalid or expired token"
        });
    }
    next();
}
const verifyAdmin = (req, res, next) => {
    verifyToken(req, res, () => {
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                message:"Access denied: admin only"
            }); 
        }
        next();
    });
}   
module.exports = {
    verifyToken,
    verifyAdmin
}
