const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createStudent = {
  body: Joi.object().keys({
    name: Joi.string().required(),
    class: Joi.number().integer().required(),
    section: Joi.string().required(),
    roll: Joi.string().required(),
    username: Joi.string().required(),
    password: Joi.string().required(),
    //classId: Joi.string().required().custom(objectId),
  }),
};

const getStudents = {
  query: Joi.object().keys({
    name: Joi.string(),
    class: Joi.number().integer(),
    section: Joi.string(),
    roll: Joi.string(),
    username: Joi.string(),
    password: Joi.string(),
    //classId: Joi.string(),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getStudent = {
  params: Joi.object().keys({
    studentId: Joi.string().custom(objectId),
  }),
};

const updateStudent = {
  params: Joi.object().keys({
    studentId: Joi.required().custom(objectId),
  }),
  body: Joi.object()
    .keys({
      name: Joi.string(),
      class: Joi.number().integer().required(),
      section: Joi.string().required(),
      roll: Joi.string().required(),
      username: Joi.string().required(),
      password: Joi.string().required(),
      //classId: Joi.string().custom(objectId),
    })
    .min(1),
};

const deleteStudent = {
  params: Joi.object().keys({
    studentId: Joi.string().custom(objectId),
  }),
};

module.exports = {
  createStudent,
  getStudents,
  getStudent,
  updateStudent,
  deleteStudent,
};
