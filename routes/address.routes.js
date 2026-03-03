'use strict';

const express= require('express');
const router= express.Router();
const addressController= require('../controllers/address.controller');
const {authenticate}= require('../middlewares/auth');

router.use(authenticate);

router.get('/', addressController.getAddresses);
router.post('/', addressController.createAddress);
router.put('/:id', addressController.updateAddress);
router.delete('/:id', addressController.deleteAddress);
router.patch('/:id/default', addressController.setDefaultAddress);

module.exports= router;