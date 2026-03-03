'use strict';

module.exports = (sequelize, DataTypes) => {
    const Payment = sequelize.define('Payment', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        orderId: {
            type: DataTypes.UUID,
            allowNull: false,
            field: 'order_id',
        },
        userId: {
            type: DataTypes.UUID,
            allowNull: false,
            field: 'user_id',
        },
        method: {
            type: DataTypes.ENUM('credit_card', 'debit_card', 'paypal', 'bank_transfer', 'cod', 'wallet'),
            allowNull: false,
        },
        status: {
            type: DataTypes.ENUM('pending', 'completed', 'failed', 'refunded', 'cancelled'),
            defaultValue: 'pending',
        },
        amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        currency: {
            type: DataTypes.STRING(3),
            defaultValue: 'USD',
        },
        transactionId: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'transaction_id',
        },
        gatewayResponse: {
            type: DataTypes.JSON,
            allowNull: true,
            field: 'gateway_response',
        },
        paidAt: {
            type: DataTypes.DATE,
            allowNull: true,
            field: 'paid_at',
        },
        refundedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            field: 'refunded_at',
        },
        refundAmount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
            field: 'refund_amount',
        },
    }, {
        tableName: 'payments',
        timestamps: true,
        underscored: true,
        scopes: {
            completed: { where: { status: 'completed' } },
            pending: { where: { status: 'pending' } },
            failed: { where: { status: 'failed' } },
            refunded: { where: { status: 'refunded' } },
        },
        indexes: [
            { fields: ['order_id'] },
            { fields: ['user_id'] },
            { fields: ['status'] },
            { fields: ['transaction_id'] },
        ],
    });

    Payment.associate = (models) => {
        Payment.belongsTo(models.Order, { foreignKey: 'order_id', as: 'order' });
        Payment.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    };

    return Payment;
};
