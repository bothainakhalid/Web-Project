const express = require('express'); 
const { 
    getShelf,
    addToShelf,
    updateShelf,
    removeFromShelf,
    setReadingGoal,
    getStats
} = require('../controllers/shelfController'); 

const { verifyToken} = require('../middlewares/authMiddlewares');

const shelfRouter = express.Router();

shelfRouter.get('/', verifyToken, getMyShelf); 
shelfRouter.post('/', verifyToken, addToShelf);
shelfRouter.get('/stats', verifyToken, getStats); 
shelfRouter.put('/goal', verifyToken, setReadingGoal); 
shelfRouter.put('/:bookId', verifyToken, updateShelf); 
shelfRouter.delete('/:bookId', verifyToken, removeFromShelf); 

module.exports = shelfRouter; 
