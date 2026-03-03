"use strict";

const {
  asyncHandler,
  buildPaginationOptions,
  buildPaginationMeta,
} = require("../utils/helpers");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const {
  sequelize,
  Cart,
  CartItem,
  Product,
  Address,
  Order,
  OrderItem,
  Payment,
} = require("../models");
const { Op } = require("sequelize");

const createOrder = asyncHandler(async (req, res) => {
  const {
    shippingAddressId,
    billingAddressId,
    paymentMethod,
    notes,
    shippingMethod,
  } = req.body;
  const userId = req.user.id;

  const result = await sequelize.transaction(async (t) => {
    const cart = await Cart.findOne({
      where: { user_id: userId },
      include: [
        {
          model: CartItem,
          as: "items",
          include: [{ model: Product, as: "product" }],
        },
      ],
      transaction: t,
    });

    if (!cart || !cart.items || cart.items.length === 0) {
      throw ApiError.badRequest("Cart is empty");
    }

    const shippingAddress = await Address.findOne({
      where: { id: shippingAddressId, user_id: userId },
      transaction: t,
    });

    if (!shippingAddress) {
      throw ApiError.badRequest("Invalid shipping address");
    }

    const subtotal = 0;
    const orderItemsData = [];

    for (const cartItem of cart.items) {
      const product = cartItem.product;

      if (!product || product.status !== "active") {
        throw ApiError.badRequest(
          `Product "${product?.name || "Unknown"}" is no longer available`,
        );
      }

      if (product.stock < cartItem.quantity) {
        throw ApiError.badRequest(
          `Insufficient stock for "${product.name}". Available: ${product.stock}`,
        );
      }

      const itemTotal = parseFloat(product.price) * cartItem.quantity;
      subtotal += itemTotal;

      orderItemsData.push({
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        quantity: cartItem.quantity,
        unitPrice: product.price,
        totalPrice: itemTotal.toFixed(2),
        attributes: cartItem.attributes,
      });

      await product.update(
        {
          stock: product.stock - cartItem.quantity,
          totalSold: (product.totalSold || 0) + cartItem.quantity,
        },
        { transaction: t },
      );
    }

    const tax = (subtotal * 0.08).toFixed(2); // 8% tax
    const shippingCost = subtotal >= 100 ? 0 : 9.99; // Free shipping over $100
    const totalAmount = (subtotal + parseFloat(tax) + shippingCost).toFixed(2);

    const order = await Order.create(
      {
        userId,
        subtotal: subtotal.toFixed(2),
        tax,
        shippingCost,
        totalAmount,
        shippingAddressId,
        billingAddressId: billingAddressId || shippingAddressId,
        notes,
        shippingMethod: shippingMethod || "standard",
        status: "pending",
      },
      { transaction: t },
    );

    for (const item of orderItemsData) {
      await OrderItem.create(
        { ...item, orderId: order.id },
        { transaction: t },
      );
    }

    await Payment.create(
      {
        orderId: order.id,
        userId,
        method: paymentMethod,
        amount: totalAmount,
        status: paymentMethod === "cod" ? "pending" : "completed",
        paidAt: paymentMethod !== "cod" ? new Date() : null,
        transactionId: `TXN-${Date.now().toString(36).toUpperCase()}`,
      },
      { transaction: t },
    );

    await CartItem.destroy({ where: { cart_id: cart.id }, transaction: t });

    return order;
  });

  const order = await Order.findByPk(result.id, {
    include: [
      { model: OrderItem, as: "items" },
      { model: Payment, as: "payment" },
      { model: Address, as: "shippingAddress" },
    ],
  });

  ApiResponse.created(res, order, "Order placed successfully!");
});

const getMyOrders = asyncHandler(async (req, res) => {
  const { page, limit, offset, sortField, sortOrder } = buildPaginationOptions(
    req.query,
  );
  const { status } = req.query;

  const where = { user_id: req.user.id };
  if (status) where.status = status;

  const { count, rows: orders } = await Order.findAndCountAll({
    where,
    include: [
      { model: OrderItem, as: "items" },
      {
        model: Payment,
        as: "payment",
        attributes: ["method", "status", "amount"],
      },
    ],
    order: [[sortField, sortOrder]],
    limit,
    offset,
    distinct: true,
  });

  const pagination = buildPaginationMeta(count, page, limit);
  ApiResponse.paginated(res, orders, pagination);
});

