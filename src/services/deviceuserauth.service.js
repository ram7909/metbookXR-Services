const httpStatus = require('http-status');
const tokenService = require('./token.service');
const deviceUserService = require('./deviceuser.service');
const Token = require('../models/token.model');
const ApiError = require('../utils/ApiError');
const { tokenTypes } = require('../config/tokens');

/**
 * Login with username 
 * @param {string} username
 * @returns {Promise<deviceUser>}
 */
const loginUserWithUsername = async (username) => {
  const deviceUser = await deviceUserService.getDeviceUserByUsername(username);
  if (!deviceUser) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Incorrect username');
  }
  return deviceUser;
};

/**
 * Logout
 * @param {string} refreshToken
 * @returns {Promise}
 */
const logout = async (refreshToken) => {
  const refreshTokenDoc = await Token.findOne({ token: refreshToken, type: tokenTypes.REFRESH, blacklisted: false });
  if (!refreshTokenDoc) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Not found');
  }
  await refreshTokenDoc.remove();
};

/**
 * Refresh auth tokens
 * @param {string} refreshToken
 * @returns {Promise<Object>}
 */
const refreshAuth = async (refreshToken) => {
  try {
    const refreshTokenDoc = await tokenService.verifyToken(refreshToken, tokenTypes.REFRESH);
    const deviceUser = await deviceUserService.getDeviceUserById(refreshTokenDoc.user);
    if (!deviceUser) {
      throw new Error();
    }
    await refreshTokenDoc.remove();
    return tokenService.generateAuthTokens(deviceUser);
  } catch (error) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Please authenticate');
  }
};



module.exports = {
  loginUserWithUsername,
  logout,
  refreshAuth
};
