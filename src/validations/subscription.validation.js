const Joi = require('joi');
const { objectId } = require('./custom.validation');

let subsciptionOrderItem = Joi.object().keys({
    planId: Joi.string().required().custom(objectId),
    classId: Joi.string().required().custom(objectId),
    year: Joi.number().required(),
   // schoolId: Joi.string().required().custom(objectId),
    //id: Joi.string().custom(objectId)
  })

  // const createSubscription = {
  //   body: Joi.array().items(subsciptionItem),
  // };
  

  const createSubscriptionRequest = {
    body: Joi.object()
    .keys({
      orderList: Joi.array().items(subsciptionOrderItem),
    }),
  };

  const verifySubscriptionRequest = {
    body: Joi.object()
    .keys({
      id: Joi.string().required().custom(objectId),
      remarks: Joi.string().required()
    }),
  };

  const cancelSubscriptionOrder = {
    body: Joi.object()
    .keys({
      id: Joi.string().required().custom(objectId),
      remarks: Joi.string().required()
    }),
  };

// const createSubscription = {
//   body: Joi.object().keys({
//     planid: Joi.string().required().custom(objectId),
//     classid: Joi.string().required().custom(objectId),
//     year: Joi.number().required(),
//     schoolid: Joi.string().required().custom(objectId),
//   }),
// };

const getSubscriptions = {
  query: Joi.object().keys({
    purchaseId: Joi.string(),
    schoolId: Joi.string().custom(objectId),
    classId: Joi.string().custom(objectId),
    planId: Joi.string().custom(objectId),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const editSubscription = {
  body: Joi.object()
    .keys({
      id: Joi.string().custom(objectId).required(),
      status: Joi.string().valid('deactivated','activated','expired'),
      year: Joi.number()
    })
};

const deleteSubscription  = {
  query: Joi.object().keys({
    id: Joi.string().custom(objectId).required()
  }),
};

const getAllSubscriptions = {
  query: Joi.object().keys({
    token: Joi.string().required()
  }),
};

module.exports = {
    //createSubscription,
    getSubscriptions,
    editSubscription,
    deleteSubscription,
    createSubscriptionRequest,
    verifySubscriptionRequest,
    cancelSubscriptionOrder,
    getAllSubscriptions
};
