const express = require('express');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const cors = require('cors');

const userRouter = require('./routes/userRoutes');
const authRouter = require('./routes/authRoutes');
const bookRouter = require('./routes/bookRoutes');
const shelfRouter = require('./routes/shelfRoutes');
const reviewRouter = require('./routes/reviewRoutes');

const app = express();

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests from this IP, please try again after 15 minutes',
});

app.use(express.json());
app.use(cors({
    origin: 'http://127.0.0.1:5500',
    credentials: true,
}))
app.use(cookieParser());
app.use(limiter);

app.use('/users', userRouter);
app.use('/auth', authRouter);
app.use('/books', bookRouter);
app.use('/shelves', shelfRouter);
app.use('/reviews', reviewRouter);

module.exports = {app,};
