const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const classesValidation = require('../../validations/classes.validation');
const classesController = require('../../controllers/classes.controller');

const router = express.Router();

router
  .route('/')
  .post(auth('createClassRooms'), validate(classesValidation.createClasses), classesController.newClasses)
  .get(auth('getAllClassRooms'), validate(classesValidation.getClasses), classesController.getClasses);


module.exports = router;
