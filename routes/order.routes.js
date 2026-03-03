'use strict';

const express= require('express');
const router= express.Router();
const {authenticate, authorize}= require('../middlewares/auth');
const {validate}= require('../middlewares/validate');
const {createOrderValidation, updateOrderStatusValidation}= require('../validators/order.validator');
const orderController= require('../controllers/order.controller');

router.use(authenticate);
router.post('/', createOrderValidation, validate, orderController.createOrder);
router.get('/', orderController.getMyOrders);
router.get('/admin/all', authorize('admin'), orderController.getAllOrders);
router.get('/:id', orderController.getOrder);
router.patch('/:id/status', authorize('admin'), updateOrderStatusValidation, validate, orderController.updateOrderStatus);
router.patch('/:id/cancel', orderController.cancelOrder);

module.exports= router;