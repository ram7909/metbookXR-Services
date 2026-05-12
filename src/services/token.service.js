const jwt = require('jsonwebtoken');
const moment = require('moment');
const httpStatus = require('http-status');
const config = require('../config/config');
const userService = require('./user.service');
const { Token } = require('../models');
const ApiError = require('../utils/ApiError');
const { tokenTypes } = require('../config/tokens');
const { rolesTypes } = require('../config/roles');

/**
 * Generate token
 * @param {ObjectId} userId
 * @param {Moment} expires
 * @param {string} type
 * @param {string} [secret]
 * @returns {string}
 */
const generateToken = (userId, role, expires, type, operationId = undefined, secret = config.jwt.secret) => {
  const payload = {
    sub: userId,
    role,
    operationId,
    iat: moment().unix(),
    exp: expires.unix(),
    type,
  };
  return jwt.sign(payload, secret);
};

/**
 * Save a token
 * @param {string} token
 * @param {Object} user
 * @param {Moment} expires
 * @param {string} type
 * @param {boolean} [blacklisted]
 * @returns {Promise<Token>}
 */
const saveToken = async (token, user, expires, type, blacklisted = false) => {
  const tokenObj = {
    token,
    user: user.id,
    expires: expires.toDate(),
    type,
    blacklisted,
  };
  if (user.role && user.role !== rolesTypes.SUPERADMIN) {
    tokenObj.role = user.role;
    tokenObj.schoolId = user.schoolId;

    if (user.role === rolesTypes.DEVICE) {
      tokenObj.operationId = user.operationId;
    }
  }
  const tokenDoc = await Token.create(tokenObj);
  return tokenDoc;
};

/**
 * Verify token and return token doc (or throw an error if it is not valid)
 * @param {string} token
 * @param {string} type
 * @returns {Promise<Token>}
 */
const verifyToken = async (token, type) => {
  const payload = jwt.verify(token, config.jwt.secret);
  const tokenDoc = await Token.findOne({ token, type, user: payload.sub, blacklisted: false });
  if (!tokenDoc) {
    throw new Error('Token not found');
  }
  return tokenDoc;
};

/**
 * Generate auth tokens
 * @param {User} user
 * @returns {Promise<Object>}
 */
const generateAuthTokens = async (user, expireInMinutes = config.jwt.accessExpirationMinutes) => {
  const accessTokenExpires = moment().add(expireInMinutes, 'minutes').endOf('day');
  // const refreshTokenExpires = moment().add(config.jwt.refreshExpirationDays, 'days');
  const refreshToken = generateToken(user.id, user.role, accessTokenExpires, tokenTypes.REFRESH, user.operationId);
  const accessToken = generateToken(refreshToken, user.role, accessTokenExpires, tokenTypes.ACCESS, user.operationId);
  await saveToken(refreshToken, user, accessTokenExpires, tokenTypes.REFRESH);

  return {
    access: {
      token: accessToken,
      expires: accessTokenExpires.toDate(),
    },
    refresh: {
      token: refreshToken,
      expires: accessTokenExpires.toDate(),
    },
  };
};

/**
 * Generate reset password token
 * @param {string} email
 * @returns {Promise<string>}
 */
const generateResetPasswordToken = async (email) => {
  const user = await userService.getUserByEmail(email);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'No users found with this email');
  }
  const expires = moment().add(config.jwt.resetPasswordExpirationMinutes, 'minutes');
  const resetPasswordToken = generateToken(user.id, user.role, expires, tokenTypes.RESET_PASSWORD);
  await saveToken(resetPasswordToken, user, expires, tokenTypes.RESET_PASSWORD);
  return resetPasswordToken;
};

/**
 * Generate verify email token
 * @param {User} user
 * @returns {Promise<string>}
 */
const generateVerifyEmailToken = async (user, fromSchool = false) => {
  const emailExpireTime = fromSchool ? config.jwt.verifySchoolEmailExpiry : config.jwt.verifyEmailExpirationMinutes;
  const timeType = fromSchool ? 'days' : 'minutes';
  const expires = moment().add(emailExpireTime, timeType);
  const verifyEmailToken = generateToken(user.id, user.role, expires, tokenTypes.VERIFY_EMAIL);
  await saveToken(verifyEmailToken, user, expires, tokenTypes.VERIFY_EMAIL);
  return verifyEmailToken;
};

/**
 * Query for tokens
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @param {string} [options.sortBy] - Sort option in the format: sortField:(desc|asc)
 * @param {number} [options.limit] - Maximum number of results per page (default = 10)
 * @param {number} [options.page] - Current page (default = 1)
 * @returns {Promise<QueryResult>}
 */
const queryTokens = async (filter, options) => {
  const tokens = await Token.paginate(filter, options);
  return tokens;
};

const totalDeviceRequests = () => Token.countDocuments({ role: rolesTypes.DEVICE });

const totalDevicesPerSchool = async () => {
  const items = await Token.aggregate([
    {
      $match: { role: { $eq: rolesTypes.DEVICE } },
    },
    {
      $lookup: {
        from: 'schools',
        localField: 'schoolId',
        foreignField: '_id',
        as: 'schoolInfo',
      },
    },
    {
      $set: {
        schoolName: {
          $arrayElemAt: ['$schoolInfo.name', 0],
        },
      },
    },
    {
      $group: {
        _id: '$schoolId',
        name: { $first: '$schoolName' },
        count: { $count: {} },
      },
    },
  ]);
  return items;
};

/**
 * Get Token by operationId
 * @param {string} operationId
 * @returns {Promise<Token>}
 */
const getTokenByOperationId = async (schoolId, operationId) => {
  return Token.findOne({ schoolId, operationId });
};

/**
 * Get Token by operationId
 * @param {string} operationId
 * @returns {Promise<Token>}
 */
const getSchoolActiveDeviceCount = async (schoolId) => {
  return Token.countDocuments({ schoolId, type: tokenTypes.REFRESH });
};

const logoutAllTokens = async (schoolId, operationId) => {
  const result = await Token.deleteMany({ schoolId, operationId });
  if (result.deletedCount > 0) {
    console.log(`Successfully logged out and removed ${result.deletedCount} device tokens.`);
  } else {
    console.log('No device tokens found.');
  }
};

module.exports = {
  generateToken,
  saveToken,
  verifyToken,
  generateAuthTokens,
  generateResetPasswordToken,
  generateVerifyEmailToken,
  queryTokens,
  totalDeviceRequests,
  totalDevicesPerSchool,
  getTokenByOperationId,
  getSchoolActiveDeviceCount,
  logoutAllTokens,
};
