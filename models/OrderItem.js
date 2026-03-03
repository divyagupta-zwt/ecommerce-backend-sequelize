'use strict';

module.exports= (sequelize, DataTypes)=>{
    const OrderItem= sequelize.define('OrderItem', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        orderId: {
            type: DataTypes.UUID,
            allowNull: false,
            field: 'order_id'
        },
        productId: {
            type: DataTypes.UUID,
            allowNull: false,
            field: 'product_id'
        },
        productName: {
            type: DataTypes.STRING,
            allowNull: false,
            field: 'product_name'
        },
        productSku: {
            type: DataTypes.STRING,
            allowNull: false,
            field: 'product_sku'
        },
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validate: {
                min: {args: [1], msg: 'Quantity must be atleast 1'}
            }
        },
        unitPrice: {
            type: DataTypes.DECIMAL(10,2),
            allowNull: false,
            field: 'unit_price'
        },
        totalPrice: {
            type: DataTypes.DECIMAL(10,2),
            allowNull: false,
            field: 'total_price'
        },
        attributes: {
            type: DataTypes.JSON,
            allowNull: true
        }
    },{
        tableName: 'order_items',
        timestamps: true,
        underscored: true,
        indexes: [
            {fields: ['order_id']},
            {fields: ['product_id']}
        ]
    });

    OrderItem.beforeSave((item)=>{
        item.totalPrice= (parseFloat(item.unitPrice) * item.quantity).toFixed(2);
    });

    OrderItem.associate=(models)=>{
        OrderItem.belongsTo(models.User, {foreignKey: 'order_id', as: 'order'});
        OrderItem.belongsTo(models.Product, {foreignKey: 'product_id', as: 'product'});
    };

    return OrderItem;
}