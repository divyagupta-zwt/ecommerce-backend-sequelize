'use strict';

module.exports = (sequelize, DataTypes) => {
    const CartItem = sequelize.define('CartItem', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        cartId: {
            type: DataTypes.UUID,
            allowNull: false,
            field: 'cart_id',
        },
        productId: {
            type: DataTypes.UUID,
            allowNull: false,
            field: 'product_id',
        },
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 1,
            validate: {
                min: { args: [1], msg: 'Quantity must be at least 1' },
            },
        },
        attributes: {
            type: DataTypes.JSON,
            allowNull: true,
        },
    }, {
        tableName: 'cart_items',
        timestamps: true,
        underscored: true,
        indexes: [
            { fields: ['cart_id'] },
            { unique: true, fields: ['cart_id', 'product_id'] },
        ],
    });

    CartItem.associate = (models) => {
        CartItem.belongsTo(models.Cart, { foreignKey: 'cart_id', as: 'cart' });
        CartItem.belongsTo(models.Product, { foreignKey: 'product_id', as: 'product' });
    };

    return CartItem;
};
