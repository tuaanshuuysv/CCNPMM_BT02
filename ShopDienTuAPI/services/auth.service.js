const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

exports.generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

exports.hashPassword = async (password) => await bcrypt.hash(password, 10);

exports.sendEmailOTP = async (email, otp, subject) => {
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS }
    });
    await transporter.sendMail({
        from: '"Shop ?? ?i?n T?" <no-reply@shop.com>',
        to: email,
        subject: subject,
        text: `Mã OTP c?a b?n là: ${otp}. Mã có hi?u l?c trong 5 phút.`
    });
};

exports.generateTokens = (user) => {
    const accessToken = jwt.sign(
        { id: user.id, role: user.role },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: '15m' }
    );
    const refreshToken = jwt.sign(
        { id: user.id },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: '7d' }
    );
    return { accessToken, refreshToken };
};