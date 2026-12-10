const express = require('express');
const {
    retrieveAllBooks,
    retrieveBookById,
    createBook,
    updateBook,
    deleteBook
} = require('../controllers/bookController');
const {verifyAdmin} = require('../middlewares/authMiddlewares');
const bookRouter = express.Router();

bookRouter.get('/', retrieveAllBooks);
bookRouter.get('/:id', retrieveBookById);

bookRouter.post('/', verifyAdmin, createBook);
bookRouter.put('/:id', verifyAdmin, updateBook);
bookRouter.delete('/:id', verifyAdmin, deleteBook);

module.exports = bookRouter;