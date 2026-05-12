const express = require('express');
const validate = require('../../middlewares/validate');
const authValidation = require('../../validations/studentauth.validation');
const authController = require('../../controllers/studentauth.controller');
const auth = require('../../middlewares/auth');

const router = express.Router();

//router.post('/register', validate(authValidation.register), authController.register);
router.post('/login',auth('studentlogin'), validate(authValidation.login), authController.login);
router.post('/logout', validate(authValidation.logout), authController.logout);
router.post('/refresh-tokens', validate(authValidation.refreshTokens), authController.refreshTokens);

module.exports = router;