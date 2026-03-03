'use strict';

const { body, query } = require('express-validator');

const createProductValidation = [
    body('name')
        .trim()
        .notEmpty().withMessage('Product name is required')
        .isLength({ min: 2, max: 200 }).withMessage('Name must be 2-200 characters'),
    body('description')
        .optional()
        .trim(),
    body('shortDescription')
        .optional()
        .isLength({ max: 500 }).withMessage('Short description max 500 characters'),
    body('sku')
        .trim()
        .notEmpty().withMessage('SKU is required')
        .isLength({ max: 50 }),
    body('price')
        .notEmpty().withMessage('Price is required')
        .isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('compareAtPrice')
        .optional()
        .isFloat({ min: 0 }).withMessage('Compare price must be a positive number'),
    body('costPrice')
        .optional()
        .isFloat({ min: 0 }),
    body('stock')
        .optional()
        .isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
    body('categoryId')
        .notEmpty().withMessage('Category is required').isInt(),
    body('status')
        .optional()
        .isIn(['active', 'draft', 'archived']).withMessage('Invalid status'),
    body('isFeatured')
        .optional()
        .isBoolean(),
    body('weight')
        .optional()
        .isFloat({ min: 0 }),
    body('tags')
        .optional()
        .isArray(),
];

const updateProductValidation = [
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 200 }),
    body('price')
        .optional()
        .isFloat({ min: 0 }),
    body('stock')
        .optional()
        .isInt({ min: 0 }),
    body('status')
        .optional()
        .isIn(['active', 'draft', 'archived']),
    body('categoryId')
        .optional()
        .isInt(),
];

const searchProductValidation = [
    query('q')
        .optional()
        .trim()
        .isLength({ min: 1 }).withMessage('Search query must not be empty'),
    query('minPrice')
        .optional()
        .isFloat({ min: 0 }),
    query('maxPrice')
        .optional()
        .isFloat({ min: 0 }),
    query('category')
        .optional()
        .isInt(),
    query('rating')
        .optional()
        .isFloat({ min: 0, max: 5 }),
];

module.exports = {
    createProductValidation,
    updateProductValidation,
    searchProductValidation,
};
