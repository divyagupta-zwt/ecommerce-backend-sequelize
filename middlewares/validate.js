'use strict';

const { validationResult } = require('express-validator');

const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation Error',
            errors: errors.array().map((e) => ({
                field: e.path,
                message: e.msg,
                value: e.value,
            })),
        });
    }
    next();
};

module.exports = { validate };
