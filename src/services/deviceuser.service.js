const httpStatus = require('http-status');
const { DeviceUser } = require('../models');
const ApiError = require('../utils/ApiError');

/**
 * Create a deviceUser
 * @param {Object} deviceUserBody
 * @returns {Promise<DeviceUser>}
 */
const createDeviceUser = async (deviceUserBody) => {
  if (await DeviceUser.isUsernameTaken(deviceUserBody.username)) {
      throw new ApiError(httpStatus.UNAUTHORIZED, 'Username already exist!!!');
  }
 
  const { schoolId: schoolId } = deviceUserBody;
// query documents based on  condition
  let query={};
  query.schoolId = schoolId;
  const deviceUser = await queryDeviceUsers(query, {});
  if (deviceUser.totalResults) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'school already has registered device user.');
  }
  return DeviceUser.create(deviceUserBody);
}

/**
 * Query for deviceUsers
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @param {string} [options.sortBy] - Sort option in the format: sortField:(desc|asc)
 * @param {number} [options.limit] - Maximum number of results per page (default = 10)
 * @param {number} [options.page] - Current page (default = 1)
 * @returns {Promise<QueryResult>}
 */
const queryDeviceUsers = async (filter, options) => {
  const deviceUsers = await DeviceUser.paginate(filter, options);
  return deviceUsers;
};


/**
 * Get deviceUser by id
 * @param {ObjectId} id
 * @returns {Promise<DeviceUser>}
 */
const getDeviceUserById = async (id) => {
  return DeviceUser.findById(id);
};

/**
 * Get deviceUser by username
 * @param {string} username
 * @returns {Promise<StudentUser>}
 */
const getDeviceUserByUsername = async (username) => {
  return DeviceUser.findOne({ username: username });
};



module.exports = {
  createDeviceUser,
  queryDeviceUsers,
  getDeviceUserById,
  getDeviceUserByUsername
};
