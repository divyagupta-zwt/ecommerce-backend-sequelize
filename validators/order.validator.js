'use strict';

const { body } = require('express-validator');

const createOrderValidation = [
    body('shippingAddressId')
        .notEmpty().withMessage('Shipping address is required')
        .isUUID().withMessage('Must be a valid address ID'),
    body('billingAddressId')
        .optional()
        .isUUID().withMessage('Must be a valid address ID'),
    body('paymentMethod')
        .notEmpty().withMessage('Payment method is required')
        .isIn(['credit_card', 'debit_card', 'paypal', 'bank_transfer', 'cod', 'wallet'])
        .withMessage('Invalid payment method'),
    body('notes')
        .optional()
        .trim()
        .isLength({ max: 1000 }),
    body('shippingMethod')
        .optional()
        .isString(),
];

const updateOrderStatusValidation = [
    body('status')
        .notEmpty().withMessage('Status is required')
        .isIn(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'])
        .withMessage('Invalid order status'),
    body('trackingNumber')
        .optional()
        .isString(),
    body('cancellationReason')
        .optional()
        .isString(),
];

module.exports = {
    createOrderValidation,
    updateOrderStatusValidation,
};
