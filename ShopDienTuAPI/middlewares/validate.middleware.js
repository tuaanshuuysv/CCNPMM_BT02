const { body, validationResult } = require('express-validator');

const validateRules = {
    register: [
        body('name').notEmpty().withMessage('Tên không ???c ?? tr?ng.'),
        body('email').isEmail().withMessage('Email không h?p l?.'),
        body('password').isLength({ min: 6 }).withMessage('M?t kh?u t?i thi?u 6 ký t?.')
    ],
    login: [
        body('email').isEmail().withMessage('Email không h?p l?.'),
        body('password').notEmpty().withMessage('M?t kh?u không ???c ?? tr?ng.')
    ]
};

const validateResult = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
};

module.exports = { validateRules, validateResult };