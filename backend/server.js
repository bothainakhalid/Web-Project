const {app} = require('./index.js');
const {
    db,
    createUserTable,
    createBookTable,
    createShelfTable,
    createReviewTable,} = require('./db.js');
const dotenv = require('dotenv');
dotenv.config();

async function startServer() {
    try {
        await db.query(createUserTable);
        console.log('User table created or already exists.');
        await db.query(createBookTable);
        console.log('Book table created or already exists.');
        await db.query(createShelfTable);
        console.log('Shelf table created or already exists.');
        await db.query(createReviewTable);
        console.log('Review table created or already exists.');

        app.listen(process.env.PORT, () => {
            console.log(`Server is running on port ${process.env.PORT}`);
        });
    } catch (error) {
        console.error('Error starting the server:', error);
        process.exitCode = 1;
        await db.end();
    }
}

startServer();