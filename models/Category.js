'use strict';

module.exports = (sequelize, DataTypes) => {
    const Category = sequelize.define('Category', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        name: {
            type: DataTypes.STRING(100),
            allowNull: false,
            validate: {
                notEmpty: { msg: 'Category name is required' },
                len: { args: [2, 100], msg: 'Name must be 2-100 characters' },
            },
        },
        slug: {
            type: DataTypes.STRING(120),
            allowNull: false,
            unique: true,
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        image: {
            type: DataTypes.STRING(500),
            allowNull: true,
        },
        parentId: {
            type: DataTypes.UUID,
            allowNull: true,
            field: 'parent_id',
            references: {
                model: 'categories',
                key: 'id',
            },
        },
        isActive: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
            field: 'is_active',
        },
        sortOrder: {
            type: DataTypes.INTEGER,
            defaultValue: 0,
            field: 'sort_order',
        },
    }, {
        tableName: 'categories',
        timestamps: true,
        paranoid: true,
        underscored: true,
        scopes: {
            active: {
                where: { is_active: true },
            },
            topLevel: {
                where: { parent_id: null },
            },
            ordered: {
                order: [['sort_order', 'ASC'], ['name', 'ASC']],
            },
        },
        indexes: [
            { unique: true, fields: ['slug'] },
            { fields: ['parent_id'] },
            { fields: ['is_active'] },
        ],
    });

    Category.beforeValidate((category) => {
        if (category.name && !category.slug) {
            category.slug = category.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '');
        }
    });

    Category.associate = (models) => {
        Category.hasMany(models.Product, { foreignKey: 'category_id', as: 'products' });
        Category.hasMany(models.Category, { foreignKey: 'parent_id', as: 'subcategories' });
        Category.belongsTo(models.Category, { foreignKey: 'parent_id', as: 'parent' });
    };

    return Category;
};
