const httpStatus = require('http-status');
const pick = require('../utils/pick');
const catchAsync = require('../utils/catchAsync');
const {subjectService } = require('../services');

const newSubject = catchAsync(async (req, res) => {
  const subject = await subjectService.createSubject(req.body);
  res.status(httpStatus.CREATED).send({ subject });
});

const getSubjects = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['name', 'classId']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await subjectService.querySubjects(filter, options);
  res.send(result);
});


module.exports = {
  newSubject,
  getSubjects
};
