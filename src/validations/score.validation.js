const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createScore = {
  body: Joi.object().keys({
    qa: Joi.array().required().items({
      question: Joi.string().required(),
      answer: Joi.array().required(),
      correct: Joi.string().required(),
      studentAnswer: Joi.array().items(Joi.string()).required(),
      isCorrect: Joi.boolean(),
      attempts : Joi.number().integer()
    }),
    //studentId: Joi.string().custom(objectId),
    score: Joi.string().required(),
    chapterName: Joi.string().required(),
    topicName: Joi.string().required(),
    subjectName: Joi.string().required(),
    className: Joi.string(),
    totalScore: Joi.string().required(),
  }),
};


const getScores = {
  query: Joi.object().keys({
    qa: Joi.array().items({
      question: Joi.string(),
      answer: Joi.array(),
      correct: Joi.string(),
      studentAnswer: Joi.string(),
      isCorrect: Joi.bool(),
      attempts : Joi.number().integer()
    }),
    name: Joi.string(),
    score: Joi.string(),
    chapterName: Joi.string(),
    topicName: Joi.string(),
    subjectName: Joi.string(),
    className: Joi.number().integer(),
    totalScore: Joi.string(),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
    dateFrom: Joi.number(),
    dateTo: Joi.number().when('dateFrom', { is: Joi.exist(), then: Joi.required() })
  }),
};

const getScore = {
  params: Joi.object().keys({
    scoreId: Joi.string().custom(objectId),
  }),
};

// const updateScore = {
//   params: Joi.object().keys({
//     scoreId: Joi.required().custom(objectId),
//   }),
//   body: Joi.object()
//     .keys({
//       subjectId: Joi.string().custom(objectId),
//       studentId: Joi.string().custom(objectId),
//       score: Joi.number().integer()
//     })
//     .min(1),
// };

const deleteScore = {
  params: Joi.object().keys({
    scoreId: Joi.string().custom(objectId),
  }),
};

const createManyScores = {
  body: Joi.object().keys({
    scores: Joi.array().required().items({
    qa: Joi.array().required().items({
      question: Joi.string().required(),
      answer: Joi.array().required(),
      correct: Joi.string().required(),
      studentAnswer: Joi.array().items(Joi.string()).required(),
      isCorrect: Joi.boolean(),
      attempts : Joi.number().integer()
    }),
    //studentId: Joi.string().custom(objectId),
    score: Joi.string().required(),
    chapterName: Joi.string().required(),
    topicName: Joi.string().required(),
    subjectName: Joi.string().required(),
    className: Joi.string(),
    totalScore: Joi.string().required(),
  })
  })
};

module.exports = {
  createScore,
  getScores,
  getScore,
  //updateScore,
  deleteScore,
  createManyScores
};
