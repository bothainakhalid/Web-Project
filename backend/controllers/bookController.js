const {db} = require('../db');
const retrieveAllBooks = async (req, res) => {
    try {
        const search = `%${req.query.search || ''}%`;
        const params = [search,search];
        let query = `SELECT b.*, ROUND(AVG(r.RATING), 1) AS AVG_RATING
            FROM BOOKS AS b
            LEFT JOIN REVIEWS AS r ON r.BOOK_ID = b.ID
            WHERE (b.TITLE LIKE ? OR b.AUTHOR LIKE ?)`;
            
        if (req.query.genre) {
            query +=  'AND b.GENRE = ?';
            params.push(req.query.genre);
        }
        query += ' GROUP BY b.ID';
        const [books] = await db.query(query, params);
        return res.status(200).json({
            status: "success",
            results: books.length,
            data: books
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Database error',
        });
    }
};

const retrieveBookById = async (req, res) => {
    const id = Number(req.params.id);
    if(!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'Invalid book ID'
        });
    }

    try{
        const bookQuery = `SELECT b.*, ROUND(AVG(r.RATING), 1) AS AVG_RATING
            FROM BOOKS AS b
            LEFT JOIN REVIEWS AS r ON r.BOOK_ID = b.ID
            WHERE b.ID = ?
            GROUP BY b.ID`;
        const [books] = await db.query(bookQuery, [id]);
        if(books.length === 0) {
            return res.status(404).json({
                message: 'Book not found'
            });
        }
        const reviewsQuery = `SELECT r.ID, r.USER_ID, r.RATING, r.COMMENT, u.USERNAME
            FROM REVIEWS AS r
            INNER JOIN USERS AS u ON r.USER_ID = u.ID
            WHERE r.BOOK_ID = ?`;
        const [reviews] = await db.query(reviewsQuery, [id]);

        return res.status(200).json({
            data: {
                ...books[0],
                reviews: reviews
            }
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Database error'
        }); 
    }   
};
const createBook = async (req, res) => {
    const { title, author, genre, description,totalPages } = req.body;
    if (!title || !author || !genre || !description || !totalPages) {
        return res.status(400).json({
            message:"Please provide all required fields"
        });
    }

    try {
        const query = `INSERT INTO BOOKS (TITLE, AUTHOR, GENRE, DESCRIPTION, TOTAL_PAGES) VALUES (?, ?, ?, ?, ?)`;
        const [result] = await db.query(query, [title, author, genre, description, totalPages]);
        return res.status(201).json({
            message: 'Book created successfully',
            data: result
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Database error'
        });
    }
};

const updateBook = async (req, res) => {
    const id = Number(req.params.id);
    const { title, author, genre, description, totalPages } = req.body;

    try {
        const [books] = await db.query(`SELECT * FROM BOOKS WHERE ID = ?`, [id]);
        if (books.length === 0) {
            return res.status(404).json({
                message: 'Book not found'
            });
        }
        const query = `UPDATE BOOKS 
            SET TITLE = ?,
            AUTHOR = ?, 
            GENRE = ?, 
            DESCRIPTION = ?, 
            TOTAL_PAGES = ? 
            WHERE ID = ?`;

        await db.query(query,[
            title || books[0].TITLE,
            author || books[0].AUTHOR,
            genre || books[0].GENRE,
            description || books[0].DESCRIPTION,
            totalPages || books[0].TOTAL_PAGES,
            id
        ])
        return res.status(200).json({
            message: 'Book updated successfully'
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Database error'
        });
    }
};

const deleteBook = async (req, res) => {
    const id = Number(req.params.id);
    try {
        const [result] = await db.query(`DELETE FROM BOOKS WHERE ID = ?`, [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Book not found'
            });
        }
        return res.status(200).json({
            message: 'Book deleted successfully'
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Database error'
        });
    }
};
module.exports = {
    retrieveAllBooks,
    retrieveBookById,
    createBook,
    updateBook,
    deleteBook
};