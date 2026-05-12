const httpStatus = require('http-status');
const pick = require('../utils/pick');
const catchAsync = require('../utils/catchAsync');
const {examService } = require('../services');

const newExam = catchAsync(async (req, res) => {
  const exam = await examService.createExam(req.body);
  res.status(httpStatus.CREATED).send({ exam });
});

const getExams = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['subjectId']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await examService.queryExams(filter, options);
  res.send(result);
});


module.exports = {
  newExam,
  getExams
};
