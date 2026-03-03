'use strict';

const errorHandler = (err, req, res, _next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';
    let errors = null;

    if (err.name === 'SequelizeValidationError') {
        statusCode = 400;
        message = 'Validation Error';
        errors = err.errors.map((e) => ({
            field: e.path,
            message: e.message,
        }));
    }

    if (err.name === 'SequelizeUniqueConstraintError') {
        statusCode = 409;
        message = 'Duplicate entry';
        errors = err.errors.map((e) => ({
            field: e.path,
            message: e.message,
        }));
    }

    if (err.name === 'SequelizeDatabaseError') {
        statusCode = 500;
        message = 'Database error';
        if (process.env.NODE_ENV === 'development') {
            errors = [{ message: err.original?.message }];
        }
    }

    if (err.name === 'SequelizeForeignKeyConstraintError') {
        statusCode = 400;
        message = 'Referenced resource not found';
    }

    if (err.array && typeof err.array === 'function') {
        statusCode = 400;
        message = 'Validation Error';
        errors = err.array();
    }

    if (process.env.NODE_ENV === 'development') {
        console.error('Error:', {
            message: err.message,
            stack: err.stack,
            statusCode,
        });
    }

    const response = {
        success: false,
        message,
        ...(errors && { errors }),
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    };

    res.status(statusCode).json(response);
};

const notFound = (req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`,
    });
};

module.exports = { errorHandler, notFound };
