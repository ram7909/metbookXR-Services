const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const subscriptionValidation = require('../../validations/subscription.validation');
const subscriptionController = require('../../controllers/subscription.controller');

const router = express.Router();

router
  .route('/')
  .get(auth('showSubscriptions'),/*validate(subscriptionValidation.getAllSubscriptions),*/ subscriptionController.getAllSubscriptions)
  //.post(auth('createSubscription'), validate(subscriptionValidation.createSubscription), subscriptionController.newSubscription);
  
  router
  .route('/requestSubscriptionOrder')
  .post(auth('createSubscriptionOrder'), validate(subscriptionValidation.createSubscriptionRequest), subscriptionController.newSubscriptionRequest);

  router
  .route('/verifySubscriptionOrder')
  .post(auth('verifySubscriptionRequest'), validate(subscriptionValidation.verifySubscriptionRequest), subscriptionController.verifySubscriptionRequest);

  router
  .route('/cancelSubscriptionOrder')
  .post(auth('cancelSubscriptionOrder'), validate(subscriptionValidation.cancelSubscriptionOrder), subscriptionController.cancelSubscriptionOrder);

  router
  .route('/pendingSubscriptionOrder')
  .get(auth('viewAllPendingOrders'), subscriptionController.viewAllPendingOrders);

  router
  .route('/activatedSubscription')
  .get(auth('viewAllActivatedSubscription'), subscriptionController.getActivatedSubscriptions);

  router
  .route('/viewCancelledSubscriptionOrder')
  .get(auth('viewAllCancelledOrder'), subscriptionController.getCancelledSubscriptionOrders);

  router
  .route('/activatedSubscriptionOrder')
  .get(auth('viewAllActivatedOrders'), subscriptionController.viewAllActivatedOrders);

  router
  .route('/viewPayment')
  .get(auth('ViewPaymentHistory'), subscriptionController.viewPaymentHistory);


  router
  .route('/getAllSubscriptionOrder')
  .get(auth('getAllSubscriptionOrder'), subscriptionController.getAllSubscriptionOrder);

  router
  .route('/editSubscription')
  .post(auth('editSubscription'), validate(subscriptionValidation.editSubscription), subscriptionController.editSubscription);

  
  module.exports = router;