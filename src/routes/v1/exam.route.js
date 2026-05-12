const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const examValidation = require('../../validations/exam.validation');
const examController = require('../../controllers/exam.controller');

const router = express.Router();

router
  .route('/')
  .post(auth('createExams'), validate(examValidation.createExam), examController.newExam)
  .get(auth('getAllExams'), validate(examValidation.getExams), examController.getExams);


module.exports = router;
