const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const statusController = require('../../controllers/status.controller');
const {statusValidation} = require('../../validations')

const router = express.Router();

router.route('/deviceuser').get(auth('getSchoolDevices'),validate(statusValidation.getSchoolDeviceUsers), statusController.getSchoolDeviceUsers);
router.route('/gradeapksize').get(auth('getGradesApkSize'), statusController.getGradesApkSize);
router.route('/devicesPerSchool').get(auth('devicesPerSchool'), statusController.devicesPerSchool);
router.route('/schoolPaymentTimeline').get(auth('paymentTimeLineForSchools'),validate(statusValidation.paymentTimeLineForSchools), statusController.paymentTimeLineForSchools);


module.exports = router;
