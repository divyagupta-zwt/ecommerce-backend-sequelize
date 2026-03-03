'use strict';

module.exports = (sequelize, DataTypes) => {
    const Review = sequelize.define('Review', {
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
        rating: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validate: {
                min: { args: [1], msg: 'Rating must be at least 1' },
                max: { args: [5], msg: 'Rating cannot exceed 5' },
            },
        },
        title: {
            type: DataTypes.STRING(200),
            allowNull: true,
        },
        comment: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        images: {
            type: DataTypes.JSON,
            allowNull: true,
            defaultValue: [],
        },
        isVerifiedPurchase: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            field: 'is_verified_purchase',
        },
        isApproved: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
            field: 'is_approved',
        },
        helpfulCount: {
            type: DataTypes.INTEGER,
            defaultValue: 0,
            field: 'helpful_count',
        },
    }, {
        tableName: 'reviews',
        timestamps: true,
        paranoid: true,
        underscored: true,
        scopes: {
            approved: { where: { is_approved: true } },
            verified: { where: { is_verified_purchase: true } },
            highRated: { where: { rating: { [sequelize.Sequelize.Op.gte]: 4 } } },
            recent: { order: [['created_at', 'DESC']] },
        },
        indexes: [
            { fields: ['user_id'] },
            { fields: ['product_id'] },
            { fields: ['rating'] },
            { unique: true, fields: ['user_id', 'product_id'] },
        ],
    });

    Review.afterCreate(async (review) => {
        await updateProductRating(review.productId, sequelize);
    });

    Review.afterUpdate(async (review) => {
        await updateProductRating(review.productId, sequelize);
    });

    Review.afterDestroy(async (review) => {
        await updateProductRating(review.productId, sequelize);
    });

    async function updateProductRating(productId, seq) {
        const result = await seq.query(
            `SELECT AVG(rating) as avg_rating, COUNT(*) as total_reviews
       FROM reviews WHERE product_id = :productId AND deleted_at IS NULL AND is_approved = true`,
            {
                replacements: { productId },
                type: seq.Sequelize.QueryTypes.SELECT,
            }
        );
        if (result && result[0]) {
            await seq.query(
                `UPDATE products SET avg_rating = :avgRating, total_reviews = :totalReviews WHERE id = :productId`,
                {
                    replacements: {
                        avgRating: parseFloat(result[0].avg_rating) || 0,
                        totalReviews: parseInt(result[0].total_reviews) || 0,
                        productId,
                    },
                }
            );
        }
    }

    Review.associate = (models) => {
        Review.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
        Review.belongsTo(models.Product, { foreignKey: 'product_id', as: 'product' });
    };

    return Review;
};