const Joi = require('joi');
const { objectId } = require('./custom.validation');
const config = require('../config/config');

const createSchool = {
  body: Joi.object().keys({
    name: Joi.string().required(),
    contactName: Joi.string().required(),
    mobileNumber: Joi.string().required(),
    alternateMobileNumber: Joi.string().allow(''),
    email: Joi.string().required().email(),
    saveScore: Joi.boolean().required(),
    deviceUserLimit: Joi.number().positive().greater(0).integer(),
    tokenExpiryDays: Joi.number().positive().greater(0).integer(),
  }),
};

const getSchools = {
  query: Joi.object().keys({
    name: Joi.string(),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getSchool = {
  params: Joi.object().keys({
    schoolId: Joi.string().custom(objectId),
  }),
};

const updateSchool = {
  body: Joi.object()
    .keys({
      id: Joi.required().custom(objectId),
      name: Joi.string().required(),
      contactName: Joi.string().required(),
      mobileNumber: Joi.string().required(),
      alternateMobileNumber: Joi.string().allow(''),
      saveScore: Joi.boolean().required(),
      deviceUserLimit: Joi.number().positive().greater(0).integer(),
      tokenExpiryDays: Joi.number().positive().greater(0).integer(),
      status: Joi.string().valid(config.schoolStatus.activated, config.schoolStatus.deactivated),
    })
    .min(1),
};

const deleteSchool = {
  params: Joi.object().keys({
    schoolId: Joi.string().custom(objectId),
  }),
};

const verifyEmail = {
  query: Joi.object().keys({
    token: Joi.string().required(),
  }),
};

const sendVerifyEmail = {
  body: Joi.object().keys({
    id: Joi.required().custom(objectId),
    email: Joi.string().required().email(),
  }),
};
module.exports = {
  createSchool,
  getSchools,
  getSchool,
  updateSchool,
  deleteSchool,
  verifyEmail,
  sendVerifyEmail,
};
