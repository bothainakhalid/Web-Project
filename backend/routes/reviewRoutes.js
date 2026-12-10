const express = require('express'); 
const { 
    createReview,
    updateReview,
    deleteReview
} = require('../controllers/reviewController'); 

const {verifyToken} = require('../middlewares/authMiddlewares'); 
const reviewRouter = express.Router(); 

reviewRouter.post('/', verifyToken, createReview); 
reviewRouter.put('/:id', verifyToken, updateReview); 
reviewRouter.delete('/:id', verifyToken, deleteReview); 

module.exports = reviewRouter; 
