'use strict';

const jwt = require('jsonwebtoken');
const { User } = require('../models');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { asyncHandler } = require('../utils/helpers');

const generateTokens = (user) => {
    const accessToken = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    const refreshToken = jwt.sign(
        { id: user.id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
    );

    return { accessToken, refreshToken };
};

const register = asyncHandler(async (req, res) => {
    const { firstName, lastName, email, password, phone } = req.body;

    const existingUser = await User.scope('withPassword').findOne({ where: { email } });
    if (existingUser) {
        throw ApiError.conflict('Email already in use');
    }

    const user = await User.create({ firstName, lastName, email, password, phone });
    const tokens = generateTokens(user);

    await user.update({ refreshToken: tokens.refreshToken });

    ApiResponse.created(res, {
        user: {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
        },
        ...tokens,
    }, 'Registration successful');
});

const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.scope('withPassword').findOne({ where: { email } });
    if (!user) {
        throw ApiError.unauthorized('Invalid email or password');
    }

    if (!user.isActive) {
        throw ApiError.forbidden('Account has been deactivated');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        throw ApiError.unauthorized('Invalid email or password');
    }

    const tokens = generateTokens(user);
    await user.update({
        refreshToken: tokens.refreshToken,
        lastLogin: new Date(),
    });

    ApiResponse.success(res, {
        user: {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
        },
        ...tokens,
    }, 'Login successful');
});

const getMe = asyncHandler(async (req, res) => {
    const user = await User.findByPk(req.user.id, {
        include: ['addresses'],
    });
    ApiResponse.success(res, { user });
});

const updateProfile = asyncHandler(async (req, res) => {
    const { firstName, lastName, phone, avatar } = req.body;
    const user = await User.findByPk(req.user.id);

    await user.update({
        ...(firstName && { firstName }),
        ...(lastName && { lastName }),
        ...(phone && { phone }),
        ...(avatar && { avatar }),
    });

    ApiResponse.success(res, { user }, 'Profile updated successfully');
});

const changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    const user = await User.scope('withPassword').findByPk(req.user.id);
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
        throw ApiError.badRequest('Current password is incorrect');
    }

    user.password = newPassword;
    await user.save();

    const tokens = generateTokens(user);
    await user.update({ refreshToken: tokens.refreshToken });

    ApiResponse.success(res, { ...tokens }, 'Password changed successfully');
});

const refreshToken = asyncHandler(async (req, res) => {
    const { refreshToken: token } = req.body;
    if (!token) {
        throw ApiError.badRequest('Refresh token is required');
    }

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.scope('withPassword').findByPk(decoded.id);

    if (!user || user.refreshToken !== token) {
        throw ApiError.unauthorized('Invalid refresh token');
    }

    const tokens = generateTokens(user);
    await user.update({ refreshToken: tokens.refreshToken });

    ApiResponse.success(res, tokens, 'Token refreshed');
});

const logout = asyncHandler(async (req, res) => {
    await User.update(
        { refreshToken: null },
        { where: { id: req.user.id } }
    );
    ApiResponse.success(res, null, 'Logged out successfully');
});

module.exports = {
    register,
    login,
    getMe,
    updateProfile,
    changePassword,
    refreshToken,
    logout,
};
