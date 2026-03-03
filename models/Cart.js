'use strict';

module.exports = (sequelize, DataTypes) => {
    const Cart = sequelize.define('Cart', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        userId: {
            type: DataTypes.UUID,
            allowNull: false,
            unique: true,
            field: 'user_id',
        },
    }, {
        tableName: 'carts',
        timestamps: true,
        underscored: true,
        indexes: [
            { unique: true, fields: ['user_id'] },
        ],
    });

    Cart.associate = (models) => {
        Cart.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
        Cart.hasMany(models.CartItem, { foreignKey: 'cart_id', as: 'items' });
    };

    return Cart;
};
