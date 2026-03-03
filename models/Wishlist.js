'use strict';

module.exports = (sequelize, DataTypes) => {
    const Wishlist = sequelize.define('Wishlist', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        userId: {
            type: DataTypes.UUID,
            allowNull: false,
            field: 'user_id',
        },
        productId: {
            type: DataTypes.UUID,
            allowNull: false,
            field: 'product_id',
        },
    }, {
        tableName: 'wishlists',
        timestamps: true,
        underscored: true,
        indexes: [
            { unique: true, fields: ['user_id', 'product_id'] },
            { fields: ['user_id'] },
        ],
    });

    Wishlist.associate = (models) => {
        Wishlist.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
        Wishlist.belongsTo(models.Product, { foreignKey: 'product_id', as: 'product' });
    };

    return Wishlist;
};
