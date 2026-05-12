const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const subjectValidation = require('../../validations/subject.validation');
const subjectController = require('../../controllers/subject.controller');

const router = express.Router();

router
  .route('/')
  .post(auth('createSubject'), validate(subjectValidation.createSubject), subjectController.newSubject)
  .get(auth('getAllSubjects'), validate(subjectValidation.getSubjects), subjectController.getSubjects);


module.exports = router;
