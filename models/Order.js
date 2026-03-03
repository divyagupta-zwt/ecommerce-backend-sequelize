'use strict';

module.exports=(sequelize, DataTypes)=>{
    const Order= sequelize.define('Order', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        orderNumber: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            field: 'order_number'
        },
        userId: {
            type: DataTypes.UUID,
            allowNull: false,
            field: 'user_id'
        },
        status: {
            type: DataTypes.ENUM('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'),
            defaultValue: 'pending'
        },
        subtotal: {
            type: DataTypes.DECIMAL(10,2),
            allowNull: false,
            defaultValue: 0,
            field: 'sub_total'
        },
        tax: {
            type: DataTypes.DECIMAL(10,2),
            defaultValue: 0
        },
        shippingCost: {
            type: DataTypes.DECIMAL(10,2),
            defaultValue: 0,
            field: 'shipping_cost'
        },
        discount: {
            type: DataTypes.DECIMAL(10,2),
            defaultValue: 0
        },
        totalAmount: {
            type: DataTypes.DECIMAL(10,2),
            allowNull: false,
            field: 'total_amount'
        },
        currency: {
            type: DataTypes.STRING,
            defaultValue: 'USD'
        },
        shippingAddressId: {
            type: DataTypes.UUID,
            allowNull: true,
            field: 'shipping_address_id'
        },
        billingAddressId: {
            type: DataTypes.UUID,
            allowNull: true,
            field: 'billing_address_id'
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        shippingMethod: {
            type: DataTypes.STRING,
            allowNull: true,
            field: 'shipping_method'
        },
        trackingNumber: {
            type: DataTypes.STRING,
            allowNull: true,
            field: 'tracking_number'
        },
        estimatedDelivery: {
            type: DataTypes.DATE,
            allowNull: true,
            field: 'estimated_delivery'
        },
        deliveredAt: {
            type: DataTypes.DATE,
            allowNull: true,
            field: 'delivered_at'
        },
        cancelledAt: {
            type: DataTypes.DATE,
            allowNull: true,
            field: 'cancelled_at'
        },
        cancellationReason: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'cancellation_reason'
        }
    },{
        tableName: 'orders',
        underscored: true,
        paranoid: true,
        timestamps: true,
        scopes: {
            pending: {where: {status: 'pending'}},
            confirmed: {where: {status: 'confirmed'}},
            processing: {where: {status: 'processing'}},
            shipped: {where: {status: 'shipped'}},
            delivered: {where: {status: 'shipped'}},
            cancelled: {where: {status: 'cancelled'}},
            recent: {order: [['created_at', 'DESC']], limit: 10}
        },
        indexes: [
            {unique: true, fields: ['order_number']},
            {fields: ['user_id']},
            {fields: ['status']},
            {fields: ['created_at']}
        ]
    });

    Order.beforeCreate(async (order)=>{
        if(!order.orderNumber){
            const prefix= 'ORD';
            const timestamp= Date.now().toString(36).toUpperCase();
            const random= Math.random().toString(36).substring(2,6).toUpperCase();
            order.orderNumber= `${prefix}-${timestamp}-${random}`;
        }
    });

    Order.beforeSave((order)=>{
        const subtotal= parseFloat(order.subtotal) || 0;
        const tax= parseFloat(order.tax) || 0;
        const shipping= parseFloat(order.shippingCost) || 0;
        const discount= parseFloat(order.discount) || 0;
        order.totalAmount= (subtotal + tax + shipping - discount).toFixed(2);
    });

    Order.associate=(models)=>{
        Order.belongsTo(models.User, {foreignKey: 'user_id', as: 'user'});
        Order.hasMany(models.OrderItem, {foreignKey: 'order_id', as: 'items'});
        Order.belongsTo(models.Address, {foreignKey: 'shipping_address_id', as: 'shippingAddress'});
        Order.belongsTo(models.Address, {foreignKey: 'billing_address_id', as: 'billingAddress'});
        Order.hasOne(models.Payment, {foreignKey: 'order_id', as: 'payment'})
    }
    return Order;
}