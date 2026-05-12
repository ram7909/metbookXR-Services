const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createPlan = {
  body: Joi.object().keys({
    planname: Joi.string().required(),
    classId: Joi.string().required().custom(objectId),
    //planType: Joi.string().required(),
   // planDuration: Joi.string().required().valid('Default','Fixed'),
    monthlyprice: Joi.string().required(),
    description: Joi.string().required(),
    status: Joi.string().required().valid('activated','deactivated'),
   // planStartDate: Joi.date().when('planDuration', { is: 'Fixed', then: Joi.date().required() }),
   // planEndDate: Joi.date().when('planDuration', { is: 'Fixed', then: Joi.date().required() })
  }),
};
//Joi.string().required().custom(objectId)
const getPlans  = {
  query: Joi.object().keys({
    planname: Joi.string(),
    classId: Joi.string().custom(objectId),
    //planType: Joi.string(),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const editPlan = {
  body: Joi.object()
    .keys({
      id: Joi.string().custom(objectId).required(),
      planname: Joi.string(),
      classId: Joi.string().custom(objectId),
      monthlyprice: Joi.string(),
      description: Joi.string(),
      status: Joi.string().valid('activated','deactivated'),
    })
};

const deletePlan  = {
  query: Joi.object().keys({
    id: Joi.string().custom(objectId).required()
  }),
};

module.exports = {
    createPlan,
    getPlans,
    editPlan,
    deletePlan
};
