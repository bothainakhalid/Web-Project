const express = require('express'); 
const {
  retrieveAllUsers,
  updateMe,
  banUser,
  unbanUser
} = require('../controllers/userController'); 

const { verifyToken, verifyAdmin } = require('../middlewares/authMiddlewares'); 
const userRouter = express.Router();

userRouter.put('/me', verifyToken, updateMe); 
userRouter.get('/', verifyAdmin, retrieveAllUsers);  
userRouter.put('/:id/ban', verifyAdmin, banUser); 
userRouter.put('/:id/unban', verifyAdmin, unbanUser); 

module.exports = userRouter;
