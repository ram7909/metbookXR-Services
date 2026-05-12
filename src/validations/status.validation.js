const Joi = require('joi');
const { objectId } = require('./custom.validation');



const getSchoolDeviceUsers = {
    query: Joi.object().keys({
      schoolId: Joi.string().custom(objectId),
      operationId: Joi.string(),
      sortBy: Joi.string(),
      limit: Joi.number().integer(),
      page: Joi.number().integer(),
    }),
  };

  const paymentTimeLineForSchools= {
    query: Joi.object().keys({
      year: Joi.string().required()
    }),
  };
  module.exports = {
    getSchoolDeviceUsers,
    paymentTimeLineForSchools
  };
  
