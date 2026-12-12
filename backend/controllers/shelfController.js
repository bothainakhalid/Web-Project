const {db} = require('../db');
const validStatuses = ['want to read', 'reading', 'read'];

const getShelf = async (req, res) => {
    try {
        const params = [req.user.id];
        let query = `SELECT s.BOOK_ID, b.TITLE, b.AUTHOR, b.TOTAL_PAGES, s.STATUS, s.PAGES_READ
            FROM SHELF AS s 
            INNER JOIN BOOKS b ON s.BOOK_ID = b.ID 
            WHERE s.USER_ID = ?`; 
        
        if (req.query.status) {
            query += ' AND s.STATUS = ?';
            params.push(req.query.status);
        }

        const [rows] = await db.query(query, params);
        return res.status(200).json({
            status: "success",
            results: rows.length,
            data: rows
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: 'Database error',
        });
    }
};
const addToShelf = async (req, res) => {
    const { bookId, status } = req.body;

    if(!bookId || !validStatuses.includes(status)) {
        return res.status(400).json({
            message: 'Provide bookId and a valid status (want to read, reading, read)'
        });
    }

    try {
        const query = `INSERT INTO SHELF (USER_ID, BOOK_ID, STATUS) VALUES (?, ?, ?)`;
        await db.query(query, [req.user.id, bookId, status]);
        return res.status(201).json({
            message: 'Book added to shelf'
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Book already in shelf'
            });
        }
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(404).json({
                message: 'Book not found'
            });
        }
        return res.status(500).json({
            message: 'Database error'
        });
    }
};
const updateShelf = async (req, res) => {
    const bookId = Number(req.params.bookId);
    const { status, pagesRead } = req.body;

    if (status && !validStatuses.includes(status)) {
        return res.status(400).json({
            message: 'Valid statuses are: want to read, reading, read'
        });
    }
    try {
        const query = `SELECT s.ID AS shelfId, s.*, b.TOTAL_PAGES FROM SHELF AS s
            INNER JOIN BOOKS AS b ON s.BOOK_ID = b.ID
            WHERE s.USER_ID = ? AND s.BOOK_ID =?`;
        const [rows] = await db.query(query,[req.user.id,bookId]);

        if (rows.length ===0) {
            return res.status(404).json({
                message: "Book is not on shelf"
            })
        }
        const entry = rows[0];
        let newStatus = status || entry.STATUS;
        let pages = pagesRead !== undefined ? Number(pagesRead):entry.PAGES_READ;

        if (!Number.isInteger(pages) || pages < 0 || pages> entry.TOTAL_PAGES){
            return res.status(400).json({
                message: `Pages read must be between 0 and ${entry.TOTAL_PAGES}`
            })
        }
        if (pagesRead !== undefined && pages === entry.TOTAL_PAGES) newStatus ='read';
        if (newStatus === 'read') pages = entry.TOTAL_PAGES;

        await db.query(
            `UPDATE SHELF SET STATUS = ?, PAGES_READ =? WHERE ID =?`,
            [newStatus,pages, entry.shelfId]
        );

        return res.status(200).json({
            message: "Shelf updated successfully",
            status: newStatus,
            pagesRead: pages
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message:"Database error"
        })
    }
};

const removeFromShelf = async (req,res) =>{
    const bookId = Number(req.params.bookId);
    try{
        const query = `DELETE FROM SHELF WHERE USER_ID = ? AND BOOK_ID=?`;
        const [result] = await db.query(query,[req.user.id, bookId]);

        if (result.affectedRows ===0){
            return res.status(404).json({
                message: "Book is not on shelf"
            });
        }

        return res.status(200).json({
            message: "Book removed from shelf"
        });

    } catch (error){
        return res.status(500).json({
            message: "Database error"
        });
    }
};

const setReadingGoal = async (req,res)=>{
    const goal = Number(req.body.goal);

    if(!Number.isInteger(goal) || goal<0){
        return res.status(400).json({
            message: "Goal must be a whole number"
        });
    }
    try {
        await db.query(`UPDATE USERS SET READING_GOAL = ? WHERE ID = ?`,[goal,req.user.id]);

        return res.status(200).json({
            message:"Reading goal saved"
        });
    } catch (error){
        return res.status(500).json({
            message:"Database error"
        });
    }
};
const getStats = async (req, res) => {
    try { 
        const statsQuery = `SELECT COUNT(*) AS BOOKS_FINISHED, COALESCE(SUM(b.TOTAL_PAGES), 0) AS PAGES_READ
            FROM SHELF AS s
            INNER JOIN BOOKS AS b ON s.BOOK_ID = b.ID
            WHERE s.USER_ID = ? AND s.STATUS = 'read'`;
        const [stats] = await db.query(statsQuery, [req.user.id]); 
        const [users] = await db.query(`SELECT READING_GOAL FROM USERS WHERE ID = ?`, [req.user.id]); 

        return res.status(200).json({ 
            data: { 
                goal: users[0].READING_GOAL, 
                booksFinished: stats[0].BOOKS_FINISHED, 
                pagesRead: Number(stats[0].PAGES_READ) 
            }
        });
    } catch (error) { 
        console.log(error);
        return res.status(500).json({ 
            message: "Database error"
        });
    }
};
module.exports = {
    getShelf,
    addToShelf,
    updateShelf,
    removeFromShelf,
    setReadingGoal,
    getStats
};