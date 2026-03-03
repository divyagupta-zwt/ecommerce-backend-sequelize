'use strict';

const { Op } = require('sequelize');
const { Product, Category, Review, User } = require('../models');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { asyncHandler, buildPaginationOptions, buildPaginationMeta } = require('../utils/helpers');

const getProducts = asyncHandler(async (req, res) => {
    const { page, limit, offset, sortField, sortOrder } = buildPaginationOptions(req.query);
    const { q, category, minPrice, maxPrice, status, featured, inStock, rating } = req.query;

    const where = {};

    if (q) {
        where[Op.or] = [
            { name: { [Op.like]: `%${q}%` } },
            { description: { [Op.like]: `%${q}%` } },
            { sku: { [Op.like]: `%${q}%` } },
        ];
    }

    if (category) where.category_id = category;
    if (status) {
        where.status = status;
    } else {
        where.status = 'active';
    }
    if (featured === 'true') where.is_featured = true;
    if (inStock === 'true') where.stock = { [Op.gt]: 0 };
    if (minPrice || maxPrice) {
        where.price = {};
        if (minPrice) where.price[Op.gte] = parseFloat(minPrice);
        if (maxPrice) where.price[Op.lte] = parseFloat(maxPrice);
    }
    if (rating) where.avg_rating = { [Op.gte]: parseFloat(rating) };

    const { count, rows: products } = await Product.findAndCountAll({
        where,
        include: [
            { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
            { model: User, as: 'vendor', attributes: ['id', 'firstName', 'lastName'] },
        ],
        order: [[sortField, sortOrder]],
        limit,
        offset,
        distinct: true,
    });

    const pagination = buildPaginationMeta(count, page, limit);
    ApiResponse.paginated(res, products, pagination);
});

const getProduct = asyncHandler(async (req, res) => {
    const product = await Product.findByPk(req.params.id, {
        include: [
            { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
            { model: User, as: 'vendor', attributes: ['id', 'firstName', 'lastName'] },
            {
                model: Review,
                as: 'reviews',
                where: { is_approved: true },
                required: false,
                limit: 10,
                order: [['created_at', 'DESC']],
                include: [{ model: User, as: 'user', attributes: ['id', 'firstName', 'lastName'] }],
            },
        ],
    });

    if (!product) {
        throw ApiError.notFound('Product not found');
    }

    ApiResponse.success(res, product);
});

const getProductBySlug = asyncHandler(async (req, res) => {
    const product = await Product.findOne({
        where: { slug: req.params.slug },
        include: [
            { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
            { model: User, as: 'vendor', attributes: ['id', 'firstName', 'lastName'] },
            {
                model: Review,
                as: 'reviews',
                where: { is_approved: true },
                required: false,
                limit: 10,
                order: [['created_at', 'DESC']],
                include: [{ model: User, as: 'user', attributes: ['id', 'firstName', 'lastName'] }],
            },
        ],
    });

    if (!product) {
        throw ApiError.notFound('Product not found');
    }

    ApiResponse.success(res, product);
});

const createProduct = asyncHandler(async (req, res) => {
    const {
        name, description, shortDescription, sku, price, compareAtPrice,
        costPrice, stock, categoryId, status, isFeatured, weight,
        dimensions, attributes, tags, image, thumbnail, metaTitle, metaDescription,
    } = req.body;

    const category = await Category.findByPk(categoryId);
    if (!category) {
        throw ApiError.badRequest('Category not found');
    }

    const existingSku = await Product.findOne({ where: { sku } });
    if (existingSku) {
        throw ApiError.conflict('SKU already exists');
    }

    const product = await Product.create({
        name, description, shortDescription, sku, price, compareAtPrice,
        costPrice, stock: stock || 0, categoryId, vendorId: req.user.id,
        status: status || 'draft', isFeatured: isFeatured || false,
        weight, dimensions, attributes, tags, image, thumbnail,
        metaTitle, metaDescription,
    });

    const created = await Product.findByPk(product.id, {
        include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'slug'] }],
    });

    ApiResponse.created(res, created, 'Product created successfully');
});

const updateProduct = asyncHandler(async (req, res) => {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
        throw ApiError.notFound('Product not found');
    }

    if (req.user.role !== 'admin' && product.vendorId !== req.user.id) {
        throw ApiError.forbidden('Not authorized to update this product');
    }

    await product.update(req.body);

    const updated = await Product.findByPk(product.id, {
        include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'slug'] }],
    });

    ApiResponse.success(res, updated, 'Product updated successfully');
});

const deleteProduct = asyncHandler(async (req, res) => {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
        throw ApiError.notFound('Product not found');
    }

    if (req.user.role !== 'admin' && product.vendorId !== req.user.id) {
        throw ApiError.forbidden('Not authorized to delete this product');
    }

    await product.destroy(); // soft delete (paranoid)
    ApiResponse.success(res, null, 'Product deleted successfully');
});


const updateStock = asyncHandler(async (req, res) => {
    const { quantity, operation } = req.body;

    const product = await Product.findByPk(req.params.id);
    if (!product) {
        throw ApiError.notFound('Product not found');
    }

    let newStock;
    switch (operation) {
        case 'add':
            newStock = product.stock + quantity;
            break;
        case 'subtract':
            newStock = product.stock - quantity;
            if (newStock < 0) throw ApiError.badRequest('Insufficient stock');
            break;
        case 'set':
            newStock = quantity;
            break;
        default:
            throw ApiError.badRequest('Operation must be add, subtract, or set');
    }

    await product.update({ stock: newStock });
    ApiResponse.success(res, { stock: newStock }, 'Stock updated successfully');
});

const getFeaturedProducts = asyncHandler(async (req, res) => {
    const limit = parseInt(req.query.limit) || 10;

    const products = await Product.scope('featured').findAll({
        include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'slug'] }],
        limit,
    });

    ApiResponse.success(res, products);
});

const getLowStockProducts = asyncHandler(async (req, res) => {
    const { page, limit, offset } = buildPaginationOptions(req.query);

    const { count, rows: products } = await Product.findAndCountAll({
        where: {
            [Op.and]: [
                { stock: { [Op.gt]: 0 } },
                require('sequelize').literal('stock <= low_stock_threshold'),
            ],
        },
        include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'slug'] }],
        order: [['stock', 'ASC']],
        limit,
        offset,
    });

    const pagination = buildPaginationMeta(count, page, limit);
    ApiResponse.paginated(res, products, pagination);
});

module.exports = {
    getProducts,
    getProduct,
    getProductBySlug,
    createProduct,
    updateProduct,
    deleteProduct,
    updateStock,
    getFeaturedProducts,
    getLowStockProducts,
};