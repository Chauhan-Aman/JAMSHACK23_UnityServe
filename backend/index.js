const connectToMongo = require('./db');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.REACT_APP_PORT || 8000;

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: process.env.NODE_ENV === 'test' ? 1000 : 100,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many authentication requests, please try again later.' }
});

app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
    });
});

// Routes
app.use('/api/auth', authLimiter, require('./routes/auth'));
app.use('/api/product', require('./routes/products'));

// Handle malformed JSON or oversized payloads cleanly
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ error: 'Invalid JSON payload' });
    }
    if (err && err.type === 'entity.too.large') {
        return res.status(413).json({ error: 'Request payload is too large' });
    }
    return next(err);
});

if (require.main === module) {
    connectToMongo();
    app.listen(PORT, () => {
        console.log(`UnityServe backend Server is Running on PORT ${PORT}`);
    });
}

module.exports = app;
