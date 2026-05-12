const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const softwareValidation = require('../../validations/software.validation');
const softwareController = require('../../controllers/software.controller');

const router = express.Router();

router
    .route('/')
    .get(auth('getAllSoftwares'), softwareController.getSoftwareList);

router
    .route('/checkSoftwareTypeExists').post(auth('checkSoftwareExists'), validate(softwareValidation.checkSoftwareExists), softwareController.checkSoftwareExists);

router
    .route('/addSoftware').post(auth('AddNewSoftware'), validate(softwareValidation.createNewSoftware), softwareController.addNewSoftware);

router
    .route('/updateSoftwareVersion').post(auth('UpdateSoftware'), validate(softwareValidation.updateSoftwareVersion), softwareController.updateSoftwareVersion);

router
    .route('/updateSoftwareInfo').post(auth('UpdateSoftware'), validate(softwareValidation.updateSoftwareInfo), softwareController.updateSoftwareInfo);
router
    .route('/getSoftwareVersion').post(auth('getSoftwareVersion'), validate(softwareValidation.getSoftwareVersion), softwareController.getSoftwareVersion);

module.exports = router;