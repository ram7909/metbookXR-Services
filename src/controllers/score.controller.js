const httpStatus = require('http-status');
const pick = require('../utils/pick');
const catchAsync = require('../utils/catchAsync');
const {scoreService, schoolService } = require('../services');

const newScore = catchAsync(async (req, res) => {
  await schoolService.validateScoreSave(req.user.schoolId);
  const score = await scoreService.createScore({...req.body, studentId: req.user._id, schoolId: req.user.schoolId, className: req.user.class});
  res.status(httpStatus.CREATED).send({ score });
});

const getScores = catchAsync(async (req, res) => {
  req.query.schoolId = req.user.schoolId;
  const filter = pick(req.query, ['name','chapterName','topicName','subjectName','className','schoolId','dateFrom','dateTo']);
  let options = pick(req.query, ['sortBy', 'limit', 'page']);
  // options = {
  //   ...options,
  //   populate: 'studentId',
  // };
  const result = await scoreService.queryScores(filter, options);
  res.send(result);
});

const insertManyScores = catchAsync(async (req, res) => {
  await schoolService.validateScoreSave(req.user.schoolId);
  const scores = await scoreService.insertScores(req.body.scores, req.user._id, req.user.schoolId, req.user.class);
  res.status(httpStatus.CREATED).send({ result: "success" });
});


module.exports = {
  newScore,
  getScores,
  insertManyScores
};
