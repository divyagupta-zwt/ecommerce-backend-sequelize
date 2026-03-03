'use strict';

const { Op } = require('sequelize');
const { Order, Product, User, Review, Payment, sequelize } = require('../models');
const ApiResponse = require('../utils/ApiResponse');
const { asyncHandler } = require('../utils/helpers');

const getDashboard = asyncHandler(async (req, res) => {
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate) dateFilter[Op.gte] = new Date(startDate);
    if (endDate) dateFilter[Op.lte] = new Date(endDate);
    const hasDateFilter = Object.keys(dateFilter).length > 0;

    const revenueResult = await Payment.findAll({
        attributes: [[sequelize.fn('SUM', sequelize.col('amount')), 'totalRevenue']],
        where: {
            status: 'completed',
            ...(hasDateFilter && { created_at: dateFilter }),
        },
        raw: true,
    });

    const totalOrders = await Order.count({
        where: hasDateFilter ? { created_at: dateFilter } : {},
    });

    const ordersByStatus = await Order.findAll({
        attributes: [
            'status',
            [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        ],
        where: hasDateFilter ? { created_at: dateFilter } : {},
        group: ['status'],
        raw: true,
    });

    const totalCustomers = await User.count({ where: { role: 'customer' } });

    const newCustomers = await User.count({
        where: {
            role: 'customer',
            created_at: { [Op.gte]: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        },
    });

    const totalProducts = await Product.count();
    const activeProducts = await Product.count({ where: { status: 'active' } });
    const outOfStock = await Product.count({ where: { stock: 0 } });

    const lowStock = await Product.count({
        where: {
            stock: { [Op.gt]: 0 },
            [Op.and]: [sequelize.literal('stock <= low_stock_threshold')],
        },
    });

    const topProducts = await Product.findAll({
        attributes: ['id', 'name', 'slug', 'price', 'total_sold', 'thumbnail', 'avg_rating'],
        order: [['total_sold', 'DESC']],
        limit: 10,
        raw: true,
    });

    const recentOrders = await Order.findAll({
        include: [
            { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'email'] },
            { model: Payment, as: 'payment', attributes: ['method', 'status', 'amount'] },
        ],
        order: [['created_at', 'DESC']],
        limit: 10,
    });

    const monthlyRevenue = await sequelize.query(
        `SELECT
       DATE_FORMAT(paid_at, '%Y-%m') as month,
       SUM(amount) as revenue,
       COUNT(*) as orders
     FROM payments
     WHERE status = 'completed'
       AND paid_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
     GROUP BY DATE_FORMAT(paid_at, '%Y-%m')
     ORDER BY month ASC`,
        { type: sequelize.Sequelize.QueryTypes.SELECT }
    );

    const avgOrderValue = await Order.findAll({
        attributes: [[sequelize.fn('AVG', sequelize.col('total_amount')), 'avgValue']],
        where: {
            status: { [Op.notIn]: ['cancelled', 'refunded'] },
        },
        raw: true,
    });

    const totalReviews = await Review.count();
    const avgRatingResult = await Review.findAll({
        attributes: [[sequelize.fn('AVG', sequelize.col('rating')), 'avgRating']],
        raw: true,
    });

    ApiResponse.success(res, {
        revenue: {
            total: parseFloat(revenueResult[0]?.totalRevenue) || 0,
            avgOrderValue: parseFloat(avgOrderValue[0]?.avgValue) || 0,
            monthly: monthlyRevenue,
        },
        orders: {
            total: totalOrders,
            byStatus: ordersByStatus,
            recent: recentOrders,
        },
        customers: {
            total: totalCustomers,
            new: newCustomers,
        },
        products: {
            total: totalProducts,
            active: activeProducts,
            outOfStock,
            lowStock,
            topSelling: topProducts,
        },
        reviews: {
            total: totalReviews,
            avgRating: parseFloat(avgRatingResult[0]?.avgRating) || 0,
        },
    });
});

const getSalesReport = asyncHandler(async (req, res) => {
    const { period = 'daily', startDate, endDate } = req.query;

    let dateFormat;
    switch (period) {
        case 'daily': dateFormat = '%Y-%m-%d'; break;
        case 'weekly': dateFormat = '%Y-%u'; break;
        case 'monthly': dateFormat = '%Y-%m'; break;
        case 'yearly': dateFormat = '%Y'; break;
        default: dateFormat = '%Y-%m-%d';
    }

    let whereClause = "WHERE p.status = 'completed'";
    const replacements = {};

    if (startDate) {
        whereClause += ' AND p.paid_at >= :startDate';
        replacements.startDate = startDate;
    }
    if (endDate) {
        whereClause += ' AND p.paid_at <= :endDate';
        replacements.endDate = endDate;
    }

    const salesData = await sequelize.query(
        `SELECT
       DATE_FORMAT(p.paid_at, '${dateFormat}') as period,
       COUNT(DISTINCT p.order_id) as orders,
       SUM(p.amount) as revenue,
       AVG(p.amount) as avg_order_value
     FROM payments p
     ${whereClause}
     GROUP BY DATE_FORMAT(p.paid_at, '${dateFormat}')
     ORDER BY period ASC`,
        { replacements, type: sequelize.Sequelize.QueryTypes.SELECT }
    );

    const topCategories = await sequelize.query(
        `SELECT
       c.id, c.name,
       COUNT(oi.id) as total_orders,
       SUM(oi.total_price) as total_revenue
     FROM categories c
     JOIN products pr ON pr.category_id = c.id
     JOIN order_items oi ON oi.product_id = pr.id
     JOIN orders o ON o.id = oi.order_id AND o.status NOT IN ('cancelled', 'refunded')
     GROUP BY c.id, c.name
     ORDER BY total_revenue DESC
     LIMIT 10`,
        { type: sequelize.Sequelize.QueryTypes.SELECT }
    );

    ApiResponse.success(res, {
        salesData,
        topCategories,
    });
});

const getCustomerAnalytics = asyncHandler(async (req, res) => {
    const topCustomers = await sequelize.query(
        `SELECT
       u.id, u.first_name, u.last_name, u.email,
       COUNT(DISTINCT o.id) as total_orders,
       SUM(o.total_amount) as total_spent
     FROM users u
     JOIN orders o ON o.user_id = u.id
     WHERE o.status NOT IN ('cancelled', 'refunded')
     GROUP BY u.id, u.first_name, u.last_name, u.email
     ORDER BY total_spent DESC
     LIMIT 20`,
        { type: sequelize.Sequelize.QueryTypes.SELECT }
    );

    const registrationTrend = await sequelize.query(
        `SELECT
       DATE_FORMAT(created_at, '%Y-%m') as month,
       COUNT(*) as new_registrations
     FROM users
     WHERE role = 'customer'
       AND created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
     GROUP BY DATE_FORMAT(created_at, '%Y-%m')
     ORDER BY month ASC`,
        { type: sequelize.Sequelize.QueryTypes.SELECT }
    );

    ApiResponse.success(res, {
        topCustomers,
        registrationTrend,
    });
});

module.exports = {
    getDashboard,
    getSalesReport,
    getCustomerAnalytics,
};
