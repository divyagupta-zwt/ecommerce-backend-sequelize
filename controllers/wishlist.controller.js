'use strict';

const {asyncHandler, buildPaginationOptions, buildPaginationMeta}= require('../utils/helpers');
const ApiError= require('../utils/ApiError');
const ApiResponse= require('../utils/ApiResponse');
const {Wishlist, Category, Product}= require('../models');

const getWishlist= asyncHandler(async(req, res)=>{
    const {page, limit, offset}= buildPaginationOptions(req.query);
    const {count, rows: items}= await Wishlist.findAndCountAll({
        where: {user_id: req.user.id},
        include: [
            {model: Product,
                as: 'product',
                attributes: ['id', 'name', 'slug', 'price', 'compareAtPrice', 'thumbnail', 'stock', 'avgRating', 'status'],
                include: [{model: Category, as: 'category', attributes: ['id', 'name']}],
            }
        ],
        order: [['created_at', 'DESC']],
        limit,
        offset,
    });

    const pagination= buildPaginationMeta(count, page, limit);
    ApiResponse.paginated(res, items, pagination);
});

const addToWishlist= asyncHandler(async(req, res)=>{
    const {productId}= req.body;
    const product= await Product.findByPk(productId);
    if(!product) throw ApiError.notFound('Product not found');

    const existing= await Wishlist.findOne({
        where: {user_id: req.user.id, product_id: productId}
    });
    if(existing) throw ApiError.conflict('Product already in wishlist');

    const item= await Wishlist.crete({
        userId: req.user.id,
        productId
    });

    ApiResponse.created(res, item, 'Added to wishlist');
});

const removeFromWishlist= asyncHandler(async(req, res)=>{
    const item= await Wishlist.findOne({
        where: {user_id: req.user.id, product_id: req.params.productId}
    });
    if(!item) throw ApiError.notFound('Item not in wishlist');

    await item.destroy();
    ApiResponse.success(res, null, 'Removed from wishlist');
});

const checkWishlist= asyncHandler(async(req, res)=>{
    const item= await Wishlist.findOne({
        where: {user_id: req.user.id, product_id: req.params.productId}
    });

    ApiResponse.success(res, {isInWishlist: !!item});
});

module.exports= {getWishlist, addToWishlist, removeFromWishlist, checkWishlist};