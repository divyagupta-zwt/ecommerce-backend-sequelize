'use strict';

const {asyncHandler, buildPaginationOptions, buildPaginationMeta}= require('../utils/helpers');
const ApiError= require('../utils/ApiError');
const ApiResponse= require('../utils/ApiResponse');
const {Review, User, Product}= require('../models');

const getProductReviews = asyncHandler(async (req, res) => {
    const { page, limit, offset } = buildPaginationOptions(req.query);

    const { count, rows: reviews } = await Review.scope('approved').findAndCountAll({
        where: { product_id: req.params.productId },
        include: [
            { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'avatar'] },
        ],
        order: [['created_at', 'DESC']],
        limit,
        offset,
        distinct: true,
    });

    const product = await Product.findByPk(req.params.productId, {
        attributes: ['avgRating', 'totalReviews'],
    });

    const pagination = buildPaginationMeta(count, page, limit);
    ApiResponse.paginated(res, {
        reviews,
        stats: {
            avgRating: product?.avgRating || 0,
            totalReviews: product?.totalReviews || 0,
        },
    }, pagination);
});

const createReview = asyncHandler(async (req, res) => {
    const { productId, rating, title, comment, images } = req.body;

    const product = await Product.findByPk(productId);
    if (!product) throw ApiError.notFound('Product not found');

    const existing = await Review.findOne({
        where: { user_id: req.user.id, product_id: productId },
    });
    if (existing) throw ApiError.conflict('You have already reviewed this product');

    const purchased = await OrderItem.findOne({
        include: [{
            model: Order,
            as: 'order',
            where: { user_id: req.user.id, status: 'delivered' },
        }],
        where: { product_id: productId },
    });

    const review = await Review.create({
        userId: req.user.id,
        productId,
        rating,
        title,
        comment,
        images: images || [],
        isVerifiedPurchase: !!purchased,
    });

    const fullReview = await Review.findByPk(review.id, {
        include: [{ model: User, as: 'user', attributes: ['id', 'firstName', 'lastName'] }],
    });

    ApiResponse.created(res, fullReview, 'Review submitted successfully');
});

const updateReview= asyncHandler(async(req, res)=>{
    const review= await Review.findOne({
        where: {id: req.params.id, user_id: req.user.id}
    });

    if(!review) throw ApiError.notFound('Review not found');

    const {rating, title, comment, images}= req.body;
    await review.update({rating, title, comment, images});

    ApiResponse.success(res, review, 'Review updated successfully!');
});

const deleteReview= asyncHandler(async(req, res)=>{
    const where= {id: req.params.id};
    if(req.user.role !== 'admin'){
        where.user_id= req.user.id;
    }

    const review= await Review.findOne({where});
    if(!review) throw ApiError.notFound('Review not found');

    await review.destroy();
    ApiResponse.success(res, null, 'Review deleted successfully!');
});

const markHelpful= asyncHandler(async(req, res)=>{
    const review= await Review.findOne(req.params.id);
    if(!review) throw ApiError.notFound('Review not found');

    await review.increment('helpfulCount');
    ApiResponse.success(res, null, 'Marked as helpful');
});

module.exports= {getProductReviews, createReview, updateReview, deleteReview, markHelpful};