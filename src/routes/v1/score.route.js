const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const scoreValidation = require('../../validations/score.validation');
const scoreController = require('../../controllers/score.controller');

const router = express.Router();

router
  .route('/')
  .post(auth('createScore'), validate(scoreValidation.createScore), scoreController.newScore)
  .get(auth('getAllScores'), validate(scoreValidation.getScores), scoreController.getScores);

router.route('/multi').post(auth('insertManyScores'),validate(scoreValidation.createManyScores),scoreController.insertManyScores);


module.exports = router;
