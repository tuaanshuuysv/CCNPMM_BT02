const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 phút
    max: 5, // Gi?i h?n 5 request [cite: 407, 1149]
    message: { message: 'Quá nhi?u yêu c?u t? IP này, vui lòng th? l?i sau 15 phút.' },
    standardHeaders: true,
    legacyHeaders: false,
});

module.exports = { authLimiter };