const httpStatus = require('http-status');
const pick = require('../utils/pick');
const config = require('../config/config');
const catchAsync = require('../utils/catchAsync');
const { Token } = require('../models');
const { schoolService, userService, emailService, tokenService, deviceUserService } = require('../services');
const ApiError = require('../utils/ApiError');
const generatePassword = require('../utils/randomPassword');
const { tokenTypes } = require('../config/tokens');
const { rolesTypes } = require('../config/roles');

const sendSchoolVerificationEmail = catchAsync(async (id, email) => {
  const verifyEmailToken = await tokenService.generateVerifyEmailToken({ id }, true);
  await emailService.sendVerificationEmail(email, verifyEmailToken, config.schoolVerifyUrl, true);
});

const newSchool = catchAsync(async (req, res) => {
  const school = await schoolService.createSchool(req.body);
  await sendSchoolVerificationEmail(school.id, school.email);
  res.status(httpStatus.CREATED).send({ school });
});

const getSchools = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['name']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  if (filter.name) {
    filter.name = new RegExp(req.query.name, 'i');
  }
  const result = await schoolService.querySchools(filter, options);
  res.send(result);
});

const resendSchoolVerificationEmail = catchAsync(async (req, res) => {
  const { id } = req.body;
  const { email } = req.body;
  const verifyEmailToken = await tokenService.generateVerifyEmailToken({ id }, true);
  console.log(req.body);
  await emailService.sendVerificationEmail(email, verifyEmailToken, config.schoolVerifyUrl, true);
  res.status(httpStatus.CREATED).send({ result: 'success' });
});

const padTo2Digits = (num) => {
  return num.toString().padStart(2, '0');
};

const formatDate = (date) => {
  const result =
    date
      .getFullYear()
      .toString()
      .match(/.{1,2}/g) ?? [];
  const reverseYear = result.reverse().join('');
  return [
    reverseYear,
    `${padTo2Digits(date.getDate())}${padTo2Digits(date.getMonth() + 1)}`,
    `${padTo2Digits(date.getHours())}${padTo2Digits(date.getMinutes())}`,
    `${padTo2Digits(date.getSeconds())}${Math.floor(10 + Math.random() * 90)}`,
  ].join('-');
};

const verifyEmail = catchAsync(async (req, res) => {
  try {
    const verifyEmailTokenDoc = await tokenService.verifyToken(req.query.token, tokenTypes.VERIFY_EMAIL);
    const school = await schoolService.getSchoolById(verifyEmailTokenDoc.user);
    if (!school) {
      throw new Error();
    }
    if (school.status === config.schoolStatus.activated) {
      throw new ApiError(httpStatus.NOT_FOUND, 'School already verified');
    }
    await Token.deleteMany({ user: school.id, type: tokenTypes.VERIFY_EMAIL });
    const updatedSchool = await schoolService.updateSchoolById(school.id, { status: config.schoolStatus.activated });
    const randPassword = generatePassword();
    await userService.createUser({
      name: school.contactName,
      email: school.email,
      password: randPassword,
      role: rolesTypes.ADMIN,
      schoolId: school.id,
      isEmailVerified: true,
    });
    // const deviceUserName = uuid.v1();
    // const devicePassword = generatePassword();
    const deviceUserName = formatDate(new Date());
    await deviceUserService.createDeviceUser({
      username: deviceUserName,
      // password: devicePassword,
      role: rolesTypes.DEVICE,
      schoolId: school.id,
    });
    await schoolService.updateSchoolById(school.id, { deviceUser: deviceUserName });
    const companyName = config.websiteName;
    const subject = `${companyName} Account Created`;
    const from = `${companyName} <${config.email.from}>`;
    const userCreatedText = `Dear ${updatedSchool.contactName},
Your user account for ${companyName} has been created. Below are your credentials:
     Admin credentials
     email: ${updatedSchool.email}
     password: ${randPassword}`;
    await emailService.sendEmail(updatedSchool.email, subject, userCreatedText, from);
    res.status(httpStatus.NO_CONTENT).send();
  } catch (error) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Email verification failed');
  }
});

const schoolStatus = catchAsync(async (req, res) => {
  const schoolInfos = await schoolService.getSchoolStatus();
  const runningDeviceCount = await tokenService.totalDeviceRequests();
  schoolInfos.totalDeviceCount = runningDeviceCount;
  res.status(httpStatus.CREATED).send({ schoolInfos });
});

const getAllSchools = catchAsync(async (req, res) => {
  const result = await schoolService.getPublicSchools();
  res.send(result);
});

const updateSchool = catchAsync(async (req, res) => {
  const updateBody = {};
  if (req.body.name) {
    updateBody.name = req.body.name;
  }
  if (req.body.contactName) {
    updateBody.contactName = req.body.contactName;
  }
  if (req.body.mobileNumber) {
    updateBody.mobileNumber = req.body.mobileNumber;
  }
  if ('alternateMobileNumber' in req.body) {
    updateBody.alternateMobileNumber = req.body.alternateMobileNumber;
  }
  if ('saveScore' in req.body) {
    updateBody.saveScore = req.body.saveScore;
  }
  if ('status' in req.body) {
    updateBody.status = req.body.status;
  }

  if ('deviceUserLimit' in req.body) {
    updateBody.deviceUserLimit = req.body.deviceUserLimit;
  }

  if ('tokenExpiryDays' in req.body) {
    updateBody.tokenExpiryDays = req.body.tokenExpiryDays;
  }

  const school = await schoolService.updateSchoolById(req.body.id, updateBody); // getSchoolById(req.body.id);
  return res.send({ school });
});

module.exports = {
  newSchool,
  getSchools,
  verifyEmail,
  schoolStatus,
  getAllSchools,
  updateSchool,
  resendSchoolVerificationEmail,
};
