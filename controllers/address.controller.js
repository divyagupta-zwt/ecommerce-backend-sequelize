'use strict';

const {asyncHandler}= require('../utils/helpers');
const ApiResponse= require('../utils/ApiResponse');
const ApiError = require("../utils/ApiError");
const {Address}= require('../models');

const getAddresses= asyncHandler(async(req, res)=>{
    const addresses= await Address.findAll({
        where: {user_id: req.user.id},
        order: [['is_default', 'DESC'], ['created_at', 'DESC']]
    });
    ApiResponse.success(res, addresses);
});

const createAddress = asyncHandler(async (req, res) => {
    const {
        label, fullName, phone, addressLine1, addressLine2,
        city, state, postalCode, country, isDefault,
    } = req.body;

    if (isDefault) {
        await Address.update(
            { isDefault: false },
            { where: { user_id: req.user.id } }
        );
    }

    const address = await Address.create({
        userId: req.user.id,
        label, fullName, phone, addressLine1, addressLine2,
        city, state, postalCode, country, isDefault: isDefault || false,
    });

    ApiResponse.created(res, address, 'Address created successfully');
});

const updateAddress= asyncHandler(async(req, res)=>{
    const address= await Address.findOne({
        where: {id: req.params.id, user_id: req.user.id}
    });

    if(!address) throw ApiError.notFound('Address not found');

    if(req.body.isDefault){
        await Address.update(
            {isDefault: false},
            {where: {user_id: req.user.id}}
        );
    }

    await address.update(req.body);
    ApiResponse.success(res, address, 'Address updated successfully!');
});

const deleteAddress= asyncHandler(async(req, res)=>{
    const address= await Address.findOne({
        where: {id: req.params.id, user_id: req.user.id}
    });

    if(!address) throw ApiError.notFound('Address not found');

    await address.destroy();
    ApiResponse.success(res, null, 'Address deleted successfully!');
});

const setDefaultAddress= asyncHandler(async(req, res)=>{
    const address= await Address.findOne({
        where: {id: req.params.id, user_id: req.user.id}
    });

    if(!address) throw ApiError.notFound('Address not found');

    await Address.update(
        {isDefault: false},
        {where: {user_id: req.user.id}}
    );

    await address.update({isDefault: true});
    ApiResponse.success(res, address, 'Default address updated!');
});

module.exports= {getAddresses, createAddress, updateAddress, deleteAddress, setDefaultAddress};