const db = require('../config/db');
const authService = require('../services/auth.service');
const bcrypt = require('bcryptjs');

// 1. ??ng ký tài kho?n
exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const [existingUser] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existingUser.length > 0) return res.status(400).json({ message: 'Email ?ã t?n t?i' });

        const hashedPassword = await authService.hashPassword(password);
        const otp = authService.generateOTP();
        const otpExpiresAt = new Date(Date.now() + 5 * 60000); // 5 phút

        await db.query(
            'INSERT INTO users (name, email, password, otp, otp_expires_at) VALUES (?, ?, ?, ?, ?)',
            [name, email, hashedPassword, otp, otpExpiresAt]
        );

        await authService.sendEmailOTP(email, otp, 'OTP Kích ho?t tài kho?n');
        res.status(201).json({ message: '??ng ký thành công. Vui lòng ki?m tra email ?? nh?n OTP.' });
    } catch (error) {
        res.status(500).json({ message: 'L?i server', error });
    }
};

// 2. Xác nh?n OTP
exports.verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const [users] = await db.query('SELECT * FROM users WHERE email = ? AND otp = ?', [email, otp]);

        if (users.length === 0 || new Date() > new Date(users[0].otp_expires_at)) {
            return res.status(400).json({ message: 'OTP không h?p l? ho?c ?ã h?t h?n.' });
        }

        await db.query('UPDATE users SET is_active = TRUE, otp = NULL, otp_expires_at = NULL WHERE email = ?', [email]);
        res.json({ message: 'Kích ho?t tài kho?n thành công!' });
    } catch (error) {
        res.status(500).json({ message: 'L?i server', error });
    }
};

// 3. ??ng nh?p
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        const user = users[0];

        if (!user) return res.status(401).json({ message: 'Sai email ho?c m?t kh?u.' });
        if (!user.is_active) return res.status(403).json({ message: 'Tài kho?n ch?a ???c kích ho?t.' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: 'Sai email ho?c m?t kh?u.' });

        const { accessToken, refreshToken } = authService.generateTokens(user);

        // L?u HttpOnly Cookie ?? b?o m?t [cite: 866, 1054, 1067]
        res.cookie('accessToken', accessToken, { httpOnly: true, sameSite: 'strict', maxAge: 15 * 60 * 1000 });
        res.cookie('refreshToken', refreshToken, { httpOnly: true, sameSite: 'strict', maxAge: 7 * 24 * 60 * 60 * 1000 });

        const redirectUrl = user.role === 'admin' ? '/admin/profile' : '/user/profile';
        res.json({ message: '??ng nh?p thành công', role: user.role, redirectUrl });
    } catch (error) {
        res.status(500).json({ message: 'L?i server', error });
    }
};

// 4. Quên m?t kh?u
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);

        if (users.length === 0) return res.status(404).json({ message: 'Email không t?n t?i.' });

        const otp = authService.generateOTP();
        const otpExpiresAt = new Date(Date.now() + 5 * 60000);

        await db.query('UPDATE users SET otp = ?, otp_expires_at = ? WHERE email = ?', [otp, otpExpiresAt, email]);
        await authService.sendEmailOTP(email, otp, 'OTP ??t l?i m?t kh?u');

        res.json({ message: 'OTP ?ã ???c g?i ??n email.' });
    } catch (error) {
        res.status(500).json({ message: 'L?i server', error });
    }
};

// 5. ??i thông tin Profile
exports.editProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const { name } = req.body;

        await db.query('UPDATE users SET name = ? WHERE id = ?', [name, userId]);
        res.json({ message: 'C?p nh?t profile thành công.' });
    } catch (error) {
        res.status(500).json({ message: 'L?i server', error });
    }
};