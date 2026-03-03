'use strict';

const { Cart, CartItem, Product } = require('../models');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { asyncHandler } = require('../utils/helpers');

const getOrCreateCart = async (userId) => {
    let cart = await Cart.findOne({ where: { user_id: userId } });
    if (!cart) {
        cart = await Cart.create({ userId });
    }
    return cart;
};

const getCart = asyncHandler(async (req, res) => {
    const cart = await getOrCreateCart(req.user.id);

    const cartWithItems = await Cart.findByPk(cart.id, {
        include: [{
            model: CartItem,
            as: 'items',
            include: [{
                model: Product,
                as: 'product',
                attributes: ['id', 'name', 'slug', 'price', 'compareAtPrice', 'thumbnail', 'stock', 'status'],
            }],
        }],
    });

    let totalItems = 0;
    let totalPrice = 0;

    if (cartWithItems.items) {
        cartWithItems.items.forEach((item) => {
            totalItems += item.quantity;
            totalPrice += parseFloat(item.product.price) * item.quantity;
        });
    }

    ApiResponse.success(res, {
        cart: cartWithItems,
        summary: {
            totalItems,
            totalPrice: totalPrice.toFixed(2),
        },
    });
});

const addToCart = asyncHandler(async (req, res) => {
    const { productId, quantity = 1, attributes } = req.body;

    const product = await Product.findByPk(productId);
    if (!product) throw ApiError.notFound('Product not found');
    if (product.status !== 'active') throw ApiError.badRequest('Product is not available');
    if (product.stock < quantity) throw ApiError.badRequest(`Only ${product.stock} items in stock`);

    const cart = await getOrCreateCart(req.user.id);

    let cartItem = await CartItem.findOne({
        where: { cart_id: cart.id, product_id: productId },
    });

    if (cartItem) {
        const newQty = cartItem.quantity + quantity;
        if (newQty > product.stock) {
            throw ApiError.badRequest(`Cannot add more. Only ${product.stock} in stock`);
        }
        await cartItem.update({ quantity: newQty, attributes });
    } else {
        cartItem = await CartItem.create({
            cartId: cart.id,
            productId,
            quantity,
            attributes,
        });
    }

    const updatedCart = await Cart.findByPk(cart.id, {
        include: [{
            model: CartItem,
            as: 'items',
            include: [{
                model: Product,
                as: 'product',
                attributes: ['id', 'name', 'slug', 'price', 'thumbnail', 'stock'],
            }],
        }],
    });

    ApiResponse.success(res, updatedCart, 'Item added to cart');
});

const updateCartItem = asyncHandler(async (req, res) => {
    const { quantity } = req.body;
    const cart = await getOrCreateCart(req.user.id);

    const cartItem = await CartItem.findOne({
        where: { id: req.params.itemId, cart_id: cart.id },
        include: [{ model: Product, as: 'product' }],
    });

    if (!cartItem) throw ApiError.notFound('Cart item not found');
    if (quantity > cartItem.product.stock) {
        throw ApiError.badRequest(`Only ${cartItem.product.stock} items in stock`);
    }

    if (quantity <= 0) {
        await cartItem.destroy();
        return ApiResponse.success(res, null, 'Item removed from cart');
    }

    await cartItem.update({ quantity });
    ApiResponse.success(res, cartItem, 'Cart updated');
});

const removeFromCart = asyncHandler(async (req, res) => {
    const cart = await getOrCreateCart(req.user.id);

    const cartItem = await CartItem.findOne({
        where: { id: req.params.itemId, cart_id: cart.id },
    });

    if (!cartItem) throw ApiError.notFound('Cart item not found');

    await cartItem.destroy();
    ApiResponse.success(res, null, 'Item removed from cart');
});

const clearCart = asyncHandler(async (req, res) => {
    const cart = await getOrCreateCart(req.user.id);
    await CartItem.destroy({ where: { cart_id: cart.id } });
    ApiResponse.success(res, null, 'Cart cleared');
});

module.exports = {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
};
