'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        // 1. USERS TABLE
        await queryInterface.createTable('users', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                primaryKey: true,
            },
            first_name: {
                type: Sequelize.STRING(50),
                allowNull: false,
            },
            last_name: {
                type: Sequelize.STRING(50),
                allowNull: false,
            },
            email: {
                type: Sequelize.STRING(100),
                allowNull: false,
                unique: true,
            },
            password: {
                type: Sequelize.STRING(255),
                allowNull: false,
            },
            phone: {
                type: Sequelize.STRING(20),
                allowNull: true,
            },
            role: {
                type: Sequelize.ENUM('customer', 'admin', 'vendor'),
                defaultValue: 'customer',
            },
            avatar: {
                type: Sequelize.STRING(500),
                allowNull: true,
            },
            is_active: {
                type: Sequelize.BOOLEAN,
                defaultValue: true,
            },
            last_login: {
                type: Sequelize.DATE,
                allowNull: true,
            },
            email_verified: {
                type: Sequelize.BOOLEAN,
                defaultValue: false,
            },
            refresh_token: {
                type: Sequelize.STRING(500),
                allowNull: true,
            },
            created_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
            },
            updated_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
            },
            deleted_at: {
                type: Sequelize.DATE,
                allowNull: true,
            },
        });

        await queryInterface.addIndex('users', ['email'], { unique: true });
        await queryInterface.addIndex('users', ['role']);
        await queryInterface.addIndex('users', ['is_active']);

        // 2. CATEGORIES TABLE
        await queryInterface.createTable('categories', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                primaryKey: true,
            },
            name: {
                type: Sequelize.STRING(100),
                allowNull: false,
            },
            slug: {
                type: Sequelize.STRING(120),
                allowNull: false,
                unique: true,
            },
            description: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            image: {
                type: Sequelize.STRING(500),
                allowNull: true,
            },
            parent_id: {
                type: Sequelize.UUID,
                allowNull: true,
                references: {
                    model: 'categories',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL',
            },
            is_active: {
                type: Sequelize.BOOLEAN,
                defaultValue: true,
            },
            sort_order: {
                type: Sequelize.INTEGER,
                defaultValue: 0,
            },
            created_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
            },
            updated_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
            },
            deleted_at: {
                type: Sequelize.DATE,
                allowNull: true,
            },
        });

        await queryInterface.addIndex('categories', ['slug'], { unique: true });
        await queryInterface.addIndex('categories', ['parent_id']);
        await queryInterface.addIndex('categories', ['is_active']);

        // 3. PRODUCTS TABLE
        await queryInterface.createTable('products', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                primaryKey: true,
            },
            name: {
                type: Sequelize.STRING(200),
                allowNull: false,
            },
            slug: {
                type: Sequelize.STRING(220),
                allowNull: false,
                unique: true,
            },
            description: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            short_description: {
                type: Sequelize.STRING(500),
                allowNull: true,
            },
            sku: {
                type: Sequelize.STRING(50),
                allowNull: false,
                unique: true,
            },
            price: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false,
            },
            compare_at_price: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: true,
            },
            cost_price: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: true,
            },
            stock: {
                type: Sequelize.INTEGER,
                allowNull: false,
                defaultValue: 0,
            },
            low_stock_threshold: {
                type: Sequelize.INTEGER,
                defaultValue: 10,
            },
            image: {
                type: Sequelize.JSON,
                allowNull: true,
            },
            thumbnail: {
                type: Sequelize.STRING(500),
                allowNull: true,
            },
            weight: {
                type: Sequelize.DECIMAL(8, 2),
                allowNull: true,
            },
            dimensions: {
                type: Sequelize.JSON,
                allowNull: true,
            },
            attributes: {
                type: Sequelize.JSON,
                allowNull: true,
            },
            tags: {
                type: Sequelize.JSON,
                allowNull: true,
            },
            category_id: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'categories',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT',
            },
            vendor_id: {
                type: Sequelize.UUID,
                allowNull: true,
                references: {
                    model: 'users',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL',
            },
            status: {
                type: Sequelize.ENUM('active', 'draft', 'archived'),
                defaultValue: 'draft',
            },
            is_featured: {
                type: Sequelize.BOOLEAN,
                defaultValue: false,
            },
            avg_rating: {
                type: Sequelize.DECIMAL(3, 2),
                defaultValue: 0,
            },
            total_reviews: {
                type: Sequelize.INTEGER,
                defaultValue: 0,
            },
            total_sold: {
                type: Sequelize.INTEGER,
                defaultValue: 0,
            },
            meta_title: {
                type: Sequelize.STRING(200),
                allowNull: true,
            },
            meta_description: {
                type: Sequelize.STRING(500),
                allowNull: true,
            },
            created_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
            },
            updated_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
            },
            deleted_at: {
                type: Sequelize.DATE,
                allowNull: true,
            },
        });

        await queryInterface.addIndex('products', ['slug'], { unique: true });
        await queryInterface.addIndex('products', ['sku'], { unique: true });
        await queryInterface.addIndex('products', ['category_id']);
        await queryInterface.addIndex('products', ['vendor_id']);
        await queryInterface.addIndex('products', ['status']);
        await queryInterface.addIndex('products', ['price']);
        await queryInterface.addIndex('products', ['avg_rating']);
        await queryInterface.addIndex('products', ['is_featured']);
        await queryInterface.addIndex('products', ['stock']);

        // 4. ADDRESSES TABLE
        await queryInterface.createTable('addresses', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                primaryKey: true,
            },
            user_id: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            label: {
                type: Sequelize.STRING(50),
                allowNull: true,
                defaultValue: 'Home',
            },
            full_name: {
                type: Sequelize.STRING(100),
                allowNull: false,
            },
            phone: {
                type: Sequelize.STRING(20),
                allowNull: false,
            },
            address_line_1: {
                type: Sequelize.STRING(255),
                allowNull: false,
            },
            address_line_2: {
                type: Sequelize.STRING(255),
                allowNull: true,
            },
            city: {
                type: Sequelize.STRING(100),
                allowNull: false,
            },
            state: {
                type: Sequelize.STRING(100),
                allowNull: false,
            },
            postal_code: {
                type: Sequelize.STRING(20),
                allowNull: false,
            },
            country: {
                type: Sequelize.STRING(100),
                allowNull: false,
                defaultValue: 'US',
            },
            is_default: {
                type: Sequelize.BOOLEAN,
                defaultValue: false,
            },
            created_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
            },
            updated_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
            },
            deleted_at: {
                type: Sequelize.DATE,
                allowNull: true,
            },
        });

        await queryInterface.addIndex('addresses', ['user_id']);
        await queryInterface.addIndex('addresses', ['is_default']);

        // 5. ORDERS TABLE
        await queryInterface.createTable('orders', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                primaryKey: true,
            },
            order_number: {
                type: Sequelize.STRING(30),
                allowNull: false,
                unique: true,
            },
            user_id: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT',
            },
            status: {
                type: Sequelize.ENUM(
                    'pending', 'confirmed', 'processing',
                    'shipped', 'delivered', 'cancelled', 'refunded'
                ),
                defaultValue: 'pending',
            },
            subtotal: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false,
                defaultValue: 0,
            },
            tax: {
                type: Sequelize.DECIMAL(10, 2),
                defaultValue: 0,
            },
            shipping_cost: {
                type: Sequelize.DECIMAL(10, 2),
                defaultValue: 0,
            },
            discount: {
                type: Sequelize.DECIMAL(10, 2),
                defaultValue: 0,
            },
            total_amount: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false,
            },
            currency: {
                type: Sequelize.STRING(3),
                defaultValue: 'USD',
            },
            shipping_address_id: {
                type: Sequelize.UUID,
                allowNull: true,
                references: {
                    model: 'addresses',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL',
            },
            billing_address_id: {
                type: Sequelize.UUID,
                allowNull: true,
                references: {
                    model: 'addresses',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL',
            },
            notes: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            shipping_method: {
                type: Sequelize.STRING(50),
                allowNull: true,
            },
            tracking_number: {
                type: Sequelize.STRING(100),
                allowNull: true,
            },
            estimated_delivery: {
                type: Sequelize.DATE,
                allowNull: true,
            },
            delivered_at: {
                type: Sequelize.DATE,
                allowNull: true,
            },
            cancelled_at: {
                type: Sequelize.DATE,
                allowNull: true,
            },
            cancellation_reason: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            created_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
            },
            updated_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
            },
            deleted_at: {
                type: Sequelize.DATE,
                allowNull: true,
            },
        });

        await queryInterface.addIndex('orders', ['order_number'], { unique: true });
        await queryInterface.addIndex('orders', ['user_id']);
        await queryInterface.addIndex('orders', ['status']);
        await queryInterface.addIndex('orders', ['created_at']);

        // 6. ORDER ITEMS TABLE
        await queryInterface.createTable('order_items', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                primaryKey: true,
            },
            order_id: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'orders',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            product_id: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'products',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT',
            },
            product_name: {
                type: Sequelize.STRING(200),
                allowNull: false,
            },
            product_sku: {
                type: Sequelize.STRING(50),
                allowNull: false,
            },
            quantity: {
                type: Sequelize.INTEGER,
                allowNull: false,
            },
            unit_price: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false,
            },
            total_price: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false,
            },
            attributes: {
                type: Sequelize.JSON,
                allowNull: true,
            },
            created_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
            },
            updated_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
            },
        });

        await queryInterface.addIndex('order_items', ['order_id']);
        await queryInterface.addIndex('order_items', ['product_id']);

        // 7. REVIEWS TABLE
        await queryInterface.createTable('reviews', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                primaryKey: true,
            },
            user_id: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            product_id: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'products',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            rating: {
                type: Sequelize.INTEGER,
                allowNull: false,
            },
            title: {
                type: Sequelize.STRING(200),
                allowNull: true,
            },
            comment: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            images: {
                type: Sequelize.JSON,
                allowNull: true,
            },
            is_verified_purchase: {
                type: Sequelize.BOOLEAN,
                defaultValue: false,
            },
            is_approved: {
                type: Sequelize.BOOLEAN,
                defaultValue: true,
            },
            helpful_count: {
                type: Sequelize.INTEGER,
                defaultValue: 0,
            },
            created_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
            },
            updated_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
            },
            deleted_at: {
                type: Sequelize.DATE,
                allowNull: true,
            },
        });

        await queryInterface.addIndex('reviews', ['user_id']);
        await queryInterface.addIndex('reviews', ['product_id']);
        await queryInterface.addIndex('reviews', ['rating']);
        await queryInterface.addIndex('reviews', ['user_id', 'product_id'], { unique: true });

        // 8. WISHLISTS TABLE
        await queryInterface.createTable('wishlists', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                primaryKey: true,
            },
            user_id: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            product_id: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'products',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            created_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
            },
            updated_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
            },
        });

        await queryInterface.addIndex('wishlists', ['user_id', 'product_id'], { unique: true });
        await queryInterface.addIndex('wishlists', ['user_id']);

        // 9. CARTS TABLE
        await queryInterface.createTable('carts', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                primaryKey: true,
            },
            user_id: {
                type: Sequelize.UUID,
                allowNull: false,
                unique: true,
                references: {
                    model: 'users',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            created_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
            },
            updated_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
            },
        });

        await queryInterface.addIndex('carts', ['user_id'], { unique: true });

        // 10. CART ITEMS TABLE
        await queryInterface.createTable('cart_items', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                primaryKey: true,
            },
            cart_id: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'carts',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            product_id: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'products',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            quantity: {
                type: Sequelize.INTEGER,
                allowNull: false,
                defaultValue: 1,
            },
            attributes: {
                type: Sequelize.JSON,
                allowNull: true,
            },
            created_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
            },
            updated_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
            },
        });

        await queryInterface.addIndex('cart_items', ['cart_id']);
        await queryInterface.addIndex('cart_items', ['cart_id', 'product_id'], { unique: true });

        // 11. PAYMENTS TABLE
        await queryInterface.createTable('payments', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                primaryKey: true,
            },
            order_id: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'orders',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            user_id: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT',
            },
            method: {
                type: Sequelize.ENUM('credit_card', 'debit_card', 'paypal', 'bank_transfer', 'cod', 'wallet'),
                allowNull: false,
            },
            status: {
                type: Sequelize.ENUM('pending', 'completed', 'failed', 'refunded', 'cancelled'),
                defaultValue: 'pending',
            },
            amount: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false,
            },
            currency: {
                type: Sequelize.STRING(3),
                defaultValue: 'USD',
            },
            transaction_id: {
                type: Sequelize.STRING(255),
                allowNull: true,
            },
            gateway_response: {
                type: Sequelize.JSON,
                allowNull: true,
            },
            paid_at: {
                type: Sequelize.DATE,
                allowNull: true,
            },
            refunded_at: {
                type: Sequelize.DATE,
                allowNull: true,
            },
            refund_amount: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: true,
            },
            created_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
            },
            updated_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
            },
        });

        await queryInterface.addIndex('payments', ['order_id']);
        await queryInterface.addIndex('payments', ['user_id']);
        await queryInterface.addIndex('payments', ['status']);
        await queryInterface.addIndex('payments', ['transaction_id']);
    },

    async down(queryInterface) {
        await queryInterface.dropTable('payments');
        await queryInterface.dropTable('cart_items');
        await queryInterface.dropTable('carts');
        await queryInterface.dropTable('wishlists');
        await queryInterface.dropTable('reviews');
        await queryInterface.dropTable('order_items');
        await queryInterface.dropTable('orders');
        await queryInterface.dropTable('addresses');
        await queryInterface.dropTable('products');
        await queryInterface.dropTable('categories');
        await queryInterface.dropTable('users');
    },
};
