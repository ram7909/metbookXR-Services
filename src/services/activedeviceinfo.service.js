const { ActiveDeviceInfo } = require('../models');

/**
 * Query for ActiveDeviceInfos
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @param {string} [options.sortBy] - Sort option in the format: sortField:(desc|asc)
 * @param {number} [options.limit] - Maximum number of results per page (default = 10)
 * @param {number} [options.page] - Current page (default = 1)
 * @returns {Promise<QueryResult>}
 */
const queryActiveDevices = async (filter, options) => {
  const activeDevices = await ActiveDeviceInfo.paginate(filter, options);
  return activeDevices;
};

/**
 * Get ActiveDeviceInfo by id
 * @param {ObjectId} id
 * @returns {Promise<ActiveDeviceInfo>}
 */
const getDeviceOperationInfoById = async (id) => {
  return ActiveDeviceInfo.findById(id);
};

/**
 * Get ActiveDeviceInfo by id
 * @param {ObjectId} schoolId
 * @returns {Promise<ActiveDeviceInfo>}
 */
const getAllDeviceInfoBySchool = async (schoolId) => {
  return ActiveDeviceInfo.find({ schoolId });
};

/**
 * Get deviceInfo by schoolId and operationId
 * @param {string} operationId
 * @param {number} timeInSeconds
 * @returns {Promise<ActiveDeviceInfo>}
 */
const updateDeviceOperationTime = async (schoolId, operationId, timeInSeconds) => {
  return ActiveDeviceInfo.findOneAndUpdate(
    { operationId },
    {
      $set: { schoolId, operationTime: timeInSeconds }, // switch school and reset time
    },
    { new: true, upsert: true }
  );
};

module.exports = {
  queryActiveDevices,
  getDeviceOperationInfoById,
  getAllDeviceInfoBySchool,
  updateDeviceOperationTime,
};
