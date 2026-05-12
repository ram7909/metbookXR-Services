const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createClasses = {
  body: Joi.object().keys({
    name: Joi.string().required(),
    section: Joi.string().required(),
    schoolId: Joi.string().required().custom(objectId)
  }),
};

const getClasses  = {
  query: Joi.object().keys({
    name: Joi.string(),
    section: Joi.string(),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getClass = {
  params: Joi.object().keys({
    classId: Joi.string().custom(objectId),
  }),
};

const updateClass = {
  params: Joi.object().keys({
    classId: Joi.required().custom(objectId),
  }),
  body: Joi.object()
    .keys({
      name: Joi.string(),
      section: Joi.string(),
    })
    .min(1),
};

const deleteClass = {
  params: Joi.object().keys({
    classId: Joi.string().custom(objectId),
  }),
};

module.exports = {
  createClasses,
  getClasses,
  getClass,
  updateClass,
  deleteClass,
};
