const httpStatus = require('http-status');
const pick = require('../utils/pick');
const catchAsync = require('../utils/catchAsync');
const {classesService } = require('../services');

const newClasses = catchAsync(async (req, res) => {
  const classes = await classesService.createClassRoom(req.body);
  res.status(httpStatus.CREATED).send({ classes });
});

const getClasses = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['name', 'classId']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await classesService.queryClassRooms(filter, options);
  res.send(result);
});


module.exports = {
  newClasses,
  getClasses
};
