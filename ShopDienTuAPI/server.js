const express = require('express');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const authRoutes = require('./routes/auth.routes');

const app = express();

// Middlewares x? lý JSON và Cookie
app.use(express.json());
app.use(cookieParser()); // Dùng cookie-parser ?? ??c token t? cookie [cite: 207]

// ??nh tuy?n API
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server ?ang ch?y t?i http://localhost:${PORT}`);
});