const httpStatus = require('http-status');
const pick = require('../utils/pick');
const catchAsync = require('../utils/catchAsync');
const {tokenService, moduleService, subscriptionService } = require('../services');
const { rolesTypes } = require('../config/roles');

const getSchoolDeviceUsers = catchAsync(async (req, res) => {
  req.query.role = rolesTypes.DEVICE;
  const filter = pick(req.query, ['schoolId', 'role', 'operationId']);
  if (!filter.operationId) {
    delete filter.operationId;
  }
  let options = pick(req.query, ['sortBy', 'limit', 'page']);
  if(!options.sortBy){
    options.sortBy = 'createdAt:desc'
  }
  options = {
    ...options,
   //populate: 'schoolId, user',
   populate: ['schoolId', {path: 'user', model: 'DeviceUser'}],
  };
  const result = await tokenService.queryTokens(filter, options);
  res.send(result);
});

const getGradesApkSize = catchAsync(async (req, res) => {
  // let result = {};
  // if(req.query.grade) {
  //   const gradeInfo = await classesService.getClassRoomById(req.query.grade);
  // }else {
  //   const gradeList = await classesService.getAllClassFolder();
  //   const contents = await manageContentService.getAllContents();
  //   if(contents.Contents != undefined && contents.Contents.length > 0) {
  //     result = gradeList.map((val) => {
  //       let contentItems = contents.Contents.filter((obj) => obj.Key.startsWith(`classes/${val.id}/`));
  //       let defaultSize = 0;
  //       contentItems.forEach((obj)=> {
  //         defaultSize += obj.Size || 0;
  //       })
  //       return {gradeId: val.id, name: val.name, size: defaultSize};
  //   })
  //   }else {
     
  //   }
  // }
  let result =  await moduleService.getGradesTotalApkSize(req);
  res.send(result);
});

const devicesPerSchool = catchAsync(async (req, res) => {
  let result =  await tokenService.totalDevicesPerSchool(req);
  res.send(result);
})

const paymentTimeLineForSchools = catchAsync(async (req, res) => {
  let result = await subscriptionService.paymentHistoryForSchools(req);
  res.send(result);
});

module.exports = {
  getSchoolDeviceUsers,
  getGradesApkSize,
  devicesPerSchool,
  paymentTimeLineForSchools
};
