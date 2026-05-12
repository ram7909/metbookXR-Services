const httpStatus = require('http-status');
const catchAsync = require('../utils/catchAsync');
const { authService, userService, tokenService, emailService, schoolService } = require('../services');
const { rolesTypes } = require('../config/roles');
const config = require('../config/config');
const ApiError = require('../utils/ApiError');

const register = catchAsync(async (req, res) => {
  const user = await userService.createUser(req.body);
  const tokens = await tokenService.generateAuthTokens(user);
  res.status(httpStatus.CREATED).send({ user, tokens });
});

const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const user = await authService.loginUserWithEmailAndPassword(email, password, rolesTypes.ADMIN);
  const school = await schoolService.getSchoolById(user.schoolId);
  if (!school || school.status === config.schoolStatus.deactivated || school.status === config.schoolStatus.pending) {
    throw new ApiError(httpStatus.UNAUTHORIZED, `You are unauthorized to access. Please contact us`);
  }
  const tokens = await tokenService.generateAuthTokens(user);
  res.send({ user, tokens });
});

const adminlogin = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const user = await authService.loginUserWithEmailAndPassword(email, password, rolesTypes.SUPERADMIN);
  const tokens = await tokenService.generateAuthTokens(user);
  res.send({ user, tokens });
});

const logout = catchAsync(async (req, res) => {
  await authService.logout(req.body.refreshToken);
  res.status(httpStatus.NO_CONTENT).send();
});

const refreshTokens = catchAsync(async (req, res) => {
  const tokens = await authService.refreshAuth(req.body.refreshToken);
  res.send({ ...tokens });
});

const forgotPassword = catchAsync(async (req, res) => {
  const school = await schoolService.getSchoolByEmail(req.body.email);
  if (!school || school.status === config.schoolStatus.deactivated || school.status === config.schoolStatus.pending) {
    throw new ApiError(httpStatus.UNAUTHORIZED, `You are unauthorized to access. Please contact us`);
  }
  const resetPasswordToken = await tokenService.generateResetPasswordToken(req.body.email);
  await emailService.sendResetPasswordEmail(req.body.email, resetPasswordToken);
  res.status(httpStatus.NO_CONTENT).send();
});

const resetPassword = catchAsync(async (req, res) => {
  await authService.resetPassword(req.body.token, req.body.password);
  res.status(httpStatus.NO_CONTENT).send();
});

const sendVerificationEmail = catchAsync(async (req, res) => {
  const verifyEmailToken = await tokenService.generateVerifyEmailToken(req.user);
  await emailService.sendVerificationEmail(req.user.email, verifyEmailToken);
  res.status(httpStatus.NO_CONTENT).send();
});

const verifyEmail = catchAsync(async (req, res) => {
  await authService.verifyEmail(req.query.token);
  res.status(httpStatus.NO_CONTENT).send();
});

// const extractToken = (req) => {
//   if (req.header.authorization && req.header.authorization.split(' ')[0] === 'Bearer') {
//     return req.header.authorization.split(' ')[1];
//   } else if (req.query && req.query.token) {
//     return req.query.token;
//   } else if (req.body && req.body.token) {
//     return req.body.token;
//   }
//   return null;
// };

const changePassword = catchAsync(async (req, res) => {
  // TODO: change password, delete all other tokens except this one
  await authService.changePassword(req.body.token, req.body.oldpassword, req.body.newpassword);
  res.status(httpStatus.CREATED).send({ result: 'success' });
});

module.exports = {
  register,
  login,
  logout,
  refreshTokens,
  forgotPassword,
  resetPassword,
  sendVerificationEmail,
  verifyEmail,
  changePassword,
  adminlogin,
};
