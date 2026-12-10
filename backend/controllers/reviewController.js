const {db} = require('../db');
const validRating = (rating) => Number.isInteger(rating) && rating >= 1 && rating <= 5; 
const createReview = async (req, res) => {
    const { bookId, rating, comment } = req.body; 
    if (!bookId || !validRating(rating)) { 
        return res.status(400).json({ 
            message: "Provide bookId and a rating from 1 to 5" 
        });
    }
    try { 
        const query = `INSERT INTO REVIEWS (USER_ID, BOOK_ID, RATING, COMMENT) VALUES (?, ?, ?, ?)`; 
        await db.query(query, [req.user.id, bookId, rating, comment || '']); 
        return res.status(201).json({
            message: "Review added successfully"
        });
    } catch (error) { 
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ 
                message: "You already reviewed this book"
            });
        }

        if (error.code === 'ER_NO_REFERENCED_ROW_2') { 
            return res.status(404).json({ 
                message: "Book not found" 
            });
        }
        return res.status(500).json({ 
            message: "Database error" 
        });
    }
};
const updateReview = async (req, res) => {
    const id = Number(req.params.id); 
    const { rating, comment } = req.body; 

    if (!validRating(rating)) { 
        return res.status(400).json({ 
            message: "Rating must be a whole number from 1 to 5" 
        });
    }
    try { 
        const query = `UPDATE REVIEWS SET RATING = ?, COMMENT = ? WHERE ID = ? AND USER_ID = ?`; 
        const [result] = await db.query(query, [rating, comment || '', id, req.user.id]); 

        if (result.affectedRows === 0) { 
            return res.status(404).json({ 
                message: "Review not found (or not yours)" 
            });
        }
        return res.status(200).json({
            message: "Review updated successfully" 
        });
    } catch (error) { 
        return res.status(500).json({ 
            message: "Database error" 
        });
    }
};
const deleteReview = async (req, res) => {
    const id = Number(req.params.id); 
    try { 
        let query = `DELETE FROM REVIEWS WHERE ID = ?`;
        const params = [id]; 
        if (req.user.role !== 'admin') { 
            query += ' AND USER_ID = ?';
            params.push(req.user.id); 
        }
        const [result] = await db.query(query, params); 

        if (result.affectedRows === 0) { 
            return res.status(404).json({ 
                message: "Review not found " 
            });
        }
        return res.status(200).json({ 
            message: "Review deleted successfully" 
        })
    } catch (error) { 
        return res.status(500).json({ 
            message: "Database error" 
        });
    }
};
module.exports = { 
    createReview,
    updateReview,
    deleteReview
};
