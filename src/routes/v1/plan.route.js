const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const planValidation = require('../../validations/plan.validation');
const planController = require('../../controllers/plan.controller');

const router = express.Router();

router
  .route('/')
  .get(auth('showPlan'), /*validate(planValidation.getPlans),*/planController.getAllPlans)
  .post(auth('addPlan'), validate(planValidation.createPlan), planController.newPlan);
 
  router
  .route('/editPlan')
  .post(auth('editPlan'), validate(planValidation.editPlan), planController.editPlan);

  router
  .route('/deletePlan')
  .delete(auth('deletePlan'), validate(planValidation.deletePlan), planController.deletePlan);
  

  module.exports = router;