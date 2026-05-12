const httpStatus = require('http-status');
const { S3, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const config = require('../config/config');
const catchAsync = require('../utils/catchAsync');
const {
  deviceUserAuthService,
  tokenService,
  subscriptionService,
  moduleService,
  softwareService,
  schoolService,
  ActiveDeviceInfoService,
} = require('../services');
const ApiError = require('../utils/ApiError');

const s3 = new S3({
  region: config.aws.S3.bucketRegion,
  credentials: { accessKeyId: config.aws.secretAccessKeyId, secretAccessKey: config.aws.secretKey },
});
const S3_BUCKET_NAME = config.aws.S3.bucketName;
const START_PREFIX = config.uploadModulePrefix;
const { SOFTWARE_TYPE } = require('../config/const');

const TABLET_PREFIX = config.tabletPrefix;
const VR_PREFIX = config.vrPrefix;
// const jwt = require('jsonwebtoken');

const login = catchAsync(async (req, res) => {
  const { username, operationId } = req.body;
  const user = await deviceUserAuthService.loginUserWithUsername(username);
  const school = await schoolService.getSchoolById(user.schoolId);
  if (!school || school.status === config.schoolStatus.deactivated || school.status === config.schoolStatus.pending) {
    throw new ApiError(httpStatus.UNAUTHORIZED, `You are unauthorized to access. Please contact us`);
  }
  if (operationId) {
    await tokenService.logoutAllTokens(user.schoolId, operationId);
    // const deviceToken = await tokenService.getTokenByOperationId(user.schoolId, operationId);
    // if (deviceToken) {
    //   await deviceUserAuthService.logout(deviceToken.token);
    // }
    const activeDeviceCount = await tokenService.getSchoolActiveDeviceCount(user.schoolId);
    if (school.deviceUserLimit !== undefined && activeDeviceCount > school.deviceUserLimit) {
      throw new ApiError(httpStatus.UNAUTHORIZED, `Device limit exceed. Please contact us`);
    }
    await ActiveDeviceInfoService.updateDeviceOperationTime(user.schoolId, operationId, 0);
    user.operationId = operationId;
    const expireInMinutes = school.tokenExpiryDays ? school.tokenExpiryDays * 24 * 60 : config.jwt.accessExpirationMinutes;
    const tokens = await tokenService.generateAuthTokens(user, expireInMinutes);
    res.send({ user, tokens });
    //  res.send({ deviceUser});
  } else {
    const expireInMinutes = school.tokenExpiryDays ? school.tokenExpiryDays * 24 * 60 : config.jwt.accessExpirationMinutes;
    const tokens = await tokenService.generateAuthTokens(user, expireInMinutes);
    res.send({ user, tokens });
  }
});

const logout = catchAsync(async (req, res) => {
  await deviceUserAuthService.logout(req.body.refreshToken);
  res.status(httpStatus.NO_CONTENT).send();
});

const refreshTokens = catchAsync(async (req, res) => {
  const tokens = await deviceUserAuthService.refreshAuth(req.body.refreshToken);
  res.send({ ...tokens });
});

const getModuleVersions = catchAsync(async (req, res) => {
  const { schoolId } = req.user;
  const obj = {
    schoolId,
  };
  let moduleInfos = [];
  const subscriptions = await subscriptionService.getDeviceSubscriptions(obj);
  const promises = subscriptions.map(async (subscriptionItem) => {
    const { classId } = subscriptionItem;
    const obj2 = {
      classId,
    };
    const modules = await moduleService.getAllModuleFolder(obj2);
    return modules;
  });

  const results = await Promise.all(promises);
  moduleInfos = results.flat();

  res.send({ moduleInfos });
});

const createPresignedUrl = catchAsync(async (req, res) => {
  const moduleDetails = await moduleService.getModuleById(req.body.id);
  if (!moduleDetails) {
    throw new ApiError(httpStatus.NOT_FOUND, `${req.body.id} doesnot exists`);
  }
  const apkId = moduleDetails.apkName.endsWith('apk') ? moduleDetails.apkName : `${moduleDetails.apkName}.apk`;
  const fullPath = `${START_PREFIX}${moduleDetails.classId}/${moduleDetails.subjectId}/${moduleDetails.chapterId}/${apkId}`;
  const command = new GetObjectCommand({ Bucket: S3_BUCKET_NAME, Key: fullPath }); // 'classes/6464aa92bc080f12f1bfad62/6464aae6bc080f12f1bfad69/6464ab01bc080f12f1bfad71/PoonamsDayOut.apk'
  try {
    const url = await getSignedUrl(s3, command, { expiresIn: 3600 });
    res.status(httpStatus.CREATED).send({ url });
  } catch (err) {
    throw new ApiError(httpStatus.NOT_FOUND, err.message);
  }
});

const getTabletVersions = catchAsync(async (req, res) => {
  const obj = { type: SOFTWARE_TYPE.TABLET };
  const software = await softwareService.findSoftwareByProperties(obj);
  res.status(httpStatus.CREATED).send({ software });
});

const getVRVersions = catchAsync(async (req, res) => {
  const obj = { type: SOFTWARE_TYPE.VR };
  const software = await softwareService.findSoftwareByProperties(obj);
  res.status(httpStatus.CREATED).send({ software });
});

const createTabletPresignedUrl = catchAsync(async (req, res) => {
  const softwareType = SOFTWARE_TYPE.TABLET;
  const prefix = TABLET_PREFIX;
  const obj = { type: softwareType };
  const software = await softwareService.findSoftwareByProperties(obj);
  if (!software) {
    throw new ApiError(httpStatus.NOT_FOUND, `${softwareType} software info cannot be found`);
  }
  const fullPath = `${prefix}${software.latestVersion}/${software.name}.apk`;
  const command = new GetObjectCommand({ Bucket: S3_BUCKET_NAME, Key: fullPath });
  try {
    const url = await getSignedUrl(s3, command, { expiresIn: 3600 });
    res.status(httpStatus.CREATED).send({ url });
  } catch (err) {
    throw new ApiError(httpStatus.NOT_FOUND, err.message);
  }
});

const createVRPresignedUrl = catchAsync(async (req, res) => {
  const softwareType = SOFTWARE_TYPE.VR;
  const prefix = VR_PREFIX;
  const obj = { type: softwareType };
  const software = await softwareService.findSoftwareByProperties(obj);
  if (!software) {
    throw new ApiError(httpStatus.NOT_FOUND, `${softwareType} software info cannot be found`);
  }
  const fullPath = `${prefix}${software.latestVersion}/${software.name}.apk`;
  const command = new GetObjectCommand({ Bucket: S3_BUCKET_NAME, Key: fullPath });
  try {
    const url = await getSignedUrl(s3, command, { expiresIn: 3600 });
    res.status(httpStatus.CREATED).send({ url });
  } catch (err) {
    throw new ApiError(httpStatus.NOT_FOUND, err.message);
  }
});

const updateOperationTime = catchAsync(async (req, res) => {
  const activeDeviceInfo = await ActiveDeviceInfoService.updateDeviceOperationTime(
    req.user.schoolId,
    req.body.operationId,
    req.body.operationTime
  );
  res.status(httpStatus.CREATED).send({ result: activeDeviceInfo });
});

module.exports = {
  login,
  logout,
  refreshTokens,
  getModuleVersions,
  createPresignedUrl,
  getTabletVersions,
  getVRVersions,
  createTabletPresignedUrl,
  createVRPresignedUrl,
  updateOperationTime,
};
