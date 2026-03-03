'use strict';

module.exports = (sequelize, DataTypes) => {
    const Address = sequelize.define('Address', {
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
        label: {
            type: DataTypes.STRING(50),
            allowNull: true,
            defaultValue: 'Home',
        },
        fullName: {
            type: DataTypes.STRING(100),
            allowNull: false,
            field: 'full_name',
        },
        phone: {
            type: DataTypes.STRING(20),
            allowNull: false,
        },
        addressLine1: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'address_line_1',
        },
        addressLine2: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'address_line_2',
        },
        city: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        state: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        postalCode: {
            type: DataTypes.STRING(20),
            allowNull: false,
            field: 'postal_code',
        },
        country: {
            type: DataTypes.STRING(100),
            allowNull: false,
            defaultValue: 'US',
        },
        isDefault: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            field: 'is_default',
        },
    }, {
        tableName: 'addresses',
        timestamps: true,
        paranoid: true,
        underscored: true,
        indexes: [
            { fields: ['user_id'] },
            { fields: ['is_default'] },
        ],
    });

    Address.associate = (models) => {
        Address.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
        Address.hasMany(models.Order, { foreignKey: 'shipping_address_id', as: 'shippingOrders' });
        Address.hasMany(models.Order, { foreignKey: 'billing_address_id', as: 'billingOrders' });
    };

    return Address;
};
