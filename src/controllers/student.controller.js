const httpStatus = require('http-status');
const pick = require('../utils/pick');
const catchAsync = require('../utils/catchAsync');
const { studentService, scoreService } = require('../services');

const newStudent = catchAsync(async (req, res) => {
  const student = await studentService.createStudent({ ...req.body, schoolId: req.user.schoolId });
  res.status(httpStatus.CREATED).send({ student });
});

const getStudents = catchAsync(async (req, res) => {
  req.query.schoolId = req.user.schoolId;
  const filter = pick(req.query, ['name', 'username', 'roll', 'class', 'section', 'schoolId']);
  if (filter.name) {
    const studentName = filter.name;
    filter.name = { $regex: new RegExp(`${studentName}`), $options: 'i' };
  }
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await studentService.queryStudents(filter, options);
  res.send(result);
});

const getStats = catchAsync(async (req, res) => {
  const adminStats = {
    classes: 0,
    students: 0,
    assessments: 0,
    // deviceUser: ''
  };
  adminStats.classes = await studentService.totalClasses(req.user.schoolId);
  adminStats.students = await studentService.totalStudents(req.user.schoolId);
  adminStats.assessments = await scoreService.totalScoreRequests(req.user.schoolId);
  // const school = await schoolService.getSchoolById(req.user.schoolId);
  // if(school){
  // adminStats.deviceUser = school.deviceUser;
  // }
  res.send(adminStats);
});
module.exports = {
  newStudent,
  getStudents,
  getStats,
};
