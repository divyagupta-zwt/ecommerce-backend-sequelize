'use strict';

const express= require('express');
const router= express.Router();

const productController= require('../controllers/product.controller');
const {authenticate, authorize}= require('../middlewares/auth');
const {validate}= require('../middlewares/validate');
const {createProductValidation, updateProductValidation, searchProductValidation}= require('../validators/product.validator');

router.get('/', searchProductValidation, validate, productController.getProducts);
router.get('/featured', productController.getFeaturedProducts);
router.get('/slug/:slug', productController.getProductBySlug);
router.get('/:id', productController.getProduct);
router.post('/', authenticate, authorize('admin', 'vendor'), createProductValidation, validate, productController.createProduct);
router.put('/:id', authenticate, authorize('admin', 'vendor'), updateProductValidation, validate, productController.updateProduct);
router.delete('/:id', authenticate, authorize('admin', 'vendor'), productController.deleteProduct);
router.patch('/:id/stock', authenticate, authorize('admin', 'vandor'), productController.updateStock);
router.get('/inventory/low-stock', authenticate, authorize('admin', 'vendor'), productController.getLowStockProducts);

module.exports= router;