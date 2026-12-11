const mysql = require("mysql2/promise");
const dotenv = require("dotenv");
dotenv.config();

const db = mysql.createPool({
    host: "localhost",
    port: 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    allowPublicKeyRetrieval: true 
});

const createUserTable = `CREATE TABLE IF NOT EXISTS USERS (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    USERNAME VARCHAR(255) NOT NULL,
    EMAIL VARCHAR(255) UNIQUE NOT NULL,
    PASSWORD VARCHAR(255) NOT NULL,
    ROLE ENUM ('admin','user') NOT NULL DEFAULT 'user',
    BANNED BOOLEAN NOT NULL DEFAULT FALSE,
    READING_GOAL INT NOT NULL DEFAULT 0)`;

const createBookTable = `CREATE TABLE IF NOT EXISTS BOOKS (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    TITLE VARCHAR(255) NOT NULL,
    AUTHOR VARCHAR(255) NOT NULL,
    GENRE VARCHAR(255) NOT NULL,
    DESCRIPTION TEXT,
    TOTAL_PAGES INT NOT NULL)`;
   
const createShelfTable = `CREATE TABLE IF NOT EXISTS SHELF (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    USER_ID INT NOT NULL,
    BOOK_ID INT NOT NULL,
    STATUS ENUM('want to read', 'reading', 'read') NOT NULL,
    PAGES_READ INT NOT NULL DEFAULT 0,
    FOREIGN KEY (USER_ID) REFERENCES USERS(ID),
    FOREIGN KEY (BOOK_ID) REFERENCES BOOKS(ID),
    UNIQUE (USER_ID, BOOK_ID))`;

const createReviewTable = `CREATE TABLE IF NOT EXISTS REVIEWS (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    USER_ID INT NOT NULL,
    BOOK_ID INT NOT NULL,
    RATING INT NOT NULL CHECK (RATING >= 1 AND RATING <= 5),
    COMMENT TEXT,
    FOREIGN KEY (USER_ID) REFERENCES USERS(ID),
    FOREIGN KEY (BOOK_ID) REFERENCES BOOKS(ID),
    UNIQUE (USER_ID, BOOK_ID))`;

module.exports = {
    db,
    createUserTable,
    createBookTable,
    createShelfTable,
    createReviewTable,
};