const httpStatus = require('http-status');
const catchAsync = require('../utils/catchAsync');
const { studentAuthService, tokenService, schoolService } = require('../services');
const config = require('../config/config');
const ApiError = require('../utils/ApiError');

// const register = catchAsync(async (req, res) => {
//   const user = await studentUserService.createUser({...req.body});
//   const tokens = await tokenService.generateAuthTokens(user);
//   res.status(httpStatus.CREATED).send({ user, tokens });
// });

const login = catchAsync(async (req, res) => {
  const { username, password } = req.body;
  const user = await studentAuthService.loginUserWithUsernameAndPassword(username, password, req.user.schoolId);
  const school = await schoolService.getSchoolById(user.schoolId);
  if (!school || school.status === config.schoolStatus.deactivated || school.status === config.schoolStatus.pending) {
    throw new ApiError(httpStatus.UNAUTHORIZED, `You are unauthorized to access. Please contact us`);
  }
  const tokens = await tokenService.generateAuthTokens(user);
  res.send({ user, tokens });
});

const logout = catchAsync(async (req, res) => {
  await studentAuthService.logout(req.body.refreshToken);
  res.status(httpStatus.NO_CONTENT).send();
});

const refreshTokens = catchAsync(async (req, res) => {
  const tokens = await studentAuthService.refreshAuth(req.body.refreshToken);
  res.send({ ...tokens });
});

module.exports = {
  // register,
  login,
  logout,
  refreshTokens,
};
