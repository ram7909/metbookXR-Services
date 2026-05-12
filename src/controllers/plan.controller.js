const httpStatus = require('http-status');
const pick = require('../utils/pick');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const {planService } = require('../services');

const newPlan = catchAsync(async (req, res) => {
  const obj = {
    classId: req.body.classId
  }
  let planObj = await planService.findPlanByProperties(obj);
  if(planObj){
    throw new ApiError(httpStatus.NOT_FOUND, `Plan already exists for class`);
  }else{
    const plan = await planService.createPlan(req.body);
    res.status(httpStatus.CREATED).send({ plan });
  }
  
});

const getPlans = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['planName', 'planType']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await planService.queryPlans(filter, options);
  res.send(result);
});

const getAllPlans = catchAsync(async (req, res) => {
  const result = await planService.getAllPlans();
  res.send(result);
});

const editPlan = catchAsync(async (req, res) => {
  const planId = req.body.id;
  const obj = {};
  if(req.body.planname){
    obj['planname'] = req.body.planname;
  }
  if(req.body.monthlyprice){
    obj['monthlyprice'] = req.body.monthlyprice;
  }
  if(req.body.status){
    obj['status'] = req.body.status;
  }
  if(req.body.description){
    obj['description'] = req.body.description;
  }
  if(req.body.classId){
    obj['classId'] = req.body.classId;
  }
  
  const updatePlan = await planService.updatePlanById(planId,obj);
  res.status(httpStatus.CREATED).send({ updatePlan });
});

const deletePlan = catchAsync(async (req, res) => {
  const planId = req.query.id;
  const plan = await planService.deletePlanById(planId);
  res.status(httpStatus.CREATED).send({ result: 'success' });
});


module.exports = {
    newPlan,
    getPlans,
    getAllPlans,
    editPlan,
    deletePlan
};
