'use strict';

module.exports=(sequelize, DataTypes)=>{
    const Product= sequelize.define('Product',{
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                notEmpty: {msg: 'Product name is required'},
                min: {args: [2],msg: 'Product name must be atleast 2 characters'}
            }
        },
        slug: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        shortDescription: {
            type: DataTypes.STRING,
            allowNull: true,
            field: 'short_description'
        },
        sku: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        price: {
            type: DataTypes.DECIMAL(10,2),
            allowNull: false,
            validate: {
                min: {args: [0], msg: 'Price must be a positive value'}
            }
        },
        compareAtPrice: {
            type: DataTypes.DECIMAL(10,2),
            allowNull: true,
            field: 'compare_at_price'
        },
        costPrice: {
            type: DataTypes.DECIMAL(10,2),
            allowNull: true,
            field: 'cost_price'
        },
        stock: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
            validate: {
                min: {args: [0], msg: 'Stock must be in positive value'}
            }
        },
        lowStockThreshold: {
            type: DataTypes.INTEGER,
            defaultValue: 10,
            field: 'low_stock_threshold'
        },
        image: {
            type: DataTypes.JSON,
            allowNull: true,
            defaultValue: []
        },
        thumbnail: {
            type: DataTypes.STRING,
            allowNull: true
        },
        weight: {
            type: DataTypes.DECIMAL(10,2),
            allowNull: true
        },
        dimensions: {
            type: DataTypes.JSON,
            allowNull: true
        },
        attributes: {
            type: DataTypes.JSON,
            allowNull: true,
            defaultValue: {}
        },
        tags: {
            type: DataTypes.JSON,
            allowNull: true,
            defaultValue: []
        },
        categoryId: {
            type: DataTypes.UUID,
            allowNull: false,
            field: 'category_id'
        },
        vendorId: {
            type: DataTypes.UUID,
            allowNull: false,
            field: 'vendor_id'
        },
        status: {
            type: DataTypes.ENUM('active', 'draft', 'archived'),
            allowNull: true,
            defaultValue: 'draft'
        },
        isFeatured: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            field: 'is_featured'
        },
        avgRating: {
            type: DataTypes.DECIMAL(3,2),
            defaultValue: 0,
            field: 'avg_rating'
        },
        totalReviews: {
            type: DataTypes.INTEGER,
            defaultValue: 0,
            field: 'total_reviews'
        },
        totalSold: {
            type: DataTypes.INTEGER,
            defaultValue: 0,
            field: 'total_sold'
        },
        metaTitle: {
            type: DataTypes.STRING,
            allowNull: true,
            field: 'meta_title'
        },
        metaDescription: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'meta_description'
        }
    },{
        tableName: 'products',
        underscored: true,
        paranoid: true,
        timestamps: true,
        scopes: {
            active: {
                where: { status: 'active' },
            },
            featured: {
                where: { is_featured: true, status: 'active' },
            },
            inStock: {
                where: sequelize.literal('stock > 0'),
            },
            lowStock: {
                where: sequelize.literal('stock <= low_stock_threshold AND stock > 0'),
            },
            outOfStock: {
                where: { stock: 0 },
            },
            topRated: {
                where: sequelize.literal('avg_rating >= 4.0'),
                order: [['avg_rating', 'DESC']],
            },
            bestSelling: {
                order: [['total_sold', 'DESC']],
            },
            priceRange(min, max) {
                return {
                    where: {
                        price: {
                            [sequelize.Sequelize.Op.between]: [min, max],
                        },
                    },
                };
            },
        },
        indexes: [
            { unique: true, fields: ['slug'] },
            { unique: true, fields: ['sku'] },
            { fields: ['category_id'] },
            { fields: ['vendor_id'] },
            { fields: ['status'] },
            { fields: ['price'] },
            { fields: ['avg_rating'] },
            { fields: ['is_featured'] },
            { fields: ['stock'] },
            { type: 'FULLTEXT', fields: ['name', 'description'] },
        ],
    });

    Product.beforeValidate((product) => {
        if (product.name && !product.slug) {
            product.slug = product.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '')
                + '-' + Date.now().toString(36);
        }
    });

    Product.associate = (models) => {
        Product.belongsTo(models.Category, { foreignKey: 'category_id', as: 'category' });
        Product.belongsTo(models.User, { foreignKey: 'vendor_id', as: 'vendor' });
        Product.hasMany(models.Review, { foreignKey: 'product_id', as: 'reviews' });
        Product.hasMany(models.OrderItem, { foreignKey: 'product_id', as: 'orderItems' });
        Product.hasMany(models.Wishlist, { foreignKey: 'product_id', as: 'wishlists' });
        Product.hasMany(models.CartItem, { foreignKey: 'product_id', as: 'cartItems' });
    }
    return Product;
}