const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authLimiter } = require('../middlewares/rateLimit.middleware');
const { validateRules, validateResult } = require('../middlewares/validate.middleware');
const { verifyToken, authorize } = require('../middlewares/auth.middleware');

// Public
router.post('/register', authLimiter, validateRules.register, validateResult, authController.register);
router.post('/verify-otp', authLimiter, authController.verifyOTP);
router.post('/login', authLimiter, validateRules.login, validateResult, authController.login);
router.post('/forgot-password', authLimiter, authController.forgotPassword);

// Protected (Ph?i ??ng nh?p)
router.put('/profile', verifyToken, authController.editProfile);

// Phân quy?n Role-based [cite: 524]
router.get('/user/profile', verifyToken, authorize('user'), (req, res) => {
    res.json({ message: '?ây là trang Profile c?a Khách Hàng.' });
});

router.get('/admin/profile', verifyToken, authorize('admin'), (req, res) => {
    res.json({ message: '?ây là trang Qu?n tr? viên c?a Shop.' });
});

module.exports = router;