const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const schoolValidation = require('../../validations/school.validation');
const schoolController = require('../../controllers/school.controller');

const router = express.Router();

router
  .route('/')
  .post(auth('createSchool'), validate(schoolValidation.createSchool), schoolController.newSchool)
  .get(auth('getSchool'), validate(schoolValidation.getSchools), schoolController.getSchools);

router.get('/verify-email', validate(schoolValidation.verifyEmail), schoolController.verifyEmail);

router
  .route('/schoolStatus')
  .get(auth('getSchoolStatus'), schoolController.schoolStatus);

router.route('/getAllSchools').get(auth('getAllSchools'),schoolController.getAllSchools);

router
  .route('/editSchool')
  .post(auth('updateSchool'), validate(schoolValidation.updateSchool), schoolController.updateSchool);

router.post('/send-schoolverify-email', auth('sendSchoolVerificationemail'), validate(schoolValidation.sendVerifyEmail), schoolController.resendSchoolVerificationEmail);
module.exports = router;