const getOrder = asyncHandler(async (req, res) => {
  const where = { id: req.params.id };

  if (req.user.role !== "admin") {
    where.user_id = req.user.id;
  }

  const order = Order.findOne({
    where,
    include: [
      {
        model: OrderItem,
        as: "items",
        include: {
          model: Product,
          as: "product",
          attributes: ["id", "slug", "thumbnail"],
        },
      },
      { model: Payment, as: "payment" },
      { model: Address, as: "shippingAddress" },
      { model: Address, as: "billingAddress" },
    ],
  });

  if (!order) {
    throw ApiError.notFound("Order not found!");
  }

  ApiResponse.success(res, order);
});

const getAllOrders = asyncHandler(async (req, res) => {
  const { page, limit, offset, sortField, sortOrder } = buildPaginationOptions(
    req.query,
  );
  const { status, userId, startDate, endDate } = req.query;

  const where = {};
  if (status) where.status = status;
  if (userId) where.user_id = userId;
  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt[Op.gte] = new Date(startDate);
    if (endDate) where.createdAt[Op.lte] = new Date(endDate);
  }

  const { count, rows: orders } = await Order.findAndCountAll({
    where,
    include: [
      { model: OrderItem, as: "items" },
      {
        model: Payment,
        as: "payment",
        attributes: ["method", "status", "amount"],
      },
      {
        model: require("../models").User,
        as: "user",
        attributes: ["id", "firstName", "lastName", "email"],
      },
    ],
    order: [[sortField, sortOrder]],
    limit,
    offset,
    distinct: true,
  });

  const pagination = buildPaginationMeta(count, page, limit);
  ApiResponse.paginated(res, orders, pagination);
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, trackingNumber, cancellationReason } = req.body;

  const order = await Order.findByPk(req.params.id);
  if (!order) {
    throw ApiError.notFound("Order not found");
  }

  const validTransitions = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["processing", "cancelled"],
    processing: ["shipped", "cancelled"],
    shipped: ["delivered"],
    delivered: ["refunded"],
    cancelled: [],
    refunded: [],
  };

  if (!validTransitions[order.status]?.includes(status)) {
    throw ApiError.badRequest(
      `Cannot transition from '${order.status}' to '${status}'`,
    );
  }

  const updateData = { status };

  if (status === "shipped" && trackingNumber) {
    updateData.trackingNumber = trackingNumber;
    updateData.estimatedDelivery = new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000,
    );
  }

  if (status === "delivered") {
    updateData.deliveredAt = new Date();
  }

  if (status === "cancelled") {
    updateData.cancelledAt = new Date();
    updateData.cancellationReason = cancellationReason;

    await sequelize.transaction(async (t) => {
      const items = await OrderItem.findAll({
        where: { order_id: order.id },
        transaction: t,
      });

      for (const item of items) {
        await Product.increment("stock", {
          by: item.quantity,
          where: { id: item.productId },
          transaction: t,
        });
      }

      await order.update(updateData, { transaction: t });

      await Payment.update(
        { status: "cancelled" },
        { where: { order_id: order.id }, transaction: t },
      );
    });

    const updated = await Order.findByPk(order.id, {
      include: [
        { model: OrderItem, as: "items" },
        { model: Payment, as: "payment" },
      ],
    });
    return ApiResponse.success(
      res,
      updated,
      "Order cancelled and stock restored",
    );
  }

  await order.update(updateData);

  const updated = await Order.findByPk(order.id, {
    include: [
      { model: OrderItem, as: "items" },
      { model: Payment, as: "payment" },
    ],
  });

  ApiResponse.success(res, updated, `Order status updated to '${status}'`);
});

const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    where: { id: req.params.id, user_id: req.user.id },
  });

  if (!order) {
    throw ApiError.notFound("Order not found");
  }

  if (!["pending", "confirmed"].includes(order.status)) {
    throw ApiError.badRequest(
      "Order can only be cancelled when pending or confirmed",
    );
  }

  await sequelize.transaction(async (t) => {
    const items = await OrderItem.findAll({
      where: { order_id: order.id },
      transaction: t
    });

    for (const item of items){
        await Product.increment('stock', {
            by: item.quantity,
            where: {id: item.productId},
            transaction: t,
        });
    }

    await order.update({
        status: 'cancelled',
        cancelledAt: new Date(),
        cancellationReason: req.body.reason || 'Cancelled by customer', 
    }, {transaction: t});

    await Payment.update(
        {status: 'cancelled'},
        {where: {order_id: order.id}, transaction: t},
    );
  });

  const updated= await Order.findByPk(order.id, {
    include: [{model: OrderItem, as: 'items'}]
  });

  ApiResponse.success(res, updated, 'Order cancelled successfully!')
});

module.exports= {createOrder, getMyOrders, getOrder, getAllOrders, updateOrderStatus, cancelOrder};