'use strict';

const express= require('express');
const router= express.Router();

const reviewController= require('../controllers/review.controller');
const {authenticate}= require('../middlewares/auth');

router.get('/product/:productId', reviewController.getProductReviews);
router.post('/', authenticate, reviewController.createReview);
router.put('/:id', authenticate, reviewController.updateReview);
router.delete('/:id', authenticate, reviewController.deleteReview);
router.patch('/:id/helpful', authenticate, reviewController.markHelpful);

module.exports= router;