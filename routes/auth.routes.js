'use strict';

const express= require('express');
const router= express.Router();
const authController= require('../controllers/auth.controller');
const {validate}= require('../middlewares/validate');
const {registerValidation, loginValidation, updateProfileValidation, changePasswordValidation}= require('../validators/auth.validator'); 
const { authenticate } = require('../middlewares/auth');

router.post('/register', registerValidation, validate, authController.register);
router.post('/login', loginValidation, validate, authController.login);
router.post('/refresh-token', authController.refreshToken);

router.use(authenticate);
router.get('/me', authController.getMe);
router.put('/profile', updateProfileValidation, validate, authController.updateProfile);
router.put('/change-password', changePasswordValidation, validate, authController.changePassword);
router.post('/logout', authController.logout);

module.exports= router;