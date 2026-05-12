//https://stackoverflow.com/questions/37744483/how-to-validate-array-of-objects-using-joi
const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createExam = {
  body: Joi.object().keys({
    qa: Joi.array().required().items({
        question: Joi.string().required(),
        answer: Joi.string().required(),
        option: Joi.array().required()
    }),
    subjectId: Joi.string().required().custom(objectId),
    weight: Joi.number().integer()
  }),
};

const getExams = {
  query: Joi.object().keys({
    qa: Joi.array().items({
        question: Joi.string(),
        answer: Joi.string(),
        option: Joi.array()
    }),
    subjectId: Joi.string(),
    weight: Joi.number().integer(),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getExam = {
  params: Joi.object().keys({
    examId: Joi.string().custom(objectId),
  }),
};

const updateExam = {
  params: Joi.object().keys({
    examId: Joi.required().custom(objectId),
  }),
  body: Joi.object()
    .keys({
        qa: Joi.array().items({
            question: Joi.string().required(),
            answer: Joi.string().required(),
            option: Joi.array().required()
        }),
        subjectId: Joi.string().required().custom(objectId),
        weight: Joi.number().integer()
    })
    .min(1),
};

const deleteExam = {
  params: Joi.object().keys({
    examId: Joi.string().custom(objectId),
  }),
};

module.exports = {
  createExam,
  getExams,
  getExam,
  updateExam,
  deleteExam,
};
