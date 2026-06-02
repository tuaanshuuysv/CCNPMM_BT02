const jwt = require('jsonwebtoken');

exports.verifyToken = (req, res, next) => {
    // ??c token t? HttpOnly Cookie [cite: 1110]
    const token = req.cookies.accessToken;

    if (!token) return res.status(401).json({ message: 'Unauthorized: Yêu c?u c?n có access token.' });

    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: 'Forbidden: Token không h?p l? ho?c ?ã h?t h?n.' });
        req.user = user;
        next();
    });
};

exports.authorize = (role) => {
    return (req, res, next) => {
        if (req.user.role !== role) {
            return res.status(403).json({ message: 'Forbidden: Không có quy?n th?c hi?n hành ??ng này.' });
        }
        next();
    };
};