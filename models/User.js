'use strict';

const bcrypt= require('bcryptjs');

module.exports=(sequelize, DataTypes)=>{
    const User= sequelize.define('User', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        firstName: {
            type: DataTypes.STRING,
            allowNull: false,
            field: 'first_name',
            validate: {
                notEmpty: {msg: 'First name is required'},
                min: {args: [2], msg: 'First name must be atleast 2 characters'}
            }
        },
        lastName: {
            type: DataTypes.STRING,
            allowNull: false,
            field: 'last_name',
            validate: {
                notEmpty: {msg: 'Last name is required'},
                min: {args: [2], msg: 'Last name must be atleast 2 characters'}
            }
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: {msg: 'Email already in use'},
            validate: {
                isEmail: {msg: 'Must be a valid email format'}
            }
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                len: {args: [6,255], msg: 'Password must be atleast 6 characters'}
            }
        },
        avatar: {
            type: DataTypes.STRING,
            allowNull: true
        },
        phone: {
            type: DataTypes.STRING,
            allowNull: true
        },
        role: {
            type: DataTypes.ENUM('admin', 'customer', 'vendor'),
            defaultValue: 'customer'
        },
        isActive: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
            field: 'is_active',
        },
        lastLogin: {
            type: DataTypes.DATE,
            allowNull: true,
            field: 'last_login'
        },
        emailVerified: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            field: 'email_verified'
        },
        refreshToken: {
            type: DataTypes.STRING,
            allowNull: true,
            field: 'refresh_token'
        }
    },{
        defaultScope: {
            attributes: {exclude: ['password', 'refresh_token']}
        },
        scopes: {
            withPassword: {
                attributes: {}
            },
            active: {
                where: {is_active: true}
            },
            admin: {
                where: {role: 'admin'}
            },
            customers: {
                where: {role: 'customer'}
            },
            vendors: {
                where: {role: 'vendor'}
            }
        },
        indexes: [
            {unique: true, fields: ['email']},
            {fields: ['role']},
            {fields: ['is_active']}
        ],
        underscored: true,
        paranoid: true,
        timestamps: true,
        tableName: 'users'
    });

    User.beforeCreate(async (user) => {
        if (user.password) {
            const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12);
            user.password = await bcrypt.hash(user.password, salt);
        }
    });

    User.beforeUpdate(async (user) => {
        if (user.changed('password')) {
            const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12);
            user.password = await bcrypt.hash(user.password, salt);
        }
    });

    User.prototype.comparePassword = async function (candidatePassword) {
        return bcrypt.compare(candidatePassword, this.password);
    };

    User.prototype.toJSON = function () {
        const values = Object.assign({}, this.get());
        delete values.password;
        delete values.refreshToken;
        return values;
    };

    User.associate = (models) => {
        User.hasMany(models.Order, { foreignKey: 'user_id', as: 'orders' });
        User.hasMany(models.Review, { foreignKey: 'user_id', as: 'reviews' });
        User.hasMany(models.Wishlist, { foreignKey: 'user_id', as: 'wishlists' });
        User.hasOne(models.Cart, { foreignKey: 'user_id', as: 'cart' });
        User.hasMany(models.Address, { foreignKey: 'user_id', as: 'addresses' });
        User.hasMany(models.Payment, { foreignKey: 'user_id', as: 'payments' });
        User.hasMany(models.Product, { foreignKey: 'vendor_id', as: 'products' });
    };
    return User;
}