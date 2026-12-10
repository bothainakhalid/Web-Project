const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
dotenv.config();

const signToken = (Id, role) => {
    return jwt.sign({ Id, role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN,
    });
};

module.exports = signToken;