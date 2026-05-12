const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const studentValidation = require('../../validations/student.validation');
const studentController = require('../../controllers/student.controller');

const router = express.Router();

router
  .route('/')
  .post(auth('createStudents'), validate(studentValidation.createStudent), studentController.newStudent)
  .get(auth('getAllStudents'), validate(studentValidation.getStudents), studentController.getStudents);

router.route('/stats').get(auth('getStats'), studentController.getStats);
module.exports = router;
