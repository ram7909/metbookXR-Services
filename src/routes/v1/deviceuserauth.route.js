const express = require('express');
const validate = require('../../middlewares/validate');
const auth = require('../../middlewares/auth');
const authValidation = require('../../validations/deviceuserauth.validation');
const authController = require('../../controllers/deviceuserauth.controller');

const router = express.Router();

router.post('/login', validate(authValidation.login), authController.login);
router.post('/logout', validate(authValidation.logout), authController.logout);
router.post('/refresh-tokens', validate(authValidation.refreshTokens), authController.refreshTokens);
router.get('/checkForUpdate', auth('checkModuleVersion'), authController.getModuleVersions);
router.post('/download', auth('downloadAPK'), validate(authValidation.downloadAPK), authController.createPresignedUrl);
router.get('/checkForTabletUpdate', auth('checkSoftwareVersion'), authController.getTabletVersions);
router.get('/checkForVRUpdate', auth('checkSoftwareVersion'), authController.getVRVersions);
router.get('/downloadTabletUpdate', auth('downloadSoftwareUpdate'), authController.createTabletPresignedUrl);
router.get('/downloadVRUpdate', auth('downloadSoftwareUpdate'), authController.createVRPresignedUrl);
router.post(
  '/updateOperationTime',
  auth('updateOperationTime'),
  validate(authValidation.updateOperationTime),
  authController.updateOperationTime
);
module.exports = router;
